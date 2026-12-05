import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { resumeService } from "../../services/resumeService";

export default function ResumeHistory() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    resumeService.list()
      .then(({ data }) => setResumes(data.resumes || []))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load resumes.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SectionPage
      title="Resume History"
      subtitle="Access your previous resume uploads and reports."
    >
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Loading resumes...
        </div>
      ) : error ? (
        <p className="mt-6 text-sm text-rose-700">{error}</p>
      ) : resumes.length ? (
        <div className="mt-6 space-y-3">
          {resumes.map((resume) => (
            <Link
              key={resume._id}
              to={`/resume/results?id=${resume._id}`}
              className="surface flex flex-wrap items-center justify-between gap-3 p-5 hover:border-brand-300"
            >
              <span className="font-semibold">{resume.fileName}</span>
              <span className="text-sm text-slate-500">
                {resume.analysis && Object.keys(resume.analysis).length
                  ? `Score ${resume.score}/100`
                  : "Analysis pending"}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-slate-500">No resumes uploaded yet.</p>
      )}
    </SectionPage>
  );
}