import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LoaderCircle, Sparkles } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import api from "../../services/api";
import { jobService } from "../../services/jobService";
import { resumeService } from "../../services/resumeService";

export default function ApplyJob() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [details, setDetails] = useState({
    name: "",
    email: "",
    phone: "",
    education: { college: "", degree: "", branch: "", graduationYear: "" },
    skills: "",
    experience: ""
  });
  const [coverLetter, setCoverLetter] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    Promise.all([
      jobService.get(id),
      api.get("/students/profile"),
      resumeService.list(),
      jobService.myApplications()
    ])
      .then(([jobResponse, profileResponse, resumeResponse, applicationResponse]) => {
        const currentJob = jobResponse.data.job || jobResponse.data;
        setJob(currentJob);
        const profile = profileResponse.data.profile;
        const availableResumes = resumeResponse.data.resumes || [];
        setResumes(availableResumes);
        setResumeId(availableResumes[0]?._id || "");
        setDetails({
          name: profile.user?.name || "",
          email: profile.user?.email || "",
          phone: profile.phone || "",
          education: {
            college: profile.college || "",
            degree: profile.degree || "",
            branch: profile.branch || "",
            graduationYear: profile.graduationYear || ""
          },
          skills: [...new Set([...(profile.skills || []), ...(availableResumes[0]?.skills || [])])].join(", "),
          experience: (profile.experience || []).map((item) =>
            [item.position, item.company, item.duration, item.description].filter(Boolean).join(" · ")
          ).join("\n")
        });
        setSubmitted((applicationResponse.data.applications || []).some((application) =>
          application.job?._id === id
        ));
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load application details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const change = (event) => {
    const { name, value } = event.target;
    if (name.startsWith("education.")) {
      const field = name.slice("education.".length);
      setDetails((current) => ({
        ...current,
        education: { ...current.education, [field]: value }
      }));
      return;
    }
    setDetails((current) => ({ ...current, [name]: value }));
  };

  const generateLetter = async () => {
    setGenerating(true);
    setError("");
    try {
      const { data } = await api.post("/applications/cover-letter", { jobId: id, resumeId });
      setCoverLetter(data.coverLetter || "");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to generate a cover letter.");
    } finally {
      setGenerating(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setBusy(true);
      const { data } = await jobService.apply({
        jobId: id,
        resumeId,
        coverLetter,
        applicantDetails: {
          ...details,
          skills: details.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        }
      });
      setSubmitted(true);
      setCoverLetter("");
      setError(data.message || "Application submitted.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Application failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage title="Apply for Job" subtitle={job ? `${job.title} · ${job.company}` : "Review your details before submitting."}>
      {loading ? (
        <div className="mt-8 flex items-center gap-3">
          <LoaderCircle className="animate-spin text-brand-600" />
          Loading application details...
        </div>
      ) : submitted ? (
        <div className="surface mt-7 max-w-2xl p-6">
          <p className="font-bold text-emerald-800">Your application has been submitted.</p>
          <Link to="/student/applications" className="mt-4 inline-flex text-sm font-semibold text-brand-700">View application history</Link>
        </div>
      ) : resumes.length && job?.status === "active" && (!job.deadline || new Date(job.deadline) > new Date()) ? (
        <form onSubmit={submit} className="surface mt-7 max-w-3xl space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["name", "Full name", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone", "tel"],
              ["education.college", "College", "text"],
              ["education.degree", "Degree", "text"],
              ["education.branch", "Branch", "text"],
              ["education.graduationYear", "Graduation year", "number"]
            ].map(([name, label, type]) => {
              const value = name.startsWith("education.")
                ? details.education[name.slice("education.".length)]
                : details[name];
              return (
                <label key={name} className="block text-sm font-semibold">
                  {label}
                  <input className="input mt-2" type={type} name={name} value={value} onChange={change} required={name === "name" || name === "email"} />
                </label>
              );
            })}
          </div>

          <label className="block text-sm font-semibold">
            Skills
            <input className="input mt-2" name="skills" value={details.skills} onChange={change} />
          </label>

          <label className="block text-sm font-semibold">
            Experience
            <textarea className="input mt-2 min-h-24" name="experience" value={details.experience} onChange={change} />
          </label>

          <label className="block text-sm font-semibold">
            Resume
            <select
              className="input mt-2"
              value={resumeId}
              onChange={(event) => setResumeId(event.target.value)}
              required
            >
              {resumes.map((resume) => (
                <option key={resume._id} value={resume._id}>
                  {resume.fileName}{resume.analysis?.overall_score ? ` · Score ${resume.analysis.overall_score}/100` : ""}
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">Cover letter</span>
              <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700" disabled={generating} onClick={generateLetter}>
                {generating ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {generating ? "Generating..." : "Draft with AI"}
              </button>
            </div>
            <textarea className="input min-h-40" value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} placeholder="Optional. Draft a tailored letter and review it before submitting." />
          </div>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button disabled={busy || !resumeId} className="btn-primary">
            {busy ? "Submitting..." : "Submit application"}
          </button>
        </form>
      ) : (
        <div className="surface mt-7 max-w-xl p-6">
          <p className="text-sm text-slate-600">{job?.status !== "active" || (job?.deadline && new Date(job.deadline) <= new Date()) ? "This job is no longer accepting applications." : "Upload a resume before applying."}</p>
          {job?.status === "active" && <Link to="/resume/upload" className="btn-primary mt-4 inline-flex">Upload and analyze resume</Link>}
          {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
        </div>
      )}
    </SectionPage>
  );
}
