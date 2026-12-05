
from utils.llm_client import generate_ai_response


def generate_questions(
    technology="MERN Stack",
    interview_type="technical",
    difficulty="medium",
    number_of_questions=5,
    role="Full Stack Developer"
):
    system_prompt = """
    You are an experienced technical interviewer.

    Generate realistic interview questions.
    Return only valid JSON.

    Required JSON structure:
    {
        "questions": [
            {
                "question": "Question text",
                "topic": "JavaScript",
                "expected_points": [
                    "Point 1",
                    "Point 2"
                ]
            }
        ]
    }
    """

    user_prompt = f"""
    Generate exactly {number_of_questions} interview questions.

    Role: {role}
    Technology: {technology}
    Interview Type: {interview_type}
    Difficulty: {difficulty}

    Make the questions relevant to the selected role.
    Avoid duplicate questions.
    """

    result = generate_ai_response(
        system_prompt,
        user_prompt
    )

    questions = result.get("questions", [])

    if len(questions) != number_of_questions:
        raise ValueError(
            "AI did not generate the requested number of questions"
        )

    return result


def evaluate_answers(questions, technology, role):
    system_prompt = """
    You are a professional technical interview evaluator.

    Evaluate each student's answer fairly.

    Consider:
    1. Technical accuracy
    2. Relevance
    3. Clarity
    4. Completeness

    Give scores from 0 to 10.

    Do not give high marks to empty or irrelevant answers.
    Return only valid JSON.

    Required structure:
    {
        "evaluations": [
            {
                "question": "Question",
                "answer": "Student answer",
                "score": 8,
                "feedback": "Detailed feedback",
                "strengths": ["Strength"],
                "improvements": ["Improvement"]
            }
        ],
        "overall_score": 80,
        "strengths": ["Good technical knowledge"],
        "improvements": ["Improve practical examples"],
        "summary": "Overall performance summary"
    }
    """

    user_prompt = f"""
    Candidate Role: {role}
    Technology: {technology}

    Evaluate these interview questions and answers:

    {questions}

    Calculate overall_score as a percentage from 0 to 100.
    Keep the feedback specific and constructive.
    """

    result = generate_ai_response(
        system_prompt,
        user_prompt
    )

    evaluations = result.get("evaluations", [])

    if len(evaluations) != len(questions):
        raise ValueError(
            "AI evaluation count does not match question count"
        )

    # Validate and normalize the scores.
    for evaluation in evaluations:
        score = float(evaluation.get("score", 0))

        if not 0 <= score <= 10:
            raise ValueError("Invalid question score")

        evaluation["score"] = score

    overall_score = float(
        result.get("overall_score", 0)
    )

    if not 0 <= overall_score <= 100:
        raise ValueError("Invalid overall score")

    result["overall_score"] = overall_score

    return result
