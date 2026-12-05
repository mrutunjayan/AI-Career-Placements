
import Application from "../Models/Application.js";
import Job from "../Models/Job.js";
import Resume from "../Models/Resume.js";
import Notification from "../Models/Notification.js";
import StudentProfile from "../Models/StudentProfile.js";
import { generateCoverLetter } from "../services/aiService.js";

const cleanText = (value, fallback = "", maxLength = 1000) =>
  (typeof value === "string" ? value : fallback).trim().slice(0, maxLength);

export const createApplicationCoverLetter = async (req, res, next) => {
  try {
    const { jobId, resumeId } = req.body;
    const job = await Job.findOne({
      _id: jobId,
      status: "active",
      $or: [{ deadline: null }, { deadline: { $gt: new Date() } }]
    });
    if (!job) {
      return res.status(404).json({ success: false, message: "Open job not found." });
    }

    const [profile, resume] = await Promise.all([
      StudentProfile.findOne({ user: req.user.id }),
      resumeId
        ? Resume.findOne({ _id: resumeId, student: req.user.id })
        : Resume.findOne({ student: req.user.id }).sort({ createdAt: -1 })
    ]);
    if (!profile) {
      return res.status(404).json({ success: false, message: "Student profile not found." });
    }

    const result = await generateCoverLetter({
      candidate: {
        name: req.user.name,
        skills: [...new Set([...(profile.skills || []), ...(resume?.skills || [])])],
        education: {
          college: profile.college,
          degree: profile.degree,
          branch: profile.branch,
          graduationYear: profile.graduationYear
        },
        experience: profile.experience || [],
        projects: profile.projects || [],
        resumeSummary: resume?.extractedText?.slice(0, 1200) || ""
      },
      job: {
        title: job.title,
        company: job.company,
        description: job.description.slice(0, 1600),
        skills: job.skills || [],
        requirements: job.requirements || []
      }
    });

    res.status(200).json({ success: true, coverLetter: result.coverLetter });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: "Cover letter generation is temporarily unavailable."
    });
  }
};

// ================= APPLY FOR JOB =================
export const applyForJob = async (req, res, next) => {
  try {
    const { jobId, resumeId, coverLetter } = req.body;

    if (!jobId || !resumeId) {
      return res.status(400).json({
        success: false,
        message: "Job ID and resume ID are required"
      });
    }

    // Find job
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.status !== "active" || (job.deadline && job.deadline <= new Date())) {
      return res.status(400).json({
        success: false,
        message: "This job is not accepting applications"
      });
    }

    // Check whether student already applied
    const existingApplication = await Application.findOne({
      student: req.user.id,
      job: jobId
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    // Verify resume belongs to logged-in student
    const resume = await Resume.findOne({
      _id: resumeId,
      student: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found"
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: "Student profile not found." });
    }
    const submitted = req.body.applicantDetails || {};
    const education = submitted.education || {};
    const submittedSkills = Array.isArray(submitted.skills)
      ? submitted.skills
      : typeof submitted.skills === "string"
        ? submitted.skills.split(",")
        : profile.skills;
    const applicantDetails = {
      name: cleanText(submitted.name, req.user.name, 120) || req.user.name,
      email: cleanText(submitted.email, req.user.email, 254).toLowerCase() || req.user.email,
      phone: cleanText(submitted.phone, profile.phone, 40),
      education: {
        college: cleanText(education.college, profile.college, 160),
        degree: cleanText(education.degree, profile.degree, 120),
        branch: cleanText(education.branch, profile.branch, 120),
        graduationYear: Number(education.graduationYear || profile.graduationYear) || null
      },
      skills: [...new Set(submittedSkills
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim().slice(0, 80))
        .filter(Boolean))].slice(0, 50),
      experience: cleanText(submitted.experience, JSON.stringify(profile.experience || []), 3000)
    };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantDetails.email)) {
      return res.status(400).json({ success: false, message: "Enter a valid contact email." });
    }

    // Create application
    const application = await Application.create({
      student: req.user.id,
      job: jobId,
      resume: resumeId,
      coverLetter: cleanText(coverLetter, "", 10000),
      applicantDetails,
      status: "applied"
    });

    await Notification.create({
      recipient: req.user.id,
      title: "Application submitted",
      message: `Your application for ${job.title} was submitted successfully.`,
      type: "application",
      link: "/student/applications"
    });

    res.status(201).json({
      success: true,
      message: "Job application submitted successfully",
      application
    });

  } catch (error) {
    // Handle duplicate application unique-index error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    next(error);
  }
};


// ================= GET MY APPLICATIONS =================
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({
      student: req.user.id
    })
      .populate("job")
      .populate("resume", "fileName fileUrl")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: applications.length,
      applications
    });

  } catch (error) {
    next(error);
  }
};


// ================= GET JOB APPLICANTS =================
export const getJobApplicants = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Verify job belongs to recruiter
    const job = await Job.findOne({
      _id: jobId,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied"
      });
    }

    const applicants = await Application.find({
      job: jobId
    })
      .populate("student", "name email phone")
      .populate("resume", "fileName fileUrl")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: applicants.length,
      applicants
    });

  } catch (error) {
    next(error);
  }
};


// ================= UPDATE APPLICATION STATUS =================
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { applicationId } = req.params;

    const allowedStatuses = [
      "under_review",
      "shortlisted",
      "interview",
      "rejected",
      "hired"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status"
      });
    }

    // Find application
    const application = await Application.findById(applicationId)
      .populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    // Only the job owner can update its application
    if (
      application.job.recruiter.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application"
      });
    }

    application.status = status;
    await application.save();

    await Notification.create({
      recipient: application.student,
      title: "Application status updated",
      message: `Your application for ${application.job.title} is now ${status.replace("_", " ")}.`,
      type: "application",
      link: "/student/applications"
    });

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application
    });

  } catch (error) {
    next(error);
  }
};

