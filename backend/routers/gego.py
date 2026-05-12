from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from dependencies import get_current_user
from services.gego_client import gego_client

router = APIRouter()


class GegoSearchRequest(BaseModel):
    keyword: str
    limit: int = 50
    case_sensitive: bool = False


@router.get("/health")
async def gego_health(user: dict = Depends(get_current_user)):
    return await gego_client.get("/api/v1/health")


@router.get("/stats")
async def gego_stats(user: dict = Depends(get_current_user)):
    return await gego_client.get("/api/v1/stats")


@router.get("/stats/urls")
async def gego_url_stats(
    limit: int = Query(20, ge=1, le=100),
    user: dict = Depends(get_current_user),
):
    return await gego_client.get("/api/v1/stats/urls", params={"limit": limit})


@router.get("/stats/query-urls")
async def gego_query_urls(
    limit: int = Query(20, ge=1, le=100),
    user: dict = Depends(get_current_user),
):
    return await gego_client.get("/api/v1/stats/query-urls", params={"limit": limit})


@router.get("/stats/keyword-domains")
async def gego_keyword_domains(
    keyword_limit: int = Query(20, ge=1, le=100),
    domain_limit: int = Query(10, ge=1, le=50),
    user: dict = Depends(get_current_user),
):
    return await gego_client.get(
        "/api/v1/stats/keyword-domains",
        params={"keyword_limit": keyword_limit, "domain_limit": domain_limit},
    )


@router.post("/search")
async def gego_search(body: GegoSearchRequest, user: dict = Depends(get_current_user)):
    return await gego_client.post("/api/v1/search", body.model_dump())


@router.get("/llms")
async def gego_llms(user: dict = Depends(get_current_user)):
    return await gego_client.get("/api/v1/llms")


@router.get("/prompts")
async def gego_prompts(user: dict = Depends(get_current_user)):
    return await gego_client.get("/api/v1/prompts")


@router.get("/schedules")
async def gego_schedules(user: dict = Depends(get_current_user)):
    return await gego_client.get("/api/v1/schedules")
