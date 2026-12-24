
from app.config import FAST_MODEL, MODEL
from app.core.prompts import FEEDBACK, MARGARET, TRAINER
from app.core.safety import sounds_distressed
from app.core.session import Session
from app.services import llm, tts


async def pause(s: Session, heard: str = "") -> dict:
    s.distressed = True

    return {
        "heard": heard,
        "reply": TRAINER,
        "distressed": True,
        "audio": await tts.speak(TRAINER, "shubh", 1.0)
    }


async def respond(s: Session, said: str) -> dict:
    # Step 1: Check genuine student distress
    detected = sounds_distressed(said)

    print("\n--- SAFETY DEBUG ---")
    print("STUDENT MESSAGE:", said)
    print("SAFETY DETECTOR:", detected)

    if detected:
        print("STOPPED BY: PYTHON SAFETY DETECTOR")
        return await pause(s, said)


    # Step 2: Inject session memory into Margaret's prompt

    previous_behaviour = s.behaviour

    system_prompt = MARGARET

    system_prompt = system_prompt.replace(
        "{student_offers}",
        str(s.offers)
    )

    system_prompt = system_prompt.replace(
        "{student_statements}",
        s.script()
    )

    system_prompt = system_prompt.replace(
        "{margaret_concerns}",
        "She worries about slipping, feeling cold, and privacy."
    )

    system_prompt = system_prompt.replace(
        "{margaret_preferences}",
        "She enjoys tea, gardening, and having choices."
    )

    system_prompt = system_prompt.replace(
        "{consent_history}",
        str(s.consent)
    )

    system_prompt = system_prompt.replace(
        "{previous_behaviour}",
        previous_behaviour
    )


    # Step 3: Ask the LLM for Margaret's response
    out = await llm.ask_json(
        FAST_MODEL,
        system_prompt,
        f"Conversation:\n{s.script()}\n\nStudent now says: {said}"
    )

    print("\n--- DEBUG ---")
    print("STUDENT:", said)
    print("PREVIOUS BEHAVIOUR:", previous_behaviour)
    print("MODEL TONE:", out.get("tone"))
    print("MODEL REPLY:", out.get("reply"))
    print("------------\n")

    # Step 4: Check LLM distress response
    print("LLM DISTRESS:", out.get("distress"))
    print("LLM TONE:", out.get("tone"))

    if out.get("distress") is True:
        print("STOPPED BY: LLM DISTRESS DETECTION")
        return await pause(s, said)

    # Step 5: Update session memory
    reply = str(
        out.get("reply") or "Sorry, love, what was that?"
    )

    # Step 5: Update session memory
    s.update(out)

    # Step 6: Generate reaction based on current behaviour
    if s.behaviour in ("forceful", "dismissive"):

        if s.forceful_count == 1:
            reply = (
                "Please don't order me around, dear. "
                "I've already told you I don't want a shower."
            )

        elif s.forceful_count == 2:
            reply = (
                "Why aren't you listening to me? I've said no. "
                "You're making me uncomfortable."
            )

        else:
            reply = (
                "Please stop! You're frightening me. "
                "I want you to leave me alone for a little while."
            )

    else:
        # Let the LLM generate natural responses for other behaviours
        reply = str(
            out.get("reply") or "Sorry, love, what was that?"
        )

    # Step 6: Save conversation
    s.history += [
        ("Student", said),
        ("Margaret", reply)
    ]

    return {
        "heard": said,
        "reply": reply,
        "distressed": False,
        "audio": await tts.speak(reply)
    }


async def feedback(s: Session) -> dict:
    return await llm.ask_json(
        MODEL,
        FEEDBACK,
        s.script()
    )
