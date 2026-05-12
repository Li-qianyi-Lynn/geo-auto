from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from fastapi.responses import StreamingResponse
from datetime import datetime, timezone

from dependencies import get_current_user
from services.supabase_client import get_supabase
from services.analysis_runner import AnalysisRunner, generate_sse
from services.skill_registry import list_skills
from models.analysis import AnalysisRequest, AnalysisOut, StartAnalysisResponse

router = APIRouter()


@router.get("/skills")
async def get_skills():
    """List all available analysis skills (public endpoint for UI)."""
    return list_skills()


@router.post("/", status_code=202, response_model=StartAnalysisResponse)
async def start_analysis(
    req: AnalysisRequest,
    background_tasks: BackgroundTasks,
    user: dict = Depends(get_current_user),
):
    # Validate skill name
    skills = {s["name"] for s in list_skills()}
    if req.skill not in skills:
        raise HTTPException(status_code=400, detail=f"Unknown skill: {req.skill}")

    # Create DB record
    sb = get_supabase()
    now = datetime.now(timezone.utc).isoformat()
    row = sb.table("analyses").insert({
        "user_id": user["sub"],
        "url": req.url,
        "skill": req.skill,
        "status": "pending",
        "progress": 0,
        "created_at": now,
    }).execute()

    job_id = row.data[0]["id"]

    # Enqueue background task
    runner = AnalysisRunner(
        job_id=job_id,
        url=req.url,
        skill_name=req.skill,
        user_id=user["sub"],
        options=req.options,
    )
    background_tasks.add_task(runner.run)

    return StartAnalysisResponse(
        job_id=job_id,
        status="pending",
        stream_url=f"/analyses/{job_id}/stream",
    )


@router.get("/{job_id}/stream")
async def stream_progress(
    job_id: str,
    token: str,  # passed as query param since EventSource can't set headers
    user: dict = Depends(get_current_user),
):
    """SSE stream endpoint for real-time progress updates."""
    return StreamingResponse(
        generate_sse(job_id, user["sub"]),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.get("/{job_id}", response_model=AnalysisOut)
async def get_analysis(job_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = sb.table("analyses").select("*").eq("id", job_id).eq("user_id", user["sub"]).execute()
    if not rows.data:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return AnalysisOut(**rows.data[0])


@router.get("/")
async def list_analyses(
    page: int = 1,
    limit: int = 20,
    skill: str = None,
    user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    q = sb.table("analyses").select("*", count="exact").eq("user_id", user["sub"])
    if skill:
        q = q.eq("skill", skill)
    q = q.order("created_at", desc=True).range((page - 1) * limit, page * limit - 1)
    result = q.execute()
    return {
        "items": result.data,
        "total": result.count or 0,
        "page": page,
        "limit": limit,
    }
