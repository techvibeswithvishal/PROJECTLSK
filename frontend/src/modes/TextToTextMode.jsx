import React, { useState, useEffect, useRef } from "react";
import MicButton from "../components/MicButton";
import agent from "../rl/agent";
import "./styling/texttotext.css";

const TextToTextMode = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [voice, setVoice] = useState("female");
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [aiMode, setAiMode] = useState(false);

  const chatEndRef = useRef(null);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || window.location.origin;

  // Load dataset
  useEffect(() => {
    const loadExamples = async () => {
      let combinedData = [];

      const files = [
        `${BACKEND_URL}/api/messages`,
        `${BACKEND_URL}/api/newmessages`
      ];

      for (let file of files) {
        try {
          const res = await fetch(file, { cache: "no-store" });

          if (
            res.ok &&
            res.headers.get("content-type")?.includes("application/json")
          ) {
            const data = await res.json();
            combinedData = [...combinedData, ...data];
          } else {
            throw new Error("Backend fetch failed");
          }
        } catch {
          const staticFile = file.includes("new")
            ? "/assets/newexample.json"
            : "/assets/example.json";

          const res = await fetch(staticFile);
          const data = await res.json();

          combinedData = [...combinedData, ...data];
        }
      }

      window.exampleData = combinedData;
      localStorage.setItem("exampleData", JSON.stringify(combinedData));
    };

    loadExamples();
  }, [BACKEND_URL]);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load voices
  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Pick voice
  useEffect(() => {
    if (!voices.length) return;

    const pickByKeywords = (gender) => {
      const maleKeys = ["male", "david", "john", "alex"];
      const femaleKeys = ["female", "zira", "samantha", "victoria"];

      const keys = gender === "male" ? maleKeys : femaleKeys;

      return (
        voices.find((v) =>
          keys.some((k) => v.name.toLowerCase().includes(k))
        ) || voices[0]
      );
    };

    setSelectedVoice(
      voice === "male" || voice === "female"
        ? pickByKeywords(voice)
        : null
    );
  }, [voices, voice]);

  // Speak response
  const speak = (text) => {
    if (!text || voice === "none") return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    if (selectedVoice) utterance.voice = selectedVoice;

    window.speechSynthesis.speak(utterance);
  };

  // Main send message logic
  const sendMessage = async (text) => {
    if (!text?.trim()) return;

    setMessages((prev) => [...prev, { from: "user", text }]);
    setMessages((prev) => [...prev, { from: "ai", text: "Typing..." }]);

    try {
      let response = "";

      if (aiMode) {
        const res = await fetch(`${BACKEND_URL}/api/ai/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ message: text })
        });

        const data = await res.json();
        response = data.reply || "No response from AI.";
      } else {
        response = await agent.act(text);
      }

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          from: "ai",
          text: response
        };
        return updated;
      });

      speak(response);
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          from: "ai",
          text: "AI service unavailable right now."
        };
        return updated;
      });
    }
  };

  const handleSubmit = async () => {
    if (!input.trim()) return;

    await sendMessage(input);
    setInput("");
  };

  const handleMicInput = async (speechText) => {
    setInput(speechText);
    await sendMessage(speechText);
    setInput("");
  };

  return (
    <div className="tt-container">
      <h2 className="tt-title">📝 Text-to-Text Mode</h2>

      {/* AI Toggle */}
      <div className="tt-ai-toggle">
        <span className="ai-label">
          Smart AI: {aiMode ? "ON" : "OFF"}
        </span>

        <button
          onClick={() => setAiMode(!aiMode)}
          className={`ai-toggle-btn ${aiMode ? "on" : "off"}`}
        >
          {aiMode ? "ON" : "OFF"}
        </button>
      </div>

      {/* Chat */}
      <div className="tt-chat-box">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`tt-message-row ${
              msg.from === "user" ? "user" : "ai"
            }`}
          >
            <span className={`tt-message ${msg.from}`}>
              {msg.text}
            </span>
          </div>
        ))}

        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="tt-input-area">
        <input
          className="tt-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        <button onClick={handleSubmit} className="tt-send-btn">
          Send
        </button>

        <MicButton onResult={handleMicInput} />

        {/* Voice Buttons */}
        <div className="tt-voice-buttons">
          <button
            onClick={() => setVoice("female")}
            className={`voice-btn ${
              voice === "female" ? "active" : ""
            }`}
          >
            ♀️
          </button>

          <button
            onClick={() => setVoice("male")}
            className={`voice-btn ${
              voice === "male" ? "active" : ""
            }`}
          >
            ♂️
          </button>

          <button
            onClick={() => setVoice("none")}
            className={`voice-btn ${
              voice === "none" ? "active" : ""
            }`}
          >
            🔇
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextToTextMode;