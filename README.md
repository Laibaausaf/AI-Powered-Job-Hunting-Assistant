# Clario — AI-Powered Job Hunting Assistant

Integrated HackHorizon MVP with a React/TypeScript/Tailwind frontend and FastAPI/SQLAlchemy backend.

## What is implemented

The application is deliberately limited to backend-supported features and the five judged user journeys:

1. **Job Search & Recommendations** — natural-language search, four structured filters (location/remote, role level, salary, posted date), ranking, resume-aware match score, matching/missing skills.
2. **Application Assistance** — PDF/DOCX/TXT parsing, >=5 gap items, >=5 resume bullet suggestions, 250–400 word job-specific cover-letter generation, demo application autofill.
3. **Interview Preparation** — >=8 job-specific questions across behavioral, technical and culture-fit categories, strong-answer outlines, sequential answer submission and AI feedback for clarity/structure/relevance.
4. **Application Tracker** — persistent per-user Saved/Applied/Interviewing/Offer/Rejected/Closed status, follow-up dates, upcoming items, status summary.
5. **Insights & Analytics** — total applications, response rate, average response time, status breakdown, four-week application volume trend, and a clearly labeled salary benchmark.

Unsupported UI-only features from the original Clario prototype (social login, forgot-password workflow, document library, generic career chatbot, settings/preferences with no backend storage) were removed so every visible product action maps to backend logic.

## Repository layout

```text
backend/   FastAPI + SQLAlchemy + SQLite + Anthropic Claude
frontend/  React + TypeScript + Tailwind + Vite
docs/      architecture, use-case checklist, deployment notes
```

## Local backend

Use Python 3.13.

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt --default-timeout=120
Copy-Item .env.example .env
```

Edit `backend/.env` and set your real `ANTHROPIC_API_KEY` and a random `JWT_SECRET`. Never commit `.env`.

```powershell
python -m uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`  
Swagger: `http://127.0.0.1:8000/docs`

The app automatically seeds 250 synthetic jobs the first time the database starts. The UI labels this data as sample/mock data.

If you previously ran the older backend and already have `backend/jobhunt.db`, delete that file once before starting this integrated version so the improved judging-oriented 250-job seed set is created.

## Local frontend

Install Node.js LTS, then:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend: `http://localhost:3000`

`frontend/.env` for local development:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Production deployment

Chosen architecture:

```text
Vercel (React frontend)
          |
          | HTTPS + JWT
          v
Render/Railway (FastAPI backend)
          |
          +-- Anthropic Claude API
          +-- SQLite on persistent disk
```

Do not deploy production SQLite to Vercel's ephemeral filesystem. If the backend is hosted on Render with a persistent disk, set `DATABASE_URL` to the mounted SQLite path. See `docs/DEPLOYMENT.md`.

## Secrets

- `ANTHROPIC_API_KEY` exists only on the backend.
- `JWT_SECRET` exists only on the backend.
- Frontend receives only `VITE_API_BASE_URL`.
- Resume endpoints and all personal tracking/AI workflows require JWT authentication.
