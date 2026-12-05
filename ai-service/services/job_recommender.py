
import json

from utils.llm_client import generate_ai_response


def recommend_jobs(
    skills,
    experience="Fresher",
    preferred_role="Full Stack Developer"
):
    system_prompt = """
    You are an AI job recommendation assistant.

    Recommend relevant job roles based on skills and experience.

    Return valid JSON:
    {
        "recommendations": [
            {
                "job_title": "MERN Stack Developer",
                "match_percentage": 90,
                "reason": "Matches React and Node.js skills",
                "required_skills": ["React", "Node.js"],
                "missing_skills": ["AWS"]
            }
        ],
        "career_advice": "Career advice"
    }
    """

    user_prompt = f"""
    Candidate Skills: {skills}
    Experience: {experience}
    Preferred Role: {preferred_role}

    Recommend 5 relevant job profiles.
    Do not invent specific live vacancies or employers.
    """

    return generate_ai_response(
        system_prompt,
        user_prompt
    )


def match_live_jobs(candidate, jobs):
    system_prompt = """
    You are a career matching assistant. Rank only the supplied live jobs against
    the candidate's profile, education, skills, projects, experience, and resume
    summary. Never invent or modify a job ID, job, employer, skill, or credential.
    Return valid JSON with this shape:
    {
      "recommendations": [
        {
          "job_id": "an ID copied from the supplied jobs",
          "match_percentage": 0,
          "reason": "A concise evidence-based explanation",
          "matching_skills": [],
          "missing_skills": [],
          "skills_to_learn": []
        }
      ],
      "career_advice": "One concise next step"
    }
    Include only supplied job IDs. Matching and missing skills must come from the
    job's listed skills/requirements. Scores must be integers from 0 to 100.
    """
    user_prompt = json.dumps({
        "candidate": candidate,
        "live_jobs": jobs
    }, ensure_ascii=True)

    return generate_ai_response(system_prompt, user_prompt)


def create_cover_letter(candidate, job):
    system_prompt = """
    Write a concise, professional cover letter for the supplied job using only
    facts present in the candidate profile. Do not invent experience, outcomes,
    qualifications, contact details, or employer facts. If evidence is limited,
    keep the wording modest. Return valid JSON: {"cover_letter": "..."}.
    """
    user_prompt = json.dumps({
        "candidate": candidate,
        "job": job
    }, ensure_ascii=True)
    return generate_ai_response(system_prompt, user_prompt)
