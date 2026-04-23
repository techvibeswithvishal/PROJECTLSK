import React, { useEffect, useRef, useState } from "react";
import voiceAgent from "../rl/voiceAgent";
import "./styling/voicetovoice.css";

const VoiceToVoiceMode = () => {
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("Ready");
  const [mode, setMode] = useState("idle");

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(
    localStorage.getItem("selectedVoiceURI") || ""
  );

  const [aiMode, setAiMode] = useState(false);

  const recognitionRef = useRef(null);
  const mountedRef = useRef(true);
  const autoResumeRef = useRef(false);
  const manualStopSpeechRef = useRef(false);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || window.location.origin;

  const safeSet = (setter, value) => {
    if (mountedRef.current) setter(value);
  };

  useEffect(() => {
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);

      if (!selectedVoiceURI && list.length > 0) {
        const best =
          list.find((v) => v.lang?.includes("en")) || list[0];
        setSelectedVoiceURI(best.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoiceURI]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      stopRecognition(false, false);
      stopSpeaking(false);
    };
  }, []);

  const stopRecognition = (
    showMessage = true,
    manual = true
  ) => {
    if (manual) autoResumeRef.current = false;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    recognitionRef.current = null;

    safeSet(setIsListening, false);
    safeSet(setMode, "idle");

    if (showMessage) {
      safeSet(setStatus, "Listening stopped");
    }
  };

  const stopSpeaking = (showMessage = true) => {
    manualStopSpeechRef.current = true;
    window.speechSynthesis.cancel();

    safeSet(setIsSpeaking, false);
    safeSet(setMode, "idle");

    if (showMessage) {
      safeSet(setStatus, "Speech stopped");
    }
  };

  const speakResponse = (text) => {
    if (!text) return;

    stopRecognition(false, false);
    manualStopSpeechRef.current = false;

    const utterance = new SpeechSynthesisUtterance(text);

    const selected = voices.find(
      (v) => v.voiceURI === selectedVoiceURI
    );

    if (selected) utterance.voice = selected;

    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      safeSet(setIsSpeaking, true);
      safeSet(setMode, "speaking");
      safeSet(setStatus, "Speaking...");
    };

    utterance.onend = () => {
      safeSet(setIsSpeaking, false);
      safeSet(setMode, "idle");
      safeSet(setStatus, "Ready");

      if (
        autoResumeRef.current &&
        !manualStopSpeechRef.current
      ) {
        setTimeout(() => {
          startRecognition();
        }, 300);
      }
    };

    utterance.onerror = () => {
      safeSet(setIsSpeaking, false);
      safeSet(setMode, "idle");
      safeSet(setStatus, "Speech error");
    };

    window.speechSynthesis.speak(utterance);
  };

  const getReply = async (text) => {
    try {
      safeSet(setIsProcessing, true);
      safeSet(setMode, "thinking");
      safeSet(setStatus, "Thinking...");

      if (aiMode) {
        const res = await fetch(`${BACKEND_URL}/api/ai/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ message: text })
        });

        const data = await res.json();
        return data.reply || "No response found.";
      }

      return await voiceAgent.act(text);
    } catch (error) {
      console.error(error);
      return "Something went wrong.";
    } finally {
      safeSet(setIsProcessing, false);
    }
  };

  const startRecognition = () => {
    if (recognitionRef.current) return;
    if (isSpeaking || isProcessing) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      safeSet(
        setResponse,
        "Speech recognition not supported."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      safeSet(setIsListening, true);
      safeSet(setMode, "listening");
      safeSet(setStatus, "Listening...");
    };

    recognition.onresult = async (event) => {
      const result =
        event.results[event.results.length - 1];

      const text = result[0].transcript.trim();

      safeSet(setTranscript, text);

      if (!result.isFinal) return;

      const lower = text.toLowerCase();

      if (
        ["stop", "mute", "silence"].some((cmd) =>
          lower.includes(cmd)
        )
      ) {
        stopSpeaking();
        return;
      }

      stopRecognition(false, false);

      const reply = await getReply(text);

      safeSet(setResponse, reply);
      speakResponse(reply);
    };

    recognition.onerror = () => {
      recognitionRef.current = null;
      safeSet(setIsListening, false);
      safeSet(setMode, "idle");
      safeSet(setStatus, "Microphone error");
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      safeSet(setIsListening, false);
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {}
  };

  const toggleListening = () => {
    if (isListening) {
      stopRecognition(true, true);
    } else {
      autoResumeRef.current = true;
      startRecognition();
    }
  };

  const toggleAiMode = () => {
    setAiMode((prev) => !prev);

    safeSet(
      setStatus,
      !aiMode
        ? "Smart AI Enabled"
        : "Normal Mode Enabled"
    );
  };

  return (
    <div className="vv-container">
      <div className="vv-glass">
        <h2 className="vv-title">✨ AI Voice Assistant</h2>

        <div className="vv-status-box">
          <span className="vv-dot"></span>
          {status}
        </div>

        <div className="assistant-stage">
          <div className={`orb ${mode}`}>
            <div className="orb-core"></div>
            <div className="ring ring1"></div>
            <div className="ring ring2"></div>
            <div className="ring ring3"></div>
          </div>

          <h3 className="stage-title">
            {mode === "idle" && "✨ Ready"}
            {mode === "listening" &&
              "🎤 Listening"}
            {mode === "thinking" &&
              "🧠 Thinking"}
            {mode === "speaking" &&
              "🔊 Speaking"}
          </h3>

          <p className="stage-sub">
            {transcript ||
              response ||
              "Tap start and speak to begin"}
          </p>
        </div>

        <div className="vv-top-grid">
          <button
            onClick={toggleListening}
            className={`vv-btn primary ${
              isListening ? "danger" : ""
            }`}
          >
            {isListening
              ? "⏹ Stop"
              : "🎤 Start"}
          </button>

          <button
            onClick={() => stopSpeaking(true)}
            className="vv-btn secondary"
          >
            🔇 Mute
          </button>

          <button
            onClick={toggleAiMode}
            className={`vv-btn ${
              aiMode ? "active" : ""
            }`}
          >
            🤖 {aiMode ? "AI ON" : "AI OFF"}
          </button>
        </div>

        <div className="vv-voice-card">
          <label className="vv-label">
            Select Voice
          </label>

          <select
            className="vv-select"
            value={selectedVoiceURI}
            onChange={(e) => {
              const value = e.target.value;
              setSelectedVoiceURI(value);
              localStorage.setItem(
                "selectedVoiceURI",
                value
              );
            }}
          >
            {voices.map((voice) => (
              <option
                key={voice.voiceURI}
                value={voice.voiceURI}
              >
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default VoiceToVoiceMode;