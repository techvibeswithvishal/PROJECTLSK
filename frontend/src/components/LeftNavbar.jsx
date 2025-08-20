import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHome, FaKeyboard, FaMicrophone, FaFilePdf, FaRunning ,FaClock } from "react-icons/fa";
import "../index.css";

const LeftNavbar = () => {
  const [activeItem, setActiveItem] = useState(null);
  const location = useLocation();

  const handleHover = (item) => {
    setActiveItem(item);
  };

  const handleMouseLeave = () => {
    setActiveItem(null);
  };

  return (
    <div className="side-navbar right-navbar">
      {/* Text ➡️ Text */}
        
   <Link
  to="/"
  className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
  onMouseEnter={() => handleHover("home")}
  onMouseLeave={handleMouseLeave}
>
  <FaHome />
  {(activeItem === "home" || location.pathname === "/") && (
    <span className="link-text">Home</span>
  )}
</Link>


      <Link
        to="/text-to-text"
        className={`nav-link ${location.pathname === "/text-to-text" ? "active" : ""}`}
        onMouseEnter={() => handleHover("text")}
        onMouseLeave={handleMouseLeave}
      >
        <FaKeyboard />
        {(activeItem === "text" || location.pathname === "/text-to-text") && (
          <span className="link-text">Text ➡️ Text</span>
        )}
      </Link>

      {/* Voice ➡️ Voice */}
      <Link
        to="/voice-to-voice"
        className={`nav-link ${location.pathname === "/voice-to-voice" ? "active" : ""}`}
        onMouseEnter={() => handleHover("voice")}
        onMouseLeave={handleMouseLeave}
      >
        <FaMicrophone />
        {(activeItem === "voice" || location.pathname === "/voice-to-voice") && (
          <span className="link-text">Voice ➡️ Voice</span>
        )}
      </Link>
      {/* Pose Detection */}
      <Link
        to="/pose-detection"
        className={`nav-link ${location.pathname === "/pose-detection" ? "active" : ""}`}
        onMouseEnter={() => handleHover("pose")}
        onMouseLeave={handleMouseLeave}
      >
        <FaRunning />
        {(activeItem === "pose" || location.pathname === "/pose-detection") && (
          <span className="link-text">Pose Detection</span>
        )}
      </Link>

      {/*  PDF extractor */}
      <Link
        to="/PDF-extractor"
        className={`nav-link ${location.pathname === "/PDF-extractor" ? "active" : ""}`}
        onMouseEnter={() => handleHover("pdf")}
        onMouseLeave={handleMouseLeave}
      >
        <FaFilePdf />
        {(activeItem === "pdf" || location.pathname === "/PDF-extractor") && (
          <span className="link-text">PDF ➡️ Extractor</span>
        )}
      </Link>
      <Link
  to="/scheduler"
  className={`nav-link ${location.pathname === "/scheduler" ? "active" : ""}`}
  onMouseEnter={() => handleHover("scheduler")}
  onMouseLeave={handleMouseLeave}
>
  <FaClock />
  {(activeItem === "scheduler" || location.pathname === "/scheduler") && (
    <span className="link-text">Scheduler</span>
  )}
</Link>

      
    </div>
  );
};

export default LeftNavbar;
