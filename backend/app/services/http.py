import os
import httpx
from fastapi import HTTPException

async def post(provider: str, url: str, **kw):
    key = os.getenv(f"{provider}_API_KEY")
    if not key:
        raise HTTPException(500, f"{provider}_API_KEY is missing from backend/.env")
    headers = ({"api-subscription-key": key} if provider == "SARVAM"
               else {"Authorization": f"Bearer {key}"})
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post(url, headers=headers, **kw)
            r.raise_for_status()
            return r.json()
    except httpx.HTTPStatusError as e:
        raise HTTPException(502, f"{provider} error {e.response.status_code}: {e.response.text[:200]}")
    except httpx.HTTPError:
        raise HTTPException(502, f"Could not reach {provider}. Try again.")
