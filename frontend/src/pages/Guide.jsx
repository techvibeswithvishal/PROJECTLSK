import React from "react";
import "../styles/Guide.css";

import devShot1 from "../assets/guideimage/Screenshot241.png";
import devShot2 from "../assets/guideimage/Screenshot243.png";

const Guide = () => {
  return (
    <div className="guide-container">

      {/* WHAT IS MODEX */}
      <section className="guide-section">
        <h1>What is ModeX?</h1>
        <p>
          ModeX is an intelligent community platform that provides an interactive
          way to communicate and manage projects through a personalized profile.
          It brings multiple smart modes together in one place to support
          communication, learning, productivity, and collaboration.
        </p>

        <p>
          Users can upload their projects publicly on the <strong>Project Stream</strong>,
          where other users can view, use, and provide feedback through likes
          and comments.
        </p>

        <p>
          Projects can also be purchased by users, and the <strong>ModeX team</strong>
          itself may buy projects as well. This creates a collaborative ecosystem
          that supports learning, sharing, feedback, and monetization.
        </p>
      </section>

      {/* WHY USE MODEX */}
      <section className="guide-section">
        <h2>Why Should You Use ModeX?</h2>
        <ul className="guide-list">
          <li>✔ Easy to use for developers and non-developers</li>
          <li>✔ Interactive community with project sharing</li>
          <li>✔ Public Project Stream with feedback and engagement</li>
          <li>✔ Opportunity to monetize your projects</li>
          <li>✔ Multiple intelligent modes in one platform</li>
        </ul>
      </section>

      {/* DEVELOPER FEATURES */}
      <section className="guide-section">
        <h2>High-Impact Features for Developers</h2>

        <img src={devShot1} alt="Developer feature preview 1" />
        <img src={devShot2} alt="Developer feature preview 2" />

        <p>
          Here, developers can personalize their private modes. You can easily
          access your projects, review them at any time, and fully manage edits
          such as updating links, adding new features, or making changes
          effortlessly.
        </p>
      </section>

      {/* MODE BENEFITS */}
      <section className="guide-section">
        <h2>Exclusive Developer Modes by ModeX Team</h2>
          
           <div className="guide-card">
          <h3>Project Stream (SiteStream)</h3>
          <p>Project Stream is an interactive space where you can publish your deployed project links for the community to view, test, and review. Other users can explore your projects, provide real-world feedback through likes and comments, and engage with your work directly.

If a user is interested in purchasing your project, you can connect with them directly and finalize the deal in a transparent and collaborative way.

Project Stream also supports challenge-based interaction. By creating a Hack Mode, you can challenge other developers to review, improve, or compete with your solution, fostering healthy competition and skill growth.

Overall, Project Stream offers a fully interactive ecosystem that helps developers showcase their work, receive meaningful feedback, collaborate with others, and grow professionally.</p>
        </div>



        <div className="guide-card">
          <h3>Text to Text</h3>
          <p>Generate, transform, and improve text content instantly, Text ➡️ Text
In this mode, LSK acts like a friendly companion who knows your platform and chats with you casually. It’s not a universal chat mode, but you can enjoy fun conversations here.</p>
        </div>


        <div className="guide-card">
          <h3>Voice to Voice</h3>
          <p>Voice 🎙️ ➡️ Voice 🔊
In this mode, LSK acts like a friendly companion who knows your platform and chats with you casually. It’s not a universal voice chat mode, but you can enjoy fun conversations here.

Try now →
.</p>
        </div>


        <div className="guide-card">
          <h3>PDF Extractor</h3>
          <p>📄 PDF extractor
In this mode, you can extract PDF text, listen to it using text-to-speech, and download the extracted content.</p>
        </div>

        <div className="guide-card">
          <h3>Scheduler</h3>
          <p>⏰ Scheduler
In this mode, you can schedule your day in a tabular form and access multiple productivity features.</p>
        </div>

        <div className="guide-card">
          <h3>Face Pose Detection</h3>
          <p>🧍 Face-Pose Detection
In this mode, LSK detects your face, analyzes your emotions, and estimates your age also get intractive ui.</p>
        </div>

       

        <div className="guide-card">
          <h3>Chatroom</h3>
          <p>💬 Chatroom 🔥
In this mode, you can enter with your name or stay anonymous. Your chat timeline starts when you join, and you can talk with real people from that moment onward. Once you close the chatroom, everything resets for a fresh start.</p>
        </div>

        <div className="guide-card">
          <h3>Developer Mode</h3>
          <p>Advanced tools stabilized and maintained by the ModeX team.</p>
        </div>

        <div className="guide-card">
          <h3>Standard Mode (Non-Developers)</h3>
          <p>Easy-to-use features for users without technical knowledge.</p>
        </div>
      </section>

      {/* FINAL MESSAGE */}
      <section className="guide-section">
        <h2>Final Note</h2>
        <p>
          ModeX is designed to make technology simple, collaborative, and rewarding.
          Whether you are a developer or a non-developer, ModeX empowers you to
          explore, share, learn, and grow — all in one platform.
        </p>
      </section>

    </div>
  );
};

export default Guide;
