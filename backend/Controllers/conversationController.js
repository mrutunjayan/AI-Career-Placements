import Application from "../Models/Application.js";
import Conversation from "../Models/Conversation.js";
import Job from "../Models/Job.js";
import Message from "../Models/Message.js";

const isParticipant = (conversation, userId) =>
  conversation.student.toString() === userId ||
  conversation.recruiter.toString() === userId;

export const getConversations = async (req, res, next) => {
  try {
    const side = req.user.role === "student" ? "student" : "recruiter";
    const conversations = await Conversation.find({ [side]: req.user.id })
      .populate("student", "name avatar")
      .populate("recruiter", "name avatar")
      .populate("job", "title company")
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      conversations: conversations.map((conversation) => ({
        ...conversation.toObject(),
        unreadCount: side === "student"
          ? conversation.unreadForStudent
          : conversation.unreadForRecruiter
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const openConversation = async (req, res, next) => {
  try {
    const { jobId, studentId } = req.body;
    let job;
    let student;
    let recruiter;

    if (!jobId) {
      return res.status(400).json({ success: false, message: "Job ID is required." });
    }

    if (req.user.role === "student") {
      job = await Job.findOne({
        _id: jobId,
        status: "active",
        $or: [{ deadline: null }, { deadline: { $gt: new Date() } }]
      });
      if (!job) {
        return res.status(404).json({ success: false, message: "Active job not found." });
      }
      student = req.user.id;
      recruiter = job.recruiter;
    } else {
      if (!studentId) {
        return res.status(400).json({ success: false, message: "Student ID is required." });
      }
      job = await Job.findOne({ _id: jobId, recruiter: req.user.id });
      if (!job) {
        return res.status(404).json({ success: false, message: "Job not found or access denied." });
      }
      const application = await Application.findOne({ job: jobId, student: studentId });
      if (!application) {
        return res.status(403).json({ success: false, message: "You can only message applicants for your jobs." });
      }
      student = studentId;
      recruiter = req.user.id;
    }

    let conversation;
    try {
      conversation = await Conversation.findOneAndUpdate(
        { student, job: job._id },
        { $setOnInsert: { student, recruiter, job: job._id } },
        { new: true, upsert: true, runValidators: true }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
      conversation = await Conversation.findOne({ student, job: job._id });
    }

    res.status(200).json({ success: true, conversation });
  } catch (error) {
    next(error);
  }
};

export const getConversationMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || !isParticipant(conversation, req.user.id)) {
      return res.status(404).json({ success: false, message: "Conversation not found." });
    }

    const pageSize = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
    const messages = await Message.find({ conversation: conversation._id })
      .populate("sender", "name avatar")
      .sort({ createdAt: -1 })
      .limit(pageSize);

    const unreadField = conversation.student.toString() === req.user.id
      ? "unreadForStudent"
      : "unreadForRecruiter";
    conversation[unreadField] = 0;
    await conversation.save();
    await Message.updateMany(
      { conversation: conversation._id, sender: { $ne: req.user.id }, readAt: null },
      { $set: { readAt: new Date() } }
    );

    res.status(200).json({ success: true, messages: messages.reverse() });
  } catch (error) {
    next(error);
  }
};
