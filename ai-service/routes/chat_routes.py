from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from utils.llm_client import generate_ai_response

router = APIRouter(
    prefix="/api/chat",
    tags=["Career Assistant"]
)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class CareerChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)
    profile: dict[str, object] = Field(default_factory=dict)


@router.post("/career")
def career_chat(data: CareerChatRequest):
    if data.messages[-1].role != "user":
        raise HTTPException(
            status_code=400,
            detail="The last message must be from the user"
        )

    conversation = "\n".join(
        f"{message.role}: {message.content}"
        for message in data.messages
    )
    system_prompt = """
    You are CareerAI, a helpful career coach and job-search assistant.
    Give clear, practical, honest guidance about careers, resumes, skills,
    applications, and interview preparation. Use the candidate profile only
    when it is relevant. Never claim to have applied for a job or found a
    live vacancy. Return valid JSON with one string field named "reply".
    """
    user_prompt = f"""
    Candidate profile:
    {data.profile}

    Conversation:
    {conversation}

    Reply to the latest user message. Keep the answer concise and actionable.
    """

    try:
        result = generate_ai_response(system_prompt, user_prompt)
        reply = result.get("reply")
        if not isinstance(reply, str) or not reply.strip():
            raise ValueError("AI returned an empty chat response")

        return {"success": True, "reply": reply.strip()}
    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Career assistant unavailable: {error}"
        ) from error
