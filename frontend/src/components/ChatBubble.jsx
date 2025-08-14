import React from "react";
import agent from "../rl/agent";

const ChatBubble = ({ text, sender, userInput, source }) => {
  const handleSave = async () => {
    try {
      await agent.saveExample(userInput, text);
      alert("✅ Response saved successfully!");
    } catch (error) {
      console.error("❌ Failed to save example:", error);
      alert("⚠️ Failed to save response. Please try again.");
    }
  };

  return (
    <div
      className={`chat-bubble ${sender}`}
      style={{
        backgroundColor: sender === "user" ? "#e6f7ff" : "#f9f9f9",
        padding: "12px",
        borderRadius: "8px",
        marginBottom: "10px",
        maxWidth: "75%",
        alignSelf: sender === "user" ? "flex-end" : "flex-start",
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
        fontSize: "16px",
      }}
    >
      <p style={{ margin: 0 }}>{text}</p>

      {source === "gpt" && sender === "bot" && (
        <button
          onClick={handleSave}
          style={{
            marginTop: "8px",
            padding: "6px 14px",
            background: "#4caf50",
            color: "#fff",
            fontWeight: "bold",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            transition: "0.3s ease",
          }}
          onMouseEnter={(e) => (e.target.style.background = "#45a049")}
          onMouseLeave={(e) => (e.target.style.background = "#4caf50")}
        >
          👍 Save Response
        </button>
      )}
    </div>
  );
};

export default ChatBubble;
