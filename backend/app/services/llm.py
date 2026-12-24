import json
from fastapi import HTTPException
from app.services.http import post

async def ask_json(model: str, system: str, user: str) -> dict:
    body = {"model": model, "temperature": 0.6, "reasoning_effort": "low",
            "include_reasoning": False, "max_completion_tokens": 1500,
            "response_format": {"type": "json_object"},
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]}
    for attempt in (1, 2):
        try:
            data = await post("GROQ", "https://api.groq.com/openai/v1/chat/completions", json=body)
            return json.loads(data["choices"][0]["message"]["content"])
        except (HTTPException, KeyError, ValueError):
            if attempt == 2:
                raise HTTPException(502, "The language model failed. Please repeat that.")
