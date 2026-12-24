# Morning with Margaret
Voice role-play. React (Vite) frontend, FastAPI backend, Sarvam speech, Groq language model.
Needs Python 3.10+, uv and Node 20+.

## Backend (terminal 1)
    cd backend
    cp .env.example .env      # add your keys (Windows: copy)
    uv sync                   # no `uv init` needed, pyproject.toml is included
    uv run uvicorn main:app --reload --port 8000

## Frontend (terminal 2)
    cd frontend
    npm install
    npm run dev               # open http://localhost:5173

## Tests
    cd backend && uv run python -m tests.test_app

## Structure
    backend/main.py             app entry
    backend/app/api/routes.py   endpoints
    backend/app/services/       stt.py, tts.py, llm.py, voice.py (pipeline), http.py
    backend/app/core/           prompts.py, safety.py, session.py
    frontend/src/               App.jsx, api.js, components/, hooks/
    docs/                       design note, demo script
