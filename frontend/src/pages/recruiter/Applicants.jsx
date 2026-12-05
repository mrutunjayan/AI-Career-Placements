import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, MessageCircle } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import api from "../../services/api";

export default function Applicants() {
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/jobs/my-jobs")
      .then(({ data }) => {
        const recruiterJobs = data.jobs || [];
        setJobs(recruiterJobs);
        setJobId(recruiterJobs[0]?._id || "");
      })
      .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load jobs."))
      .finally(() => setLoadingJobs(false));
  }, []);

  useEffect(() => {
    if (!jobId) return;
    api.get(`/applications/job/${jobId}`)
      .then(({ data }) => setApplicants(data.applicants || []))
      .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load applicants."))
      .finally(() => setLoadingApplicants(false));
  }, [jobId]);

  return (
    <SectionPage
      title="Applicants"
      subtitle="Review candidate profiles and application progress."
    >
      {error && <p role="alert" className="mb-4 text-sm text-rose-700">{error}</p>}
      {loadingJobs ? (
        <div className="mt-8 flex items-center gap-3"><LoaderCircle className="animate-spin" />Loading jobs...</div>
      ) : jobs.length ? (
        <>
          <label className="block max-w-xl text-sm font-semibold">
            Job posting
            <select className="input mt-2" value={jobId} onChange={(event) => {
              setLoadingApplicants(true);
              setError("");
              setJobId(event.target.value);
            }}>
              {jobs.map((job) => <option key={job._id} value={job._id}>{job.title} · {job.company}</option>)}
            </select>
          </label>
          <div className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {loadingApplicants ? (
              <div className="flex items-center gap-3 p-5"><LoaderCircle className="animate-spin" />Loading applicants...</div>
            ) : applicants.length ? applicants.map((application) => (
              <article key={application._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">{application.student?.name || "Candidate"}</h2>
                  <p className="mt-1 text-sm text-slate-500">{application.student?.email} · Applied {new Date(application.appliedAt).toLocaleDateString()}</p>
                  <p className="mt-1 text-xs font-semibold capitalize text-slate-600">{application.status?.replaceAll("_", " ")}</p>
                  {application.resume?.fileUrl && <a className="mt-1 inline-block text-xs font-semibold text-brand-700" href={application.resume.fileUrl} target="_blank" rel="noreferrer">View resume: {application.resume.fileName}</a>}
                </div>
                <Link
                  to={`/recruiter/messages?jobId=${jobId}&studentId=${application.student?._id}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
                >
                  <MessageCircle size={16} /> Message applicant
                </Link>
              </article>
            )) : <p className="p-5 text-sm text-slate-500">No applications for this job yet.</p>}
          </div>
        </>
      ) : <p className="mt-6 text-sm text-slate-500">Post a job to review applicants here.</p>}
    </SectionPage>
  );
}