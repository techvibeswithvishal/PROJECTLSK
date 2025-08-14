import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  {
    title: "Text ➡️ Text",
    description: "Convert user text into AI-generated responses.",
    path: "/text-to-text"
  },
  {
    title: "Voice 🎙️ ➡️ Voice 🔊",
    description: "Real-time voice communication with AI.",
    path: "/voice-to-voice"
  },
  {
    title: "🧍 Pose Detection",
    description: "Detect body pose in real-time using your webcam.",
    path: "/pose-detection"
  },
  {
    title: "📄  PDF extractor",
    description: "Upload and summarize any PDF document with AI.",
    path: "/PDF-extractor"
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-100 pt-16 pb-12 px-4 sm:px-6 lg:px-8">


      {/* Heading */}
            <div className="t flex flex-col items-center justify-center text-center mt-8">
             <h1 className="text-4xl font-bold text-gray-800">
              🤖 Project LSK
              </h1>
               <p className="mt-4 text-lg text-gray-600">
                      Select a mode to get started:
                                 </p>     
            </div> 




      {/* Feature Cards */}
<div className="homepage-grid max-w-7xl mx-auto mt-10 auto-rows-fr">
  {features.map((feature, index) => (
    <Link
      key={index}
      to={feature.path}
      className="w-full sm:w-72 transition-transform transform hover:-translate-y-1"
    >
      <div className="feature-card h-full">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h2>
          <p className="text-gray-600">{feature.description}</p>
        </div>
        <div className="mt-4 text-sm text-blue-500 hover:underline">Try now →</div>
      </div>
    </Link>
  ))}
</div>







    </main>
  );
}
