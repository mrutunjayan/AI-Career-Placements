
const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

// Common function to communicate with Python AI service
const callAIService = async (endpoint, data) => {
  try {
    const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.detail ||
        result.message ||
        `AI service returned status ${response.status}`
      );
    }

    return result;

  } catch (error) {
    console.error("AI Service Error:", error.message);

    throw new Error(`AI service error: ${error.message}`);
  }
};

// Resume Analysis
export const analyzeResume = async (data) => {
  return callAIService("/api/resume/analyze", data);
};

// Generate Interview Questions
export const generateInterviewQuestions = async (data) => {
  return callAIService("/api/interview/generate", data);
};

// Evaluate Interview Answers
export const evaluateInterviewAnswer = async (data) => {
  return callAIService("/api/interview/evaluate", data);
};

// Skill Gap Analysis
export const analyzeSkillGap = async (data) => {
  return callAIService("/api/skills/analyze", data);
};

// Job Recommendations
export const recommendJobs = async (data) => {
  return callAIService("/api/recommendations/jobs", data);
};

export const matchLiveJobs = async (data) => {
  return callAIService("/api/recommendations/match", data);
};

export const generateCoverLetter = async (data) => {
  return callAIService("/api/recommendations/cover-letter", data);
};

export const generateGroupDiscussionTopic = async (data) => {
  return callAIService("/api/group-discussion/topic", data);
};

export const generateGroupDiscussionTurn = async (data) => {
  return callAIService("/api/group-discussion/turn", data);
};

export const evaluateGroupDiscussion = async (data) => {
  return callAIService("/api/group-discussion/evaluate", data);
};
