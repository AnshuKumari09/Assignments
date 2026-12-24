# Design note: Morning with Margaret

**Design choices**
- Pipeline: browser mic → Sarvam Saaras v3 → Groq gpt-oss-20b → Sarvam Bulbul v3. Turn-based, so it is simple and testable.
- One model call returns tone, distress flag and reply. The server, not the model, keeps a 0–10 comfort score (patient +2, rushed −2, forceful −3), so behaviour changes consistently.
- The full conversation is sent each turn, so Margaret remembers. Her own forgetfulness is scripted.
- Distress is checked twice (phrase list and model). Either one stops the role-play and sends the student to a trainer, with a different voice.
- Comfort score is hidden so students practise with a person, not a meter. Feedback covers communication, consent and dignity, quoting the student.
- Privacy: fictional resident; the app stores nothing on disk. Audio and text are sent to Sarvam and Groq.

**Limitations**
- Distress detection reads words only, not voice; it can miss or over-trigger. A trainer should be nearby. It is not a safety system.
- Feedback and tone labels are AI judgements, not validated against trainers, and not for grading.
- No interruption or streaming; each reply takes a few steps in sequence. Recordings are capped at 28 s.
- Indian-English voice, not an elderly Australian one. Sessions are lost on restart; no login or rate limit (local use only).

**Cost per session (estimate, not measured)**

Assumes 10 turns, 8 seconds of student speech per turn, 1,500 generated speech characters, approximately 15k input and 4k output tokens.

- Speech-to-text (Saaras v3): ₹0.49/minute × 80 seconds = ₹0.65.
- Text-to-speech (Bulbul v3): ₹3 per 1,000 characters × 1,500 = ₹4.50.
- Groq (gpt-oss-20b): approximately $0.004, or ₹0.36 at an assumed ₹90/USD.

**Estimated total: approximately ₹5.51 (US$0.061) per session.**

Voice generation accounts for most of the estimated cost. Retries and additional model calls may increase the total. Hosting, taxes and other infrastructure costs are excluded. These are estimates using published pay-as-you-go rates, not measured billing. Prices should be reconfirmed before deployment.

**Next steps**
1. Trainers review 30 transcripts to check tone, distress and feedback accuracy.
2. Measure reply time and real cost; add streaming voice and interruption.
3. Test Australian and elderly-sounding voices; add more residents and scenarios.
4. Add consent notice, login, rate limits and a trainer dashboard before any pilot.
