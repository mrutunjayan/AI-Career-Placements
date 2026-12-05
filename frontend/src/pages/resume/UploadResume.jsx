import { useState } from "react";
import { UploadCloud, FileText } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { resumeService } from "../../services/resumeService";
import { useNavigate } from "react-router-dom";

export default function UploadResume() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const upload = async () => {
    if (!file) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Your PDF must be 5 MB or smaller.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setBusy(true);
      const { data } = await resumeService.upload(formData);
      const { data: analysisData } = await resumeService.analyze(
        data.resume._id
      );
      navigate("/resume/results", {
        state: { resume: analysisData.resume }
      });
    } catch (error) {
      const detail = error.response?.data?.message || error.message;
      setMessage(
        detail
          ? `Upload or analysis failed: ${detail}`
          : "Upload or analysis failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage
      title="Upload Resume"
      subtitle="Upload your latest resume in PDF format."
      action="Upload Resume"
    >
      <div className="surface mx-auto mt-8 max-w-2xl p-6 sm:p-10">
        <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 px-5 py-12 text-center">
          <UploadCloud size={42} className="text-brand-600" />
          <span className="mt-4 font-bold">Choose your resume</span>
          <span className="mt-2 text-sm text-slate-500">
            PDF format, maximum 5 MB
          </span>

          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={e => {
              const selectedFile = e.target.files?.[0] || null;
              setFile(selectedFile);
              setMessage("");
              if (selectedFile && selectedFile.type !== "application/pdf") {
                setFile(null);
                setMessage("Only PDF files are supported.");
              }
            }}
          />
        </label>

        {file && (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <FileText className="text-brand-600" />
            <span className="truncate text-sm font-semibold">{file.name}</span>
          </div>
        )}

        {message && <p className="mt-4 text-sm text-brand-700">{message}</p>}

        <button
          onClick={upload}
          disabled={busy}
          className="btn-primary mt-6 w-full"
        >
          {busy ? "Uploading..." : "Upload Resume"}
        </button>
      </div>
    </SectionPage>
  );
}