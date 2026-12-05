
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      default: ""
    },
    extractedText: {
      type: String,
      default: ""
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    skills: [{
      type: String
    }],
    missingSkills: [{
      type: String
    }],
    suggestions: [{
      type: String
    }],
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
