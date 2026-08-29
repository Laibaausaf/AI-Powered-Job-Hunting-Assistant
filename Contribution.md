# Contribution / setup notes

## AI provider: Groq (not Anthropic/Claude)

This project uses **Groq** (`console.groq.com`) — free-tier inference, OpenAI-compatible-style SDK. Set `GROQ_API_KEY` and `GROQ_MODEL` (default `openai/gpt-oss-20b`) in `backend/.env`.

## Already fixed in this codebase

- **Password hashing** uses `bcrypt` directly (`backend/app/auth.py`), not `passlib`'s `CryptContext` wrapper — `passlib` has a known incompatibility with newer `bcrypt` releases that breaks every signup/login. This is already handled here; no action needed.

## Known gaps (be aware before your demo)

- **No live job fetching yet.** All 250 jobs come from `backend/app/seed_data.py`'s synthetic seed dataset (`source: "seed"`). `ingest_from_api()` is a stub — it raises `NotImplementedError`. The UI already labels this data as sample/mock, which satisfies the brief's requirement to disclose real vs. sample data.
- **Search requires a non-empty query.** `GET /jobs/search`'s `query` param currently has `min_length=1`, so there's no "browse everything" mode — the user always has to type something.

## Setup

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `.env`:
- `GROQ_API_KEY` — get a free key at console.groq.com
- `JWT_SECRET` — any long random string

Run it:
```powershell
python -m uvicorn app.main:app --reload
```
Visit `http://localhost:8000/docs` to test endpoints directly.

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
`.env` should have:
```
VITE_API_BASE_URL=http://127.0.0.1:8000
```
Visit `http://localhost:3000`.

## Notes

- SQLite file (`backend/jobhunt.db`) is created automatically on first run — don't commit it (already in `.gitignore`).
- Never commit `.env` or paste API keys anywhere public — only `.env.example` (blank values) belongs in the repo.
- `render.yaml` at the repo root is ready for deploying the backend to Render, with a persistent disk for SQLite.