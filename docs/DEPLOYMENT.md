# Deployment: Vercel frontend + persistent FastAPI backend

## 1. Backend (Render/Railway recommended)

Environment variables:

```env
ANTHROPIC_API_KEY=...
CLAUDE_MODEL=...
JWT_SECRET=...
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440
DATABASE_URL=sqlite:////var/data/jobhunt.db
FRONTEND_ORIGINS=https://YOUR-VERCEL-DOMAIN.vercel.app
```

The SQLite path must point to persistent backend storage. Do not store the production DB on an ephemeral serverless filesystem.

Start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## 2. Frontend (Vercel)

Set the Vercel project root directory to `frontend`.

Environment variable:

```env
VITE_API_BASE_URL=https://YOUR-BACKEND-DOMAIN
```

Build command: `npm run build`  
Output directory: `dist`

After Vercel gives you the final URL, add that URL to the backend `FRONTEND_ORIGINS` value and redeploy the backend.
