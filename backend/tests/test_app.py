"""Offline checks with fake AI services. Run: uv run python -m tests.test_app"""
from fastapi.testclient import TestClient
from app.core.session import sessions
from app.services import llm, tts
from main import app

async def fake_speak(*a): return None
async def fake_llm(model, system, user):
    return {"reply": "Oh.", "consent": {"shower": "declined"}}
tts.speak, llm.ask_json = fake_speak, fake_llm
c = TestClient(app)
sid = c.post("/api/start").json()["session"]
c.post("/api/turn", data={"session": sid, "text": "Would you like a shower?"})
assert sessions[sid].consent["shower"] == "declined"
assert c.post("/api/help", data={"session": sid}).json()["distressed"]
assert "support" in c.post("/api/end", data={"session": sid}).json()
print("All checks passed")
