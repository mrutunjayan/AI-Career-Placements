
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import SectionPage from "../../components/SectionPage";
import api from "../../services/api";
import { aiService } from "../../services/aiService";

export default function InterviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Speech recognition
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // AI voice
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);

  const recognitionRef = useRef(null);
  const utteranceRef = useRef(null);
  const voiceRef = useRef(null);
  const autoSpeakRef = useRef(true);

  const currentQuestion = questions[currentIndex];

  // =====================================
  // SELECT FEMALE ENGLISH INDIA VOICE
  // =====================================
  const selectFemaleVoice = () => {
    const voices = window.speechSynthesis.getVoices();

    const englishIndianVoices = voices.filter(
      (voice) =>
        voice.lang.toLowerCase() === "en-in"
    );

    const femaleKeywords = [
      "female",
      "woman",
      "zira",
      "samantha",
      "karen",
      "susan",
      "heera",
      "veena",
      "google hindi female"
    ];

    const femaleIndianVoice = englishIndianVoices.find(
      (voice) =>
        femaleKeywords.some((keyword) =>
          voice.name.toLowerCase().includes(keyword)
        )
    );

    // Prefer a matching Indian English voice.
    // If the browser does not expose one, use its best English fallback.
    return (
      femaleIndianVoice ||
      englishIndianVoices[0] ||
      voices.find((voice) =>
        voice.lang.toLowerCase().startsWith("en")
      ) ||
      null
    );
  };

  // =====================================
  // SPEAK AI QUESTION
  // =====================================
  const speakQuestion = () => {
    if (!currentQuestion?.question) return;

    if (!("speechSynthesis" in window)) {
      setVoiceSupported(false);
      setFeedback("Text-to-speech is not supported in this browser.");
      return;
    }

    // Cancel previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      currentQuestion.question
    );

    utterance.lang = "en-IN";
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    const voice = selectFemaleVoice();

    if (voice) {
      utterance.voice = voice;
      voiceRef.current = voice;
    }

    utterance.onstart = () => {
      setSpeaking(true);
      setPaused(false);
    };

    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
      utteranceRef.current = null;
    };

    utterance.onerror = (event) => {
      console.error("Voice Error:", event.error);
      setSpeaking(false);
      setPaused(false);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;

    window.speechSynthesis.speak(utterance);
  };

  // =====================================
  // AUTO SPEAK WHEN QUESTION CHANGES
  // =====================================
  useEffect(() => {
    if (!currentQuestion?.question || !autoSpeakRef.current) {
      return;
    }

    const synth = window.speechSynthesis;

    const speakWhenReady = () => {
      // Avoid speaking if the student has already started recording.
      if (recognitionRef.current) return;

      speakQuestion();
    };

    if (synth.getVoices().length > 0) {
      speakWhenReady();
    } else {
      // Wait for browser voices to become available.
      synth.addEventListener(
        "voiceschanged",
        speakWhenReady,
        { once: true }
      );

      // Some browsers don't reliably fire voiceschanged.
      const fallback = window.setTimeout(() => {
        speakWhenReady();
      }, 1000);

      return () => {
        synth.removeEventListener(
          "voiceschanged",
          speakWhenReady
        );

        window.clearTimeout(fallback);
        synth.cancel();
      };
    }

    return () => {
      synth.cancel();
      setSpeaking(false);
      setPaused(false);
    };
  }, [currentIndex, currentQuestion?.question]);

  // =====================================
  // FETCH INTERVIEW QUESTIONS
  // =====================================
  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const { data } = await api.get(
          `/interviews/${id}/feedback`
        );

        const interviewQuestions = data.feedback?.questions;

        if (
          !Array.isArray(interviewQuestions) ||
          interviewQuestions.length === 0
        ) {
          throw new Error("Interview questions not found.");
        }

        setQuestions(interviewQuestions);

      } catch (error) {
        console.error("Fetch Interview Error:", error);

        setFeedback(
          error.response?.data?.message ||
          error.message ||
          "Unable to load interview."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchInterview();

    setSpeechSupported(
      Boolean(
        window.SpeechRecognition ||
        window.webkitSpeechRecognition
      )
    );

    setVoiceSupported(
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window
    );

    return () => {
      recognitionRef.current?.stop();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [id]);

  // =====================================
  // REPLAY QUESTION
  // =====================================
  const replayQuestion = () => {
    if (listening) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      setListening(false);
    }

    speakQuestion();
  };

  // =====================================
  // PAUSE / RESUME QUESTION
  // =====================================
  const togglePauseSpeech = () => {
    const synth = window.speechSynthesis;

    if (synth.paused) {
      synth.resume();
      setPaused(false);
    } else if (synth.speaking) {
      synth.pause();
      setPaused(true);
    }
  };

  // =====================================
  // STOP QUESTION AUDIO
  // =====================================
  const stopQuestionSpeech = () => {
    window.speechSynthesis.cancel();

    utteranceRef.current = null;
    setSpeaking(false);
    setPaused(false);
  };

  // =====================================
  // START / STOP MICROPHONE
  // =====================================
  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setFeedback("Speech recognition is not supported.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    // Stop AI voice before listening to the student.
    stopQuestionSpeech();

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setListening(true);
        setFeedback("Listening... Speak your answer.");
      };

      recognition.onresult = (event) => {
        let finalTranscript = "";
        let interimTranscript = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          const transcript = event.results[i][0].transcript;

          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript.trim()) {
          setAnswer((previous) =>
            previous
              ? `${previous} ${finalTranscript.trim()}`
              : finalTranscript.trim()
          );
        }

        // Show temporary speech while the student is speaking.
        if (interimTranscript.trim()) {
          setFeedback(`Listening: ${interimTranscript}`);
        }
      };

      recognition.onerror = (event) => {
        console.error("Recognition Error:", event.error);

        if (event.error === "not-allowed") {
          setFeedback(
            "Microphone permission denied. Allow microphone access."
          );
        } else if (event.error === "no-speech") {
          setFeedback("No speech detected. Please try again.");
        } else {
          setFeedback(
            `Speech recognition error: ${event.error}`
          );
        }

        setListening(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();

    } catch (error) {
      console.error("Microphone Error:", error);
      setListening(false);
      setFeedback("Unable to start microphone.");
    }
  };

  // =====================================
  // SUBMIT ANSWER
  // =====================================
  const submitAnswer = async () => {
    if (!answer.trim() || busy) return;

    // Stop audio and microphone.
    stopQuestionSpeech();

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListening(false);
    }

    try {
      setBusy(true);
      setFeedback("");

      const response = await aiService.answerInterview(id, {
        questionIndex: currentIndex,
        answer: answer.trim()
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message ||
          "Answer could not be saved."
        );
      }

      if (currentIndex < questions.length - 1) {
        setAnswer("");
        setFeedback("Answer saved successfully.");

        setCurrentIndex((previous) => previous + 1);

      } else {
        setFeedback(
          "All answers saved. AI is evaluating your interview..."
        );

        const result = await aiService.completeInterview(id);

        if (result.data.success) {
          autoSpeakRef.current = false;
          navigate(`/interview/feedback/${id}`);
        } else {
          throw new Error("Interview evaluation failed.");
        }
      }

    } catch (error) {
      console.error("Submit Answer Error:", error);

      setFeedback(
        error.response?.data?.message ||
        error.message ||
        "Could not submit your answer."
      );

    } finally {
      setBusy(false);
    }
  };

  // =====================================
  // LOADING SCREEN
  // =====================================
  if (loading) {
    return (
      <SectionPage title="Loading interview">
        <p className="mt-6">
          Preparing your AI voice interview...
        </p>
      </SectionPage>
    );
  }

  // =====================================
  // ERROR SCREEN
  // =====================================
  if (!questions.length) {
    return (
      <SectionPage title="Interview unavailable">
        <p className="mt-6 text-rose-600">{feedback}</p>

        <button
          onClick={() => navigate("/interview")}
          className="btn-primary mt-5"
        >
          Back to Interview
        </button>
      </SectionPage>
    );
  }

  // =====================================
  // MAIN INTERVIEW UI
  // =====================================
  return (
    <SectionPage
      title="AI Voice Interview"
      subtitle="Listen to the AI interviewer and answer naturally."
    >
      <div className="surface mt-7 max-w-3xl p-6">

        {/* Progress */}
        <div className="flex items-center justify-between">
          <p className="eyebrow">
            Question {currentIndex + 1} of {questions.length}
          </p>

          <span className="text-sm font-semibold text-brand-600">
            {Math.round(
              ((currentIndex + 1) / questions.length) * 100
            )}% Completed
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-brand-600 transition-all"
            style={{
              width: `${((currentIndex + 1) / questions.length) * 100}%`
            }}
          />
        </div>

        {/* AI Interviewer */}
        <div className="mt-7 rounded-2xl border border-brand-200 bg-brand-50 p-5">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl">
              👩‍💼
            </div>

            <div>
              <h3 className="font-bold text-brand-900">
                AI Interviewer
              </h3>

              <p className="text-xs text-brand-700">
                Female voice · English (India)
              </p>
            </div>
          </div>

          <h2 className="mt-5 text-lg font-bold text-gray-900">
            {currentQuestion.question}
          </h2>

          {currentQuestion.topic && (
            <p className="mt-2 text-sm text-gray-600">
              Topic: {currentQuestion.topic}
            </p>
          )}

          {/* Voice Controls */}
          <div className="mt-5 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={replayQuestion}
              disabled={!voiceSupported || listening || busy}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              🔊 Replay Question
            </button>

            <button
              type="button"
              onClick={togglePauseSpeech}
              disabled={!speaking || busy}
              className="rounded-lg border border-brand-300 bg-white px-4 py-2 text-sm font-semibold text-brand-700 disabled:opacity-50"
            >
              {paused ? "▶ Resume" : "⏸ Pause"}
            </button>

            <button
              type="button"
              onClick={stopQuestionSpeech}
              disabled={!speaking || busy}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
            >
              ⏹ Stop
            </button>

          </div>

          {speaking && (
            <p className="mt-4 animate-pulse text-sm font-medium text-brand-700">
              🔊 AI is speaking...
            </p>
          )}

          {!voiceSupported && (
            <p className="mt-3 text-sm text-red-600">
              Text-to-speech is not supported in this browser.
            </p>
          )}
        </div>

        {/* Student Answer */}
        <h3 className="mt-7 font-bold">
          Your Answer
        </h3>

        <textarea
          className="input mt-3 min-h-48"
          placeholder="Type your answer or use the microphone..."
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          disabled={busy}
        />

        {/* Microphone */}
        {speechSupported ? (
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            disabled={busy}
            className={`mt-4 rounded-xl px-5 py-3 font-semibold text-white disabled:opacity-50 ${
              listening
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {listening
              ? "⏹ Stop Recording"
              : "🎤 Start Speaking"}
          </button>
        ) : (
          <p className="mt-3 text-sm text-red-600">
            Speech recognition is not supported. Please use Chrome.
          </p>
        )}

        {listening && (
          <p className="mt-3 animate-pulse text-sm font-semibold text-red-600">
            ● Listening... Speak your answer.
          </p>
        )}

        {/* Feedback */}
        {feedback && (
          <p className="mt-4 rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
            {feedback}
          </p>
        )}

        {/* Submit */}
        <button
          type="button"
          onClick={submitAnswer}
          disabled={busy || !answer.trim()}
          className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy
            ? "Please wait..."
            : currentIndex === questions.length - 1
              ? "Finish Interview"
              : "Submit & Next"}
        </button>

      </div>
    </SectionPage>
  );
}
