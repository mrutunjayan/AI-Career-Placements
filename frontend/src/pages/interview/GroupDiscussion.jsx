import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Camera,
  CameraOff,
  LoaderCircle,
  Mic,
  MicOff,
  MessageSquareText,
  RotateCcw,
  Send,
  Volume2
} from "lucide-react";
import SectionPage from "../../components/SectionPage";
import { groupDiscussionService } from "../../services/groupDiscussionService";

const categories = ["general", "technology", "workplace", "current affairs"];
const difficulties = ["beginner", "intermediate", "advanced"];
const scoreLabels = [
  ["communication", "Communication"],
  ["relevance", "Relevance"],
  ["confidence", "Confidence in phrasing"],
  ["participation", "Participation"],
  ["argumentation", "Argumentation"],
  ["presentation", "Presentation"]
];

const formatDuration = (seconds) =>
  `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

const isStudentEntry = (entry) => entry.speakerType === "student";

function CameraPreview({ videoRef, cameraOn, cameraError, onToggle }) {
  return (
    <section className="surface overflow-hidden p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900">Your camera</h2>
        <span className={`flex items-center gap-1.5 text-xs font-semibold ${cameraOn ? "text-emerald-700" : "text-slate-500"}`}>
          <span className={`h-2 w-2 rounded-full ${cameraOn ? "bg-emerald-500" : "bg-slate-300"}`} />
          {cameraOn ? "On" : "Off"}
        </span>
      </div>
      <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-900">
        <video ref={videoRef} autoPlay muted playsInline className={`h-full w-full object-cover ${cameraOn ? "" : "hidden"}`} />
        {!cameraOn && <div className="absolute inset-0 grid place-items-center text-slate-400"><CameraOff size={30} /></div>}
      </div>
      <button type="button" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-700" onClick={onToggle} aria-pressed={cameraOn}>
        {cameraOn ? <CameraOff size={16} /> : <Camera size={16} />}
        {cameraOn ? "Turn camera off" : "Turn camera on"}
      </button>
      <p className="mt-2 text-xs text-slate-500">Local preview only. Video is not recorded or uploaded.</p>
      {cameraError && <p role="alert" className="mt-2 text-xs text-rose-700">{cameraError}</p>}
    </section>
  );
}

export default function GroupDiscussion() {
  const [category, setCategory] = useState("general");
  const [difficulty, setDifficulty] = useState("intermediate");
  const [discussion, setDiscussion] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakResponses, setSpeakResponses] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");
  const [assistantSpeaking, setAssistantSpeaking] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const SpeechRecognition = typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;
  const speechSupported = Boolean(SpeechRecognition);
  const assistantVoices = availableVoices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));

  useEffect(() => {
    if (!discussion || feedback) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - new Date(discussion.startedAt).getTime()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [discussion, feedback]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcript, interim]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = cameraStreamRef.current;
  }, [cameraOn, discussion, feedback]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return undefined;
    const updateVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
    const initialLoad = window.setTimeout(updateVoices, 0);
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    return () => {
      window.clearTimeout(initialLoad);
      window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
    };
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraOn(false);
  };

  const toggleCamera = async () => {
    if (cameraStreamRef.current) {
      stopCamera();
      setCameraError("");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not available in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      cameraStreamRef.current = stream;
      setCameraOn(true);
      setCameraError("");
    } catch (requestError) {
      setCameraError(requestError.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access and try again."
        : "Unable to start the camera. Check that it is connected and not in use.");
    }
  };

  const start = async (event) => {
    event.preventDefault();
    setStarting(true);
    setError("");
    try {
      const { data } = await groupDiscussionService.start({ category, difficulty });
      setDiscussion(data.discussion);
      setTranscript(data.discussion.transcript || []);
      setFeedback(null);
      setElapsedSeconds(0);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create a discussion right now.");
    } finally {
      setStarting(false);
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
    setInterim("");
  };

  const startRecording = () => {
    if (!SpeechRecognition) {
      setError("Speech recognition is unavailable in this browser. You can type your contribution instead.");
      return;
    }
    setError("");
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const text = event.results[index][0].transcript;
          if (event.results[index].isFinal) finalText += text;
          else interimText += text;
        }
        if (finalText.trim()) {
          setDraft((current) => current ? `${current} ${finalText.trim()}` : finalText.trim());
        }
        setInterim(interimText);
      };
      recognition.onerror = (event) => {
        setError(event.error === "not-allowed"
          ? "Microphone permission was denied. Allow microphone access and try again."
          : `Speech recognition stopped: ${event.error}.`);
        setListening(false);
        setInterim("");
        recognitionRef.current = null;
      };
      recognition.onend = () => {
        setListening(false);
        setInterim("");
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setError("Unable to start microphone input.");
      setListening(false);
    }
  };

  const submitTurn = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || listening || !discussion) return;
    setSending(true);
    setError("");
    try {
      const { data } = await groupDiscussionService.addTurn(discussion._id, text);
      setTranscript((current) => [...current, data.studentTurn, data.aiTurn]);
      setDiscussion((current) => ({ ...current, participation: data.participation }));
      setDraft("");
      if (speakResponses && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(`${data.aiTurn.speakerName}: ${data.aiTurn.text}`);
        utterance.rate = 0.96;
        const voice = availableVoices.find((item) => item.voiceURI === selectedVoiceURI);
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        }
        utterance.onstart = () => setAssistantSpeaking(true);
        utterance.onend = () => setAssistantSpeaking(false);
        utterance.onerror = () => setAssistantSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Your contribution could not be added.");
    } finally {
      setSending(false);
    }
  };

  const finish = async () => {
    if (!discussion || finishing) return;
    stopRecording();
    if (draft.trim()) {
      setError("Submit your drafted contribution before requesting feedback.");
      return;
    }
    setFinishing(true);
    setError("");
    try {
      const { data } = await groupDiscussionService.complete(discussion._id);
      setFeedback(data.feedback);
      setDiscussion(data.discussion);
      stopCamera();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      setAssistantSpeaking(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to evaluate this discussion.");
    } finally {
      setFinishing(false);
    }
  };

  const reset = () => {
    stopRecording();
    stopCamera();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setAssistantSpeaking(false);
    setDiscussion(null);
    setTranscript([]);
    setFeedback(null);
    setDraft("");
    setError("");
    setElapsedSeconds(0);
  };

  if (feedback) {
    return (
      <SectionPage title="Discussion feedback" subtitle={discussion?.topic}>
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
          <section className="surface p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">Overall performance</p>
                <p className="mt-1 text-4xl font-extrabold text-slate-900">{feedback.overall_score}<span className="text-xl text-slate-400">/100</span></p>
              </div>
              <p className="text-sm text-slate-500">{formatDuration(discussion?.durationSeconds || elapsedSeconds)}</p>
            </div>
            <p className="py-4 text-sm leading-6 text-slate-700">{feedback.summary}</p>
            <div className="space-y-4 border-t border-slate-200 pt-4">
              {scoreLabels.map(([key, label]) => (
                <div key={key}>
                  <div className="mb-1.5 flex justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-700">{label}</span>
                    <span className="font-bold text-slate-900">{feedback.scores?.[key] ?? 0}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${feedback.scores?.[key] ?? 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-5">
            <section className="surface p-5">
              <h2 className="font-bold text-slate-900">What worked</h2>
              <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-600">
                {(feedback.strengths || []).map((item, index) => <li key={`${index}-${item}`}>• {item}</li>)}
              </ul>
            </section>
            <section className="surface p-5">
              <h2 className="font-bold text-slate-900">Next improvements</h2>
              <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-600">
                {(feedback.improvements || []).map((item, index) => <li key={`${index}-${item}`}>• {item}</li>)}
              </ul>
            </section>
            {!!feedback.evidence?.length && (
              <section className="surface p-5">
                <h2 className="font-bold text-slate-900">Transcript evidence</h2>
                <div className="mt-3 space-y-3">
                  {feedback.evidence.map((item, index) => (
                    <blockquote key={`${index}-${item.quote}`} className="border-l-2 border-emerald-600 pl-3 text-sm text-slate-600">
                      <p className="italic">“{item.quote}”</p>
                      <p className="mt-1 not-italic">{item.feedback}</p>
                    </blockquote>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
        <button className="btn-primary mt-6 inline-flex items-center gap-2" onClick={reset}>
          <RotateCcw size={16} /> Practice another discussion
        </button>
      </SectionPage>
    );
  }

  if (!discussion) {
    return (
      <SectionPage title="Group discussion simulator" subtitle="Practice contributing to a moderated discussion with three AI participants.">
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form onSubmit={start} className="surface space-y-5 p-6">
          <label className="block text-sm font-semibold">
            Topic category
            <select className="input mt-2" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item} value={item}>{item.replace(/^./, (letter) => letter.toUpperCase())}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Difficulty
            <select className="input mt-2" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
              {difficulties.map((item) => <option key={item} value={item}>{item.replace(/^./, (letter) => letter.toUpperCase())}</option>)}
            </select>
          </label>
          {!speechSupported && <p className="text-sm text-amber-700">Microphone transcription is unavailable in this browser; you can still participate by typing.</p>}
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button type="submit" disabled={starting} className="btn-primary inline-flex items-center gap-2">
            {starting ? <LoaderCircle size={17} className="animate-spin" /> : <MessageSquareText size={17} />}
            {starting ? "Preparing discussion..." : "Generate topic and begin"}
          </button>
        </form>
        <CameraPreview videoRef={videoRef} cameraOn={cameraOn} cameraError={cameraError} onToggle={toggleCamera} />
        </div>
      </SectionPage>
    );
  }

  const studentTurns = discussion.participation?.studentTurns ||
    transcript.filter(isStudentEntry).length;

  return (
    <SectionPage title="Group discussion" subtitle="Speak or type your next contribution, then respond to the group.">
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <header className="border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase text-emerald-700">{category} · {difficulty}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{discussion.topic}</h2>
                <p className="mt-2 text-sm leading-5 text-slate-600">{discussion.context}</p>
              </div>
              <time className="shrink-0 rounded border border-slate-200 px-2.5 py-1 font-mono text-sm text-slate-600">{formatDuration(elapsedSeconds)}</time>
            </div>
          </header>

          <div className="max-h-[52vh] min-h-64 space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-5">
            {!transcript.length && (
              <div className="rounded border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
                Take the opening turn with a clear position, or start with a question for the group.
              </div>
            )}
            {transcript.map((entry, index) => {
              const isStudent = isStudentEntry(entry);
              return (
                <article key={entry._id || `${entry.speakerId}-${index}`} className={`flex ${isStudent ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[90%] rounded-lg border px-4 py-3 sm:max-w-[78%] ${isStudent ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-800"}`}>
                    <div className="flex items-center justify-between gap-5">
                      <span className={`text-xs font-bold ${isStudent ? "text-emerald-100" : "text-slate-500"}`}>{entry.speakerName}</span>
                      <time className={`text-[10px] ${isStudent ? "text-emerald-100" : "text-slate-400"}`}>{entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{entry.text}</p>
                  </div>
                </article>
              );
            })}
            {interim && <p className="ml-auto max-w-[85%] text-right text-sm italic text-slate-400">{interim}</p>}
            {sending && <p className="flex items-center gap-2 text-sm text-slate-500"><LoaderCircle size={15} className="animate-spin" />The group is responding...</p>}
            <div ref={transcriptEndRef} />
          </div>

          <form onSubmit={submitTurn} className="border-t border-slate-200 p-3 sm:p-4">
            <label htmlFor="gd-contribution" className="sr-only">Your contribution</label>
            <textarea
              id="gd-contribution"
              className="input min-h-24 resize-y"
              maxLength={1600}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Add an argument, example, or build on someone’s point..."
              disabled={sending || listening}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                {speechSupported && (
                  <button type="button" className={`inline-flex items-center gap-2 text-sm font-semibold ${listening ? "text-rose-700" : "text-slate-700"}`} onClick={listening ? stopRecording : startRecording}>
                    {listening ? <MicOff size={17} /> : <Mic size={17} />}
                    {listening ? "Stop recording" : "Speak"}
                  </button>
                )}
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input type="checkbox" checked={speakResponses} onChange={(event) => {
                    setSpeakResponses(event.target.checked);
                    if (!event.target.checked && "speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                      setAssistantSpeaking(false);
                    }
                  }} />
                  <Volume2 size={15} /> AI voice assistant
                </label>
                {!!assistantVoices.length && speakResponses && (
                  <select
                    aria-label="AI voice"
                    className="input max-w-48 py-1.5 text-xs"
                    value={selectedVoiceURI}
                    onChange={(event) => setSelectedVoiceURI(event.target.value)}
                  >
                    <option value="">Default voice</option>
                    {assistantVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
                  </select>
                )}
                {assistantSpeaking && <span className="text-xs text-emerald-700">Speaking</span>}
                <span className="text-xs text-slate-400">{draft.length}/1600</span>
              </div>
              <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={sending || listening || !draft.trim()}>
                <Send size={15} /> Add to discussion
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <CameraPreview videoRef={videoRef} cameraOn={cameraOn} cameraError={cameraError} onToggle={toggleCamera} />
          <section className="surface p-5">
            <h2 className="text-sm font-bold text-slate-900">Participants</h2>
            <div className="mt-4 space-y-4">
              {discussion.participants.map((participant, index) => (
                <div key={participant.id} className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">{participant.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2)}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{participant.name}</p>
                    <p className="mt-0.5 text-xs leading-4 text-slate-500">{participant.style}</p>
                    <span className="sr-only">Participant {index + 1}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
              <div><p className="text-xs text-slate-500">Your turns</p><p className="mt-1 text-lg font-bold">{studentTurns}</p></div>
              <div><p className="text-xs text-slate-500">Words spoken</p><p className="mt-1 text-lg font-bold">{discussion.participation?.studentWords || 0}</p></div>
            </div>
          </section>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button type="button" onClick={finish} disabled={finishing || sending || listening} className="btn-primary flex w-full items-center justify-center gap-2">
            {finishing ? <LoaderCircle size={16} className="animate-spin" /> : <CheckCircle2 size={17} />}
            {finishing ? "Analyzing discussion..." : "End and get feedback"}
          </button>
        </aside>
      </div>
    </SectionPage>
  );
}