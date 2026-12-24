
from fastapi import UploadFile, HTTPException
from app.config import STT_LANGUAGE
from app.services.http import post


async def transcribe(audio: UploadFile) -> str:
    if not audio.filename:
        raise HTTPException(422, "No audio file received.")

    content = await audio.read()

    if not content:
        raise HTTPException(422, "The audio recording is empty.")

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(413, "Audio file is too large. Keep it under 10 MB.")

    mime = (audio.content_type or "audio/webm").split(";")[0]

    data = await post(
        "SARVAM",
        "https://api.sarvam.ai/speech-to-text",
        files={
            "file": (audio.filename, content, mime)
        },
        data={
            "model": "saaras:v3",
            "mode": "transcribe",
            "language_code": STT_LANGUAGE
        }
    )

    transcript = data.get("transcript", "").strip()

    if not transcript:
        raise HTTPException(422, "No speech detected. Please try again.")

    return transcript
