
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.interview_evaluator import (
    generate_questions,
    evaluate_answers
)

router = APIRouter(
    prefix="/api/interview",
    tags=["AI Mock Interview"]
)


class GenerateInterviewRequest(BaseModel):
    role: str = "Full Stack Developer"
    technology: str = "MERN Stack"
    interviewType: str = "technical"
    difficulty: str = "medium"
    numberOfQuestions: int = Field(default=5, ge=1, le=20)


class EvaluateInterviewRequest(BaseModel):
    role: str = "Full Stack Developer"
    technology: str = "MERN Stack"
    questions: list[dict] = Field(min_length=1)


@router.post("/generate")
def generate_interview(data: GenerateInterviewRequest):
    try:
        result = generate_questions(
            role=data.role,
            technology=data.technology,
            interview_type=data.interviewType,
            difficulty=data.difficulty,
            number_of_questions=data.numberOfQuestions
        )

        return {
            "success": True,
            **result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.post("/evaluate")
def evaluate_interview(data: EvaluateInterviewRequest):
    try:
        result = evaluate_answers(
            questions=data.questions,
            technology=data.technology,
            role=data.role
        )

        return {
            "success": True,
            **result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
