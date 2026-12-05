import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { io } from "socket.io-client";
import SectionPage from "../../components/SectionPage";
import api from "../../services/api";
import { resumeService } from "../../services/resumeService";

const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [latestResume, setLatestResume] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadRecommendations = () => api.get("/students/recommendations")
      .then(({ data }) => {
        if (active) setRecommendedJobs((data.recommendations || []).slice(0, 3));
      })
      .catch(() => {});

    Promise.all([
      api.get("/students/profile"),
      api.get("/students/dashboard"),
      resumeService.list(),
      api.get("/students/recommendations")
    ])
      .then(([profileResponse, dashboardResponse, resumeResponse, recommendationsResponse]) => {
        if (!active) return;
        setProfile(profileResponse.data.profile);
        setDashboard(dashboardResponse.data.dashboard);
        setLatestResume(resumeResponse.data.resumes?.[0] || null);
        setRecommendedJobs((recommendationsResponse.data.recommendations || []).slice(0, 3));
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load your dashboard.");
      })
      .finally(() => { if (active) setLoading(false); });

    const socket = io(socketUrl, { withCredentials: true });
    socket.on("job:new", loadRecommendations);
    socket.on("job:updated", loadRecommendations);
    socket.on("profile:updated", loadRecommendations);
    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const profileFields = profile
    ? ["college", "degree", "targetRole", "bio"].filter((field) => profile[field]).length
    : 0;
  const profileCompletion = Math.round((profileFields / 4) * 100);
  const recentApplications = (dashboard?.recentApplications || []).map(
    (application) =>
      `${application.job?.title || "Job"} · ${application.job?.company || "Company"} · ${application.status}`
  );

  return (
    <SectionPage
      title={`Welcome${profile?.user?.name ? `, ${profile.user.name}` : ""}`}
      subtitle="Your career progress, applications, and next steps at a glance."
      stats={[
        ["Profile completion", `${profileCompletion}%`, "Add education and a target role"],
        ["Applications", dashboard?.totalApplications ?? "—", "Track your submitted applications"],
        ["Resumes", dashboard?.resumes ?? "—", "Upload and analyze your latest resume"],
        ["Resume score", latestResume?.analysis ? `${latestResume.score}/100` : "Not analyzed", "Based on your latest resume"]
      ]}
      items={recentApplications}
    >
      {loading ? (
        <div className="mt-6 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Loading your career data...
        </div>
      ) : (
        <>
          {error && <p role="alert" className="mt-5 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["/resume/upload", "Analyze a resume"],
              ["/student/recommended-jobs", "Find recommended jobs"],
              ["/skills", "Build my skills roadmap"],
              ["/assistant", "Ask the career assistant"]
            ].map(([to, label]) => (
              <Link key={to} to={to} className="surface p-4 text-sm font-semibold text-brand-700 hover:border-brand-300">
                {label}
              </Link>
            ))}
          </div>
          {!!recommendedJobs.length && (
            <section className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">Recommended for you</h2>
                <Link to="/student/recommended-jobs" className="text-sm font-semibold text-brand-700">See all</Link>
              </div>
              <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
                {recommendedJobs.map((job) => (
                  <Link key={job._id} to={`/jobs/${job._id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-900">{job.title}</span>
                      <span className="mt-1 block truncate text-xs text-slate-500">{job.company} · {job.location}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-emerald-700">{job.score}%</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </SectionPage>
  );
}
