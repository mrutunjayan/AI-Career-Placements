
import mongoose from "mongoose";

const mockInterviewSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    role: {
      type: String,
      default: "Full Stack Developer"
    },

    interviewType: {
      type: String,
      enum: ["technical", "hr", "behavioral", "mixed", "coding"],
      default: "technical"
    },

    technology: {
      type: String,
      default: ""
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium"
    },

    questions: [
      {
        question: {
          type: String,
          required: true
        },
        answer: {
          type: String,
          default: ""
        },
        score: {
          type: Number,
          min: 0,
          max: 10,
          default: 0
        },
        feedback: {
          type: String,
          default: ""
        }
      }
    ],

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    strengths: [String],

    improvements: [String],

    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress"
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const MockInterview = mongoose.model(
  "MockInterview",
  mockInterviewSchema
);

export default MockInterview;
