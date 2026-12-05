import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { resumeService } from "../../services/resumeService";

export default function ResumeResults() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [resume, setResume] = useState(location.state?.resume || null);
  const [loading, setLoading] = useState(!location.state?.resume);
  const [error, setError] = useState("");

  useEffect(() => {
    if (resume) return;

    const loadResume = async () => {
      try {
        const resumeId = searchParams.get("id");
        const { data } = resumeId
          ? await resumeService.get(resumeId)
          : await resumeService.list();
        const latestResume = resumeId ? data.resume : data.resumes?.[0];

        if (!latestResume?.analysis || !Object.keys(latestResume.analysis).length) {
          setError("No analyzed resume was found. Upload a PDF to get started.");
        } else {
          setResume(latestResume);
        }
      } catch (loadError) {
        setError(
          loadError.response?.data?.message || "Unable to load resume analysis."
        );
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, [resume, searchParams]);

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <LoaderCircle className="animate-spin text-brand-600" size={30} />
        <span className="ml-3">Loading analysis...</span>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <SectionPage title="Resume Analysis" subtitle={error}>
        <Link to="/resume/upload" className="btn-primary mt-6 inline-flex">
          Upload a resume
        </Link>
      </SectionPage>
    );
  }

  const analysis = resume.analysis || {};

  return (
    <SectionPage
      title="Resume Analysis"
      subtitle={analysis.summary || `Analysis for ${resume.fileName}`}
      stats={[
        ["Overall score", `${resume.score}/100`, "ATS readiness"],
        ["Skills detected", resume.skills?.length || 0, "Added to your profile"],
        ["Suggestions", resume.suggestions?.length || 0, "Areas to improve"]
      ]}
    >
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {[
          ["Detected skills", resume.skills],
          ["Strengths", analysis.strengths],
          ["Missing keywords", resume.missingSkills],
          ["Improvement suggestions", resume.suggestions]
        ].map(([title, items]) => (
          <section key={title} className="surface p-6">
            <h2 className="font-bold text-slate-900">{title}</h2>
            {items?.length ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">None identified.</p>
            )}
          </section>
        ))}
      </div>
      <Link to="/student/recommended-jobs" className="btn-primary mt-6 inline-flex">
        Explore jobs matched to your skills
      </Link>
    </SectionPage>
  );
}