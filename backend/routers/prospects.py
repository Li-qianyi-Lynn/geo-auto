from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone

from dependencies import get_current_user
from services.supabase_client import get_supabase
from models.prospect import ProspectCreate, ProspectUpdate, ProspectOut

router = APIRouter()


@router.get("/", response_model=list[ProspectOut])
async def list_prospects(
    stage: str = None,
    user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    q = sb.table("prospects").select("*").eq("user_id", user["sub"])
    if stage:
        q = q.eq("stage", stage)
    result = q.order("created_at", desc=True).execute()
    return [ProspectOut(**r) for r in result.data]


@router.post("/", response_model=ProspectOut, status_code=201)
async def create_prospect(body: ProspectCreate, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    now = datetime.now(timezone.utc).isoformat()
    row = sb.table("prospects").insert({
        "user_id": user["sub"],
        **body.model_dump(),
        "created_at": now,
        "updated_at": now,
    }).execute()
    return ProspectOut(**row.data[0])


@router.get("/{prospect_id}", response_model=ProspectOut)
async def get_prospect(prospect_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = sb.table("prospects").select("*").eq("id", prospect_id).eq("user_id", user["sub"]).execute()
    if not rows.data:
        raise HTTPException(status_code=404, detail="Prospect not found")
    return ProspectOut(**rows.data[0])


@router.patch("/{prospect_id}", response_model=ProspectOut)
async def update_prospect(
    prospect_id: str,
    body: ProspectUpdate,
    user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    rows = sb.table("prospects").update(update_data).eq("id", prospect_id).eq("user_id", user["sub"]).execute()
    if not rows.data:
        raise HTTPException(status_code=404, detail="Prospect not found")
    return ProspectOut(**rows.data[0])


@router.delete("/{prospect_id}", status_code=204)
async def delete_prospect(prospect_id: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    sb.table("prospects").delete().eq("id", prospect_id).eq("user_id", user["sub"]).execute()
