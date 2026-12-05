import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useSearchParams } from "react-router-dom";
import { LoaderCircle, MessageCircle, Send } from "lucide-react";
import SectionPage from "../../components/SectionPage";
import useAuth from "../../hooks/useAuth";
import api from "../../services/api";

const socketUrl = import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

const conversationId = (conversation) => conversation?._id;

export default function Chat() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [presence, setPresence] = useState({});
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const socketRef = useRef(null);
  const selectedRef = useRef(null);
  const bottomRef = useRef(null);
  const role = user?.role;
  const currentUserId = user?.id || user?._id;

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  const loadConversations = async () => {
    const { data } = await api.get("/conversations");
    setConversations(data.conversations || []);
    return data.conversations || [];
  };

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;
    socket.on("connect_error", () => {
      if (active) setError("Live chat is unavailable. Check your connection and sign in again.");
    });
    socket.on("chat:message", (message) => {
      if (conversationId(selectedRef.current) === message.conversation) {
        setMessages((current) => current.some((item) => item._id === message._id)
          ? current
          : [...current, message]);
      }
      loadConversations().catch(() => {});
    });
    socket.on("chat:notification", () => loadConversations().catch(() => {}));
    socket.on("presence:update", ({ userId, online }) => {
      setPresence((current) => ({ ...current, [userId]: online }));
    });

    const initialize = async () => {
      try {
        const items = await loadConversations();
        const jobId = searchParams.get("jobId");
        const studentId = searchParams.get("studentId");
        if (jobId) {
          const { data } = await api.post("/conversations", { jobId, ...(studentId ? { studentId } : {}) });
          const refreshed = await loadConversations();
          setSelected(refreshed.find((item) => conversationId(item) === conversationId(data.conversation)) || data.conversation);
        } else if (items.length) {
          setSelected(items[0]);
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || "Unable to load conversations.");
      } finally {
        if (active) setLoading(false);
      }
    };
    initialize();

    return () => {
      active = false;
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, searchParams]);

  useEffect(() => {
    if (!selected || !socketRef.current) return undefined;
    const id = conversationId(selected);
    socketRef.current.emit("chat:join", { conversationId: id }, (result) => {
      if (!result?.success) setError(result?.message || "Unable to join conversation.");
    });
    socketRef.current.emit("presence:query", { conversationId: id });
    api.get(`/conversations/${id}/messages`)
      .then(({ data }) => setMessages(data.messages || []))
      .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load chat history."));
    socketRef.current.emit("chat:read", { conversationId: id });
    setConversations((items) => items.map((item) => conversationId(item) === id
      ? { ...item, unreadCount: 0 }
      : item));
    return () => socketRef.current?.emit("chat:leave", { conversationId: id });
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const send = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected || sending) return;
    setSending(true);
    socketRef.current?.emit("chat:send", {
      conversationId: conversationId(selected),
      text
    }, (result) => {
      setSending(false);
      if (!result?.success) {
        setError(result?.message || "Message could not be sent.");
        return;
      }
      setDraft("");
      setError("");
    });
  };

  const otherParticipant = (conversation) =>
    role === "student" ? conversation.recruiter : conversation.student;

  return (
    <SectionPage title="Messages" subtitle="Conversations about jobs and applications.">
      {error && <p role="alert" className="mb-4 text-sm text-rose-700">{error}</p>}
      {loading ? (
        <div className="mt-8 flex items-center gap-3"><LoaderCircle className="animate-spin" />Loading conversations...</div>
      ) : (
        <div className="grid min-h-[65vh] overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 md:border-b-0 md:border-r">
            <div className="border-b border-slate-200 px-4 py-3 text-sm font-bold">Your conversations</div>
            <div className="max-h-[28vh] overflow-y-auto md:max-h-[65vh]">
              {conversations.map((conversation) => {
                const participant = otherParticipant(conversation);
                const id = conversationId(conversation);
                return (
                  <button
                    key={id}
                    onClick={() => { setSelected(conversation); setError(""); }}
                    className={`w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 ${conversationId(selected) === id ? "bg-slate-50" : ""}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{participant?.name || "CareerAI member"}</span>
                      {conversation.unreadCount > 0 && <span className="rounded-full bg-emerald-600 px-2 text-xs text-white">{conversation.unreadCount}</span>}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500">{conversation.job?.title || "Job discussion"}</span>
                    <span className="mt-1 block truncate text-xs text-slate-400">{conversation.lastMessage || "Start the conversation"}</span>
                  </button>
                );
              })}
              {!conversations.length && <p className="p-4 text-sm text-slate-500">No conversations yet. Open a job or applicant profile to start one.</p>}
            </div>
          </aside>

          <section className="flex min-h-[50vh] min-w-0 flex-col md:min-h-0">
            {selected ? (
              <>
                <header className="border-b border-slate-200 px-5 py-3">
                  <p className="font-bold">{otherParticipant(selected)?.name || "CareerAI member"}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`h-2 w-2 rounded-full ${presence[otherParticipant(selected)?._id] ? "bg-emerald-500" : "bg-slate-300"}`} />
                    {presence[otherParticipant(selected)?._id] ? "Online" : "Offline"} · {selected.job?.title || "Job discussion"}
                  </p>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
                  {messages.map((message) => {
                    const mine = message.sender?._id === currentUserId || message.sender === currentUserId;
                    return (
                      <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] rounded-lg px-3 py-2 ${mine ? "bg-brand-700 text-white" : "bg-white text-slate-800 shadow-sm"}`}>
                          <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                          <time className={`mt-1 block text-right text-[10px] ${mine ? "text-brand-100" : "text-slate-400"}`}>
                            {new Date(message.createdAt).toLocaleString()}
                          </time>
                        </div>
                      </div>
                    );
                  })}
                  {!messages.length && <div className="flex h-full items-center justify-center text-sm text-slate-500"><MessageCircle size={16} className="mr-2" />Send the first message.</div>}
                  <div ref={bottomRef} />
                </div>
                <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3">
                  <input
                    className="input min-w-0 flex-1"
                    value={draft}
                    maxLength={3000}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write a message..."
                    aria-label="Message"
                  />
                  <button className="btn-primary px-3" disabled={sending || !draft.trim()} aria-label="Send message" title="Send message">
                    <Send size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">Select a conversation to view its messages.</div>
            )}
          </section>
        </div>
      )}
    </SectionPage>
  );
}