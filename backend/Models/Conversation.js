import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true
    },
    lastMessage: {
      type: String,
      default: ""
    },
    lastMessageAt: {
      type: Date,
      default: Date.now
    },
    unreadForStudent: {
      type: Number,
      default: 0,
      min: 0
    },
    unreadForRecruiter: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

conversationSchema.index({ student: 1, job: 1 }, { unique: true });
conversationSchema.index({ recruiter: 1, lastMessageAt: -1 });
conversationSchema.index({ student: 1, lastMessageAt: -1 });

export default mongoose.model("Conversation", conversationSchema);