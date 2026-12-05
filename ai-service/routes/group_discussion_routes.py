from typing import Any, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.group_discussion import (
    evaluate_discussion,
    generate_discussion,
    generate_participant_turn
)

router = APIRouter(
    prefix="/api/group-discussion",
    tags=["AI Group Discussion"]
)


class TopicRequest(BaseModel):
    category: Literal["general", "technology", "workplace", "current affairs"] = "general"
    difficulty: Literal["beginner", "intermediate", "advanced"] = "intermediate"


class TurnRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=240)
    context: str = Field(max_length=600)
    participants: list[dict[str, Any]] = Field(min_length=3, max_length=3)
    transcript: list[dict[str, Any]] = Field(max_length=80)


class EvaluationRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=240)
    context: str = Field(max_length=600)
    transcript: list[dict[str, Any]] = Field(min_length=1, max_length=120)
    participation: dict[str, int] = Field(default_factory=dict)


@router.post("/topic")
def create_topic(data: TopicRequest):
    try:
        return {"success": True, **generate_discussion(data.category, data.difficulty)}
    except Exception as error:
        raise HTTPException(status_code=502, detail="Unable to generate a discussion topic") from error


@router.post("/turn")
def create_participant_turn(data: TurnRequest):
    try:
        turn = generate_participant_turn(
            data.topic,
            data.context,
            data.participants,
            data.transcript
        )
        return {"success": True, **turn}
    except Exception as error:
        raise HTTPException(status_code=502, detail="Unable to generate the next discussion turn") from error


@router.post("/evaluate")
def evaluate_group_discussion(data: EvaluationRequest):
    try:
        result = evaluate_discussion(
            data.topic,
            data.context,
            data.transcript,
            data.participation
        )
        return {"success": True, **result}
    except Exception as error:
        raise HTTPException(status_code=502, detail="Unable to evaluate this discussion") from error