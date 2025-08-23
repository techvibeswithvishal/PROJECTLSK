import React from 'react';
import { Link } from 'react-router-dom';
import { Typewriter } from 'react-simple-typewriter';

const features = [
  {
    title: "Text ➡️ Text",
    description: "Type anything you want and chat with LSK—our smart AI reads your text, understands your intent, and provides instant, meaningful responses, making text conversations simple, engaging, and interactive.",
    path: "/text-to-text"
  },
  {
    title: "Voice 🎙️ ➡️ Voice 🔊",
    description: "Speak naturally and have a real-time conversation with LSK—our intelligent voice assistant listens to your words, understands them, and responds instantly, making chatting by voice easy, fun, and interactive.",
    path: "/voice-to-voice"
  },
  {
    title: "🧍 Face-Pose Detection",
    description: "Step in front of the camera and let LSK observe your expressions and body poses—it smartly identifies your age, interprets your feelings, and gives instant, fun feedback, making self-discovery both entertaining and interactive",
    path: "/pose-detection"
  },
  {
    title: "📄  PDF extractor",
    description: "Upload any PDF and let LSK extract all the text and data for you—our smart AI can read it aloud, provide instant access to the content, and let you download it easily, making PDF handling fast, simple, and interactive , just Drag and drop any PDF",
    path: "/PDF-extractor"
  },
{
  title: "⏰ Scheduler",
  description: "Take control of your day with LSK’s Scheduler—easily schedule your tasks, events, and reminders, track everything in one place, and stay organized effortlessly. making sure you never miss an important task while keeping your daily routine simple and stress-free.",
  path: "/scheduler"
}




];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-100 pt-16 pb-12 px-4 sm:px-6 lg:px-8">


      {/* Heading */}
            

     <div className="t flex flex-col items-center justify-center text-center mt-8">
           <p className="mt-4 text-lg text-gray-600 font-mono">
                   <Typewriter
                 words={["Hello! I’m LSK, ready to assist you with these modes. Click and let’s tackle it as a team!"]}
                 loop={1}
                 cursor
                  cursorStyle="|"
                 typeSpeed={50}
                      deleteSpeed={20}
                   delaySpeed={1000}
                        />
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
