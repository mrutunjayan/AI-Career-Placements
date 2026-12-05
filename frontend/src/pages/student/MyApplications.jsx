import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { jobService } from "../../services/jobService";

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    jobService.myApplications()
      .then(({ data }) => setApplications(data.applications || []))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load applications.");
      })
      .finally(() => setLoading(false));
  }, []);

  const statusLabel = (status = "") =>
    status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <SectionPage
      title="My Applications"
      subtitle="Track your job applications and their status."
    >
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Loading applications...
        </div>
      ) : error ? (
        <p role="alert" className="mt-6 text-sm text-rose-700">{error}</p>
      ) : applications.length ? (
        <div className="mt-6 space-y-3">
          {applications.map((application) => (
            <article key={application._id} className="surface flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  {application.job?.title || "Job unavailable"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {application.job?.company || "Company"} · Applied{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
                {statusLabel(application.status)}
              </span>
              {application.job?._id && (
                <Link to={`/jobs/${application.job._id}`} className="text-sm font-semibold text-brand-700">
                  View job
                </Link>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="surface mt-6 p-6">
          <p className="text-sm text-slate-600">You haven’t applied to any jobs yet.</p>
          <Link to="/student/recommended-jobs" className="btn-primary mt-4 inline-flex">
            Find matching jobs
          </Link>
        </div>
      )}
    </SectionPage>
  );
}