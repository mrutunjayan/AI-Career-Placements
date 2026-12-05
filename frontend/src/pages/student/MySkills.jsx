import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SectionPage from "../../components/SectionPage";
import { LoaderCircle } from "lucide-react";
import api from "../../services/api";

export default function MySkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/profile")
      .then(({ data }) => setSkills(data.profile.skills || []))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load skills.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SectionPage
      title="My Skills"
      subtitle="Skills detected from your resume and saved on your profile."
    >
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Loading your skills...
        </div>
      ) : error ? (
        <p role="alert" className="mt-6 text-sm text-rose-700">{error}</p>
      ) : skills.length ? (
        <>
          <div className="mt-6 flex flex-wrap gap-3">
            {skills.map((skill) => (
              <span key={skill} className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
                {skill}
              </span>
            ))}
          </div>
          <Link to="/skills" className="btn-primary mt-7 inline-flex">
            Build my learning roadmap
          </Link>
        </>
      ) : (
        <div className="surface mt-6 p-6">
          <p className="text-sm text-slate-600">No skills added yet.</p>
          <Link to="/resume/upload" className="btn-primary mt-4 inline-flex">
            Upload a resume to find skills
          </Link>
        </div>
      )}
    </SectionPage>
  );
}