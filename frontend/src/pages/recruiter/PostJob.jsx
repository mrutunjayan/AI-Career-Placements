import { useState } from "react";
import SectionPage from "../../components/SectionPage";
import { jobService } from "../../services/jobService";

export default function PostJob() {
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    jobType: "Full-time",
    description: "",
    salary: ""
  });

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setBusy(true);

    try {
      const { data } = await jobService.create(form);
      setMessage(data.message || "Job posted successfully.");
    } catch (error) {
      setMessage(error.message || "Unable to post job.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage
      title="Post a Job"
      subtitle="Create a job listing and reach relevant candidates."
    >
      <form onSubmit={submit} className="surface mt-7 grid gap-5 p-6 md:grid-cols-2">
        {[
          ["title", "Job title"],
          ["company", "Company"],
          ["location", "Location"],
          ["salary", "Salary"]
        ].map(([name, label]) => (
          <label key={name} className="text-sm font-semibold">
            {label}
            <input
              className="input mt-2"
              name={name}
              value={form[name]}
              onChange={change}
              required
            />
          </label>
        ))}

        <label className="text-sm font-semibold">
          Job type
          <select
            className="input mt-2"
            name="jobType"
            value={form.jobType}
            onChange={change}
          >
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Internship</option>
            <option>Remote</option>
          </select>
        </label>

        <label className="text-sm font-semibold md:col-span-2">
          Job description
          <textarea
            className="input mt-2 min-h-40"
            name="description"
            value={form.description}
            onChange={change}
            required
          />
        </label>

        {message && <p className="text-sm text-brand-600 md:col-span-2">{message}</p>}

        <div className="md:col-span-2">
          <button disabled={busy} className="btn-primary">
            {busy ? "Publishing..." : "Publish job"}
          </button>
        </div>
      </form>
    </SectionPage>
  );
}