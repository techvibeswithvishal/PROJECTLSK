import React, { useState, useEffect, useRef } from "react";
import voiceAgent from "../rl/voiceAgent";
import "./styling/voicetovoice.css";

const VoiceToVoiceMode = () => {
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(
    localStorage.getItem("selectedVoiceURI") || ""
  );
  const [aiMode, setAiMode] = useState(false);

  const recognitionRef = useRef(null);
  const silenceTimer = useRef(null);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || window.location.origin;

  useEffect(() => {
    const loadVoices = () => {
      const list = speechSynthesis.getVoices();
      setVoices(list);

      if (!selectedVoiceURI && list.length) {
        setSelectedVoiceURI(list[0].voiceURI);
      }
    };

    speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }, [selectedVoiceURI]);

  const speakResponse = (text) => {
    if (!text) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const voice = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (voice) utterance.voice = voice;

    speechSynthesis.speak(utterance);
  };

  const getReply = async (text) => {
    if (aiMode) {
      const res = await fetch(`${BACKEND_URL}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();
      return data.reply || "No response";
    }

    return await voiceAgent.act(text);
  };

  const startRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setResponse("Speech recognition not supported.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const text =
        event.results[event.results.length - 1][0].transcript.trim();

      setTranscript(text);

      clearTimeout(silenceTimer.current);

      silenceTimer.current = setTimeout(async () => {
        const reply = await getReply(text);

        setResponse(reply);
        speakResponse(reply);
        setTranscript("");
      }, 1200);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
    setResponse("Listening...");
  };

  const stopRecognition = () => {
    recognitionRef.current?.stop();
    clearTimeout(silenceTimer.current);
    setIsListening(false);
    setTranscript("");
    setResponse("Stopped.");
  };

  const toggleListening = () => {
    isListening ? stopRecognition() : startRecognition();
  };

  return (
    <div className="vv-container">
      <h2 className="vv-title">🎤 Voice to Voice</h2>

      <div className="vv-ai-toggle">
        <span>Smart AI</span>

        <button
          onClick={() => setAiMode(!aiMode)}
          className={`vv-toggle-btn ${aiMode ? "on" : "off"}`}
        >
          {aiMode ? "ON" : "OFF"}
        </button>
      </div>

      <button
        onClick={toggleListening}
        className={`vv-button ${isListening ? "stop" : "start"}`}
      >
        {isListening ? "Stop Listening" : "Start Listening"}
      </button>

      <div className="vv-voice-select">
        <label>Select Voice:</label>

        <select
          value={selectedVoiceURI}
          onChange={(e) => {
            setSelectedVoiceURI(e.target.value);
            localStorage.setItem("selectedVoiceURI", e.target.value);
          }}
        >
          {voices.map((voice) => (
            <option key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name}
            </option>
          ))}
        </select>
      </div>

      <div className="vv-section">
        <p className="vv-label">You Said:</p>
        <p className="vv-text">{transcript || "Waiting..."}</p>
      </div>

      <div className="vv-section">
        <p className="vv-label">AI Response:</p>
        <p className="vv-text">{response || "Waiting for input..."}</p>
      </div>
    </div>
  );
};

export default VoiceToVoiceMode;