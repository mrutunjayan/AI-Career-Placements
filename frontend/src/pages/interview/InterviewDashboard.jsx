import { Link } from "react-router-dom";
import { History, PlayCircle, UsersRound } from "lucide-react";
import SectionPage from "../../components/SectionPage";

export default function InterviewDashboard() {
  return (
    <SectionPage
      title="AI Mock Interviews"
      subtitle="Practice technical and behavioral interviews."
      stats={[
        ["Interviews completed", "04", "+2 this month"],
        ["Average score", "78%", "+6% improvement"],
        ["Practice time", "2.5 hrs", "Keep it up"]
      ]}
    >
      <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Link to="/interview/start" className="surface p-7">
          <PlayCircle size={32} className="text-brand-600" />
          <h2 className="mt-4 font-bold">Start a new interview</h2>
          <p className="mt-2 text-sm text-slate-500">
            Practice questions based on your target role.
          </p>
        </Link>

        <Link to="/interview/history" className="surface p-7">
          <History size={32} className="text-brand-600" />
          <h2 className="mt-4 font-bold">Interview history</h2>
          <p className="mt-2 text-sm text-slate-500">
            Review your previous practice sessions.
          </p>
        </Link>

        <Link to="/interview/group-discussion" className="surface p-7">
          <UsersRound size={32} className="text-emerald-700" />
          <h2 className="mt-4 font-bold">Group discussion simulator</h2>
          <p className="mt-2 text-sm text-slate-500">
            Practice a live discussion with AI participants and get structured feedback.
          </p>
        </Link>
      </div>
    </SectionPage>
  );
}