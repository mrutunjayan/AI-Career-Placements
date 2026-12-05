import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, BriefcaseBusiness } from "lucide-react";
import { io } from "socket.io-client";
import SectionPage from "../../components/SectionPage";
import api from "../../services/api";
import { jobService } from "../../services/jobService";

const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function RecommendedJobs() {
  const [recommendations, setRecommendations] = useState([]);
  const [skills, setSkills] = useState([]);
  const [careerAdvice, setCareerAdvice] = useState("");
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async (initial = false) => {
      try {
        const [recommendationsResponse, applicationsResponse] = await Promise.all([
          api.get("/students/recommendations"),
          jobService.myApplications()
        ]);
        if (!active) return;
        setSkills(recommendationsResponse.data.candidateSkills || []);
        setCareerAdvice(recommendationsResponse.data.careerAdvice || "");
        setRecommendations(recommendationsResponse.data.recommendations || []);
        setAppliedIds(new Set(
          (applicationsResponse.data.applications || [])
            .map((application) => application.job?._id)
            .filter(Boolean)
        ));
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || "Unable to load recommendations.");
      } finally {
        if (active && initial) setLoading(false);
      }
    };

    const socket = io(socketUrl, { withCredentials: true });
    const refresh = () => load(false);
    socket.on("job:new", refresh);
    socket.on("job:updated", refresh);
    socket.on("profile:updated", refresh);
    load(true);
    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  return (
    <SectionPage
      title="Recommended Jobs"
      subtitle="Live openings ranked by how well their requirements match your profile."
    >
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Finding relevant openings...
        </div>
      ) : error ? (
        <p role="alert" className="mt-6 text-sm text-rose-700">{error}</p>
      ) : !skills.length ? (
        <div className="surface mt-6 p-6">
          <p className="font-semibold">Add your skills to personalize recommendations.</p>
          <p className="mt-2 text-sm text-slate-500">
            Upload a resume for automatic skill detection or add skills to your profile.
          </p>
          <Link to="/resume/upload" className="btn-primary mt-4 inline-flex">
            Analyze my resume
          </Link>
        </div>
      ) : recommendations.length ? (
        <>
          {careerAdvice && <p className="mt-5 border-l-2 border-brand-600 pl-3 text-sm text-slate-600">{careerAdvice}</p>}
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {recommendations.map((job) => (
              <article key={job._id} className="surface p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {job.company} · {job.location}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {job.score}% match
                </span>
              </div>
              {job.reason && <p className="mt-3 text-sm text-slate-600">{job.reason}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {(job.matchedSkills || []).slice(0, 5).map((skill) => (
                  <span key={skill} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-800">
                    {skill}
                  </span>
                ))}
              </div>
              {!!job.missingSkills?.length && (
                <p className="mt-3 text-xs text-slate-600"><strong>Missing:</strong> {job.missingSkills.join(", ")}</p>
              )}
              {!!job.skillsToLearn?.length && (
                <p className="mt-2 text-xs text-slate-600"><strong>Learn next:</strong> {job.skillsToLearn.join(", ")}</p>
              )}
              <div className="mt-5 flex items-center justify-between gap-3">
                <Link to={`/jobs/${job._id}`} className="text-sm font-semibold text-brand-700">
                  View details
                </Link>
                {appliedIds.has(job._id) ? (
                  <span className="text-sm font-semibold text-emerald-700">Applied</span>
                ) : (
                  <Link to={`/jobs/${job._id}/apply`} className="btn-primary inline-flex items-center gap-2">
                    <BriefcaseBusiness size={16} />
                    Apply
                  </Link>
                )}
              </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-6 text-sm text-slate-500">There are no active job openings right now.</p>
      )}
    </SectionPage>
  );
}