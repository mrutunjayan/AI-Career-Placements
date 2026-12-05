import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { jobService } from "../../services/jobService";
import SectionPage from "../../components/SectionPage";
import useAuth from "../../hooks/useAuth";

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);

  useEffect(() => {
    jobService.get(id)
      .then(({ data }) => setJob(data.job || data))
      .catch(() => setJob(null));
  }, [id]);

  if (!job) {
    return <SectionPage title="Job Details" subtitle="Loading job information or job not found." />;
  }

  const acceptingApplications = job.status === "active" &&
    (!job.deadline || new Date(job.deadline) > new Date());

  return (
    <SectionPage title={job.title} subtitle={job.company}>
      <div className="surface mt-7 p-6">
        <h2 className="text-lg font-bold">Job description</h2>
        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
          {job.description}
        </p>

        <p className="mt-6 text-sm text-slate-500">
          Location: {job.location}
        </p>

        {acceptingApplications && user?.role === "student" && (
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={`/jobs/${id}/apply`} className="btn-primary">
              Apply for this job
            </Link>
            <Link to={`/student/messages?jobId=${id}`} className="btn-secondary">
              Message recruiter
            </Link>
          </div>
        )}
        {!acceptingApplications && <p className="mt-7 text-sm font-semibold text-slate-500">This job is no longer accepting applications.</p>}
      </div>
    </SectionPage>
  );
}