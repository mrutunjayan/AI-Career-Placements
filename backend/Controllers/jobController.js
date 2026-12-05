
import Job from "../Models/Job.js";
import StudentProfile from "../Models/StudentProfile.js";
import User from "../Models/User.js";
import Notification from "../Models/Notification.js";

const publishJobUpdate = async (req, job, notify = false) => {
  const io = req.app.get("io");
  const profiles = await StudentProfile.find().select("user skills targetRole");
  const students = await User.find({
    _id: { $in: profiles.map((profile) => profile.user) },
    role: "student",
    isActive: true
  }).select("_id");
  const profileByUser = new Map(profiles.map((profile) => [profile.user.toString(), profile]));
  const jobSkills = [...(job.skills || []), ...(job.requirements || [])]
    .map((skill) => String(skill).trim().toLowerCase())
    .filter(Boolean);
  const title = job.title.toLowerCase();
  const recipients = students.filter((student) => {
    const profile = profileByUser.get(student._id.toString());
    const candidateSkills = (profile?.skills || []).map((skill) => skill.toLowerCase());
    const roleMatches = profile?.targetRole && title.includes(profile.targetRole.toLowerCase());
    return !jobSkills.length || roleMatches || jobSkills.some((required) =>
      candidateSkills.some((candidate) => candidate.includes(required) || required.includes(candidate))
    );
  });

  if (notify && recipients.length) {
    await Notification.insertMany(recipients.map((student) => ({
      recipient: student._id,
      title: "A new job matches your profile",
      message: `${job.title} at ${job.company} is now open.`,
      type: "job",
      link: `/jobs/${job._id}`
    })));
  }

  if (io) {
    const event = notify ? "job:new" : "job:updated";
    io.to("role:student").emit(event, { jobId: job._id.toString() });
  }
};

export const createJob = async (req, res) => {
  try {
    const {
      title, company, description, requirements,
      skills, location, jobType, experience,
      salaryMin, salaryMax, deadline, vacancies
    } = req.body;

    if (!title || !company || !description || !location) {
      return res.status(400).json({
        success: false,
        message: "Required job details are missing"
      });
    }

    const job = await Job.create({
      recruiter: req.user.id,
      title,
      company,
      description,
      requirements,
      skills,
      location,
      jobType,
      experience,
      salaryMin,
      salaryMax,
      deadline,
      vacancies
    });

    if (job.status === "active" && (!job.deadline || job.deadline > new Date())) {
      try {
        await publishJobUpdate(req, job, true);
      } catch (notificationError) {
        console.error("Job notification delivery failed:", notificationError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getJobs = async (req, res) => {
  try {
    const {
      search, location, jobType, experience,
      page = 1, limit = 10
    } = req.query;

    const filter = {
      status: "active",
      $or: [{ deadline: null }, { deadline: { $gt: new Date() } }]
    };

    if (search) filter.$text = { $search: search };

    if (location) {
      filter.location = {
        $regex: location,
        $options: "i"
      };
    }

    if (jobType) filter.jobType = jobType;
    if (experience) filter.experience = experience;

    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 50);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("recruiter", "name email")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
      Job.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("recruiter", "name email");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    res.status(200).json({
      success: true,
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied"
      });
    }

    const allowedFields = [
      "title", "company", "description", "requirements",
      "skills", "location", "jobType", "experience",
      "salaryMin", "salaryMax", "deadline", "vacancies", "status"
    ];

    const wasActive = job.status === "active" && (!job.deadline || job.deadline > new Date());

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    try {
      const isActive = job.status === "active" && (!job.deadline || job.deadline > new Date());
      await publishJobUpdate(req, job, isActive && !wasActive);
    } catch (notificationError) {
      console.error("Job update delivery failed:", notificationError.message);
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or access denied"
      });
    }

    req.app.get("io")?.to("role:student").emit("job:updated", { jobId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Job deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiter: req.user.id
    }).sort({ createdAt: -1 });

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

