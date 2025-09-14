import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar"; // global navbar
import "../styles/CustomModePage.css";

export default function CustomModePage() {
  const { modeId } = useParams();
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMode = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/modes/${modeId}`);
        if (!res.ok) throw new Error(`Failed to fetch mode (${res.status})`);
        const data = await res.json();
        setMode(data);
      } catch (err) {
        console.error("Error fetching mode:", err);
        setError("Unable to load this mode. Please check if it exists.");
      } finally {
        setLoading(false);
      }
    };

    fetchMode();
  }, [modeId]);

  if (loading) return <p className="cmp-loading">⏳ Loading mode...</p>;
  if (error) return <p className="cmp-error">{error}</p>;
  if (!mode) return <p className="cmp-error">❌ Mode not found</p>;

  return (
    <div className="cmp-container">
      <Navbar />

      <main className="cmp-main">
        {mode.link ? (
          <iframe
            src={mode.link}
            title={mode.title}
            className="cmp-iframe"
            allow="autoplay; encrypted-media; accelerometer; gyroscope; clipboard-write"
            allowFullScreen
          />
        ) : (
          <p className="cmp-no-link">No link provided for this mode.</p>
        )}
      </main>
    </div>
  );
}
