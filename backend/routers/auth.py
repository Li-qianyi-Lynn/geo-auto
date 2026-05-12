from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone

from dependencies import get_current_user
from services.supabase_client import get_supabase
from services.crypto import encrypt, decrypt
from models.user import ApiKeyUpsert, ApiKeyOut, UserProfile, PROVIDERS

router = APIRouter()


@router.get("/me", response_model=UserProfile)
async def get_me(user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = sb.table("user_profiles").select("*").eq("id", user["sub"]).execute()
    profile = rows.data[0] if rows.data else {}
    return UserProfile(
        id=user["sub"],
        email=user.get("email"),
        display_name=profile.get("display_name"),
        company=profile.get("company"),
    )


@router.get("/keys", response_model=list[ApiKeyOut])
async def list_api_keys(user: dict = Depends(get_current_user)):
    sb = get_supabase()
    rows = sb.table("user_api_keys").select("provider, key_hint, updated_at").eq("user_id", user["sub"]).execute()
    return [
        ApiKeyOut(provider=r["provider"], hint=r["key_hint"] or "****", updated_at=r["updated_at"])
        for r in rows.data
    ]


@router.put("/keys/{provider}", response_model=ApiKeyOut)
async def upsert_api_key(
    provider: str,
    body: ApiKeyUpsert,
    user: dict = Depends(get_current_user),
):
    if provider not in PROVIDERS:
        raise HTTPException(status_code=400, detail=f"Unknown provider. Must be one of: {PROVIDERS}")
    if not body.api_key.strip():
        raise HTTPException(status_code=400, detail="API key cannot be empty")

    hint = body.api_key[-4:] if len(body.api_key) >= 4 else "****"
    try:
        enc = encrypt(body.api_key)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=f"Encryption not configured: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Encryption error: {e}")

    now = datetime.now(timezone.utc).isoformat()

    try:
        sb = get_supabase()
        sb.table("user_api_keys").upsert({
            "user_id": user["sub"],
            "provider": provider,
            "key_enc": enc,
            "key_hint": hint,
            "updated_at": now,
        }, on_conflict="user_id,provider").execute()
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=f"Database not configured: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {e}")

    return ApiKeyOut(provider=provider, hint=hint, updated_at=now)


@router.delete("/keys/{provider}", status_code=204)
async def delete_api_key(provider: str, user: dict = Depends(get_current_user)):
    sb = get_supabase()
    sb.table("user_api_keys").delete().eq("user_id", user["sub"]).eq("provider", provider).execute()
