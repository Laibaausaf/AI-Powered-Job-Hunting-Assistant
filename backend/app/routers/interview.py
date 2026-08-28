from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth
from app.services import llm_service

router = APIRouter(prefix="/interview", tags=["interview"])


@router.post("/generate", response_model=schemas.InterviewSessionOut)
def generate_questions(
    payload: schemas.InterviewGenRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    if payload.job_id is not None:
        job = db.query(models.Job).filter(models.Job.id == payload.job_id).first()
        if not job:
            raise HTTPException(404, "Job not found")
        description = job.description
    elif payload.job_description:
        description = payload.job_description
    else:
        raise HTTPException(400, "Provide either job_id or job_description")

    try:
        questions = llm_service.generate_interview_questions(description, max(8, payload.num_questions))
    except Exception as exc:
        raise HTTPException(502, f"AI interview generation failed: {exc}") from exc

    session = models.InterviewSession(user_id=current_user.id, job_id=payload.job_id, questions=questions)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/answer", response_model=schemas.AnswerFeedback)
def submit_answer(
    payload: schemas.AnswerSubmit,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    session = db.query(models.InterviewSession).filter(
        models.InterviewSession.id == payload.session_id,
        models.InterviewSession.user_id == current_user.id,
    ).first()
    if not session:
        raise HTTPException(404, "Interview session not found")
    if payload.question_index < 0 or payload.question_index >= len(session.questions):
        raise HTTPException(400, "question_index out of range")

    question = session.questions[payload.question_index]
    try:
        feedback = llm_service.evaluate_answer(
            question=question["question"],
            answer_text=payload.answer_text,
            answer_outline=question.get("answer_outline", []),
        )
    except Exception as exc:
        raise HTTPException(502, f"AI feedback failed: {exc}") from exc

    existing = db.query(models.InterviewAnswer).filter(
        models.InterviewAnswer.session_id == session.id,
        models.InterviewAnswer.question_index == payload.question_index,
    ).first()
    if existing:
        existing.answer_text = payload.answer_text
        existing.feedback = feedback
    else:
        db.add(models.InterviewAnswer(
            session_id=session.id,
            question_index=payload.question_index,
            answer_text=payload.answer_text,
            feedback=feedback,
        ))
    db.commit()
    return schemas.AnswerFeedback(**feedback)


@router.get("/session/{session_id}", response_model=schemas.InterviewSessionDetail)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    session = db.query(models.InterviewSession).filter(
        models.InterviewSession.id == session_id,
        models.InterviewSession.user_id == current_user.id,
    ).first()
    if not session:
        raise HTTPException(404, "Interview session not found")
    answers = sorted(session.answers, key=lambda a: a.question_index)
    return schemas.InterviewSessionDetail(
        id=session.id,
        questions=session.questions,
        answered_count=len(answers),
        answers=answers,
    )
