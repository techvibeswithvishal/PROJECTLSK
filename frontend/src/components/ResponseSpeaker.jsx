import React from "react";

const ResponseSpeaker = ({ text }) => {
  const speak = () => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.pitch = 1;
    speech.rate = 1;
    window.speechSynthesis.speak(speech);
  };

  return (
    <button onClick={speak} className="ml-2 text-green-600">
      🔊
    </button>
  );
};

export default ResponseSpeaker;
