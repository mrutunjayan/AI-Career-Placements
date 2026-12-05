import mongoose from "mongoose";

const transcriptEntrySchema = new mongoose.Schema(
  {
    speakerId: { type: String, required: true },
    speakerName: { type: String, required: true },
    speakerType: { type: String, enum: ["student", "ai"], required: true },
    text: { type: String, required: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const participantSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: "AI participant" },
    style: { type: String, default: "Respectful and engaged" }
  },
  { _id: false }
);

const groupDiscussionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    category: {
      type: String,
      enum: ["general", "technology", "workplace", "current affairs"],
      default: "general"
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "intermediate"
    },
    topic: { type: String, required: true, maxlength: 240 },
    context: { type: String, default: "", maxlength: 600 },
    participants: { type: [participantSchema], default: [] },
    transcript: { type: [transcriptEntrySchema], default: [] },
    participation: {
      studentTurns: { type: Number, default: 0, min: 0 },
      studentWords: { type: Number, default: 0, min: 0 },
      totalTurns: { type: Number, default: 0, min: 0 }
    },
    durationSeconds: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress"
    },
    feedback: { type: mongoose.Schema.Types.Mixed, default: null },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

groupDiscussionSchema.index({ student: 1, createdAt: -1 });

export default mongoose.model("GroupDiscussion", groupDiscussionSchema);