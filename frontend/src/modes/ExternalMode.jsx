import React from "react";
import { useLocation } from "react-router-dom";
import "../styles/ExternalMode.css"; // optional styling for iframe

export default function ExternalMode() {
  const location = useLocation();
  const link = location.state?.link;

  if (!link) {
    return <p>No link provided 😕</p>;
  }

  return (
    <div className="external-mode-container">
      <iframe
        src={link}
        title="External Mode"
        style={{ width: "100%", height: "90vh", border: "none" }}
      />
    </div>
  );
}
