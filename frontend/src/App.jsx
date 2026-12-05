
import { Navigate, Route, Routes } from "react-router-dom";

// Layouts
import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import StudentLayout from "./layouts/StudentLayout";
import RecruiterLayout from "./layouts/RecruiterLayout";
import AdminLayout from "./layouts/AdminLayout";

// Common Components
import ProtectedRoute from "./components/ProtectedRoute";

// Landing Page
import LandingPage from "./pages/landing/LandingPage";

// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import CareerAssistant from "./pages/student/CareerAssistant";
import StudentProfile from "./pages/student/StudentProfile";
import MyApplications from "./pages/student/MyApplications";
import RecommendedJobs from "./pages/student/RecommendedJobs";
import MySkills from "./pages/student/MySkills";
import Notifications from "./pages/student/Notifications";
import Chat from "./pages/student/Chat";

// Resume Pages
import ResumeAnalyzer from "./pages/resume/ResumeAnalyzer";
import UploadResume from "./pages/resume/UploadResume";
import ResumeResults from "./pages/resume/ResumeResults";
import ResumeHistory from "./pages/resume/ResumeHistory";

// Jobs
import JobListings from "./pages/jobs/JobListings";
import JobDetails from "./pages/jobs/JobDetails";
import ApplyJob from "./pages/jobs/ApplyJob";

// Interview
import InterviewDashboard from "./pages/interview/InterviewDashboard";
import GroupDiscussion from "./pages/interview/GroupDiscussion";
import StartInterview from "./pages/interview/StartInterview";
import InterviewSession from "./pages/interview/InterviewSession";
import InterviewFeedback from "./pages/interview/InterviewFeedback";
import InterviewHistory from "./pages/interview/InterviewHistory";

// Skills
import SkillGapAnalyzer from "./pages/skills/SkillGapAnalyzer";
import LearningRoadmap from "./pages/skills/LearningRoadmap";
import LearningProgress from "./pages/skills/LearningProgress";

// Recruiter
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import PostJob from "./pages/recruiter/PostJob";
import ManageJobs from "./pages/recruiter/ManageJobs";
import Applicants from "./pages/recruiter/Applicants";
import CandidateDetails from "./pages/recruiter/CandidateDetails";
import ScheduleInterview from "./pages/recruiter/ScheduleInterview";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageRecruiters from "./pages/admin/ManageRecruiters";
import ManageJobsAdmin from "./pages/admin/ManageJobs";
import PlacementDrives from "./pages/admin/PlacementDrives";
import PlacementAnalytics from "./pages/admin/PlacementAnalytics";

export default function App() {
  return (
    <Routes>

      {/* ================= PUBLIC ROUTES ================= */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />

        <Route path="/jobs" element={<JobListings />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
      </Route>

      {/* ================= AUTHENTICATION ROUTES ================= */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/verify-email"
          element={<VerifyEmail />}
        />
      </Route>

      {/* ================= STUDENT ROUTES ================= */}
      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route element={<StudentLayout />}>

          <Route
            path="/student"
            element={<StudentDashboard />}
          />

          <Route
            path="/student/profile"
            element={<StudentProfile />}
          />

          <Route
            path="/student/applications"
            element={<MyApplications />}
          />

          <Route
            path="/student/recommended-jobs"
            element={<RecommendedJobs />}
          />

          <Route
            path="/student/skills"
            element={<MySkills />}
          />

          <Route
            path="/student/notifications"
            element={<Notifications />}
          />

          <Route
            path="/student/messages"
            element={<Chat />}
          />

          <Route
            path="/assistant"
            element={<CareerAssistant />}
          />

          {/* ================= RESUME ROUTES ================= */}
          <Route path="/resume" element={<ResumeAnalyzer />} />

          <Route
            path="/resume/upload"
            element={<UploadResume />}
          />

          <Route
            path="/resume/results"
            element={<ResumeResults />}
          />

          <Route
            path="/resume/history"
            element={<ResumeHistory />}
          />

          {/* ================= JOB APPLICATION ROUTES ================= */}
          <Route
            path="/jobs/:id/apply"
            element={<ApplyJob />}
          />

          {/* ================= AI MOCK INTERVIEW ROUTES ================= */}
          <Route
            path="/interview"
            element={<InterviewDashboard />}
          />

          <Route
            path="/interview/start"
            element={<StartInterview />}
          />

          <Route
            path="/interview/group-discussion"
            element={<GroupDiscussion />}
          />

          {/* Dynamic interview ID is required */}
          <Route
            path="/interview/session/:id"
            element={<InterviewSession />}
          />

          {/* Dynamic interview ID is required */}
          <Route
            path="/interview/feedback/:id"
            element={<InterviewFeedback />}
          />

          <Route
            path="/interview/history"
            element={<InterviewHistory />}
          />

          {/* ================= SKILL ANALYZER ROUTES ================= */}
          <Route
            path="/skills"
            element={<SkillGapAnalyzer />}
          />

          <Route
            path="/skills/roadmap"
            element={<LearningRoadmap />}
          />

          <Route
            path="/skills/progress"
            element={<LearningProgress />}
          />

        </Route>
      </Route>

      {/* ================= RECRUITER ROUTES ================= */}
      <Route element={<ProtectedRoute roles={["recruiter"]} />}>
        <Route element={<RecruiterLayout />}>

          <Route
            path="/recruiter"
            element={<RecruiterDashboard />}
          />

          <Route
            path="/recruiter/post-job"
            element={<PostJob />}
          />

          <Route
            path="/recruiter/jobs"
            element={<ManageJobs />}
          />

          <Route
            path="/recruiter/applicants"
            element={<Applicants />}
          />

          <Route
            path="/recruiter/messages"
            element={<Chat />}
          />

          <Route
            path="/recruiter/candidates/:id"
            element={<CandidateDetails />}
          />

          <Route
            path="/recruiter/schedule-interview"
            element={<ScheduleInterview />}
          />

        </Route>
      </Route>

      {/* ================= ADMIN ROUTES ================= */}
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<AdminLayout />}>

          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/students"
            element={<ManageStudents />}
          />

          <Route
            path="/admin/recruiters"
            element={<ManageRecruiters />}
          />

          <Route
            path="/admin/jobs"
            element={<ManageJobsAdmin />}
          />

          <Route
            path="/admin/drives"
            element={<PlacementDrives />}
          />

          <Route
            path="/admin/analytics"
            element={<PlacementAnalytics />}
          />

        </Route>
      </Route>

      {/* ================= FALLBACK ROUTE ================= */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
