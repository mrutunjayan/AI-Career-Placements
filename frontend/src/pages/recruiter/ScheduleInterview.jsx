import { useState } from "react";
import SectionPage from "../../components/SectionPage";

export default function ScheduleInterview() {
  const [form, setForm] = useState({
    candidateEmail: "",
    date: "",
    time: "",
    interviewType: "Technical"
  });

  return (
    <SectionPage
      title="Schedule Interview"
      subtitle="Coordinate interview details with shortlisted candidates."
    >
      <form
        className="surface mt-7 max-w-xl space-y-5 p-6"
        onSubmit={e => {
          e.preventDefault();
          alert("Connect this form to your interview scheduling API.");
        }}
      >
        <label className="block text-sm font-semibold">
          Candidate email
          <input
            className="input mt-2"
            type="email"
            required
            value={form.candidateEmail}
            onChange={e => setForm({ ...form, candidateEmail: e.target.value })}
          />
        </label>

        <label className="block text-sm font-semibold">
          Interview date
          <input
            className="input mt-2"
            type="date"
            required
            value={form.date}
            onChange={e => setForm({ ...form, date: e.target.value })}
          />
        </label>

        <label className="block text-sm font-semibold">
          Interview time
          <input
            className="input mt-2"
            type="time"
            required
            value={form.time}
            onChange={e => setForm({ ...form, time: e.target.value })}
          />
        </label>

        <label className="block text-sm font-semibold">
          Interview type
          <select
            className="input mt-2"
            value={form.interviewType}
            onChange={e => setForm({ ...form, interviewType: e.target.value })}
          >
            <option>Technical</option>
            <option>HR</option>
            <option>Video</option>
          </select>
        </label>

        <button className="btn-primary">Schedule interview</button>
      </form>
    </SectionPage>
  );
}