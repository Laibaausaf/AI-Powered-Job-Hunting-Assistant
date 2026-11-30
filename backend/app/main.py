from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, jobs, profile, applications, interview, dashboard, analytics, assistant
from app.seed_data import run as seed_jobs
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_jobs()  # idempotent: skips once >=200 jobs exist
    yield


app = FastAPI(
    title="AI Job Hunting Assistant API",
    description="HackHorizon MVP backend covering UC-1 through UC-5",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(profile.router)
app.include_router(applications.router)
app.include_router(interview.router)
app.include_router(dashboard.router)
app.include_router(analytics.router)
app.include_router(assistant.router)


@app.get("/")
def root():
    return {"status": "ok", "message": "AI Job Hunting Assistant API. See /docs."}


@app.get("/health")
def health():
    return {"status": "healthy"}
