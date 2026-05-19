"""
Background scheduler — checks every 30 min for monitors due for their next run,
runs the audit, generates a PDF, and emails the report.
"""
import asyncio
import uuid
from datetime import datetime, timezone, timedelta

from services.supabase_client import get_supabase


async def _run_monitor(monitor: dict):
    from services.pdf_generator import generate_pdf
    from services.email_service import send_report_email
    from services.skill_registry import get_skill
    from services.crypto import decrypt
    from skills.base import SkillContext
    import anthropic

    sb = get_supabase()
    user_id = monitor["user_id"]
    job_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    # Create analysis record
    sb.table("analyses").insert({
        "id": job_id,
        "user_id": user_id,
        "url": monitor["url"],
        "skill": monitor["skill"],
        "status": "pending",
        "progress": 0,
        "created_at": now.isoformat(),
    }).execute()

    # Load user API keys
    rows = sb.table("user_api_keys").select("provider, key_enc").eq("user_id", user_id).execute()
    api_keys: dict[str, str] = {}
    for row in rows.data:
        try:
            api_keys[row["provider"]] = decrypt(row["key_enc"])
        except Exception:
            pass

    anthropic_key = api_keys.get("anthropic", "")
    anthropic_client = anthropic.AsyncAnthropic(api_key=anthropic_key) if anthropic_key else None

    class _NoopEmitter:
        job_id = job_id
        async def emit(self, *a, **kw): pass
        async def sub_result(self, *a, **kw): pass
        async def done(self, *a, **kw): pass
        async def error(self, *a, **kw): pass

    ctx = SkillContext(
        url=monitor["url"],
        api_keys=api_keys,
        emitter=_NoopEmitter(),
        anthropic_client=anthropic_client,
        options={},
    )

    try:
        skill = get_skill(monitor["skill"])
        result = await skill.run(ctx)

        sb.table("analyses").update({
            "status": "completed",
            "progress": 100,
            "result": result,
            "completed_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", job_id).execute()

        # Generate PDF
        analysis_row = sb.table("analyses").select("*").eq("id", job_id).execute().data[0]
        pdf_bytes = generate_pdf(analysis_row)

        # Extract score
        score = result.get("geo_score") or result.get("overall_score")
        if isinstance(score, float):
            score = int(score)

        # Send email
        send_report_email(
            to_email=monitor["email"],
            url=monitor["url"],
            skill=monitor["skill"],
            score=score,
            pdf_bytes=pdf_bytes,
        )

        # Update monitor timestamps
        next_run = datetime.now(timezone.utc) + timedelta(days=monitor["interval_days"])
        sb.table("monitors").update({
            "last_run_at": datetime.now(timezone.utc).isoformat(),
            "last_analysis_id": job_id,
            "next_run_at": next_run.isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", monitor["id"]).execute()

        print(f"[scheduler] Monitor {monitor['id']} done — report emailed to {monitor['email']}")

    except Exception as e:
        sb.table("analyses").update({
            "status": "failed",
            "error_msg": str(e),
        }).eq("id", job_id).execute()
        print(f"[scheduler] Monitor {monitor['id']} failed: {e}")
        raise


async def _check_and_run():
    """Query all due monitors and run them concurrently."""
    try:
        sb = get_supabase()
        now = datetime.now(timezone.utc).isoformat()
        rows = (
            sb.table("monitors")
            .select("*")
            .eq("enabled", True)
            .lte("next_run_at", now)
            .execute()
        )
        if rows.data:
            print(f"[scheduler] Running {len(rows.data)} due monitor(s)")
            await asyncio.gather(*[_run_monitor(m) for m in rows.data], return_exceptions=True)
    except Exception as e:
        print(f"[scheduler] Check error: {e}")


async def _loop():
    while True:
        await _check_and_run()
        await asyncio.sleep(1800)  # check every 30 minutes


def start_scheduler():
    asyncio.create_task(_loop())
