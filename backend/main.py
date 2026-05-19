from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import auth, analyses, reports, monitors, gego


@asynccontextmanager
async def lifespan(app: FastAPI):
    from services.scheduler import start_scheduler
    start_scheduler()
    yield
    from services.gego_client import gego_client
    await gego_client.close()


app = FastAPI(
    title="GEO Dashboard API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(analyses.router, prefix="/analyses", tags=["analyses"])
app.include_router(reports.router, prefix="/reports", tags=["reports"])
app.include_router(monitors.router, prefix="/monitors", tags=["monitors"])
app.include_router(gego.router, prefix="/gego", tags=["gego"])


@app.get("/health")
async def health():
    checks = {
        "supabase_url": bool(settings.supabase_url),
        "supabase_service_role_key": bool(settings.supabase_service_role_key),
        "supabase_jwt_secret": bool(settings.supabase_jwt_secret),
        "encryption_key": bool(settings.encryption_key),
    }
    ok = all(checks.values())
    return {"status": "ok" if ok else "misconfigured", "version": "1.0.0", "checks": checks}
