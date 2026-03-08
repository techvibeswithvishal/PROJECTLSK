import React, { useState, useEffect, useRef } from "react";
import voiceAgent from "../rl/voiceAgent";
import "./styling/voicetovoice.css";

const VoiceToVoiceMode = () => {

  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(null);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(
    localStorage.getItem("selectedVoiceURI") || ""
  );

  const recognitionRef = useRef(null);
  const silenceTimer = useRef(null);
  const isPaused = useRef(false);
  const restartTimeout = useRef(null);
  const isSpeaking = useRef(false);
  const lastResponse = useRef("");

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || window.location.origin;

  useEffect(() => {

    const loadVoices = () => {

      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);

      if (!selectedVoiceURI) {

        const femaleVoice = availableVoices.find(
          (v) => v.gender === "female" || /female|woman|girl/i.test(v.name)
        );

        setSelectedVoiceURI(
          femaleVoice ? femaleVoice.voiceURI : availableVoices[0]?.voiceURI || ""
        );
      }

    };

    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }

    loadVoices();

  }, [selectedVoiceURI]);

  useEffect(() => {

    const loadExampleData = async () => {

      let data = [];

      const files = [
        "/assets/example.json",
        `${BACKEND_URL}/api/newexample`
      ];

      for (let file of files) {

        try {

          const res = await fetch(file);

          if (res.ok) {

            const json = await res.json();
            data = [...data, ...json];

          }

        } catch {}

      }

      window.exampleData = data;
      localStorage.setItem("exampleData", JSON.stringify(data));

    };

    loadExampleData();

  }, [BACKEND_URL]);

  const speakResponse = (text) => {

    if (!text) return;

    isSpeaking.current = true;

    const utterance = new SpeechSynthesisUtterance(text);

    if (voices.length > 0) {

      const voice = voices.find(v => v.voiceURI === selectedVoiceURI);

      if (voice) utterance.voice = voice;

    }

    utterance.onend = () => {

      isSpeaking.current = false;

      setResponse(text);
      setTranscript("");

      if (!isPaused.current && !isListening) startRecognition();

    };

    speechSynthesis.speak(utterance);

  };

  const startRecognition = () => {

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      setResponse("Speech recognition not supported.");
      return;

    }

    navigator.mediaDevices.getUserMedia({ audio: true }).then(() => {

      const recognition = new SpeechRecognition();

      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = async (event) => {

        const lastResult = event.results[event.results.length - 1];

        const text = lastResult[0].transcript.trim().toLowerCase();

        setTranscript(text);

        clearTimeout(silenceTimer.current);

        silenceTimer.current = setTimeout(async () => {

          if (text) {

            const aiReply = await voiceAgent.act(text);

            lastResponse.current = aiReply;

            setResponse(aiReply);

            speakResponse(aiReply);

            setTranscript("");

          }

        }, 1500);

      };

      recognition.start();

      recognitionRef.current = recognition;

      setIsListening(true);
      setResponse("Listening...");

    });

  };

  const stopRecognition = () => {

    recognitionRef.current?.stop();

    recognitionRef.current = null;

    clearTimeout(silenceTimer.current);

    setIsListening(false);

    setTranscript("");

    setResponse("Stopped listening.");

  };

  const toggleListening = () => {

    isListening ? stopRecognition() : startRecognition();

  };

  const handleVoiceChange = (e) => {

    setSelectedVoiceURI(e.target.value);

    localStorage.setItem("selectedVoiceURI", e.target.value);

  };

  return (

    <div className="vv-container">

      <h2 className="vv-title">🎤 Voice to Voice</h2>

      <button
        onClick={toggleListening}
        className={`vv-button ${isListening ? "stop" : "start"}`}
      >
        {isListening ? "Stop Listening" : "Start Listening"}
      </button>

      {permissionGranted === false && (
        <p className="vv-error">
          Microphone permission denied. Please allow access.
        </p>
      )}

      <div className="vv-voice-select">

        <label>Select Voice:</label>

        <select
          value={selectedVoiceURI}
          onChange={handleVoiceChange}
        >
          {voices.map((voice) => (
            <option key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name} {voice.lang}
            </option>
          ))}
        </select>

      </div>

      <div className="vv-section">

        <p className="vv-label">You Said:</p>

        <p className="vv-text">
          {transcript || (isListening ? "Listening..." : "Not listening")}
        </p>

      </div>

      <div className="vv-section">

        <p className="vv-label">AI Response:</p>

        <p className="vv-text">
          {response || "Waiting for input..."}
        </p>

      </div>

    </div>

  );

};

export default VoiceToVoiceMode;