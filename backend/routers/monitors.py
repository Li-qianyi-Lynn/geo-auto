from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone, timedelta

from dependencies import get_current_user
from services.supabase_client import get_supabase
from models.monitor import MonitorCreate, MonitorUpdate, MonitorOut

router = APIRouter()


@router.get("/", response_model=list[MonitorOut])
async def list_monitors(user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = (
        sb.table("monitors")
        .select("*")
        .eq("user_id", user["sub"])
        .order("created_at", desc=True)
        .execute()
    )
    return rows.data


@router.post("/", response_model=MonitorOut)
async def create_monitor(body: MonitorCreate, user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    next_run = now + timedelta(days=body.interval_days)
    sb = get_supabase()
    row = sb.table("monitors").insert({
        "user_id": user["sub"],
        "url": body.url,
        "skill": body.skill,
        "email": body.email,
        "interval_days": body.interval_days,
        "enabled": body.enabled,
        "next_run_at": next_run.isoformat(),
        "created_at": now.isoformat(),
        "updated_at": now.isoformat(),
    }).execute()
    return row.data[0]


@router.patch("/{monitor_id}", response_model=MonitorOut)
async def update_monitor(monitor_id: str, body: MonitorUpdate, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    existing = sb.table("monitors").select("id").eq("id", monitor_id).eq("user_id", user["sub"]).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Monitor not found")

    updates = body.model_dump(exclude_none=True)
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()

    row = sb.table("monitors").update(updates).eq("id", monitor_id).execute()
    return row.data[0]


@router.delete("/{monitor_id}", status_code=204)
async def delete_monitor(monitor_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    sb.table("monitors").delete().eq("id", monitor_id).eq("user_id", user["sub"]).execute()
