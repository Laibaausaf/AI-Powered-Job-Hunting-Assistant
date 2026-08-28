# One-page architecture and data flow

```text
User Browser
   |
   v
React + TypeScript + Tailwind (Vercel)
   |
   | JSON / multipart HTTP, Authorization: Bearer <JWT>
   v
FastAPI (Render/Railway)
   |
   +--> Auth router ---------> bcrypt/passlib + JWT
   +--> Profile router ------> PDF/DOCX/TXT parser
   +--> Jobs router ---------> 250-job synthetic seed dataset
   +--> Applications router -> deterministic skill match + Claude
   +--> Interview router ----> Claude question generation + feedback
   +--> Dashboard router ----> tracked jobs, statuses, follow-ups
   +--> Analytics router ----> metrics + trend + salary benchmark
   |
   v
SQLAlchemy ORM
   |
   v
SQLite file on persistent backend disk
```

## Source of truth

FastAPI is the source of truth. The frontend contains no authoritative mock jobs, mock applications, mock analytics, hardcoded AI replies, or fake authentication. React state is only a UI cache of backend responses.

## Security boundaries

The browser never receives the Anthropic API key. Resume parsing, autofill, application tailoring, interview generation, interview feedback, tracking, and analytics are all authenticated backend operations. CORS is controlled with `FRONTEND_ORIGINS`.
