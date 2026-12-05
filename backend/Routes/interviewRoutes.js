
import express from "express";

import {
  startInterview,
  submitInterviewAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewFeedback
} from "../Controllers/interviewController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Authentication and student role protection
router.use(protect, authorizeRoles("student"));

// Start AI mock interview
router.post("/start", startInterview);

// Save interview answer
router.post("/:id/answer", submitInterviewAnswer);

// Complete and evaluate interview
router.patch("/:id/complete", completeInterview);

// Get interview history
router.get("/history", getInterviewHistory);

// Get interview feedback
router.get("/:id/feedback", getInterviewFeedback);

export default router;

