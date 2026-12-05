
import express from "express";

import {
  getAdminDashboard,
  getAllStudents,
  getAllRecruiters,
  approveRecruiter,
  updateUserStatus,
  getAllJobs,
  adminDeleteJob,
  getPlacementAnalytics
} from "../Controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All admin routes require admin access
router.use(protect, authorizeRoles("admin"));

// Dashboard
router.get("/dashboard", getAdminDashboard);

// Student management
router.get("/students", getAllStudents);

// Recruiter management
router.get("/recruiters", getAllRecruiters);
router.patch("/recruiters/:id/approve", approveRecruiter);

// User status management
router.patch("/users/:id/status", updateUserStatus);

// Job management
router.get("/jobs", getAllJobs);
router.delete("/jobs/:id", adminDeleteJob);

// Placement analytics
router.get("/analytics", getPlacementAnalytics);

export default router;

