import React, { useState, useEffect, useRef } from "react";

const MicButton = ({ onResult }) => {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      console.warn("SpeechRecognition API not supported");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [onResult]);

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setListening(true);
      } catch (err) {
        console.error("Error starting recognition:", err);
      }
    }
  };

  return (
    <button
      onClick={toggleListening}
      aria-pressed={listening}
      className={`px-4 py-2 rounded ${
        listening ? "bg-red-600 text-white" : "bg-gray-400 text-black hover:bg-gray-500"
      }`}
      title={listening ? "Stop Listening" : "Start Listening"}
    >
      🎤
    </button>
  );
};

export default MicButton;
