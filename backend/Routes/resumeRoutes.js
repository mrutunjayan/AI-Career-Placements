
import express from "express";

import {
  uploadResume as uploadResumeController,
  analyzeResume,
  getMyResumes,
  getResumeById,
  deleteResume
} from "../Controllers/resumeController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All resume routes require student login
router.use(protect, authorizeRoles("student"));

// Upload PDF resume
router.post(
  "/upload",
  uploadResume,
  uploadResumeController
);

router.post("/:id/analyze", analyzeResume);

// Get all uploaded resumes
router.get("/my-resumes", getMyResumes);

// Get resume details
router.get("/:id", getResumeById);

// Delete resume
router.delete("/:id", deleteResume);

export default router;

