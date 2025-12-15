import React from "react";
import ReactDOM from "react-dom"; // ✅ Import Portal
import { FaStar } from "react-icons/fa";
import "../styles/rankingbutton.css";

const modesRanking = [
  { name: "Project Stream", rating: 5, description: "Central hub mode that connects and manages all other modes efficiently.", platform: "Web" },
  { name: "Text to Text", rating: 4.5, description: "Advanced text processing and transformation mode for developers.", platform: "Web" },
  { name: "Voice to Voice", rating: 4.5, description: "Speech recognition and voice response system with AI support.", platform: "Web" },
  { name: "Face Pose Detection", rating: 4, description: "Detects facial landmarks and body poses in real time.", platform: "Web / Camera" },
  { name: "PDF Extractor", rating: 4, description: "Extracts text and data from PDF documents accurately.", platform: "Web" },
  { name: "Scheduler", rating: 3.5, description: "Task scheduling and reminder management mode.", platform: "Web" },
  { name: "Chatroom", rating: 4, description: "Real-time communication environment.", platform: "Web" },
];

const RankingButton = ({ open, setOpen }) => {
  if (!open) return null;

  return ReactDOM.createPortal(
    <div className="ranking-popup-overlay" onClick={() => setOpen(false)}>
      <div className="ranking-popup-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="ranking-popup-title">Developer Modes Ranking</h2>

        <div className="ranking-popup-list">
          {modesRanking.map((mode, index) => (
            <div key={index} className="ranking-popup-item">
              <h3>{index + 1}. {mode.name}</h3>
              <p>{mode.description}</p>
              <p>Platform: {mode.platform}</p>
              <div className="ranking-popup-stars">
                {[...Array(Math.floor(mode.rating))].map((_, i) => <FaStar key={i} />)}
                <span>{mode.rating}/5</span>
              </div>
            </div>
          ))}
        </div>

        <button className="ranking-popup-close-btn" onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>,
    document.body // ✅ Render outside the sidebar
  );
};

export default RankingButton;
