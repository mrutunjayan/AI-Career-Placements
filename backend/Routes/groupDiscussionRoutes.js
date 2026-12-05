import express from "express";
import {
  addGroupDiscussionTurn,
  completeGroupDiscussion,
  getGroupDiscussion,
  getGroupDiscussionHistory,
  startGroupDiscussion
} from "../Controllers/groupDiscussionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("student"));
router.post("/start", startGroupDiscussion);
router.get("/history", getGroupDiscussionHistory);
router.get("/:id", getGroupDiscussion);
router.post("/:id/turn", addGroupDiscussionTurn);
router.post("/:id/complete", completeGroupDiscussion);

export default router;
