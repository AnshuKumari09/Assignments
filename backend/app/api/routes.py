from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.core import session as store
from app.core.prompts import GREETING, TRAINER
from app.services import stt, tts, voice

router = APIRouter()

@router.post("/start")
async def start():
    return {"session": store.create(), "reply": GREETING, "audio": await tts.speak(GREETING)}

@router.post("/turn")
async def turn(session: str = Form(...), text: str = Form(""), audio: UploadFile | None = File(None)):
    s = store.get(session)
    if s.distressed:
        raise HTTPException(409, "The role-play has stopped. Please speak to your trainer.")
    said = (await stt.transcribe(audio) if audio else text) or ""
    said = said.strip()[:1000]
    if not said:
        raise HTTPException(422, "I didn't catch that. Please try again.")
    return await voice.respond(s, said)


@router.post("/help")
async def help_me(session: str = Form(...)):
    return await voice.pause(store.get(session))

@router.post("/end")
async def end(session: str = Form(...)):
    s = store.get(session)
    if s.distressed:
        store.sessions.pop(session, None)
        return {"support": TRAINER}
    if len(s.history) < 2:
        raise HTTPException(422, "Say something to Margaret first.")
    result = await voice.feedback(s)
    store.sessions.pop(session, None)
    return {"feedback": result, "transcript": s.history}