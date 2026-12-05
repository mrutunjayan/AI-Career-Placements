
import MockInterview from "../Models/MockInterview.js";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer
} from "../services/aiService.js";

// ================= START INTERVIEW =================
export const startInterview = async (req, res) => {
  try {
    const {
      interviewType,
      type,
      role,
      technology,
      difficulty,
      numberOfQuestions
    } = req.body;

    // Normalize difficulty
    const difficultyMap = {
      beginner: "easy",
      intermediate: "medium",
      advanced: "hard",
      easy: "easy",
      medium: "medium",
      hard: "hard"
    };

    const normalizedDifficulty =
      difficultyMap[String(difficulty || "Intermediate").toLowerCase()];

    if (!normalizedDifficulty) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty level."
      });
    }

    // Normalize interview type
    const normalizedType = String(
      interviewType || type || "technical"
    ).toLowerCase();

    const allowedTypes = [
      "technical",
      "hr",
      "behavioral",
      "mixed",
      "coding"
    ];

    if (!allowedTypes.includes(normalizedType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview type."
      });
    }

    const questionCount = Number(numberOfQuestions || 5);

    if (
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Question count must be between 1 and 20."
      });
    }

    // Generate questions using Python + Groq AI
    const aiResult = await generateInterviewQuestions({
      role: role || "Full Stack Developer",
      technology: technology || "MERN Stack",
      interviewType: normalizedType,
      difficulty: normalizedDifficulty,
      numberOfQuestions: questionCount
    });

    const generatedQuestions = aiResult.questions;

    if (
      !Array.isArray(generatedQuestions) ||
      generatedQuestions.length !== questionCount
    ) {
      throw new Error("AI did not return the expected questions.");
    }

    // Save generated questions in MongoDB
    const interview = await MockInterview.create({
      student: req.user.id,
      interviewType: normalizedType,
      technology: technology || "MERN Stack",
      difficulty: normalizedDifficulty,

      questions: generatedQuestions.map((item) => ({
        question: item.question,
        answer: "",
        score: 0,
        feedback: ""
      }))
    });

    return res.status(201).json({
      success: true,
      message: "AI interview started successfully.",
      interview
    });

  } catch (error) {
    console.error("Start Interview Error:", error);

    return res.status(502).json({
      success: false,
      message: error.message
    });
  }
};


// ================= SUBMIT INTERVIEW ANSWER =================
export const submitInterviewAnswer = async (req, res) => {
  try {
    const { questionIndex, answer } = req.body;

    if (
      !Number.isInteger(questionIndex) ||
      questionIndex < 0 ||
      typeof answer !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid question index and answer are required."
      });
    }

    const interview = await MockInterview.findOne({
      _id: req.params.id,
      student: req.user.id,
      status: "in_progress"
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Active interview not found."
      });
    }

    if (questionIndex >= interview.questions.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index."
      });
    }

    interview.questions[questionIndex].answer = answer;

    await interview.save();

    return res.status(200).json({
      success: true,
      message: "Answer saved successfully.",
      interview
    });

  } catch (error) {
    console.error("Submit Answer Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ================= COMPLETE AND EVALUATE INTERVIEW =================
export const completeInterview = async (req, res) => {
  try {
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      student: req.user.id,
      status: "in_progress"
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Active interview not found."
      });
    }

    // Prepare questions and answers for AI evaluation
    const questionsForAI = interview.questions.map((item) => ({
      question: item.question,
      answer: item.answer || ""
    }));

    // Evaluate answers using Python + Groq AI
    const aiResult = await evaluateInterviewAnswer({
      role: "Full Stack Developer",
      technology: interview.technology || "MERN Stack",
      questions: questionsForAI
    });

    const evaluations = aiResult.evaluations;

    if (
      !Array.isArray(evaluations) ||
      evaluations.length !== interview.questions.length
    ) {
      throw new Error("AI evaluation response is incomplete.");
    }

    // Save question-wise evaluation
    evaluations.forEach((evaluation, index) => {
      const score = Number(evaluation.score);

      if (!Number.isFinite(score) || score < 0 || score > 10) {
        throw new Error("AI returned an invalid question score.");
      }

      interview.questions[index].score = score;
      interview.questions[index].feedback =
        evaluation.feedback || "";
    });

    // Calculate overall score from question scores
    const totalScore = evaluations.reduce(
      (sum, item) => sum + Number(item.score),
      0
    );

    const overallScore = Math.round(
      (totalScore / (evaluations.length * 10)) * 100
    );

    interview.overallScore = overallScore;
    interview.strengths = Array.isArray(aiResult.strengths)
      ? aiResult.strengths
      : [];

    interview.improvements = Array.isArray(aiResult.improvements)
      ? aiResult.improvements
      : [];

    interview.status = "completed";
    interview.completedAt = new Date();

    await interview.save();

    return res.status(200).json({
      success: true,
      message: "Interview evaluated successfully.",
      feedback: {
        overallScore: interview.overallScore,
        strengths: interview.strengths,
        improvements: interview.improvements,
        summary: aiResult.summary || "",
        questions: interview.questions
      },
      interview
    });

  } catch (error) {
    console.error("Complete Interview Error:", error);

    return res.status(502).json({
      success: false,
      message: error.message
    });
  }
};


// ================= INTERVIEW HISTORY =================
export const getInterviewHistory = async (req, res) => {
  try {
    const interviews = await MockInterview.find({
      student: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      interviews
    });

  } catch (error) {
    console.error("Interview History Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ================= INTERVIEW FEEDBACK =================
export const getInterviewFeedback = async (req, res) => {
  try {
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found."
      });
    }

    return res.status(200).json({
      success: true,
      feedback: {
        overallScore: interview.overallScore,
        strengths: interview.strengths,
        improvements: interview.improvements,
        questions: interview.questions,
        status: interview.status
      }
    });

  } catch (error) {
    console.error("Interview Feedback Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

