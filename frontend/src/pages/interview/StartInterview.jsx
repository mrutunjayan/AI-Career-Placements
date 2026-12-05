
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SectionPage from "../../components/SectionPage";
import { aiService } from "../../services/aiService";

export default function StartInterview() {
  const [role, setRole] = useState("MERN Stack Developer");
  const [technology, setTechnology] = useState("MERN Stack");
  const [type, setType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const start = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      const response = await aiService.startInterview({
        role,
        technology,
        type,
        difficulty,
        numberOfQuestions
      });

      const data = response.data;
      const interview = data.interview;

      if (!data.success || !interview?._id) {
        throw new Error(
          data.message || "Interview could not be created."
        );
      }

      if (!Array.isArray(interview.questions) ||
          interview.questions.length === 0) {
        throw new Error("No interview questions were generated.");
      }


      console.log("Interview response:", data);
console.log("Interview ID:", interview?._id);

navigate(`/interview/session/${interview._id}`);

      navigate(`/interview/session/${interview._id}`);

    } catch (err) {
      console.error("Start Interview Error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Unable to start the interview."
      );

    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage
      title="Configure your interview"
      subtitle="Choose the interview that matches your career goal."
    >
      <form
        onSubmit={start}
        className="surface mt-7 max-w-2xl space-y-5 p-6"
      >
        <label className="block text-sm font-semibold">
          Target role
          <input
            className="input mt-2"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
        </label>

        <label className="block text-sm font-semibold">
          Technology
          <input
            className="input mt-2"
            value={technology}
            onChange={(e) => setTechnology(e.target.value)}
            required
          />
        </label>

        <label className="block text-sm font-semibold">
          Interview type
          <select
            className="input mt-2"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="Technical">Technical</option>
            <option value="HR">HR</option>
            <option value="Behavioral">Behavioral</option>
            <option value="Mixed">Mixed</option>
            <option value="Coding">Coding</option>
          </select>
        </label>

        <label className="block text-sm font-semibold">
          Difficulty
          <select
            className="input mt-2"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </label>

        <label className="block text-sm font-semibold">
          Number of questions
          <select
            className="input mt-2"
            value={numberOfQuestions}
            onChange={(e) =>
              setNumberOfQuestions(Number(e.target.value))
            }
          >
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
            <option value={15}>15 Questions</option>
            <option value={20}>20 Questions</option>
          </select>
        </label>

        {error && (
          <p className="text-sm text-rose-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Preparing interview..." : "Start interview"}
        </button>
      </form>
    </SectionPage>
  );
}
