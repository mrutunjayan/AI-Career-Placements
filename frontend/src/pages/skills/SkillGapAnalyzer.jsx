import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SectionPage from "../../components/SectionPage";
import { aiService } from "../../services/aiService";
import api from "../../services/api";

export default function SkillGapAnalyzer() {
  const [role, setRole] = useState("");
  const [skills, setSkills] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/profile")
      .then(({ data }) => {
        setRole(data.profile.targetRole || "");
        setSkills((data.profile.skills || []).join(", "));
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load your profile.");
      })
      .finally(() => setLoading(false));
  }, []);

  const analyze = async e => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const data = await aiService.skillGap({
        targetRole: role,
        skills: skills.split(",").map(s => s.trim())
      });

      setResult(data);
    } catch (error) {
      setError(error.message || "Skill analysis failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage
      title="Skill Gap Analyzer"
      subtitle="Use your saved profile skills to see what to learn for your target role."
    >
      {error && <p role="alert" className="mt-5 text-sm text-rose-700">{error}</p>}
      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading your profile...</p>
      ) : (
      <form onSubmit={analyze} className="surface mt-7 max-w-2xl space-y-5 p-6">
        <label className="block text-sm font-semibold">
          Target role
          <input
            className="input mt-2"
            value={role}
            onChange={e => setRole(e.target.value)}
            placeholder="For example, Frontend Developer"
            required
          />
        </label>

        <label className="block text-sm font-semibold">
          Your skills (comma separated)
          <textarea
            className="input mt-2 min-h-28"
            value={skills}
            onChange={e => setSkills(e.target.value)}
            placeholder="React, JavaScript, CSS"
            required
          />
        </label>

        <button disabled={busy} className="btn-primary">
          {busy ? "Analyzing..." : "Analyze skill gap"}
        </button>
      </form>
      )}

      {result?.analysis && (
        <div className="surface mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Your role match</h2>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700">
              {result.analysis.match_percentage}% match
            </span>
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {[
              ["Already matched", result.analysis.matched_skills],
              ["Skills to build", result.analysis.missing_skills]
            ].map(([title, items]) => (
              <section key={title}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {items?.length ? items.join(", ") : "No additional skills identified."}
                </p>
              </section>
            ))}
          </div>
          <div className="mt-5">
            <h3 className="font-semibold">Recommended next steps</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-600">
              {(result.analysis.recommendations || []).map((item, index) => (
                <li key={`${item.skill}-${index}`}>
                  <strong>{item.skill}</strong> ({item.priority}): {item.reason}
                  {item.learning_resource && ` Resource: ${item.learning_resource}`}
                </li>
              ))}
            </ul>
          </div>
          <Link to="/skills/roadmap" className="btn-primary mt-6 inline-flex">
            View full learning roadmap
          </Link>
        </div>
      )}
    </SectionPage>
  );
}