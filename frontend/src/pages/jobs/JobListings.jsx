import { useEffect, useState } from "react";
import { Search, MapPin, BriefcaseBusiness } from "lucide-react";
import { io } from "socket.io-client";
import { Link } from "react-router-dom";
import { jobService } from "../../services/jobService";
import SectionPage from "../../components/SectionPage";

const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function JobListings() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadJobs = async (initial = false) => {
      try {
        const { data } = await jobService.list({ limit: 50 });
        if (active) setJobs(data.jobs || data);
      } catch {
        if (active && initial) setJobs([]);
      } finally {
        if (active && initial) setLoading(false);
      }
    };
    const socket = io(socketUrl, { withCredentials: true });
    socket.on("job:new", () => loadJobs());
    socket.on("job:updated", () => loadJobs());
    loadJobs(true);
    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const filtered = jobs.filter(job =>
    `${job.title} ${job.company} ${job.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <SectionPage
      title="Explore Opportunities"
      subtitle="Discover roles that match your skills and career goals."
    >
      <div className="surface mt-7 p-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
          <input
            className="input pl-11"
            placeholder="Search job title, company, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <p className="mt-8 text-slate-500">Loading jobs...</p>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {filtered.map(job => (
            <article key={job._id} className="surface p-6">
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <BriefcaseBusiness />
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {job.jobType || "Full time"}
                </span>
              </div>

              <h2 className="mt-5 text-lg font-bold">{job.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{job.company}</p>

              <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={16} /> {job.location}
              </p>

              <Link to={`/jobs/${job._id}`} className="btn-primary mt-6">
                View details
              </Link>
            </article>
          ))}

          {filtered.length === 0 && (
            <p className="text-sm text-slate-500">
              No matching jobs found.
            </p>
          )}
        </div>
      )}
    </SectionPage>
  );
}