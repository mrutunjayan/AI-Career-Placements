
import express from "express";

import {
  register,
  login,
  logout,
  getMe
} from "../Controllers/authController.js";

import {
  optionalProtect,
  protect
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.post("/logout", protect, logout);
router.get("/me", optionalProtect, getMe);

export default router;

