
import os
import re
from dotenv import load_dotenv

load_dotenv()

MODEL = os.getenv("GROQ_MODEL", "").strip() or "openai/gpt-oss-20b"

FAST_MODEL = (
    os.getenv("GROQ_FAST_MODEL", "").strip()
    or MODEL
)

_speaker = os.getenv("SARVAM_TTS_SPEAKER", "").strip()

SPEAKER = (
    _speaker
    if re.fullmatch(r"[a-z]+", _speaker)
    else "roopa"
)

STT_LANGUAGE = (
    os.getenv("SARVAM_STT_LANGUAGE", "").strip()
    or "en-IN"
)
