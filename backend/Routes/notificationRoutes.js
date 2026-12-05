import express from "express";
import {
  getMyNotifications,
  markMyNotificationsRead
} from "../Controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getMyNotifications);
router.patch("/read", markMyNotificationsRead);

export default router;

