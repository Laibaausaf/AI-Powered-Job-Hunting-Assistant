import datetime as dt
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("", response_model=schemas.AnalyticsOut)
def get_analytics(
    role_for_benchmark: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    apps = db.query(models.Application).filter(models.Application.user_id == current_user.id).all()
    total = len(apps)
    applied_or_further = [a for a in apps if a.status in ("Applied", "Interviewing", "Offer", "Rejected", "Closed")]
    responded = [a for a in apps if a.status in ("Interviewing", "Offer")]
    response_rate = round(100 * len(responded) / len(applied_or_further), 1) if applied_or_further else 0.0

    response_times = []
    for app_row in apps:
        history = app_row.status_history or []
        applied_at = None
        response_at = None
        for item in history:
            if item.get("status") == "Applied" and applied_at is None:
                applied_at = item.get("changed_at")
                continue
            if applied_at and item.get("status") in ("Interviewing", "Offer", "Rejected"):
                response_at = item.get("changed_at")
                break
        if applied_at and response_at:
            try:
                d1 = dt.datetime.fromisoformat(applied_at)
                d2 = dt.datetime.fromisoformat(response_at)
                response_times.append(max(0, (d2 - d1).total_seconds() / 86400))
            except ValueError:
                pass
    avg_days = round(sum(response_times) / len(response_times), 1) if response_times else None

    statuses = {s: 0 for s in ("Saved", "Applied", "Interviewing", "Offer", "Rejected", "Closed")}
    for app_row in apps:
        statuses[app_row.status] = statuses.get(app_row.status, 0) + 1

    # Four seven-day buckets covering the latest 28 days, including today.
    today = dt.datetime.utcnow().date()
    base = today - dt.timedelta(days=27)
    trend = []
    for index in range(4):
        start_date = base + dt.timedelta(days=index * 7)
        end_date = start_date + dt.timedelta(days=7)
        count = sum(1 for a in apps if start_date <= a.created_at.date() < end_date)
        trend.append(schemas.VolumePoint(
            period=f"{start_date.strftime('%d %b')}–{(end_date - dt.timedelta(days=1)).strftime('%d %b')}",
            applications=count,
        ))

    benchmark = None
    role = (role_for_benchmark or "Frontend Developer").strip()
    jobs = db.query(models.Job).filter(models.Job.title.ilike(f"%{role}%")).all()
    if not jobs and role_for_benchmark:
        jobs = db.query(models.Job).filter(models.Job.title.ilike("%Frontend Developer%")).all()
        role = "Frontend Developer"
    if jobs:
        mins = [j.salary_min for j in jobs if j.salary_min is not None]
        maxs = [j.salary_max for j in jobs if j.salary_max is not None]
        benchmark = {
            "role": role,
            "sample_size": len(jobs),
            "avg_min": round(sum(mins) / len(mins)) if mins else None,
            "avg_max": round(sum(maxs) / len(maxs)) if maxs else None,
            "source": "250-job synthetic seed dataset (sample/mock data)",
        }

    return schemas.AnalyticsOut(
        total_applications=total,
        response_rate_pct=response_rate,
        avg_time_to_response_days=avg_days,
        status_breakdown=statuses,
        application_volume_trend=trend,
        salary_benchmark=benchmark,
    )
