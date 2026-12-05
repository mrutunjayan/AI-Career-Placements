import express from "express";
import {
  getConversationMessages,
  getConversations,
  openConversation
} from "../Controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("student", "recruiter"));
router.get("/", getConversations);
router.post("/", openConversation);
router.get("/:id/messages", getConversationMessages);

export default router;
