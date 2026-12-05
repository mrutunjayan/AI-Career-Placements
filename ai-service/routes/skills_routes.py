
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.skill_gap_analyzer import analyze_skill_gap

router = APIRouter(
    prefix="/api/skills",
    tags=["Skill Gap Analysis"]
)


class SkillGapRequest(BaseModel):
    currentSkills: list[str] = []
    skills: list[str] = []
    targetRole: str = "Full Stack Developer"


@router.post("/analyze")
def skill_analysis(data: SkillGapRequest):
    try:
        current_skills = data.currentSkills or data.skills

        if not current_skills:
            raise HTTPException(
                status_code=400,
                detail="Current skills are required"
            )

        result = analyze_skill_gap(
            current_skills,
            data.targetRole
        )

        return {
            "success": True,
            "analysis": result
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
