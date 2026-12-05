import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { aiService } from "../../services/aiService";
import api from "../../services/api";

export default function LearningRoadmap() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const generateRoadmap = async () => {
      try {
        const { data } = await api.get("/students/profile");
        const profile = data.profile;
        if (!profile.skills?.length) {
          setError("Add skills to your profile or analyze a resume to generate your roadmap.");
          return;
        }

        const result = await aiService.skillGap({
          targetRole: profile.targetRole || "General",
          skills: profile.skills
        });
        setAnalysis(result.analysis);
      } catch (requestError) {
        setError(requestError.response?.data?.message || requestError.message || "Unable to generate your roadmap.");
      } finally {
        setLoading(false);
      }
    };

    generateRoadmap();
  }, []);

  return (
    <SectionPage
      title="Your Learning Roadmap"
      subtitle="A practical AI-generated path based on your saved skills and career goal."
    >
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Building your roadmap...
        </div>
      ) : error ? (
        <div className="surface mt-6 p-6">
          <p role="alert" className="text-sm text-slate-600">{error}</p>
          <Link to="/student/profile" className="btn-primary mt-4 inline-flex">
            Update my profile
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-slate-600">
            Role match: <strong>{analysis?.match_percentage ?? 0}%</strong>
          </p>
          <div className="mt-5 space-y-4">
            {(analysis?.roadmap || []).map((step) => (
              <article key={`${step.week}-${step.topic}`} className="surface flex gap-4 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {step.week}
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                    Week {step.week}
                  </p>
                  <h2 className="mt-1 font-bold text-slate-900">{step.topic}</h2>
                  <p className="mt-1 text-sm text-slate-600">{step.goal}</p>
                </div>
              </article>
            ))}
          </div>
          {analysis?.recommendations?.length > 0 && (
            <section className="surface mt-6 p-6">
              <h2 className="font-bold">Suggested learning resources</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {analysis.recommendations.map((item) => (
                  <li key={item.skill}>
                    <strong>{item.skill}:</strong> {item.learning_resource || item.reason}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </SectionPage>
  );
}
