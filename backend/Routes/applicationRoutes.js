
import express from "express";

import {
  applyForJob,
  createApplicationCoverLetter,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus
} from "../Controllers/applicationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All application routes require login
router.use(protect);

// Student: apply for a job
router.post(
  "/cover-letter",
  authorizeRoles("student"),
  createApplicationCoverLetter
);

router.post(
  "/apply",
  authorizeRoles("student"),
  applyForJob
);

// Student: view own applications
router.get(
  "/my-applications",
  authorizeRoles("student"),
  getMyApplications
);

// Recruiter: view applicants for a job
router.get(
  "/job/:jobId",
  authorizeRoles("recruiter"),
  getJobApplicants
);

// Recruiter: update application status
router.patch(
  "/:applicationId/status",
  authorizeRoles("recruiter"),
  updateApplicationStatus
);

export default router;

