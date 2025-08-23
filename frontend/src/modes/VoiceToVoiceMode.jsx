import React, { useState, useEffect, useRef } from "react";
import voiceAgent from "../rl/voiceAgent";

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

  // Load voices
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

  // Load example data & permissions
  useEffect(() => {
    const loadExampleData = async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}assets/example.json`, { cache: "no-store" });
        const data = await res.json();
        window.exampleData = data;
        localStorage.setItem("exampleData", JSON.stringify(data));
        console.log("✅ Example data loaded:", data.length);
      } catch (err) {
        console.error("❌ Failed to load example.json:", err);
      }
    };
    loadExampleData();

    if (navigator.permissions) {
      navigator.permissions.query({ name: "microphone" }).then((result) => {
        setPermissionGranted(result.state === "granted");
        result.onchange = () => {
          setPermissionGranted(result.state === "granted");
        };
      });
    }
  }, []);

  const speakResponse = (text) => {
    if (!text) return;
    isSpeaking.current = true;
    const utterance = new SpeechSynthesisUtterance(text);
    if (voices.length > 0) {
      const voice = voices.find((v) => v.voiceURI === selectedVoiceURI);
      if (voice) utterance.voice = voice;
    }
    utterance.onend = () => {
      isSpeaking.current = false;
      setResponse(text);
      setTranscript("");
      if (!isPaused.current && !isListening) {
        startRecognition();
      }
    };
    speechSynthesis.speak(utterance);
  };

  const startRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setResponse("❌ SpeechRecognition not supported.");
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => {
        setPermissionGranted(true);
        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = async (event) => {
          const lastResult = event.results[event.results.length - 1];
          const text = lastResult[0].transcript.trim().toLowerCase();
          setTranscript(text);

          clearTimeout(silenceTimer.current);

          if (isSpeaking.current || isPaused.current) return;

          if (text === "stop") {
            isPaused.current = true;
            setResponse("Paused. Say 'start' to continue listening.");
            silenceTimer.current = setTimeout(() => { isPaused.current = false; setResponse("Listening..."); }, 3000);
            return;
          }

          if (text === "repeat") {
            speakResponse(lastResponse.current);
            setTranscript("");
            return;
          }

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

        recognition.onerror = (e) => {
          console.warn("⚠️ Speech recognition error:", e.error);
          let msg = `Speech recognition error: ${e.error}`;
          if (e.error === "not-allowed" || e.error === "permission-denied") {
            setPermissionGranted(false);
            msg = "Microphone permission denied. Please allow access.";
          } else if (e.error === "network") {
            msg = "⚠️ Speech recognition service unavailable. Check your internet connection.";
          }
          setResponse(msg);

          // Auto-restart recognition after 1 sec for most errors
          if (recognitionRef.current) {
            recognitionRef.current.abort();
            restartTimeout.current = setTimeout(() => startRecognition(), 1000);
          }
        };

        recognition.onend = () => {
          if (isListening && !isPaused.current) {
            restartTimeout.current = setTimeout(() => {
              if (recognitionRef.current) recognitionRef.current.start();
            }, 1000);
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
        setIsListening(true);
        setResponse("Listening...");
      })
      .catch((err) => {
        console.error("Microphone error:", err);
        setPermissionGranted(false);
        setResponse("Microphone permission denied. Please allow access.");
      });
  };

  const stopRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    clearTimeout(silenceTimer.current);
    clearTimeout(restartTimeout.current);
    setIsListening(false);
    setTranscript("");
    setResponse("Stopped listening.");
    isPaused.current = false;
    isSpeaking.current = false;
  };

  const toggleListening = () => {
    if (isListening) stopRecognition();
    else startRecognition();
  };

  const handleVoiceChange = (e) => {
    setSelectedVoiceURI(e.target.value);
    localStorage.setItem("selectedVoiceURI", e.target.value);
  };

  return (
    <div className="p-4 text-white">
      <h2 className="text-2xl font-semibold mb-4">🎤 Voice to Voice</h2>
      <button
        onClick={toggleListening}
        className={`mb-4 px-4 py-2 rounded-lg text-white ${isListening ? "bg-red-500" : "bg-green-500"}`}
      >
        {isListening ? "Stop Listening" : "Start Listening"}
      </button>

      {permissionGranted === false && (
        <p className="mb-4 text-red-500">
          Microphone permission denied. Please allow access in browser settings.
        </p>
      )}

      <div className="mb-4">
        <label htmlFor="voiceSelect" className="mr-2 font-bold">Select Voice:</label>
        <select id="voiceSelect" value={selectedVoiceURI} onChange={handleVoiceChange} className="text-black p-1 rounded">
          {voices.map((voice) => (
            <option key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name} {voice.lang} {voice.gender || ""}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-2">
        <p className="font-bold">You Said:</p>
        <p className="italic">{transcript || (isListening ? "Listening..." : "Not listening")}</p>
      </div>

      <div className="mb-2">
        <p className="font-bold">AI Response:</p>
        <p className="italic">{response || "Waiting for input..."}</p>
      </div>
    </div>
  );
};

export default VoiceToVoiceMode;
