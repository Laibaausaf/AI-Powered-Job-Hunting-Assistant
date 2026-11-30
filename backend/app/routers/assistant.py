from typing import List, Literal, Optional

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
)

from pydantic import BaseModel

from app import models, auth
from app.services import (
    llm_service,
    resume_parser,
)


router = APIRouter(
    prefix="/assistant",
    tags=["assistant"],
)


# ---------------------------------------------------------------------------
# MODELS
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: Literal[
        "user",
        "assistant",
    ]

    content: str


class ChatRequest(BaseModel):
    history: List[
        ChatMessage
    ]

    attachment_name: Optional[str] = None

    attachment_text: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str


class AttachmentResponse(BaseModel):
    file_name: str

    text: str

    character_count: int


# ---------------------------------------------------------------------------
# FILE ATTACHMENT
# ---------------------------------------------------------------------------

@router.post(
    "/attachment",
    response_model=AttachmentResponse,
)
async def parse_attachment(
    file: UploadFile = File(...),

    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    """
    Parse a document for the Career Assistant.

    IMPORTANT:
    This does NOT save the document to the user's Profile.
    It does NOT replace current_user.resume_text.

    The parsed text is returned to the frontend and is only used
    in the current Career Assistant session.
    """

    filename = (
        file.filename
        or "attachment"
    )

    extension = (
        filename
        .lower()
        .rsplit(
            ".",
            1,
        )[-1]
        if "." in filename
        else ""
    )


    allowed_extensions = {
        "pdf",
        "docx",
        "txt",
    }


    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported file type. "
                "Please upload PDF, DOCX, or TXT."
            ),
        )


    try:
        text = await resume_parser.extract_text(
            file
        )

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Could not read attachment: {exc}"
            ),
        ) from exc


    text = (
        text
        or ""
    ).strip()


    if not text:
        raise HTTPException(
            status_code=400,
            detail=(
                "No readable text was found in this file."
            ),
        )


    # Keep prompts reasonably sized for the free API tier.
    #
    # The original document itself is not modified.
    # We simply limit the amount sent into the assistant.
    max_characters = 18000

    if len(text) > max_characters:
        text = text[
            :max_characters
        ]


    return AttachmentResponse(
        file_name=filename,
        text=text,
        character_count=len(text),
    )


# ---------------------------------------------------------------------------
# CHAT
# ---------------------------------------------------------------------------

@router.post(
    "/chat",
    response_model=ChatResponse,
)
def chat(
    payload: ChatRequest,

    current_user: models.User = Depends(
        auth.get_current_user
    ),
):
    if not payload.history:
        raise HTTPException(
            status_code=400,
            detail="history cannot be empty",
        )


    history = [
        message.model_dump()
        for message
        in payload.history
    ]


    # ---------------------------------------------------------------
    # ATTACH DOCUMENT CONTEXT
    # ---------------------------------------------------------------

    if (
        payload.attachment_text
        and payload.attachment_text.strip()
    ):
        attachment_name = (
            payload.attachment_name
            or "attached document"
        )

        document_context = f"""
The user has attached a document named:

{attachment_name}

DOCUMENT CONTENT
----------------
{payload.attachment_text[:18000]}
----------------

Use this document when answering the user's current question.

Important:
- Do not invent information that is not present in the document.
- If the document is a resume, do not invent employers, degrees,
  dates, skills, achievements, metrics, certifications, or experience.
- Clearly distinguish facts found in the attached document from
  general career advice.
"""


        # Add the document context to the most recent user message.
        #
        # This avoids requiring any changes to llm_service.chat_reply().
        for index in range(
            len(history) - 1,
            -1,
            -1,
        ):
            if (
                history[index].get("role")
                == "user"
            ):
                original_message = (
                    history[index]
                    .get(
                        "content",
                        "",
                    )
                )

                history[index]["content"] = (
                    f"{document_context}\n\n"
                    "USER QUESTION\n"
                    "-------------\n"
                    f"{original_message}"
                )

                break


    # ---------------------------------------------------------------
    # AI
    # ---------------------------------------------------------------

    try:
        reply = (
            llm_service.chat_reply(
                history,
                resume_text=(
                    current_user.resume_text
                ),
                skills=(
                    current_user.skills
                ),
            )
        )

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                f"Assistant chat failed: {exc}"
            ),
        ) from exc


    return ChatResponse(
        reply=reply
    )