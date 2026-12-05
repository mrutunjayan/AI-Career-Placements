
import express from "express";

import {
  getStudentProfile,
  updateStudentProfile,
  getStudentDashboard,
  getStudentSkills,
  getStudentRecommendations
} from "../Controllers/studentController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require student login
router.use(protect, authorizeRoles("student"));

router.get("/profile", getStudentProfile);
router.put("/profile", updateStudentProfile);

router.get("/dashboard", getStudentDashboard);
router.get("/skills", getStudentSkills);
router.get("/recommendations", getStudentRecommendations);

export default router;

