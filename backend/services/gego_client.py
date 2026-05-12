import httpx
from fastapi import HTTPException
from config import settings


class GegoUnavailableError(Exception):
    pass


class GegoClient:
    def __init__(self):
        self._client = httpx.AsyncClient(
            base_url=settings.gego_base_url,
            timeout=15.0,
        )

    async def get(self, path: str, params: dict = None) -> dict:
        try:
            r = await self._client.get(path, params=params)
            r.raise_for_status()
            return r.json()
        except httpx.ConnectError:
            raise HTTPException(
                status_code=503,
                detail="Gego service is not running. Start it with: gego api --port 8989",
            )
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=str(e))

    async def post(self, path: str, body: dict) -> dict:
        try:
            r = await self._client.post(path, json=body)
            r.raise_for_status()
            return r.json()
        except httpx.ConnectError:
            raise HTTPException(
                status_code=503,
                detail="Gego service is not running. Start it with: gego api --port 8989",
            )

    async def close(self):
        await self._client.aclose()


gego_client = GegoClient()
