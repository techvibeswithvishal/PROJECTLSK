import React, { useState, useEffect, useRef } from "react";
import MicButton from "../components/MicButton";
import agent from "../rl/agent";

const TextToTextMode = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [voice, setVoice] = useState("female");
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const chatEndRef = useRef(null);

  // Backend URL fallback
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || window.location.origin;

  // Load messages from backend or static fallback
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
          if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
            const data = await res.json();
            combinedData = [...combinedData, ...data];
            console.log(`✅ Loaded from backend: ${file}`, data.length);
          } else throw new Error("Backend fetch failed or not JSON");
        } catch (err) {
          console.warn(`⚠️ Backend fetch failed for ${file}:`, err);
          // Fallback to static
          try {
            const staticFile = file.includes("new") ? "/assets/newexample.json" : "/assets/example.json";
            const res = await fetch(staticFile, { cache: "no-store" });
            const data = await res.json();
            combinedData = [...combinedData, ...data];
            console.log(`✅ Loaded static fallback: ${staticFile}`, data.length);
          } catch (staticErr) {
            console.error(`❌ Failed static load for ${file}:`, staticErr);
          }
        }
      }

      window.exampleData = combinedData;
      localStorage.setItem("exampleData", JSON.stringify(combinedData));
      console.log("✅ Combined example data ready:", combinedData.length);
    };

    loadExamples();
  }, [BACKEND_URL]);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load voices
  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices() || []);
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Select voice
  useEffect(() => {
    if (!voices.length) return;
    const pickByKeywords = (gender) => {
      const maleKeys = ["male","david","john","alex","daniel","michael"];
      const femaleKeys = ["female","zira","samantha","victoria","amelia","google"];
      const keys = gender === "male" ? maleKeys : femaleKeys;
      return voices.find(v => keys.some(k => v.name.toLowerCase().includes(k)))
        || voices.find(v => v.default)
        || voices.find(v => v.lang?.startsWith(navigator.language.split("-")[0]))
        || voices[0];
    };
    setSelectedVoice(voice==="male"||voice==="female"? pickByKeywords(voice) : null);
  }, [voices, voice]);

  // Send message
  const sendMessage = async (text) => {
    if (!text?.trim()) return;
    setMessages(prev => [...prev, { from: "user", text }]);
    const response = await agent.act(text);
    setMessages(prev => [...prev, { from: "ai", text: response }]);
    speak(response);
  };

  const handleSubmit = async () => { if(input.trim()){ await sendMessage(input); setInput(""); } };
  const handleMicInput = async (speechText) => { setInput(speechText); await sendMessage(speechText); setInput(""); };

  const speak = (text) => {
    if (!text || voice==="none") return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if(selectedVoice) utterance.voice = selectedVoice;
      window.speechSynthesis.speak(utterance);
    } catch(err){ console.warn("SpeechSynthesis error:", err); }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 pt-16 p-4">
      <h2 className="text-2xl font-bold mb-4 text-center text-gray-800 dark:text-gray-200">
        📝 Text-to-Text Mode
      </h2>

      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 h-[70vh] overflow-y-auto mb-4 border border-gray-200 dark:border-gray-700">
        {messages.map((msg,i)=>(
          <div key={i} className={`mb-2 flex ${msg.from==="user"?"justify-end":"justify-start"}`}>
            <span className={`px-4 py-2 rounded-xl text-sm sm:text-base ${msg.from==="user"?"bg-blue-500 text-white":"bg-gray-200 dark:bg-gray-700 dark:text-gray-100"}`}>
              {msg.text}
            </span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="flex gap-2 max-w-2xl mx-auto items-center">
        <input
          className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg p-2 dark:bg-gray-700 dark:text-white"
          value={input}
          onChange={e=>setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); handleSubmit(); } }}
        />
        <button onClick={handleSubmit} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition" aria-label="Send message">Send</button>
        <MicButton onResult={handleMicInput} />
        <div className="flex gap-1 items-center">
          <button onClick={()=>setVoice("female")} className={`px-3 py-2 rounded-lg transition ${voice==="female"?"bg-pink-500 text-white":"bg-gray-400 text-white hover:bg-gray-500"}`} title="Female voice">♀️</button>
          <button onClick={()=>setVoice("male")} className={`px-3 py-2 rounded-lg transition ${voice==="male"?"bg-indigo-600 text-white":"bg-gray-400 text-white hover:bg-gray-500"}`} title="Male voice">♂️</button>
          <button onClick={()=>setVoice("none")} className={`px-3 py-2 rounded-lg transition ${voice==="none"?"bg-gray-700 text-white":"bg-gray-400 text-white hover:bg-gray-500"}`} title="Mute">🔇</button>
        </div>
      </div>
    </div>
  );
};

export default TextToTextMode;
