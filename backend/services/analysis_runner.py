import asyncio
import json
from collections import defaultdict
from datetime import datetime, timezone
from typing import AsyncGenerator

from services.supabase_client import get_supabase
from services.crypto import decrypt


# In-process event bus: job_id → asyncio.Queue of SSE event dicts.
# Replace with Redis pub/sub for multi-worker deployments.
_progress_queues: dict[str, asyncio.Queue] = defaultdict(asyncio.Queue)


class ProgressEmitter:
    """Passed into each skill so it can report progress to the SSE stream."""

    def __init__(self, job_id: str):
        self.job_id = job_id

    async def emit(self, percent: int, message: str, data: dict = None):
        event = {
            "type": "progress",
            "percent": min(percent, 99),
            "message": message,
            "data": data or {},
        }
        await _put(self.job_id, event)

    async def sub_result(self, skill: str, percent: int, score: int | None, data: dict = None):
        event = {
            "type": "sub_result",
            "skill": skill,
            "percent": percent,
            "score": score,
            "data": data or {},
        }
        await _put(self.job_id, event)

    async def done(self, result: dict):
        await _put(self.job_id, {"type": "complete", "percent": 100, "result": result})

    async def error(self, message: str):
        await _put(self.job_id, {"type": "error", "message": message})


async def _put(job_id: str, event: dict):
    if job_id in _progress_queues:
        await _progress_queues[job_id].put(event)


async def generate_sse(job_id: str, user_id: str) -> AsyncGenerator[str, None]:
    """AsyncGenerator that yields SSE-formatted strings."""
    _progress_queues[job_id]  # ensure queue exists (defaultdict creates it)
    try:
        while True:
            try:
                event = await asyncio.wait_for(
                    _progress_queues[job_id].get(), timeout=25.0
                )
            except asyncio.TimeoutError:
                yield "data: {\"type\":\"heartbeat\"}\n\n"
                continue

            yield f"data: {json.dumps(event)}\n\n"

            if event["type"] in ("complete", "error"):
                break
    finally:
        _progress_queues.pop(job_id, None)


async def _load_user_api_keys(user_id: str) -> dict[str, str]:
    """Fetch and decrypt the user's stored API keys."""
    sb = get_supabase()
    rows = (
        sb.table("user_api_keys")
        .select("provider, key_enc")
        .eq("user_id", user_id)
        .execute()
    )
    keys = {}
    for row in rows.data:
        try:
            keys[row["provider"]] = decrypt(row["key_enc"])
        except Exception:
            pass
    return keys


async def _update_db(job_id: str, **kwargs):
    sb = get_supabase()
    sb.table("analyses").update(kwargs).eq("id", job_id).execute()


class AnalysisRunner:
    def __init__(self, job_id: str, url: str, skill_name: str, user_id: str, options: dict):
        self.job_id = job_id
        self.url = url
        self.skill_name = skill_name
        self.user_id = user_id
        self.options = options

    async def run(self):
        emitter = ProgressEmitter(self.job_id)
        try:
            await _update_db(
                self.job_id,
                status="running",
                started_at=datetime.now(timezone.utc).isoformat(),
            )

            # Lazy import to avoid circular deps
            from services.skill_registry import get_skill
            from skills.base import SkillContext
            import anthropic

            api_keys = await _load_user_api_keys(self.user_id)
            anthropic_key = api_keys.get("anthropic", "")
            anthropic_client = anthropic.AsyncAnthropic(api_key=anthropic_key, timeout=90.0) if anthropic_key else None

            ctx = SkillContext(
                url=self.url,
                api_keys=api_keys,
                emitter=emitter,
                anthropic_client=anthropic_client,
                options=self.options,
            )

            skill = get_skill(self.skill_name)
            result = await asyncio.wait_for(skill.run(ctx), timeout=180.0)

            await _update_db(
                self.job_id,
                status="completed",
                progress=100,
                result=result,
                completed_at=datetime.now(timezone.utc).isoformat(),
            )
            await emitter.done(result)

        except Exception as e:
            await _update_db(self.job_id, status="failed", error_msg=str(e))
            await emitter.error(str(e))
