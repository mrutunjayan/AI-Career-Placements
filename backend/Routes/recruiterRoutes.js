
import express from "express";

import {
  getRecruiterProfile,
  updateRecruiterProfile,
  getRecruiterDashboard
} from "../Controllers/recruiterController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require recruiter login
router.use(protect, authorizeRoles("recruiter"));

router.get("/profile", getRecruiterProfile);
router.put("/profile", updateRecruiterProfile);

router.get("/dashboard", getRecruiterDashboard);

export default router;

