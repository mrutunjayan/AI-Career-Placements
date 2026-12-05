
import User from "../Models/User.js";
import Job from "../Models/Job.js";
import Application from "../Models/Application.js";
import StudentProfile from "../Models/StudentProfile.js";
import RecruiterProfile from "../Models/RecruiterProfile.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
      hiredStudents,
      pendingRecruiters
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: "hired" }),
      RecruiterProfile.countDocuments({ isApproved: false })
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalStudents,
        totalRecruiters,
        totalJobs,
        totalApplications,
        hiredStudents,
        pendingRecruiters
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student"
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await RecruiterProfile.find()
      .populate("user", "name email isActive createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      recruiters
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const approveRecruiter = async (req, res) => {
  try {
    const recruiter = await RecruiterProfile.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Recruiter approved",
      recruiter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const existingUser = await User.findById(req.params.id);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (existingUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be deactivated here"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "User status updated",
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("recruiter", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const adminDeleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    await Application.deleteMany({ job: job._id });

    res.status(200).json({
      success: true,
      message: "Job and related applications deleted"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getPlacementAnalytics = async (req, res) => {
  try {
    const [
      applicationsByStatus,
      jobsByType,
      studentsByBranch,
      recentApplications
    ] = await Promise.all([
      Application.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),
      Job.aggregate([
        {
          $group: {
            _id: "$jobType",
            count: { $sum: 1 }
          }
        }
      ]),
      StudentProfile.aggregate([
        {
          $group: {
            _id: "$branch",
            count: { $sum: 1 }
          }
        }
      ]),
      Application.find()
        .populate("student", "name email")
        .populate("job", "title company")
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        applicationsByStatus,
        jobsByType,
        studentsByBranch,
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

