
from utils.llm_client import generate_ai_response
from utils.text_processor import clean_text


def analyze_resume(resume_text, target_role="Full Stack Developer"):
    resume_text = clean_text(resume_text)

    if len(resume_text) < 50:
        raise ValueError("Resume text is too short")

    system_prompt = """
    You are an expert ATS resume analyzer.

    Analyze the candidate's resume.
    Return valid JSON only.

    Structure:
    {
        "overall_score": 75,
        "summary": "Resume summary",
        "skills": ["React", "Node.js"],
        "strengths": ["Strength"],
        "weaknesses": ["Weakness"],
        "missing_keywords": ["AWS"],
        "improvements": ["Suggestion"]
    }
    """

    user_prompt = f"""
    Target Role: {target_role}

    Resume:
    {resume_text}
    """

    return generate_ai_response(
        system_prompt,
        user_prompt
    )
