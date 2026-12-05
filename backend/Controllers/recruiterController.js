
import RecruiterProfile from "../Models/RecruiterProfile.js";
import Job from "../Models/Job.js";
import Application from "../Models/Application.js";

export const getRecruiterProfile = async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({
      user: req.user.id
    }).populate("user", "name email avatar");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found"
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

export const updateRecruiterProfile = async (req, res) => {
  try {
    const allowedFields = [
      "companyName", "designation", "companyWebsite",
      "companyDescription", "companyLogo", "location", "phone"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const profile = await RecruiterProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("user", "name email avatar");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Recruiter profile not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Recruiter profile updated",
      profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getRecruiterDashboard = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const jobs = await Job.find({
      recruiter: recruiterId
    }).sort({ createdAt: -1 });

    const jobIds = jobs.map((job) => job._id);

    const [
      totalApplications,
      shortlisted,
      uniqueApplicants
    ] = await Promise.all([
      Application.countDocuments({ job: { $in: jobIds } }),
      Application.countDocuments({
        job: { $in: jobIds },
        status: "shortlisted"
      }),
      Application.distinct("student", {
        job: { $in: jobIds }
      })
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalJobs: jobs.length,
        activeJobs: jobs.filter(
          (job) => job.status === "active"
        ).length,
        totalApplications,
        shortlisted,
        uniqueApplicants: uniqueApplicants.length,
        recentJobs: jobs.slice(0, 5)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

