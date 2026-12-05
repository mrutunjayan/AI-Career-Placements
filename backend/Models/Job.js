
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    company: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    requirements: [{
      type: String
    }],
    skills: [{
      type: String
    }],
    location: {
      type: String,
      required: true
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time"
    },
    experience: {
      type: String,
      default: "Fresher"
    },
    salaryMin: {
      type: Number,
      default: 0
    },
    salaryMax: {
      type: Number,
      default: 0
    },
    deadline: {
      type: Date
    },
    vacancies: {
      type: Number,
      default: 1
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active"
    }
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", skills: "text" });

const Job = mongoose.model("Job", jobSchema);

export default Job;
