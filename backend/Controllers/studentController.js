import StudentProfile from "../Models/StudentProfile.js";
import Notification from "../Models/Notification.js";
import Application from "../Models/Application.js";
import Resume from "../Models/Resume.js";
import Job from "../Models/Job.js";
import { matchLiveJobs } from "../services/aiService.js";

export const getStudentRecommendations = async (req, res, next) => {
  try {
    const [profile, resume, jobs] = await Promise.all([
      StudentProfile.findOne({ user: req.user.id }),
      Resume.findOne({ student: req.user.id }).sort({ createdAt: -1 }),
      Job.find({
        status: "active",
        $or: [{ deadline: null }, { deadline: { $gt: new Date() } }]
      }).sort({ createdAt: -1 }).limit(50)
    ]);

    if (!profile) {
      return res.status(404).json({ success: false, message: "Student profile not found" });
    }

    const candidateSkills = [...new Set([
      ...(profile.skills || []),
      ...(resume?.skills || [])
    ].map((skill) => String(skill).trim()).filter(Boolean))];
    const candidate = {
      skills: candidateSkills,
      education: {
        college: profile.college,
        degree: profile.degree,
        branch: profile.branch,
        graduationYear: profile.graduationYear,
        cgpa: profile.cgpa
      },
      experience: profile.experience || [],
      projects: profile.projects || [],
      targetRole: profile.targetRole || "",
      resumeSummary: resume?.extractedText?.slice(0, 1200) || "",
      resumeAnalysis: resume?.analysis || {}
    };
    const jobInputs = jobs.map((job) => ({
      job_id: job._id.toString(),
      title: job.title,
      company: job.company,
      description: job.description.slice(0, 1200),
      skills: job.skills || [],
      requirements: job.requirements || [],
      experience: job.experience,
      location: job.location,
      jobType: job.jobType
    }));

    let aiRecommendations = [];
    let careerAdvice = "";
    if (jobs.length) {
      try {
        const aiResult = await matchLiveJobs({ candidate, jobs: jobInputs });
        aiRecommendations = Array.isArray(aiResult.recommendations) ? aiResult.recommendations : [];
        careerAdvice = typeof aiResult.career_advice === "string" ? aiResult.career_advice : "";
      } catch (error) {
        console.warn("AI job matching unavailable; using profile-based matching:", error.message);
      }
    }

    const aiByJob = new Map(aiRecommendations.map((item) => [String(item.job_id), item]));
    const normalizedCandidateSkills = candidateSkills.map((skill) => skill.toLowerCase());
    const recommendations = jobs.map((job) => {
      const requiredSkills = [...new Set([...(job.skills || []), ...(job.requirements || [])]
        .map((skill) => String(skill).trim())
        .filter(Boolean))];
      const normalizedRequirements = requiredSkills.map((skill) => skill.toLowerCase());
      const matchedSkills = candidateSkills.filter((skill) => normalizedRequirements.some((required) =>
        required.includes(skill.toLowerCase()) || skill.toLowerCase().includes(required)
      ));
      const missingSkills = requiredSkills.filter((required) => !normalizedCandidateSkills.some((skill) =>
        required.toLowerCase().includes(skill) || skill.includes(required.toLowerCase())
      ));
      const aiMatch = aiByJob.get(job._id.toString());
      const fallbackScore = requiredSkills.length
        ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
        : (profile.targetRole && job.title.toLowerCase().includes(profile.targetRole.toLowerCase()) ? 60 : 0);
      const score = Math.max(0, Math.min(100, Number.isFinite(Number(aiMatch?.match_percentage))
        ? Math.round(Number(aiMatch.match_percentage))
        : fallbackScore));
      const aiSkillsToLearn = Array.isArray(aiMatch?.skills_to_learn)
        ? aiMatch.skills_to_learn.filter((skill) => missingSkills.some((missing) =>
          missing.toLowerCase() === String(skill).toLowerCase()
        ))
        : [];
      const skillsToLearn = aiSkillsToLearn.length ? aiSkillsToLearn : missingSkills;

      return {
        ...job.toObject(),
        score,
        matchedSkills,
        missingSkills,
        skillsToLearn,
        reason: typeof aiMatch?.reason === "string"
          ? aiMatch.reason.slice(0, 400)
          : `${matchedSkills.length} of ${requiredSkills.length} listed skills match your profile.`
      };
    }).sort((left, right) => right.score - left.score);

    res.status(200).json({
      success: true,
      careerAdvice,
      candidateSkills,
      recommendations
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      user: req.user.id
    }).populate("user", "name email avatar");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    res.status(200).json({
      success: true,
      profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateStudentProfile = async (req, res) => {
  try {
    const allowedFields = [
  "phone",
  "college",
  "degree",
  "branch",
  "graduationYear",
  "cgpa",
  "skills",
  "experience",
  "projects",
  "linkedin",
  "github",
  "portfolio",
  "bio",
  "targetRole"
];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("user", "name email avatar");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }

    req.app.get("io")?.to(req.user.id).emit("profile:updated");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    const [
      totalApplications,
      shortlisted,
      interviews,
      resumes,
      recentApplications,
      activeJobs
    ] = await Promise.all([
      Application.countDocuments({ student: studentId }),
      Application.countDocuments({
        student: studentId,
        status: "shortlisted"
      }),
      Application.countDocuments({
        student: studentId,
        status: "interview"
      }),
      Resume.countDocuments({ student: studentId }),
      Application.find({ student: studentId })
        .populate("job", "title company location")
        .sort({ createdAt: -1 })
        .limit(5),
      Job.countDocuments({ status: "active" })
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalApplications,
        shortlisted,
        interviews,
        resumes,
        activeJobs,
        recentApplications
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getStudentSkills = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      user: req.user.id
    }).select("skills");

    res.status(200).json({
      success: true,
      skills: profile?.skills || []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

