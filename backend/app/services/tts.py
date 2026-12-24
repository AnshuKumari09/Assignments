
from fastapi import HTTPException
from app.config import SPEAKER
from app.services.http import post


async def speak(
    text: str,
    speaker: str = SPEAKER,
    pace: float = 0.85
) -> str | None:
    """Return Base64 WAV audio, or None for browser TTS fallback."""

    if not text or not text.strip():
        return None

    try:
        data = await post(
            "SARVAM",
            "https://api.sarvam.ai/text-to-speech",
            json={
                "text": text[:1500],
                "target_language_code": "en-IN",
                "model": "bulbul:v3",
                "speaker": speaker,
                "pace": pace
            }
        )

        audios = data.get("audios", [])

        if not audios or not audios[0]:
            return None

        return audios[0]

    except (HTTPException, KeyError, IndexError, TypeError):
        return None
