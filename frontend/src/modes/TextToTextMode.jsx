// TextToTextMode.jsx
import React, { useState, useEffect, useRef } from "react";
import MicButton from "../components/MicButton";
import agent from "../rl/agent";

const TextToTextMode = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [voice, setVoice] = useState("female"); // 'female', 'male', or 'none'
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const chatEndRef = useRef(null);

  // Load example.json once (agent's exampleData reads window.exampleData)
  useEffect(() => {
    const loadExamples = async () => {
      try {
        const res = await fetch("/assets/example.json", { cache: "no-store" });
        const data = await res.json();
        window.exampleData = data;
        console.log("✅ Example data loaded:", data.length);
      } catch (err) {
        console.error("❌ Failed to load example.json:", err);
      }
    };
    loadExamples();
  }, []);

  // auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load available voices (browser)
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices() || [];
      setVoices(v);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Pick a reasonable voice when voices or selected gender changes
  useEffect(() => {
    if (!voices || voices.length === 0) return;

    const pickByKeywords = (gender) => {
      const maleKeys = ["male", "david", "john", "alex", "daniel", "michael"];
      const femaleKeys = ["female", "zira", "samantha", "victoria", "amelia", "google"];
      const keys = gender === "male" ? maleKeys : femaleKeys;

      const found = voices.find((v) =>
        keys.some((k) => v.name.toLowerCase().includes(k))
      );
      if (found) return found;
      // fallback: prefer default voice or first voice with same lang as navigator
      return (
        voices.find((v) => v.default) ||
        voices.find((v) => v.lang && v.lang.startsWith(navigator.language.split("-")[0])) ||
        voices[0]
      );
    };

    if (voice === "male" || voice === "female") {
      setSelectedVoice(pickByKeywords(voice));
    } else {
      setSelectedVoice(null);
    }
  }, [voices, voice]);

  // Centralized sending function to avoid stale-state issues
  const sendMessage = async (text) => {
    if (!text || !text.trim()) return;

    const userMessage = { from: "user", text };
    setMessages((prev) => [...prev, userMessage]);

    // agent.act checks example.json first, else RL fallback
    const response = await agent.act(text);

    const aiMessage = { from: "ai", text: response };
    setMessages((prev) => [...prev, aiMessage]);

    speak(response);
  };

  // handle click send
  const handleSubmit = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput("");
  };

  // handle mic (directly send recognized text)
  const handleMicInput = async (speechText) => {
    // reflect recognized text in input briefly
    setInput(speechText);
    await sendMessage(speechText);
    setInput("");
  };

  // speak using selectedVoice (if available and not 'none')
  const speak = (text) => {
    if (!text || voice === "none") return; // skip speaking if no voice selected
    try {
      window.speechSynthesis.cancel(); // stop previous utterances
      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice) utterance.voice = selectedVoice;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("SpeechSynthesis error:", err);
    }
  };

  // explicit selectors for female / male / no voice
  const selectFemale = () => setVoice("female");
  const selectMale = () => setVoice("male");
  const selectNoVoice = () => setVoice("none");

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 pt-16 p-4">
      <h2 className="text-2xl font-bold mb-4 text-center text-gray-800 dark:text-gray-200">
        📝 Text-to-Text Mode
      </h2>

      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 h-[70vh] overflow-y-auto mb-4 border border-gray-200 dark:border-gray-700">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-2 flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
          >
            <span
              className={`px-4 py-2 rounded-xl text-sm sm:text-base ${
                msg.from === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 dark:text-gray-100"
              }`}
            >
              {msg.text}
            </span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input & Buttons */}
      <div className="flex gap-2 max-w-2xl mx-auto items-center">
        <input
          className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg p-2 dark:bg-gray-700 dark:text-white"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => {
            // Enter to send, Shift+Enter to insert newline
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSubmit}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
          aria-label="Send message"
        >
          Send
        </button>

        {/* Mic button should call onResult(speechText) when recognition completes */}
        <MicButton onResult={handleMicInput} />

        {/* Voice-selection buttons */}
        <div className="flex gap-1 items-center">
          <button
            onClick={selectFemale}
            className={`px-3 py-2 rounded-lg transition ${
              voice === "female"
                ? "bg-pink-500 text-white"
                : "bg-gray-400 text-white hover:bg-gray-500"
            }`}
            aria-pressed={voice === "female"}
            title="Use female voice"
          >
            ♀️
          </button>
          <button
            onClick={selectMale}
            className={`px-3 py-2 rounded-lg transition ${
              voice === "male"
                ? "bg-indigo-600 text-white"
                : "bg-gray-400 text-white hover:bg-gray-500"
            }`}
            aria-pressed={voice === "male"}
            title="Use male voice"
          >
            ♂️
          </button>
          <button
            onClick={selectNoVoice}
            className={`px-3 py-2 rounded-lg transition ${
              voice === "none"
                ? "bg-gray-700 text-white"
                : "bg-gray-400 text-white hover:bg-gray-500"
            }`}
            aria-pressed={voice === "none"}
            title="No voice (mute)"
          >
            🔇
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextToTextMode;
