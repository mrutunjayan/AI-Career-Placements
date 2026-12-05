import json

from utils.llm_client import generate_ai_response


def generate_discussion(category="general", difficulty="intermediate"):
    system_prompt = """
    You design realistic, balanced group discussion practice sessions for students.
    Choose a specific, debatable topic appropriate to the requested category and
    difficulty. Avoid partisan persuasion and topics requiring specialist facts.
    Create exactly three AI participants with distinct, respectful discussion
    styles. Return valid JSON:
    {
      "topic": "A concise discussion motion or question",
      "context": "Two sentences of neutral context",
      "participants": [
        {"id":"p1","name":"Name","role":"Participant","style":"Evidence-led and concise"},
        {"id":"p2","name":"Name","role":"Participant","style":"Constructive counterpoint"},
        {"id":"p3","name":"Name","role":"Participant","style":"Connects ideas and asks questions"}
      ]
    }
    """
    user_prompt = json.dumps({
        "category": category,
        "difficulty": difficulty
    })
    result = generate_ai_response(system_prompt, user_prompt)

    topic = result.get("topic")
    context = result.get("context")
    participants = result.get("participants")
    if not isinstance(topic, str) or not topic.strip():
        raise ValueError("AI did not provide a discussion topic")
    if not isinstance(context, str) or not context.strip():
        raise ValueError("AI did not provide topic context")
    if not isinstance(participants, list) or len(participants) != 3:
        raise ValueError("AI must provide exactly three participants")

    normalized_participants = []
    for index, participant in enumerate(participants, start=1):
        if not isinstance(participant, dict):
            raise ValueError("AI returned an invalid participant")
        normalized_participants.append({
            "id": f"p{index}",
            "name": str(participant.get("name", f"Participant {index}"))[:40],
            "role": "AI participant",
            "style": str(participant.get("style", "Respectful and engaged"))[:160]
        })

    return {
        "topic": topic.strip()[:240],
        "context": context.strip()[:600],
        "participants": normalized_participants
    }


def generate_participant_turn(topic, context, participants, transcript):
    system_prompt = """
    Simulate exactly one human-like group discussion contribution by one of the
    supplied AI participants. Continue the conversation naturally, respond to a
    specific point when possible, and add a distinct argument, example, or useful
    question. Keep it to 2-4 sentences, respectful, and plausible. Do not speak as
    the student or invent facts as certain. Return valid JSON:
    {"speaker_id":"one supplied participant id","text":"..."}
    """
    user_prompt = json.dumps({
        "topic": topic,
        "context": context,
        "participants": participants,
        "transcript": transcript[-16:]
    }, ensure_ascii=True)
    result = generate_ai_response(system_prompt, user_prompt)
    participant_ids = {participant["id"] for participant in participants}
    speaker_id = result.get("speaker_id")
    text = result.get("text")
    if speaker_id not in participant_ids:
        raise ValueError("AI selected an unknown discussion participant")
    if not isinstance(text, str) or not text.strip():
        raise ValueError("AI did not provide a discussion contribution")
    return {"speaker_id": speaker_id, "text": text.strip()[:1200]}


def evaluate_discussion(topic, context, transcript, participation):
    system_prompt = """
    Evaluate only the student's recorded words and participation pattern in this
    group discussion. Do not infer identity, personality, accent, emotion, or vocal
    tone from text. Assess confidence only from verbal signals such as clear claims,
    qualified language, and willingness to build on or defend a point. Score each
    dimension from 0 to 100 and cite specific transcript evidence when possible.
    Return valid JSON:
    {
      "scores": {
        "communication": 0,
        "relevance": 0,
        "confidence": 0,
        "participation": 0,
        "argumentation": 0,
        "presentation": 0
      },
      "overall_score": 0,
      "strengths": ["..."],
      "improvements": ["..."],
      "summary": "...",
      "evidence": [{"quote":"short exact quote","feedback":"..."}]
    }
    Be constructive and specific. Empty or very short contributions should receive
    low participation and insufficient-evidence confidence scores.
    """
    user_prompt = json.dumps({
        "topic": topic,
        "context": context,
        "transcript": transcript,
        "participation": participation
    }, ensure_ascii=True)
    result = generate_ai_response(system_prompt, user_prompt)
    scores = result.get("scores")
    dimensions = (
        "communication",
        "relevance",
        "confidence",
        "participation",
        "argumentation",
        "presentation"
    )
    if not isinstance(scores, dict):
        raise ValueError("AI returned invalid discussion scores")

    normalized_scores = {}
    for dimension in dimensions:
        score = float(scores.get(dimension, -1))
        if not 0 <= score <= 100:
            raise ValueError("AI returned a score outside the valid range")
        normalized_scores[dimension] = round(score)

    result["scores"] = normalized_scores
    result["overall_score"] = round(sum(normalized_scores.values()) / len(dimensions))
    strengths = result.get("strengths", [])
    improvements = result.get("improvements", [])
    evidence = result.get("evidence", [])
    result["strengths"] = [str(item)[:240] for item in strengths[:6]] if isinstance(strengths, list) else []
    result["improvements"] = [str(item)[:320] for item in improvements[:8]] if isinstance(improvements, list) else []
    result["summary"] = str(result.get("summary", ""))[:1000]
    result["evidence"] = [
        {
            "quote": str(item.get("quote", ""))[:300],
            "feedback": str(item.get("feedback", ""))[:400]
        }
        for item in evidence[:6]
        if isinstance(item, dict)
    ] if isinstance(evidence, list) else []
    return result