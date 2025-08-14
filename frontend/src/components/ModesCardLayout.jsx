import React from 'react';
import { Link } from 'react-router-dom';

const modes = [
  {
    title: "Pose Detection",
    path: "/pose-detection",
    description: "Detect body pose in real-time using your webcam",
  },
  {
    title: " PDF extractor",
    path: "/PDF-extractor",
    description: "Upload and summarize any PDF document with AI",
  }
];

const ModesCardLayout = () => {
  return (
    <div className="flex flex-wrap justify-center gap-6 mt-10 px-4">
      {modes.map((mode, index) => (
        <Link
          key={index}
          to={mode.path}
          className="w-full sm:w-80 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition duration-300"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-2">{mode.title}</h2>
          <p className="text-gray-600">{mode.description}</p>
        </Link>
      ))}
    </div>
  );
};

export default ModesCardLayout;
