"""Centralized Groq integration for all required AI workflows."""

import json
import re
from typing import List, Dict, Any, Optional

from groq import Groq

from app.config import settings


_client: Optional[Groq] = None


def get_client() -> Groq:
    global _client

    if _client is None:
        if not settings.GROQ_API_KEY:
            raise RuntimeError(
                "GROQ_API_KEY is not set in backend/.env"
            )

        _client = Groq(
            api_key=settings.GROQ_API_KEY
        )

    return _client


def _call(
    system: str,
    user: str,
    max_tokens: int = 1600,
) -> str:
    """
    Shared Groq call used by structured AI workflows.

    GPT-OSS can spend completion tokens on reasoning, so we use
    low reasoning effort and max_completion_tokens.
    """

    client = get_client()

    resp = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        max_completion_tokens=max_tokens,
        reasoning_effort="low",
        messages=[
            {
                "role": "system",
                "content": system,
            },
            {
                "role": "user",
                "content": user,
            },
        ],
    )

    content = (
        resp.choices[0].message.content
        or ""
    ).strip()

    if not content:
        raise RuntimeError(
            "Groq returned an empty response."
        )

    return content


def chat_reply(
    history: List[Dict[str, str]],
    resume_text: Optional[str] = None,
    skills: Optional[List[str]] = None,
) -> str:
    """
    General-purpose career coaching chat.

    history is a list of:
    {
        "role": "user" | "assistant",
        "content": "..."
    }
    """

    client = get_client()

    context = ""

    if resume_text:
        context += (
            "\nThe user's resume "
            "(for context, do not repeat it back verbatim):\n"
            f"{resume_text[:3000]}\n"
        )

    if skills:
        context += (
            "\nKnown skills: "
            f"{', '.join(skills)}\n"
        )

    system = (
        "You are Clario's career coaching assistant inside a "
        "job-hunting app. "
        "Give concise, practical, encouraging advice on resumes, "
        "interviews, job search strategy, salary negotiation, "
        "and career questions. "
        "Never invent employers, education, skills, projects, "
        "certifications, achievements, dates, or experience. "
        "Keep replies under about 150 words unless the user asks "
        "for something long-form like a full message draft."
        + context
    )

    messages = [
        {
            "role": message["role"],
            "content": message["content"],
        }
        for message in history[-12:]
    ]

    resp = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        max_completion_tokens=900,
        reasoning_effort="low",
        messages=[
            {
                "role": "system",
                "content": system,
            }
        ] + messages,
    )

    content = (
        resp.choices[0].message.content
        or ""
    ).strip()

    if not content:
        raise RuntimeError(
            "Groq returned an empty chat response."
        )

    return content


def _extract_json(
    text: str,
) -> Any:
    """
    Extract JSON from a model response.

    Handles:
    - plain JSON
    - ```json fenced JSON
    - explanatory text before/after JSON
    """

    if not text or not text.strip():
        raise ValueError(
            "LLM returned an empty response instead of JSON."
        )

    cleaned = text.strip()

    cleaned = re.sub(
        r"^```(?:json)?\s*",
        "",
        cleaned,
        flags=re.IGNORECASE,
    )

    cleaned = re.sub(
        r"\s*```$",
        "",
        cleaned,
    )

    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)

    except json.JSONDecodeError:
        pass

    object_start = cleaned.find("{")
    object_end = cleaned.rfind("}")

    if (
        object_start != -1
        and object_end != -1
        and object_end > object_start
    ):
        candidate = cleaned[
            object_start:object_end + 1
        ]

        try:
            return json.loads(candidate)

        except json.JSONDecodeError:
            pass

    array_start = cleaned.find("[")
    array_end = cleaned.rfind("]")

    if (
        array_start != -1
        and array_end != -1
        and array_end > array_start
    ):
        candidate = cleaned[
            array_start:array_end + 1
        ]

        try:
            return json.loads(candidate)

        except json.JSONDecodeError:
            pass

    preview = cleaned[:300]

    raise ValueError(
        "LLM did not return valid JSON. "
        f"Response started with: {preview!r}"
    )


def _word_count(
    text: str,
) -> int:
    return len(
        re.findall(
            r"\b\w+[\w'’-]*\b",
            text,
        )
    )


def generate_bullets_and_letter(
    resume_text: str,
    job_description: str,
    matched_skills: List[str],
    missing_skills: List[str],
    job_title: str,
    company: str,
) -> Dict[str, Any]:

    system = (
        "You are a precise career coach. "
        "Never invent experience the candidate did not provide. "
        "Return ONLY valid JSON with no markdown fences."
    )

    prompt = f"""
RESUME
---
{resume_text[:5000]}
---

JOB
Title: {job_title}
Company: {company}

JOB DESCRIPTION
---
{job_description[:4000]}
---

Matched skills:
{matched_skills}

Known gaps:
{missing_skills}

Return exactly this JSON shape:

{{
  "skill_gaps": ["..."],
  "resume_bullet_suggestions": ["..."],
  "cover_letter": "..."
}}

Rules:

1. skill_gaps must contain AT LEAST 5 distinct keyword, skill,
   or evidence gaps grounded in the job description.

2. resume_bullet_suggestions must contain AT LEAST 5 tailored
   suggestions.

3. Phrase bullet suggestions as suggested rewrites.

4. NEVER fabricate metrics, employers, projects, responsibilities,
   education, skills, achievements, certifications, or experience.

5. If a useful metric is unknown, use a placeholder such as
   "[X%]", "[N users]", or "[X projects]".

6. cover_letter must contain 250-400 words.

7. The cover letter must explicitly name:
   - {job_title}
   - {company}

8. The cover letter must reference at least 2-3 qualifications
   actually present in the resume.

9. The cover letter must reference at least 3 details specific
   to the supplied job description.

Return JSON only.
"""

    data = _extract_json(
        _call(
            system,
            prompt,
            max_tokens=2200,
        )
    )

    gaps = list(
        data.get("skill_gaps")
        or []
    )

    bullets = list(
        data.get(
            "resume_bullet_suggestions"
        )
        or []
    )

    letter = str(
        data.get("cover_letter")
        or ""
    ).strip()

    if (
        len(gaps) < 5
        or len(bullets) < 5
        or not 250 <= _word_count(letter) <= 400
    ):
        repair = f"""
The previous JSON did not meet the required acceptance criteria.

Previous output:

{json.dumps(data)[:7000]}

Return corrected JSON with exactly these keys:

{{
  "skill_gaps": [],
  "resume_bullet_suggestions": [],
  "cover_letter": ""
}}

STRICT REQUIREMENTS:

- At least 5 distinct skill_gaps grounded in the job description.
- At least 5 resume_bullet_suggestions grounded in the resume
  and job description.
- Do not fabricate achievements or experience.
- The cover letter must be between 250 and 400 words.
- The cover letter must name {job_title} and {company}.
- Include 2-3 qualifications actually found in the resume.
- Include at least 3 details specific to the job description.

RESUME
---
{resume_text[:3500]}
---

JOB DESCRIPTION
---
{job_description[:3000]}
---

Return JSON only.
"""

        data = _extract_json(
            _call(
                system,
                repair,
                max_tokens=2400,
            )
        )

    data.setdefault(
        "skill_gaps",
        [],
    )

    data.setdefault(
        "resume_bullet_suggestions",
        [],
    )

    data.setdefault(
        "cover_letter",
        "",
    )

    return data


def extract_autofill_fields(
    resume_text: str,
) -> Dict[str, Any]:

    system = (
        "Extract only facts present in the resume. "
        "Return ONLY valid JSON. "
        "Never invent missing information."
    )

    user = f"""
RESUME
---
{resume_text[:5000]}
---

Return exactly:

{{
  "name": null,
  "email": null,
  "experience_summary": null,
  "skills": []
}}

Replace values only when they are supported by the resume.

Rules:

- Do not infer a name that is not present.
- Do not infer an email that is not present.
- Do not invent experience.
- Do not invent skills.
- Keep experience_summary concise.

Return JSON only.
"""

    return _extract_json(
        _call(
            system,
            user,
            max_tokens=900,
        )
    )


def _questions_valid(
    items: Any,
    required: int,
) -> bool:

    if (
        not isinstance(items, list)
        or len(items) < required
    ):
        return False

    categories = [
        str(
            question.get(
                "category",
                "",
            )
        )
        for question in items
        if isinstance(
            question,
            dict,
        )
    ]

    return all(
        categories.count(category) >= 2
        for category in (
            "behavioral",
            "technical",
            "culture_fit",
        )
    )


def generate_interview_questions(
    job_description: str,
    num_questions: int = 8,
) -> List[Dict[str, Any]]:

    required = max(
        8,
        min(
            int(
                num_questions
                or 8
            ),
            12,
        ),
    )

    system = (
        "You are an interview coach. "
        "Return ONLY a valid JSON array."
    )

    prompt = f"""
JOB DESCRIPTION
---
{job_description[:4000]}
---

Generate exactly {required} role-specific interview questions.

Use ONLY these category values:

- "behavioral"
- "technical"
- "culture_fit"

Requirements:

1. Include at least 2 questions in EACH category.

2. Questions must change when the job description changes.

3. Each item must use this shape:

{{
  "category": "behavioral",
  "question": "...",
  "answer_outline": [
    "...",
    "...",
    "..."
  ]
}}

4. Behavioral answer outlines should guide the candidate toward STAR.

5. Technical and culture-fit questions should reference technologies,
   responsibilities, or context from the supplied job description
   where possible.

Return a JSON array only.
"""

    items = _extract_json(
        _call(
            system,
            prompt,
            max_tokens=2200,
        )
    )

    if not _questions_valid(
        items,
        required,
    ):
        repair = f"""
Regenerate the interview set because the previous response
failed validation.

Return exactly {required} JSON items.

Requirements:

- At least 2 behavioral questions.
- At least 2 technical questions.
- At least 2 culture_fit questions.
- Every question must have 3-5 answer_outline items.
- Questions must be based on this job description.

JOB DESCRIPTION
---
{job_description[:4000]}
---

Return ONLY a JSON array.
"""

        items = _extract_json(
            _call(
                system,
                repair,
                max_tokens=2200,
            )
        )

    valid = [
        question
        for question in (
            items
            if isinstance(
                items,
                list,
            )
            else []
        )
        if (
            isinstance(
                question,
                dict,
            )
            and question.get(
                "question"
            )
        )
    ]

    context = re.sub(
        r"\s+",
        " ",
        job_description,
    ).strip()[:180]

    if not context:
        context = (
            "the target role"
        )

    fallback = {
        "behavioral": [
            (
                "Tell me about a time you handled a challenge "
                f"similar to this role context: {context}"
            ),
            (
                "Describe a cross-functional situation that "
                "prepared you for responsibilities such as: "
                f"{context}"
            ),
        ],

        "technical": [
            (
                "How would you approach the technical "
                "responsibilities described here: "
                f"{context}"
            ),
            (
                "What trade-offs would you consider when "
                "delivering work for a role described as: "
                f"{context}"
            ),
        ],

        "culture_fit": [
            (
                "What interests you about a team working on "
                f"responsibilities like: {context}"
            ),
            (
                "What working environment helps you contribute "
                "effectively to a role described as: "
                f"{context}"
            ),
        ],
    }

    for category in (
        "behavioral",
        "technical",
        "culture_fit",
    ):

        count = sum(
            1
            for question in valid
            if question.get(
                "category"
            ) == category
        )

        while count < 2:
            text = (
                fallback[
                    category
                ][count]
            )

            valid.append(
                {
                    "category":
                        category,

                    "question":
                        text,

                    "answer_outline": [
                        "Give a concrete example or decision",
                        "Connect the example directly to the role",
                        "Explain the outcome and what you learned",
                    ],
                }
            )

            count += 1

    cycle = [
        "behavioral",
        "technical",
        "culture_fit",
    ]

    extra_index = 0

    while len(valid) < required:

        category = (
            cycle[
                extra_index
                % len(cycle)
            ]
        )

        valid.append(
            {
                "category":
                    category,

                "question":
                    (
                        "Based on this role description, what "
                        "would strong performance look like in "
                        "your first months? "
                        f"Context: {context}"
                    ),

                "answer_outline": [
                    "Priorities",
                    "Relevant evidence",
                    "Collaboration",
                    "Measurable outcomes",
                ],
            }
        )

        extra_index += 1

    return valid[:required]


def evaluate_answer(
    question: str,
    answer_text: str,
    answer_outline: List[str],
) -> Dict[str, Any]:

    system = (
        "You are a constructive interview coach. "
        "Return ONLY valid JSON."
    )

    user = f"""
QUESTION
{question}

STRONG-ANSWER CHECKLIST
{answer_outline}

CANDIDATE ANSWER
---
{answer_text[:2500]}
---

Return exactly:

{{
  "clarity": 1,
  "structure": 1,
  "relevance": 1,
  "notes": ""
}}

Rules:

- clarity must be an integer from 1-5.
- structure must be an integer from 1-5.
- relevance must be an integer from 1-5.
- notes must contain 2-4 specific sentences.
- Reference what the candidate actually said.
- Do not invent content.

Return JSON only.
"""

    data = _extract_json(
        _call(
            system,
            user,
            max_tokens=750,
        )
    )

    for key in (
        "clarity",
        "structure",
        "relevance",
    ):
        try:
            score = int(
                data.get(
                    key,
                    1,
                )
            )
        except (
            TypeError,
            ValueError,
        ):
            score = 1

        data[key] = max(
            1,
            min(
                5,
                score,
            ),
        )

    data.setdefault(
        "notes",
        "",
    )

    return data


def analyze_resume(
    resume_text: str,
) -> Dict[str, Any]:
    """
    Perform a professional recruiter + ATS analysis.

    This analysis must not fabricate candidate information.
    """

    if (
        not resume_text
        or not resume_text.strip()
    ):
        raise ValueError(
            "Resume text is empty."
        )

    system = """
You are Clario's senior resume analyst, professional recruiter,
ATS specialist, resume formatter, and career mentor.

Your job is to perform a detailed professional review of the
candidate's resume.

STRICT TRUTHFULNESS RULES:

1. ONLY use facts explicitly present in the resume.

2. NEVER invent employers, jobs, projects, education,
   certifications, dates, skills, achievements,
   responsibilities, numbers, or metrics.

3. NEVER assume years of experience unless the resume provides
   enough dated information to support it.

4. If information is missing, say that it is missing.

5. If recommending a quantified achievement and the resume has
   no number, use placeholders such as:
   [X%], [N users], or [X projects].

6. Recommendations must improve presentation of existing facts,
   not create fake experience.

7. Distinguish clearly between what the resume currently says
   and what you recommend changing.

8. Extracted resume text does not reliably preserve visual
   formatting. Do not claim that you observed fonts, colors,
   margins, columns, graphics, or visual alignment.

Return ONLY valid JSON.
Do not use markdown fences.
"""

    prompt = f"""
Analyze this resume:

---------------- RESUME ----------------

{resume_text[:12000]}

----------------------------------------

Evaluate the WHOLE resume, not only technical skills.

Return EXACTLY this JSON structure:

{{
  "overall_score": 0,
  "ats_score": 0,
  "professional_summary": "",
  "experience_level": "",
  "likely_roles": [],
  "technical_skills": [],
  "soft_skills": [],
  "education": [],
  "certifications": [],
  "strengths": [],
  "weaknesses": [],
  "ats_issues": [],
  "formatting_issues": [],
  "missing_information": [],
  "vague_bullets": [],
  "recommendations": [],
  "suggested_summary": ""
}}

FIELD REQUIREMENTS

overall_score:
Integer from 0-100 representing overall resume quality.

ats_score:
Integer from 0-100 representing ATS readiness.

professional_summary:
Write 2-4 sentences describing the candidate based ONLY on
information actually present in the resume.

experience_level:
Use exactly one of:

"Student"
"Entry Level"
"Junior"
"Mid Level"
"Senior"
"Executive"
"Unclear"

Do not infer a higher level than the evidence supports.

likely_roles:
Return 3-6 job titles that appear appropriate based on demonstrated
experience, projects, education, and skills.

technical_skills:
Return technical skills explicitly supported by the resume.

soft_skills:
Return only soft skills supported by actual resume evidence.
Do not make generic assumptions.

education:
Summarize education entries actually present.

certifications:
Return only certifications actually present.
Return [] if there are none.

strengths:
Return at least 3 useful strengths when supported by the resume.

weaknesses:
Return at least 3 specific weaknesses or improvement areas.
Focus on resume quality rather than insulting the candidate.

ats_issues:
Identify specific ATS problems that can reasonably be determined
from the extracted resume text.

Examples include:

- weak section naming
- poor keyword coverage
- unclear dates
- weak action verbs
- missing measurable impact
- inconsistent terminology
- insufficient role-specific language

Do not claim visual ATS issues that cannot be seen in extracted text.

formatting_issues:
Identify observable text-structure problems involving:

- organization
- section structure
- consistency
- bullet quality
- information hierarchy
- readability of extracted content

Do NOT claim that you observed fonts, colors, margins, columns,
graphics, or visual alignment.

missing_information:
Identify useful professional information that appears absent.

Examples can include:

- portfolio
- GitHub
- LinkedIn
- location
- project details
- measurable outcomes
- dates

Only include items that would reasonably benefit this candidate.

vague_bullets:
Identify weak or vague statements from the resume.

Keep any quoted resume wording short.

Explain why each identified statement is weak.

recommendations:
Return at least 5 specific and actionable improvements.

Prioritize the highest-impact improvements.

Do not recommend inventing experience.

suggested_summary:
Write an improved 2-4 sentence professional summary using ONLY
facts already present in the resume.

Never fabricate information.

Return JSON only.
"""

    data = _extract_json(
        _call(
            system,
            prompt,
            max_tokens=3200,
        )
    )

    try:
        overall_score = int(
            data.get(
                "overall_score",
                0,
            )
        )

    except (
        TypeError,
        ValueError,
    ):
        overall_score = 0

    try:
        ats_score = int(
            data.get(
                "ats_score",
                0,
            )
        )

    except (
        TypeError,
        ValueError,
    ):
        ats_score = 0

    data["overall_score"] = max(
        0,
        min(
            100,
            overall_score,
        ),
    )

    data["ats_score"] = max(
        0,
        min(
            100,
            ats_score,
        ),
    )

    list_fields = [
        "likely_roles",
        "technical_skills",
        "soft_skills",
        "education",
        "certifications",
        "strengths",
        "weaknesses",
        "ats_issues",
        "formatting_issues",
        "missing_information",
        "vague_bullets",
        "recommendations",
    ]

    for field in list_fields:
        value = data.get(
            field
        )

        if not isinstance(
            value,
            list,
        ):
            data[field] = []

        else:
            data[field] = [
                str(item).strip()
                for item in value
                if str(item).strip()
            ]

    string_fields = [
        "professional_summary",
        "experience_level",
        "suggested_summary",
    ]

    for field in string_fields:
        value = data.get(
            field
        )

        if value is None:
            data[field] = ""

        elif not isinstance(
            value,
            str,
        ):
            data[field] = str(
                value
            )

        else:
            data[field] = (
                value.strip()
            )

    allowed_levels = {
        "Student",
        "Entry Level",
        "Junior",
        "Mid Level",
        "Senior",
        "Executive",
        "Unclear",
    }

    if (
        data["experience_level"]
        not in allowed_levels
    ):
        data[
            "experience_level"
        ] = "Unclear"

    return data