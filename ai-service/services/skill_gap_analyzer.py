
from utils.llm_client import generate_ai_response


def analyze_skill_gap(
    current_skills,
    target_role
):
    system_prompt = """
    You are an expert career and skill development advisor.

    Analyze the candidate's skills against the target role.

    Return valid JSON:
    {
        "match_percentage": 70,
        "matched_skills": ["React"],
        "missing_skills": ["Docker"],
        "recommendations": [
            {
                "skill": "Docker",
                "priority": "High",
                "reason": "Important for deployment",
                "learning_resource": "Docker documentation"
            }
        ],
        "roadmap": [
            {
                "week": 1,
                "topic": "Docker basics",
                "goal": "Understand containers"
            }
        ]
    }
    """

    user_prompt = f"""
    Target Role: {target_role}

    Current Skills:
    {current_skills}

    Analyze the skill gap and create a practical learning roadmap.
    """

    return generate_ai_response(
        system_prompt,
        user_prompt
    )
