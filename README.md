<div align="center">

# Clario
### AI-Powered Job Hunting Assistant

*Search jobs, tailor applications, prep for interviews, and track your pipeline — in one place.*

`React` · `TypeScript` · `Tailwind` · `FastAPI` · `SQLAlchemy` · `Groq`

</div>

---

## Features

| Module | What it does |
|---|---|
| **Job Search** | Natural-language search, 4 filters (location, remote, level, salary), resume-aware match score |
| **Application Assistant** | Parses your resume, finds skill gaps, drafts a tailored cover letter, autofills applications |
| **Interview Prep** | 8+ role-specific questions across behavioral/technical/culture-fit, with a mock-interview AI coach |
| **Application Tracker** | Saved → Applied → Interviewing → Offer, with follow-up dates and status history |
| **Insights** | Response rate, response time, application trends, salary benchmarks |
| **Career Assistant** | Live chat backed by Groq, aware of your resume — plus one-off document Q&A |

## Not yet implemented

- **Live job fetching** — all 250 jobs are from a seeded dataset (clearly labeled `source: "seed"` in the UI). A stub for a real source exists at `backend/app/seed_data.py::ingest_from_api()`.

## Quick start

```powershell
# Backend
cd backend
python -m venv .venv && .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env   # then add your GROQ_API_KEY + JWT_SECRET
python -m uvicorn app.main:app --reload
```

```powershell
# Frontend (new terminal)
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

| Service | URL |
|---|---|
| Frontend | `http://localhost:3000` |
| Backend | `http://127.0.0.1:8000` |
| API docs | `http://127.0.0.1:8000/docs` |

Get a free Groq key at **console.groq.com**. Have an old `backend/jobhunt.db`? Delete it once before running — the schema has changed.

## Architecture

```
Vercel (frontend)  --HTTPS/JWT-->  Render (FastAPI backend)
                                        |
                                        +-- Groq API
                                        +-- SQLite on a persistent disk
```

`render.yaml` at the repo root is ready to deploy the backend, disk included. Don't deploy the backend to Vercel serverless — SQLite needs a persistent filesystem.

## Structure

```
backend/    FastAPI, SQLAlchemy, SQLite, Groq
frontend/   React, TypeScript, Tailwind, Vite
render.yaml Render deployment config
```

## Secrets

`GROQ_API_KEY` and `JWT_SECRET` live only on the backend. The frontend only ever sees `VITE_API_BASE_URL`. Never commit `.env` — only `.env.example` (blank values) belongs in the repo.