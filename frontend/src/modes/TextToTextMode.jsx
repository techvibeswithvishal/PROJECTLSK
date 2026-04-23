import React, { useEffect, useRef, useState } from "react";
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
  const [isTyping, setIsTyping] = useState(false);

  const chatEndRef = useRef(null);

  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || window.location.origin;

  /* ---------------- LOAD DATA ---------------- */
  useEffect(() => {
    const loadExamples = async () => {
      let combined = [];
      const files = [
        `${BACKEND_URL}/api/messages`,
        `${BACKEND_URL}/api/newmessages`
      ];

      for (const file of files) {
        try {
          const res = await fetch(file, {
            cache: "no-store"
          });

          if (
            res.ok &&
            res.headers
              .get("content-type")
              ?.includes("application/json")
          ) {
            const data = await res.json();
            combined = [...combined, ...data];
          }
        } catch {}
      }

      window.exampleData = combined;
      localStorage.setItem(
        "exampleData",
        JSON.stringify(combined)
      );
    };

    loadExamples();
  }, [BACKEND_URL]);

  /* ---------------- AUTO SCROLL ---------------- */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, isTyping]);

  /* ---------------- LOAD VOICES ---------------- */
  useEffect(() => {
    const loadVoices = () => {
      setVoices(
        window.speechSynthesis.getVoices() || []
      );
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged =
      loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  /* ---------------- PICK VOICE ---------------- */
  useEffect(() => {
    if (!voices.length) return;

    const maleKeys = [
      "male",
      "david",
      "alex",
      "john"
    ];

    const femaleKeys = [
      "female",
      "zira",
      "samantha",
      "victoria"
    ];

    const keys =
      voice === "male" ? maleKeys : femaleKeys;

    const found =
      voices.find((v) =>
        keys.some((k) =>
          v.name.toLowerCase().includes(k)
        )
      ) || voices[0];

    setSelectedVoice(
      voice === "none" ? null : found
    );
  }, [voices, voice]);

  /* ---------------- SPEAK ---------------- */
  const speak = (text) => {
    if (!text || voice === "none") return;

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  };

  /* ---------------- SEND MESSAGE ---------------- */
  const sendMessage = async (text) => {
    if (!text.trim()) return;

    setMessages((prev) => [
      ...prev,
      { from: "user", text }
    ]);

    setInput("");
    setIsTyping(true);

    try {
      let reply = "";

      if (aiMode) {
        const res = await fetch(
          `${BACKEND_URL}/api/ai/chat`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              message: text
            })
          }
        );

        const data = await res.json();
        reply =
          data.reply ||
          "No response from AI.";
      } else {
        reply = await agent.act(text);
      }

      setMessages((prev) => [
        ...prev,
        { from: "ai", text: reply }
      ]);

      speak(reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text: "AI service unavailable right now."
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = () => {
    sendMessage(input);
  };

  const handleMicInput = (speechText) => {
    sendMessage(speechText);
  };

  return (
    <div className="tt-container">
      <div className="tt-glass">
        <h2 className="tt-title">
          ✨ Text Assistant
        </h2>

        <div className="tt-toolbar">
          <button
            onClick={() =>
              setAiMode((prev) => !prev)
            }
            className={`tt-chip ${
              aiMode ? "active" : ""
            }`}
          >
            🤖 Smart AI:{" "}
            {aiMode ? "ON" : "OFF"}
          </button>

          <div className="tt-voice-group">
            <button
              onClick={() =>
                setVoice("female")
              }
              className={`tt-chip ${
                voice === "female"
                  ? "active"
                  : ""
              }`}
            >
              ♀️
            </button>

            <button
              onClick={() => setVoice("male")}
              className={`tt-chip ${
                voice === "male"
                  ? "active"
                  : ""
              }`}
            >
              ♂️
            </button>

            <button
              onClick={() => setVoice("none")}
              className={`tt-chip ${
                voice === "none"
                  ? "active"
                  : ""
              }`}
            >
              🔇
            </button>
          </div>
        </div>

        <div className="tt-chat-box">
          {messages.length === 0 && (
            <div className="tt-empty">
              <div className="tt-orb"></div>
              <p>
                Start chatting with your
                assistant
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`tt-row ${
                msg.from
              }`}
            >
              <div
                className={`tt-bubble ${
                  msg.from
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="tt-row ai">
              <div className="tt-bubble ai typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div ref={chatEndRef}></div>
        </div>

        <div className="tt-input-area">
          <input
            className="tt-input"
            value={input}
            onChange={(e) =>
              setInput(e.target.value)
            }
            placeholder="Type message..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />

          <button
            onClick={handleSubmit}
            className="tt-send-btn"
          >
            ➤
          </button>

          <MicButton
            onResult={handleMicInput}
          />
        </div>
      </div>
    </div>
  );
};

export default TextToTextMode;