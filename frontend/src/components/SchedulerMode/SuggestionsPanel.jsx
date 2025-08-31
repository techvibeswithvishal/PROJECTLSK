import React, { useEffect, useState } from "react";

const SuggestionsPanel = () => {
  const headingText = "Hi, I am LSK! Here to help!";
  const [displayedHeading, setDisplayedHeading] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedHeading(headingText.slice(0, index + 1));
      index++;
      if (index === headingText.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const tips = "Focus on 1-2 key tasks daily. Use short time blocks for work sessions. Take mini breaks to refresh your mind. Avoid multitasking excessively. Do not postpone urgent tasks. Overworking without rest reduces efficiency.";

  return (
    <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 rounded-3xl shadow-xl max-w-md mx-auto mt-8 border border-gray-200 dark:border-gray-600">
      {/* Typewriter Heading */}
      <h2 className="text-xl md:text-2xl font-bold mb-4 text-center text-gray-800 dark:text-gray-100 tracking-wide">
        {displayedHeading}
        <span className="blinking-cursor">|</span>
      </h2>

      {/* Tips Paragraph */}
      <p className="text-sm md:text-base text-gray-800 dark:text-gray-200 leading-relaxed p-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border-l-4 border-blue-500">
        {tips}
      </p>

      {/* Cursor Animation */}
      <style>
        {`
          .blinking-cursor {
            font-weight: 500;
            font-size: 1.3rem;
            color: #6b7280;
            animation: blink 1s step-end infinite;
          }

          @keyframes blink {
            from, to { color: transparent; }
            50% { color: #6b7280; }
          }
        `}
      </style>
    </div>
  );
};

export default SuggestionsPanel;
