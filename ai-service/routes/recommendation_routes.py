
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.job_recommender import create_cover_letter, match_live_jobs, recommend_jobs

router = APIRouter(
    prefix="/api/recommendations",
    tags=["Job Recommendations"]
)


class JobRecommendationRequest(BaseModel):
    skills: list[str] = Field(default_factory=list)
    experience: str = "Fresher"
    preferredRole: str = "Full Stack Developer"


class LiveJobMatchRequest(BaseModel):
    candidate: dict[str, Any] = Field(default_factory=dict)
    jobs: list[dict[str, Any]] = Field(default_factory=list, max_length=50)


class CoverLetterRequest(BaseModel):
    candidate: dict[str, Any] = Field(default_factory=dict)
    job: dict[str, Any]


@router.post("/jobs")
def job_recommendation(data: JobRecommendationRequest):
    try:
        if not data.skills:
            raise HTTPException(
                status_code=400,
                detail="Candidate skills are required"
            )

        result = recommend_jobs(
            skills=data.skills,
            experience=data.experience,
            preferred_role=data.preferredRole
        )

        return {
            "success": True,
            **result
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.post("/match")
def match_live_job_postings(data: LiveJobMatchRequest):
    try:
        if not data.jobs:
            raise HTTPException(status_code=400, detail="Live job postings are required")

        result = match_live_jobs(data.candidate, data.jobs)
        return {"success": True, **result}
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=502, detail="AI job matching is temporarily unavailable") from error


@router.post("/cover-letter")
def generate_cover_letter(data: CoverLetterRequest):
    try:
        result = create_cover_letter(data.candidate, data.job)
        cover_letter = result.get("cover_letter")
        if not isinstance(cover_letter, str) or not cover_letter.strip():
            raise ValueError("AI did not return a cover letter")
        return {"success": True, "coverLetter": cover_letter.strip()}
    except Exception as error:
        raise HTTPException(status_code=502, detail="AI cover-letter generation is temporarily unavailable") from error
