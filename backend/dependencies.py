from fastapi import HTTPException, Header
import jwt
from jwt import PyJWKClient
from config import settings
import base64
import json

_jwks_client: PyJWKClient | None = None


def _get_jwks_client() -> PyJWKClient:
    global _jwks_client
    if _jwks_client is None:
        _jwks_client = PyJWKClient(
            f"{settings.supabase_url}/auth/v1/.well-known/jwks.json",
            cache_keys=True,
        )
    return _jwks_client


def _jwt_alg(token: str) -> str:
    """Read alg from JWT header without verifying signature."""
    try:
        part = token.split(".")[0]
        part += "=" * (-len(part) % 4)
        header = json.loads(base64.urlsafe_b64decode(part))
        return header.get("alg", "HS256")
    except Exception:
        return "HS256"


async def get_current_user(authorization: str = Header(...)) -> dict:
    """Validates Supabase JWT (HS256 or RS256) and returns user payload."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Token missing")

    alg = _jwt_alg(token)

    try:
        if alg == "HS256":
            if not settings.supabase_jwt_secret:
                raise HTTPException(status_code=500, detail="JWT secret not configured")
            payload = jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=["HS256"],
                audience="authenticated",
            )
        else:
            # RS256 / ES256 — verify via Supabase JWKS endpoint
            signing_key = _get_jwks_client().get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256", "ES256"],
                audience="authenticated",
            )
        return payload  # contains "sub" (user UUID), "email", "role"
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")
