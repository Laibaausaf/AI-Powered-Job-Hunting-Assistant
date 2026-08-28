import datetime as dt
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth
from app.services import matching

router = APIRouter(prefix="/dashboard", tags=["dashboard"])
VALID_STATUSES = ["Saved", "Applied", "Interviewing", "Offer", "Rejected", "Closed"]


@router.post("/applications", response_model=schemas.ApplicationOut)
def add_or_update_application(
    payload: schemas.ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    if payload.status not in VALID_STATUSES:
        raise HTTPException(400, f"status must be one of {VALID_STATUSES}")
    job = db.query(models.Job).filter(models.Job.id == payload.job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    row = db.query(models.Application).filter(
        models.Application.user_id == current_user.id,
        models.Application.job_id == payload.job_id,
    ).first()
    now = dt.datetime.utcnow().isoformat()
    if not row:
        match_score = None
        if current_user.skills:
            match_score = matching.compute_match(current_user.skills, job.skills or [])[0]
        row = models.Application(
            user_id=current_user.id,
            job_id=payload.job_id,
            status=payload.status,
            match_score=match_score,
            status_history=[{"status": payload.status, "changed_at": now}],
        )
        db.add(row)
    elif row.status != payload.status:
        row.status = payload.status
        history = list(row.status_history or [])
        history.append({"status": payload.status, "changed_at": now})
        row.status_history = history
    db.commit()
    db.refresh(row)
    return row


@router.get("/applications", response_model=List[schemas.ApplicationOut])
def list_applications(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    q = db.query(models.Application).filter(models.Application.user_id == current_user.id)
    if status:
        q = q.filter(models.Application.status == status)
    return q.order_by(models.Application.updated_at.desc()).all()


@router.get("/applications/upcoming", response_model=List[schemas.ApplicationOut])
def upcoming_followups(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return db.query(models.Application).filter(
        models.Application.user_id == current_user.id,
        models.Application.follow_up_date.isnot(None),
    ).order_by(models.Application.follow_up_date.asc()).all()


@router.patch("/applications/{application_id}", response_model=schemas.ApplicationOut)
def update_status(
    application_id: int,
    payload: schemas.ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    row = db.query(models.Application).filter(
        models.Application.id == application_id,
        models.Application.user_id == current_user.id,
    ).first()
    if not row:
        raise HTTPException(404, "Application not found")
    if payload.status not in VALID_STATUSES:
        raise HTTPException(400, f"status must be one of {VALID_STATUSES}")
    if row.status != payload.status:
        row.status = payload.status
        history = list(row.status_history or [])
        history.append({"status": payload.status, "changed_at": dt.datetime.utcnow().isoformat()})
        row.status_history = history
    row.follow_up_date = payload.follow_up_date
    db.commit()
    db.refresh(row)
    return row


@router.patch("/applications/{application_id}/follow-up", response_model=schemas.ApplicationOut)
def update_follow_up(
    application_id: int,
    payload: schemas.FollowUpUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    row = db.query(models.Application).filter(
        models.Application.id == application_id,
        models.Application.user_id == current_user.id,
    ).first()
    if not row:
        raise HTTPException(404, "Application not found")
    row.follow_up_date = payload.follow_up_date
    db.commit()
    db.refresh(row)
    return row


@router.get("/summary")
def status_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    rows = db.query(models.Application).filter(models.Application.user_id == current_user.id).all()
    counts = {status: 0 for status in VALID_STATUSES}
    for row in rows:
        counts[row.status] = counts.get(row.status, 0) + 1
    return counts
