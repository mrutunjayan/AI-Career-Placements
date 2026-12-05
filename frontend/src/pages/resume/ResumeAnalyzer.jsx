import { Link } from "react-router-dom";
import { FileSearch, Upload, History } from "lucide-react";
import SectionPage from "../../components/SectionPage";

export default function ResumeAnalyzer() {
  return (
    <SectionPage
      title="AI Resume Analyzer"
      subtitle="Understand how well your resume matches your career goals."
    >
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <Link to="/resume/upload" className="surface p-7 transition hover:-translate-y-1">
          <Upload className="text-brand-600" size={30} />
          <h2 className="mt-4 text-lg font-bold">Upload Resume</h2>
          <p className="mt-2 text-sm text-slate-500">
            Upload a PDF and start your AI-powered analysis.
          </p>
        </Link>

        <Link to="/resume/history" className="surface p-7 transition hover:-translate-y-1">
          <History className="text-brand-600" size={30} />
          <h2 className="mt-4 text-lg font-bold">Resume History</h2>
          <p className="mt-2 text-sm text-slate-500">
            View previous resume uploads and reports.
          </p>
        </Link>
      </div>
    </SectionPage>
  );
}