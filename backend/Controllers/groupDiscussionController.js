import GroupDiscussion from "../Models/GroupDiscussion.js";
import {
  evaluateGroupDiscussion,
  generateGroupDiscussionTopic,
  generateGroupDiscussionTurn
} from "../services/aiService.js";

const allowedCategories = ["general", "technology", "workplace", "current affairs"];
const allowedDifficulties = ["beginner", "intermediate", "advanced"];

const getParticipation = (transcript) => {
  const studentTurns = transcript.filter((entry) => entry.speakerType === "student");
  return {
    studentTurns: studentTurns.length,
    studentWords: studentTurns.reduce((total, entry) =>
      total + entry.text.trim().split(/\s+/).filter(Boolean).length, 0),
    totalTurns: transcript.length
  };
};

export const startGroupDiscussion = async (req, res, next) => {
  try {
    const category = req.body.category || "general";
    const difficulty = req.body.difficulty || "intermediate";
    if (!allowedCategories.includes(category) || !allowedDifficulties.includes(difficulty)) {
      return res.status(400).json({ success: false, message: "Choose a valid discussion category and difficulty." });
    }

    const generated = await generateGroupDiscussionTopic({ category, difficulty });
    if (
      !generated.success ||
      typeof generated.topic !== "string" ||
      !Array.isArray(generated.participants) ||
      generated.participants.length !== 3
    ) {
      throw new Error("AI returned an invalid discussion setup.");
    }

    const discussion = await GroupDiscussion.create({
      student: req.user.id,
      category,
      difficulty,
      topic: generated.topic,
      context: generated.context || "",
      participants: generated.participants
    });

    res.status(201).json({ success: true, discussion });
  } catch (error) {
    next(error);
  }
};

export const addGroupDiscussionTurn = async (req, res, next) => {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 1600) {
      return res.status(400).json({ success: false, message: "Your contribution must be between 1 and 1600 characters." });
    }

    const discussion = await GroupDiscussion.findOne({
      _id: req.params.id,
      student: req.user.id,
      status: "in_progress"
    });
    if (!discussion) {
      return res.status(404).json({ success: false, message: "Active discussion not found." });
    }
    if (discussion.transcript.length > 76) {
      return res.status(400).json({ success: false, message: "This discussion has reached its turn limit." });
    }

    const studentTurn = {
      speakerId: req.user.id,
      speakerName: req.user.name,
      speakerType: "student",
      text
    };
    const nextTranscript = [...discussion.transcript.map((entry) => ({
      speakerId: entry.speakerId,
      speakerName: entry.speakerName,
      speakerType: entry.speakerType,
      text: entry.text
    })), studentTurn];

    const aiTurn = await generateGroupDiscussionTurn({
      topic: discussion.topic,
      context: discussion.context,
      participants: discussion.participants,
      transcript: nextTranscript.map((entry) => ({
        speakerName: entry.speakerName,
        speakerType: entry.speakerType,
        text: entry.text
      }))
    });
    const speaker = discussion.participants.find((participant) => participant.id === aiTurn.speaker_id);
    if (!speaker || typeof aiTurn.text !== "string" || !aiTurn.text.trim()) {
      throw new Error("AI returned an invalid participant turn.");
    }

    discussion.transcript.push(studentTurn, {
      speakerId: speaker.id,
      speakerName: speaker.name,
      speakerType: "ai",
      text: aiTurn.text.trim().slice(0, 1200)
    });
    discussion.participation = getParticipation(discussion.transcript);
    discussion.durationSeconds = Math.max(0, Math.floor((Date.now() - discussion.startedAt.getTime()) / 1000));
    await discussion.save();

    res.status(200).json({
      success: true,
      studentTurn: discussion.transcript.at(-2),
      aiTurn: discussion.transcript.at(-1),
      participation: discussion.participation
    });
  } catch (error) {
    next(error);
  }
};

export const completeGroupDiscussion = async (req, res, next) => {
  try {
    const discussion = await GroupDiscussion.findOne({
      _id: req.params.id,
      student: req.user.id,
      status: "in_progress"
    });
    if (!discussion) {
      return res.status(404).json({ success: false, message: "Active discussion not found." });
    }
    if (!discussion.participation.studentTurns) {
      return res.status(400).json({ success: false, message: "Contribute to the discussion before requesting feedback." });
    }

    const feedback = await evaluateGroupDiscussion({
      topic: discussion.topic,
      context: discussion.context,
      transcript: discussion.transcript.map((entry) => ({
        speakerName: entry.speakerName,
        speakerType: entry.speakerType,
        text: entry.text
      })),
      participation: discussion.participation
    });

    discussion.feedback = feedback;
    discussion.status = "completed";
    discussion.completedAt = new Date();
    discussion.durationSeconds = Math.max(0, Math.floor((Date.now() - discussion.startedAt.getTime()) / 1000));
    await discussion.save();

    res.status(200).json({ success: true, feedback, discussion });
  } catch (error) {
    next(error);
  }
};

export const getGroupDiscussion = async (req, res, next) => {
  try {
    const discussion = await GroupDiscussion.findOne({
      _id: req.params.id,
      student: req.user.id
    });
    if (!discussion) {
      return res.status(404).json({ success: false, message: "Discussion not found." });
    }
    res.status(200).json({ success: true, discussion });
  } catch (error) {
    next(error);
  }
};

export const getGroupDiscussionHistory = async (req, res, next) => {
  try {
    const discussions = await GroupDiscussion.find({ student: req.user.id })
      .select("category difficulty topic status feedback participation durationSeconds startedAt completedAt createdAt")
      .sort({ createdAt: -1 })
      .limit(30);
    res.status(200).json({ success: true, discussions });
  } catch (error) {
    next(error);
  }
};
