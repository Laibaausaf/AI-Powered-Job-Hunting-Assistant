from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth
from app.services import resume_parser, matching, llm_service

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=schemas.ProfileOut)
def get_profile(current_user: models.User = Depends(auth.get_current_user)):
    return schemas.ProfileOut(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        has_resume=bool(current_user.resume_text),
        extracted_skills=current_user.skills or [],
    )


@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    text = await resume_parser.extract_text(file)
    known_skills = set()
    for (job_skills,) in db.query(models.Job.skills).all():
        if job_skills:
            known_skills.update(job_skills)
    skills = matching.extract_skills_from_text(text, sorted(known_skills))
    current_user.resume_text = text
    current_user.skills = skills
    db.commit()
    return {
        "file_name": file.filename,
        "resume_length_chars": len(text),
        "extracted_skills": skills,
    }


@router.get("/autofill", response_model=schemas.AutoFillOut)
def get_autofill_fields(current_user: models.User = Depends(auth.get_current_user)):
    if not current_user.resume_text:
        raise HTTPException(400, "Upload a resume first")
    try:
        fields = llm_service.extract_autofill_fields(current_user.resume_text)
    except Exception as exc:
        raise HTTPException(502, f"Autofill failed: {exc}") from exc
    if not fields.get("email"):
        fields["email"] = current_user.email
    if not fields.get("name") and current_user.full_name:
        fields["name"] = current_user.full_name
    fields["skills"] = fields.get("skills") or current_user.skills or []
    return fields
