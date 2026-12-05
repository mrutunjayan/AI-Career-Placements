
import express from "express";

import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs
} from "../Controllers/jobController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public: view all jobs
router.get("/", getJobs);

// Recruiter: view own jobs
router.get(
  "/my-jobs",
  protect,
  authorizeRoles("recruiter"),
  getMyJobs
);

// Recruiter: create a job
router.post(
  "/",
  protect,
  authorizeRoles("recruiter"),
  createJob
);

// Public: view a particular job
router.get("/:id", getJobById);

// Recruiter: update a job
router.put(
  "/:id",
  protect,
  authorizeRoles("recruiter"),
  updateJob
);

// Recruiter: delete a job
router.delete(
  "/:id",
  protect,
  authorizeRoles("recruiter"),
  deleteJob
);

export default router;

