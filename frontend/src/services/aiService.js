
import api from "./api";

const AI_SERVICE_URL =
  import.meta.env.VITE_AI_SERVICE_URL || "http://localhost:8000";

const callAIService = async (endpoint, data, options = {}) => {
  const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
    method: "POST",
    headers: options.multipart ? undefined : {
      "Content-Type": "application/json"
    },
    body: options.multipart ? data : JSON.stringify(data)
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.detail || result.message || `AI service returned status ${response.status}`
    );
  }

  return result;
};

export const aiService = {
  // Resume analysis
  analyzeResume: (data) =>
    api.post("/resumes/analyze", data),

  // Generate AI interview questions
  startInterview: (data) =>
    api.post("/interviews/start", data),

  // Save an interview answer
  answerInterview: (id, data) =>
    api.post(`/interviews/${id}/answer`, data),

  // Complete and evaluate interview
  completeInterview: (id) =>
    api.patch(`/interviews/${id}/complete`),

  // Get interview feedback
  getInterviewFeedback: (id) =>
    api.get(`/interviews/${id}/feedback`),

  // Get interview history
  getInterviewHistory: () =>
    api.get("/interviews/history"),

  // Skill gap analysis
  skillGap: (data) =>
    callAIService("/api/skills/analyze", data),

  analyzeResume: (file, targetRole) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_role", targetRole || "General");
    return callAIService("/api/resume/analyze", formData, {
      multipart: true
    });
  },

  careerChat: (data) =>
    callAIService("/api/chat/career", data)
};
