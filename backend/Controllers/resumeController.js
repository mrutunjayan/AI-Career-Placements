
import Resume from "../Models/Resume.js";
import StudentProfile from "../Models/StudentProfile.js";
import Notification from "../Models/Notification.js";
import imagekit from "../config/imagekit.js";

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a resume PDF"
      });
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({
        success: false,
        message: "Only PDF files are allowed"
      });
    }

    const uploadedFile = await imagekit.upload({
      file: req.file.buffer.toString("base64"),
      fileName: `resume-${req.user.id}-${Date.now()}.pdf`,
      folder: "/CareerAI/resumes",
      useUniqueFileName: true
    });

    const resume = await Resume.create({
      student: req.user.id,
      fileName: req.file.originalname,
      fileUrl: uploadedFile.url,
      publicId: uploadedFile.fileId
    });

    res.status(201).json({
      success: true,
      message: "Resume uploaded successfully",
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({
      student: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      resumes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    res.status(200).json({
      success: true,
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const analyzeResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user.id });
    const fileResponse = await fetch(resume.fileUrl);

    if (!fileResponse.ok) {
      throw new Error("Unable to download the uploaded resume for analysis");
    }

    const formData = new FormData();
    formData.append(
      "file",
      new Blob([await fileResponse.arrayBuffer()], {
        type: "application/pdf"
      }),
      resume.fileName
    );
    formData.append("target_role", profile?.targetRole || "General");

    const aiResponse = await fetch(`${AI_SERVICE_URL}/api/resume/analyze`, {
      method: "POST",
      body: formData
    });
    const result = await aiResponse.json().catch(() => ({}));

    if (!aiResponse.ok) {
      return res.status(502).json({
        success: false,
        message: result.detail || "Resume analysis service failed"
      });
    }

    const analysis = result.analysis;

    if (!analysis || typeof analysis !== "object") {
      throw new Error("Resume analysis returned an invalid response");
    }

    resume.analysis = analysis;
    resume.score = Number(analysis.overall_score) || 0;
    resume.skills = Array.isArray(analysis.skills) ? analysis.skills : [];
    resume.missingSkills = Array.isArray(analysis.missing_keywords)
      ? analysis.missing_keywords
      : [];
    resume.suggestions = Array.isArray(analysis.improvements)
      ? analysis.improvements
      : [];
    await resume.save();

    if (profile && resume.skills.length) {
      profile.skills = [
        ...new Set([...(profile.skills || []), ...resume.skills])
      ];
      await profile.save();
      req.app.get("io")?.to(req.user.id).emit("profile:updated");
    }

    await Notification.create({
      recipient: req.user.id,
      title: "Resume analysis complete",
      message: `Your resume scored ${resume.score}/100. Your detected skills now help personalize job matches.`,
      type: "resume",
      link: "/resume/results"
    });

    res.status(200).json({
      success: true,
      message: "Resume analyzed successfully",
      resume
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    if (resume.publicId) {
      await imagekit.deleteFile(resume.publicId);
    }

    await resume.deleteOne();

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

