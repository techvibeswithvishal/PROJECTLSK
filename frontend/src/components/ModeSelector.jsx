// ModeSelector.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const ModeSelector = () => {
  const navigate = useNavigate();

  const modes = [
    {
      id: 1,
      title: '📝 Text to Text',
      description: 'Chat using text input, mic & voice output (male/female)',
      route: '/text-chat',
    },
    {
      id: 2,
      title: '🧍 Pose / Emotion Detection',
      description: 'Use webcam to detect poses or emotional state',
      route: '/pose-detection',
    },
    {
      id: 3,
      title: '🗣️ Voice to Voice',
      description: 'Talk with AI using full voice conversion',
      route: '/voice-chat',
    },
    {
      id: 4,
      title: '📄 PDF extractor',
      description: 'Upload a PDF to get a concise summary',
      route: '/pdf-summary',
    },
    {
      id: 5,
      title: '📅 Scheduler',
      description: 'Plan, save, and manage your schedule easily',
      route: '/scheduler',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center mb-10">Select Mode</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {modes.map((mode) => (
          <div
            key={mode.id}
            onClick={() => navigate(mode.route)}
            className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition"
          >
            <h2 className="text-xl font-semibold mb-2">{mode.title}</h2>
            <p className="text-gray-600">{mode.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModeSelector;
