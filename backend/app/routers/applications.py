import datetime as dt
import re

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
)

from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth
from app.services import (
    matching,
    llm_service,
    resume_parser,
)


router = APIRouter(
    prefix="/applications",
    tags=["applications"],
)


# ---------------------------------------------------------------------------
# HELPERS
# ---------------------------------------------------------------------------

def _resolve_job(
    payload: schemas.TailorRequest,
    db: Session,
):
    """
    Resolve either a saved Clario job or a manually pasted job description.
    """

    if payload.job_id is not None:
        job = (
            db.query(models.Job)
            .filter(
                models.Job.id == payload.job_id
            )
            .first()
        )

        if not job:
            raise HTTPException(
                404,
                "Job not found",
            )

        return (
            job.title,
            job.company,
            job.description,
            job.skills or [],
        )

    if payload.job_description:
        return (
            payload.job_title or "Target Role",
            payload.company or "Target Company",
            payload.job_description,
            [],
        )

    raise HTTPException(
        400,
        "Provide either job_id or job_description",
    )


def _known_skills(
    db: Session,
) -> list[str]:
    """
    Build a vocabulary of skills from the job dataset.
    """

    skills = set()

    for (job_skills,) in (
        db.query(models.Job.skills).all()
    ):
        if job_skills:
            skills.update(job_skills)

    return sorted(skills)


# ---------------------------------------------------------------------------
# APPLICATION-SPECIFIC RESUME
# ---------------------------------------------------------------------------

@router.post(
    "/resume/parse",
    response_model=schemas.ApplicationResumeParseOut,
)
async def parse_application_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    """
    Parse a resume ONLY for Application Assistant.

    This endpoint intentionally does NOT update:

        current_user.resume_text
        current_user.skills

    Therefore uploading here does not modify the Profile resume.
    """

    text = await resume_parser.extract_text(
        file
    )

    if not text.strip():
        raise HTTPException(
            400,
            "No readable resume text was found.",
        )

    skills = matching.extract_skills_from_text(
        text,
        _known_skills(db),
    )

    return schemas.ApplicationResumeParseOut(
        file_name=file.filename or "resume",
        resume_length_chars=len(text),
        extracted_skills=skills,
        resume_text=text,
    )
# ---------------------------------------------------------------------------
# PROFESSIONAL AI RESUME ANALYSIS
# ---------------------------------------------------------------------------

@router.post(
    "/resume/analyze",
    response_model=schemas.ResumeAnalysisResponse,
)
def analyze_application_resume(
    payload: schemas.ResumeAnalysisRequest,

    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    """
    Perform a professional recruiter + ATS review of the resume
    currently loaded inside Application Assistant.

    IMPORTANT:
    - This does not modify the Profile resume.
    - This does not write anything to the database.
    - The analysis is based only on the supplied resume text.
    """

    resume_text = (
        payload.resume_text
        or ""
    ).strip()


    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail=(
                "Upload a resume in "
                "Application Assistant first."
            ),
        )


    try:
        analysis = (
            llm_service.analyze_resume(
                resume_text
            )
        )

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                f"Resume analysis failed: {exc}"
            ),
        ) from exc


    return schemas.ResumeAnalysisResponse(
        overall_score=analysis.get(
            "overall_score",
            0,
        ),

        ats_score=analysis.get(
            "ats_score",
            0,
        ),

        professional_summary=analysis.get(
            "professional_summary",
            "",
        ),

        experience_level=analysis.get(
            "experience_level",
            "Unclear",
        ),

        likely_roles=analysis.get(
            "likely_roles",
            [],
        ),

        technical_skills=analysis.get(
            "technical_skills",
            [],
        ),

        soft_skills=analysis.get(
            "soft_skills",
            [],
        ),

        education=analysis.get(
            "education",
            [],
        ),

        certifications=analysis.get(
            "certifications",
            [],
        ),

        strengths=analysis.get(
            "strengths",
            [],
        ),

        weaknesses=analysis.get(
            "weaknesses",
            [],
        ),

        ats_issues=analysis.get(
            "ats_issues",
            [],
        ),

        formatting_issues=analysis.get(
            "formatting_issues",
            [],
        ),

        missing_information=analysis.get(
            "missing_information",
            [],
        ),

        vague_bullets=analysis.get(
            "vague_bullets",
            [],
        ),

        recommendations=analysis.get(
            "recommendations",
            [],
        ),

        suggested_summary=analysis.get(
            "suggested_summary",
            "",
        ),
    )

# ---------------------------------------------------------------------------
# APPLICATION-SPECIFIC AUTOFILL
# ---------------------------------------------------------------------------

@router.post(
    "/autofill",
    response_model=schemas.AutoFillOut,
)
def application_autofill(
    payload: schemas.ApplicationAutofillRequest,
    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    """
    Autofill from the resume currently loaded in Application Assistant,
    NOT automatically from the Profile resume.
    """

    resume_text = payload.resume_text.strip()

    if not resume_text:
        raise HTTPException(
            400,
            "Upload an application resume first.",
        )

    try:
        fields = (
            llm_service.extract_autofill_fields(
                resume_text
            )
        )

    except Exception as exc:
        raise HTTPException(
            502,
            f"Autofill failed: {exc}",
        ) from exc

    # Only use account information as a fallback for empty
    # name/email fields.
    if not fields.get("email"):
        fields["email"] = (
            current_user.email
        )

    if (
        not fields.get("name")
        and current_user.full_name
    ):
        fields["name"] = (
            current_user.full_name
        )

    fields["skills"] = (
        fields.get("skills")
        or []
    )

    return fields


# ---------------------------------------------------------------------------
# APPLICATION TAILORING
# ---------------------------------------------------------------------------

@router.post(
    "/tailor",
    response_model=schemas.TailorResponse,
)
def tailor_application(
    payload: schemas.TailorRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    """
    Tailor an application using the resume supplied by Application Assistant.

    If resume_text is supplied by the frontend, it is completely independent
    from the Profile resume.
    """

    application_resume_text = (
        payload.resume_text.strip()
        if payload.resume_text
        else ""
    )

    if not application_resume_text:
        raise HTTPException(
            400,
            "Upload a resume in Application Assistant first.",
        )

    (
        title,
        company,
        description,
        job_skills,
    ) = _resolve_job(
        payload,
        db,
    )

    # ---------------------------------------------------------------
    # TARGET JOB SKILLS
    # ---------------------------------------------------------------

    if not job_skills:
        job_skills = (
            matching.extract_skills_from_text(
                description,
                _known_skills(db),
            )
        )

    # ---------------------------------------------------------------
    # IMPORTANT:
    #
    # Extract skills from THIS application resume.
    #
    # Do not use:
    #
    #     current_user.skills
    #
    # because those belong to the Profile/master resume.
    # ---------------------------------------------------------------

    resume_skills = (
        matching.extract_skills_from_text(
            application_resume_text,
            _known_skills(db),
        )
    )

    (
        score,
        matched,
        missing,
    ) = matching.compute_match(
        resume_skills,
        job_skills,
    )

    # ---------------------------------------------------------------
    # AI ANALYSIS
    # ---------------------------------------------------------------

    try:
        ai_output = (
            llm_service.generate_bullets_and_letter(
                resume_text=application_resume_text,
                job_description=description,
                matched_skills=matched,
                missing_skills=missing,
                job_title=title,
                company=company,
            )
        )

    except Exception as exc:
        raise HTTPException(
            502,
            f"AI tailoring failed: {exc}",
        ) from exc

    # ---------------------------------------------------------------
    # ACCEPTANCE REQUIREMENTS
    # ---------------------------------------------------------------

    gaps = (
        matching.ensure_minimum_gap_items(
            description,
            ai_output.get(
                "skill_gaps"
            )
            or missing,
            5,
        )
    )

    bullets = list(
        ai_output.get(
            "resume_bullet_suggestions"
        )
        or []
    )

    while len(bullets) < 5:
        gap = gaps[
            len(bullets)
            % len(gaps)
        ]

        bullets.append(
            (
                "Add a truthful example demonstrating "
                f"{gap}; include the action, context, "
                "and measurable result if available."
            )
        )

    letter = str(
        ai_output.get(
            "cover_letter"
        )
        or ""
    ).strip()

    word_count = len(
        re.findall(
            r"\b\w+[\w'’-]*\b",
            letter,
        )
    )

    # ---------------------------------------------------------------
    # TRACK JOB IF IT CAME FROM CLARIO
    # ---------------------------------------------------------------

    if payload.job_id is not None:
        tracked = (
            db.query(models.Application)
            .filter(
                models.Application.user_id
                == current_user.id,

                models.Application.job_id
                == payload.job_id,
            )
            .first()
        )

        if not tracked:
            tracked = models.Application(
                user_id=current_user.id,
                job_id=payload.job_id,
                status="Saved",
                status_history=[
                    {
                        "status": "Saved",
                        "changed_at": (
                            dt.datetime.utcnow()
                            .isoformat()
                        ),
                    }
                ],
            )

            db.add(
                tracked
            )

        tracked.cover_letter = (
            letter
        )

        tracked.match_score = (
            score
        )

        tracked.skill_gaps = (
            gaps
        )

        db.commit()

    return schemas.TailorResponse(
        skill_gaps=gaps,
        resume_bullet_suggestions=bullets[:8],
        cover_letter=letter,
        cover_letter_word_count=word_count,
        match_score=score,
    )