import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { aiService } from "../../services/aiService";
import api from "../../services/api";

export default function CareerAssistant() {
  const [profile, setProfile] = useState({});
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const messageEndRef = useRef(null);

  useEffect(() => {
    api.get("/students/profile")
      .then(({ data }) => {
        const { targetRole, skills, degree, experience } = data.profile;
        setProfile({ targetRole, skills, degree, experience });
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message ||
          "Unable to load profile context. You can still chat without it."
        );
      });
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (event) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || busy) return;

    const conversation = [...messages, { role: "user", content }];
    setMessages(conversation);
    setInput("");
    setError("");

    try {
      setBusy(true);
      const result = await aiService.careerChat({
        messages: conversation.slice(-12),
        profile
      });
      setMessages([...conversation, { role: "assistant", content: result.reply }]);
    } catch (requestError) {
      setError(requestError.message || "The assistant could not respond.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionPage
      title="Career Assistant"
      subtitle="Ask for practical help with resumes, skills, job search, or interview preparation."
    >
      <div className="surface mt-6 flex min-h-[32rem] flex-col p-4 sm:p-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <Sparkles size={20} />
          </span>
          <div>
            <h2 className="font-bold">CareerAI</h2>
            <p className="text-xs text-slate-500">
              Profile-aware career guidance · Not a substitute for professional advice
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto py-5">
          {!messages.length && (
            <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
              Hi! Ask me to review a resume bullet, plan what to learn for your target role,
              prepare for an interview, or improve your job-search strategy.
            </div>
          )}
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`max-w-[90%] whitespace-pre-wrap rounded-2xl p-4 text-sm ${
                message.role === "user"
                  ? "ml-auto bg-brand-600 text-white"
                  : "bg-slate-50 text-slate-700"
              }`}
            >
              {message.content}
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <LoaderCircle size={16} className="animate-spin" />
              Thinking...
            </div>
          )}
          <div ref={messageEndRef} />
        </div>

        {error && <p role="alert" className="mb-3 text-sm text-rose-700">{error}</p>}

        <form onSubmit={send} className="flex items-end gap-3 border-t border-slate-100 pt-4">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="input min-h-12 flex-1 resize-y"
            placeholder="Ask a career question..."
            maxLength={4000}
            rows={2}
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send message"
            className="btn-primary inline-flex h-12 items-center gap-2"
          >
            <Send size={17} />
            Send
          </button>
        </form>
      </div>
    </SectionPage>
  );
}
