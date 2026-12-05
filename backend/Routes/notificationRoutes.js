import express from "express";
import {
  getMyNotifications,
  markMyNotificationsRead
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getMyNotifications);
router.patch("/read", markMyNotificationsRead);

export default router;
