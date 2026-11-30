import datetime as dt
import re
from typing import Optional, List

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app import models, schemas, auth
from app.services import matching


router = APIRouter(prefix="/jobs", tags=["jobs"])


# ---------------------------------------------------------------------------
# SEARCH CONFIGURATION
# ---------------------------------------------------------------------------

# These words are too generic to decide which type of job the user wants.
# For example, "developer" should not make "frontend developer" match
# "backend developer".
GENERIC_ROLE_WORDS = {
    "developer",
    "engineer",
    "engineering",
    "specialist",
    "associate",
    "intern",
    "internship",
    "junior",
    "senior",
    "entry",
    "level",
    "graduate",
    "remote",
    "job",
    "jobs",
    "role",
    "roles",
}


# Role families and the job-title phrases that belong to them.
#
# IMPORTANT:
# These aliases are used mainly against JOB TITLES, not descriptions.
# This prevents a backend job whose description happens to mention React
# from showing up when the user searches for "frontend developer".
ROLE_ALIASES = {
    "frontend": [
        "frontend",
        "front end",
        "front-end",
        "frontend developer",
        "frontend engineer",
        "front end developer",
        "front-end developer",
        "front end engineer",
        "front-end engineer",
        "react developer",
        "react engineer",
        "angular developer",
        "vue developer",
        "ui developer",
        "ui engineer",
        "javascript developer",
        "typescript developer",
    ],

    "backend": [
        "backend",
        "back end",
        "back-end",
        "backend developer",
        "backend engineer",
        "back end developer",
        "back-end developer",
        "api developer",
        "api engineer",
        "python developer",
        "java developer",
        "node developer",
        "node.js developer",
        ".net developer",
    ],

    "fullstack": [
        "full stack",
        "full-stack",
        "fullstack",
        "full stack developer",
        "full-stack developer",
        "fullstack developer",
        "full stack engineer",
        "full-stack engineer",
    ],

    "mobile": [
        "mobile developer",
        "mobile engineer",
        "android developer",
        "android engineer",
        "ios developer",
        "ios engineer",
        "flutter developer",
        "flutter engineer",
        "react native developer",
        "react native engineer",
    ],

    "data_analyst": [
        "data analyst",
        "business intelligence analyst",
        "bi analyst",
        "analytics analyst",
        "product analyst",
        "marketing analyst",
        "reporting analyst",
    ],

    "data_science": [
        "data scientist",
        "machine learning engineer",
        "machine learning",
        "ml engineer",
        "ai engineer",
        "artificial intelligence engineer",
        "nlp engineer",
        "computer vision engineer",
    ],

    "data_engineering": [
        "data engineer",
        "analytics engineer",
        "etl developer",
        "etl engineer",
    ],

    "devops": [
        "devops",
        "devops engineer",
        "site reliability engineer",
        "site reliability",
        "sre",
        "cloud engineer",
        "platform engineer",
    ],

    "security": [
        "cybersecurity",
        "cyber security",
        "security engineer",
        "security analyst",
        "cybersecurity analyst",
        "soc analyst",
    ],

    "qa": [
        "qa engineer",
        "qa analyst",
        "quality assurance",
        "test engineer",
        "software tester",
        "automation tester",
        "automation engineer",
    ],

    "product": [
        "product manager",
        "associate product manager",
        "product owner",
    ],

    "design": [
        "ux designer",
        "ui designer",
        "ux/ui designer",
        "product designer",
    ],
}


# ---------------------------------------------------------------------------
# QUERY HELPERS
# ---------------------------------------------------------------------------

def _normalize_text(value: str) -> str:
    """
    Normalize text for easier matching.
    """

    return re.sub(
        r"\s+",
        " ",
        (value or "").lower().strip(),
    )


def _query_terms(query: str) -> list[str]:
    """
    Extract meaningful free-text terms from the user's query.

    Words that represent filters or generic job terminology are removed
    because they should not cause unrelated job types to match.

    Example:

        "remote frontend developer internship"

    becomes approximately:

        ["frontend"]
    """

    stop = {
        "jobs",
        "job",
        "roles",
        "role",
        "using",
        "with",
        "and",
        "the",
        "for",
        "this",
        "that",
        "looking",
        "find",
        "show",
        "me",
        "position",
        "positions",
        "opportunity",
        "opportunities",
        "remote",
        "onsite",
        "on-site",
        "hybrid",
        "intern",
        "internship",
        "junior",
        "graduate",
        "entry",
        "entry-level",
        "level",
    }

    raw = re.findall(
        r"[a-zA-Z0-9.+#-]+",
        query.lower(),
    )

    terms = []

    for term in raw:
        if term in stop:
            continue

        if len(term) <= 2 and term not in {
            "ai",
            "ml",
            "qa",
            "ui",
            "ux",
            "bi",
            "c#",
            "c++",
        }:
            continue

        terms.append(term)

    return list(dict.fromkeys(terms))


def _alias_is_in_text(alias: str, text: str) -> bool:
    """
    Test whether a role alias appears in text.

    Word boundaries are used where possible so aliases such as "react"
    do not accidentally match an unrelated longer word.
    """

    alias = _normalize_text(alias)
    text = _normalize_text(text)

    if not alias or not text:
        return False

    # For aliases containing punctuation, ordinary substring matching
    # is safer than a word-boundary regex.
    if any(char in alias for char in ".+#/-"):
        return alias in text

    pattern = rf"(?<!\w){re.escape(alias)}(?!\w)"

    return bool(
        re.search(
            pattern,
            text,
            flags=re.IGNORECASE,
        )
    )


def _detect_role_intents(query: str) -> list[str]:
    """
    Detect the user's intended role family.

    This is the key fix for queries such as:

        frontend developer

    Previously, the word "developer" was enough for Backend Developer,
    Mobile Developer and Full Stack Developer to pass the search.

    We now identify the role-specific meaning first.
    """

    normalized = _normalize_text(query)

    if not normalized:
        return []

    # Special cases should win over broader technology matches.
    #
    # For example:
    # "React Native Developer" is mobile, not ordinary frontend.
    special_cases = {
        "mobile": [
            "react native",
            "flutter",
            "android",
            "ios developer",
            "ios engineer",
        ],

        "fullstack": [
            "full stack",
            "full-stack",
            "fullstack",
        ],

        "data_analyst": [
            "data analyst",
            "business intelligence",
            "bi analyst",
            "analytics analyst",
        ],

        "data_science": [
            "data scientist",
            "machine learning",
            "ml engineer",
            "ai engineer",
            "nlp engineer",
            "computer vision",
        ],

        "data_engineering": [
            "data engineer",
            "analytics engineer",
            "etl developer",
            "etl engineer",
        ],
    }

    for role, aliases in special_cases.items():
        if any(
            _alias_is_in_text(alias, normalized)
            for alias in aliases
        ):
            return [role]

    detected = []

    for role, aliases in ROLE_ALIASES.items():
        if any(
            _alias_is_in_text(alias, normalized)
            for alias in aliases
        ):
            detected.append(role)

    # Remove duplicate values while preserving order.
    return list(dict.fromkeys(detected))


def _role_title_conditions(
    role_intents: list[str],
):
    """
    Build SQL conditions that require the ROLE to appear in the title.

    We deliberately do NOT search descriptions here.

    A backend position might mention React in its description, but that
    should not make it a frontend job.
    """

    conditions = []

    for role in role_intents:
        aliases = ROLE_ALIASES.get(
            role,
            [],
        )

        for alias in aliases:
            conditions.append(
                models.Job.title.ilike(
                    f"%{alias}%"
                )
            )

    return conditions


# ---------------------------------------------------------------------------
# SEARCH ENDPOINT
# ---------------------------------------------------------------------------

@router.get(
    "/search",
    response_model=List[schemas.JobSearchResult],
)
def search_jobs(
    query: str = Query(
        ...,
        min_length=1,
    ),
    location: Optional[str] = None,
    remote_only: Optional[bool] = None,
    role_level: Optional[str] = None,
    salary_min: Optional[int] = None,
    posted_after_days: Optional[int] = Query(
        None,
        ge=0,
        le=365,
    ),
    limit: int = Query(
        20,
        ge=1,
        le=100,
    ),
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(
        auth.get_current_user_optional
    ),
):
    q = db.query(models.Job)

    query_lower = _normalize_text(query)

    # ------------------------------------------------------------------
    # STRUCTURED FILTERS
    # ------------------------------------------------------------------

    # Remote filter can come from either the UI or natural-language query.
    if (
        remote_only is True
        or "remote" in query_lower
    ):
        q = q.filter(
            models.Job.remote == "yes"
        )

    if location:
        q = q.filter(
            models.Job.location.ilike(
                f"%{location.strip()}%"
            )
        )

    # Explicit UI role-level filter takes priority.
    if role_level:
        normalized_level = role_level.strip().lower()

        q = q.filter(
            models.Job.role_level == normalized_level
        )

    # Otherwise understand level hints from natural-language query.
    elif any(
        phrase in query_lower
        for phrase in (
            "entry-level",
            "entry level",
            "junior",
            "graduate",
        )
    ):
        q = q.filter(
            models.Job.role_level.in_(
                [
                    "entry",
                    "intern",
                ]
            )
        )

    elif any(
        phrase in query_lower
        for phrase in (
            "intern",
            "internship",
        )
    ):
        q = q.filter(
            models.Job.role_level == "intern"
        )

    if salary_min is not None:
        q = q.filter(
            models.Job.salary_max >= salary_min
        )

    if posted_after_days is not None:
        cutoff = (
            dt.datetime.utcnow()
            - dt.timedelta(
                days=posted_after_days
            )
        )

        q = q.filter(
            models.Job.posted_date >= cutoff
        )

    elif "this month" in query_lower:
        cutoff = (
            dt.datetime.utcnow()
            - dt.timedelta(
                days=30
            )
        )

        q = q.filter(
            models.Job.posted_date >= cutoff
        )

    # ------------------------------------------------------------------
    # ROLE-AWARE SEARCH
    # ------------------------------------------------------------------

    terms = _query_terms(query)

    role_intents = _detect_role_intents(
        query
    )

    # If we understand the role, filter primarily by JOB TITLE.
    #
    # Example:
    # frontend developer
    #
    # This prevents:
    # Backend Developer
    # Mobile Developer
    # etc.
    if role_intents:
        role_conditions = _role_title_conditions(
            role_intents
        )

        if role_conditions:
            q = q.filter(
                or_(
                    *role_conditions
                )
            )

    # If there is no recognized role family, fall back to normal
    # keyword searching.
    elif terms:
        meaningful_terms = [
            term
            for term in terms
            if term not in GENERIC_ROLE_WORDS
        ]

        terms_to_use = (
            meaningful_terms
            if meaningful_terms
            else terms
        )

        conditions = []

        for term in terms_to_use:
            conditions.extend(
                [
                    models.Job.title.ilike(
                        f"%{term}%"
                    ),

                    models.Job.description.ilike(
                        f"%{term}%"
                    ),
                ]
            )

        if conditions:
            q = q.filter(
                or_(
                    *conditions
                )
            )

    # Pull enough candidates for ranking while keeping the query fast.
    candidates = (
        q.order_by(
            models.Job.posted_date.desc()
        )
        .limit(200)
        .all()
    )

    # ------------------------------------------------------------------
    # RELEVANCE RANKING
    # ------------------------------------------------------------------

    def relevance(
        job: models.Job,
    ) -> tuple[int, float, dt.datetime]:
        title_lower = _normalize_text(
            job.title
        )

        description_lower = _normalize_text(
            job.description or ""
        )

        skills_text = " ".join(
            job.skills or []
        ).lower()

        complete_text = (
            f"{title_lower} "
            f"{description_lower} "
            f"{skills_text}"
        )

        relevance_score = 0

        # --------------------------------------------------------------
        # 1. Exact query/title relationship
        # --------------------------------------------------------------

        clean_query = _normalize_text(
            query
        )

        if clean_query == title_lower:
            relevance_score += 50

        elif (
            clean_query
            and clean_query in title_lower
        ):
            relevance_score += 30

        # --------------------------------------------------------------
        # 2. Role-family title match
        # --------------------------------------------------------------

        for role in role_intents:
            aliases = ROLE_ALIASES.get(
                role,
                [],
            )

            matched_role = False

            for alias in aliases:
                if _alias_is_in_text(
                    alias,
                    title_lower,
                ):
                    relevance_score += 25
                    matched_role = True
                    break

            if matched_role:
                continue

        # --------------------------------------------------------------
        # 3. Individual keyword relevance
        # --------------------------------------------------------------

        for term in terms:
            term_lower = term.lower()

            # Generic words such as "developer" are intentionally weak.
            if term_lower in GENERIC_ROLE_WORDS:
                if term_lower in title_lower:
                    relevance_score += 1

                continue

            # Strong title match.
            if term_lower in title_lower:
                relevance_score += 8

            # Skill match.
            elif term_lower in skills_text:
                relevance_score += 5

            # Description is useful, but weaker than title/skills.
            elif term_lower in description_lower:
                relevance_score += 2

        # --------------------------------------------------------------
        # 4. User resume personalization
        # --------------------------------------------------------------

        skill_match = 0.0

        if (
            current_user
            and current_user.skills
        ):
            skill_match = matching.compute_match(
                current_user.skills,
                job.skills or [],
            )[0]

        return (
            relevance_score,
            skill_match,
            job.posted_date,
        )

    candidates.sort(
        key=relevance,
        reverse=True,
    )

    # ------------------------------------------------------------------
    # RESPONSE
    # ------------------------------------------------------------------

    results = []

    for job in candidates[:limit]:
        score = None
        matched: list[str] = []
        missing: list[str] = []
        explanation = None

        if (
            current_user
            and current_user.skills
        ):
            (
                score,
                matched,
                missing,
            ) = matching.compute_match(
                current_user.skills,
                job.skills or [],
            )

            explanation = (
                matching.build_match_explanation(
                    matched,
                    missing,
                )
            )

        results.append(
            schemas.JobSearchResult(
                job=schemas.JobOut.model_validate(
                    job
                ),
                match_score=score,
                match_explanation=explanation,
                matching_skills=matched,
                missing_skills=missing,
            )
        )

    return results


# ---------------------------------------------------------------------------
# SINGLE JOB
# ---------------------------------------------------------------------------

@router.get(
    "/{job_id}",
    response_model=schemas.JobOut,
)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
):
    job = (
        db.query(models.Job)
        .filter(
            models.Job.id == job_id
        )
        .first()
    )

    if not job:
        raise HTTPException(
            404,
            "Job not found",
        )

    return job