import datetime as dt
from typing import Optional, List, Any

from pydantic import BaseModel, EmailStr, Field


# ---------------------------------------------------------------------------
# AUTH
# ---------------------------------------------------------------------------

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str]

    model_config = {
        "from_attributes": True
    }


class ProfileOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    has_resume: bool
    extracted_skills: List[str]


# ---------------------------------------------------------------------------
# MODULE A: JOBS
# ---------------------------------------------------------------------------

class JobOut(BaseModel):
    id: int
    title: str
    company: str
    location: str
    remote: str
    role_level: str
    salary_min: Optional[int]
    salary_max: Optional[int]
    description: str
    skills: Optional[List[str]]
    posted_date: dt.datetime
    source: str

    model_config = {
        "from_attributes": True
    }


class JobSearchResult(BaseModel):
    job: JobOut
    match_score: Optional[float] = None
    match_explanation: Optional[str] = None
    matching_skills: List[str] = []
    missing_skills: List[str] = []


# ---------------------------------------------------------------------------
# MODULE B: APPLICATION ASSISTANCE
# ---------------------------------------------------------------------------

class ApplicationResumeParseOut(BaseModel):
    """
    Resume parsed specifically for Application Assistant.

    This does NOT modify the user's Profile resume.
    """

    file_name: str
    resume_length_chars: int
    extracted_skills: List[str]
    resume_text: str


class ResumeAnalysisRequest(BaseModel):
    """
    Resume currently loaded inside Application Assistant.
    """

    resume_text: str = Field(
        min_length=1
    )


class ResumeAnalysisResponse(BaseModel):
    """
    Professional recruiter + ATS review.
    """

    overall_score: int

    ats_score: int

    professional_summary: str

    experience_level: str

    likely_roles: List[str]

    technical_skills: List[str]

    soft_skills: List[str]

    education: List[str]

    certifications: List[str]

    strengths: List[str]

    weaknesses: List[str]

    ats_issues: List[str]

    formatting_issues: List[str]

    missing_information: List[str]

    vague_bullets: List[str]

    recommendations: List[str]

    suggested_summary: str


class TailorRequest(BaseModel):
    job_id: Optional[int] = None

    job_description: Optional[str] = None

    job_title: Optional[str] = None

    company: Optional[str] = None

    # Separate resume used only for Application Assistant.
    resume_text: Optional[str] = None


class TailorResponse(BaseModel):
    skill_gaps: List[str]

    resume_bullet_suggestions: List[str]

    cover_letter: str

    cover_letter_word_count: int

    match_score: float


class ApplicationAutofillRequest(BaseModel):
    resume_text: str = Field(
        min_length=1
    )


class AutoFillOut(BaseModel):
    name: Optional[str]

    email: Optional[str]

    experience_summary: Optional[str]

    skills: List[str]


# ---------------------------------------------------------------------------
# MODULE C: INTERVIEW PREP
# ---------------------------------------------------------------------------

class InterviewGenRequest(BaseModel):
    job_id: Optional[int] = None

    job_description: Optional[str] = None

    num_questions: int = 8


class InterviewQuestion(BaseModel):
    category: str

    question: str

    answer_outline: List[str]


class InterviewSessionOut(BaseModel):
    id: int

    questions: List[InterviewQuestion]

    model_config = {
        "from_attributes": True
    }


class AnswerSubmit(BaseModel):
    session_id: int

    question_index: int

    answer_text: str = Field(
        min_length=1
    )


class AnswerFeedback(BaseModel):
    clarity: int

    structure: int

    relevance: int

    notes: str


class InterviewAnswerOut(BaseModel):
    question_index: int

    answer_text: str

    feedback: Optional[dict]

    model_config = {
        "from_attributes": True
    }


class InterviewSessionDetail(BaseModel):
    id: int

    questions: List[InterviewQuestion]

    answered_count: int

    answers: List[InterviewAnswerOut]


# ---------------------------------------------------------------------------
# MODULE D: APPLICATION TRACKER
# ---------------------------------------------------------------------------

class ApplicationCreate(BaseModel):
    job_id: int

    status: str = "Saved"


class ApplicationStatusUpdate(BaseModel):
    status: str

    follow_up_date: Optional[
        dt.datetime
    ] = None


class FollowUpUpdate(BaseModel):
    follow_up_date: Optional[
        dt.datetime
    ] = None


class ApplicationOut(BaseModel):
    id: int

    job: JobOut

    status: str

    follow_up_date: Optional[
        dt.datetime
    ]

    match_score: Optional[float]

    skill_gaps: Optional[
        List[str]
    ] = None

    cover_letter: Optional[str] = None

    created_at: dt.datetime

    updated_at: dt.datetime

    model_config = {
        "from_attributes": True
    }


# ---------------------------------------------------------------------------
# MODULE E: ANALYTICS
# ---------------------------------------------------------------------------

class VolumePoint(BaseModel):
    period: str

    applications: int


class AnalyticsOut(BaseModel):
    total_applications: int

    response_rate_pct: float

    avg_time_to_response_days: Optional[
        float
    ]

    status_breakdown: dict[
        str,
        int
    ]

    application_volume_trend: List[
        VolumePoint
    ]

    salary_benchmark: Optional[
        dict[str, Any]
    ] = None


# ---------------------------------------------------------------------------
# CAREER ASSISTANT
# ---------------------------------------------------------------------------

class AssistantMessage(BaseModel):
    role: str

    content: str


class AssistantChatRequest(BaseModel):
    history: List[
        AssistantMessage
    ]


class AssistantChatResponse(BaseModel):
    message: str