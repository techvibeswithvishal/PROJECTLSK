// src/pages/Profile.jsx
import React, { useState, useEffect, useContext } from "react";
import { useAuth } from "../context/AuthContext";
import { ThemeContext } from "../components/ThemeContext";
import "../styles/Profile.css";

const defaultFeatures = [
  { title: "Text ➡️ Text", description: "Type anything you want...", path: "/text-to-text" },
  { title: "Voice 🎙️ ➡️ Voice 🔊", description: "Speak naturally and...", path: "/voice-to-voice" },
  { title: "🧍 Face-Pose Detection", description: "Step in front of the camera...", path: "/pose-detection" },
  { title: "📄 PDF extractor", description: "Upload any PDF and...", path: "/PDF-extractor" },
  { title: "⏰ Scheduler", description: "Take control of your day...", path: "/scheduler" }
];

export default function Profile() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useContext(ThemeContext);

  const [customFeatures, setCustomFeatures] = useState([]); // personal features fetched from backend
  const [loading, setLoading] = useState(false);
  const [dateTime, setDateTime] = useState("");
  const [socialLinks, setSocialLinks] = useState({
    twitter: "",
    linkedin: "",
    github: "",
    instagram: ""
  });
  const [savedMsg, setSavedMsg] = useState("");

  // keep date/time live (updates every second)
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setDateTime(
        now.toLocaleString(undefined, {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // fetch personal/custom features (same endpoint & approach as HomePage)
  useEffect(() => {
    if (!user?.uid) return;

    const init = async () => {
      setLoading(true);
      try {
        // ensure user exists (same behavior as HomePage)
        await fetch(`http://localhost:5000/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: user.uid,
            name: user.displayName || "Unknown",
            email: user.email,
            photo: user.photoURL || ""
          })
        }).catch(() => {}); // ignore if endpoint not available

        // fetch user's custom features (personal)
        const res = await fetch(`http://localhost:5000/api/users/${user.uid}/modes`);
        if (!res.ok) {
          // if backend not available, treat as empty
          setCustomFeatures([]);
        } else {
          const data = await res.json();
          // keep shape similar to HomePage: each item may have _id
          setCustomFeatures(
            Array.isArray(data)
              ? data.map((it, i) => ({ _id: it._id || `${i}-${Date.now()}`, ...it }))
              : []
          );
        }
      } catch (err) {
        console.error("Profile: failed to fetch custom features", err);
        setCustomFeatures([]);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [user]);

  // social links persistence to localStorage per-user (so they persist on reload)
  useEffect(() => {
    if (!user?.uid) return;
    const key = `social_links_${user.uid}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setSocialLinks(JSON.parse(stored));
      } catch {
        /* ignore parse errors */
      }
    }
  }, [user]);

  const saveSocialLinks = () => {
    if (!user?.uid) return;
    const key = `social_links_${user.uid}`;
    localStorage.setItem(key, JSON.stringify(socialLinks));
    setSavedMsg("Saved");
    setTimeout(() => setSavedMsg(""), 1600);
  };

  // counts (no listing) — developer count comes from defaultFeatures (same as HomePage)
  const developerCount = defaultFeatures.length;
  const personalCount = customFeatures.length;
  const totalCount = developerCount + personalCount;

  if (!user) return <div className="profile-loading">Loading...</div>;

  const displayName = user.displayName || user.email?.split("@")[0] || "User";
  const initials = displayName.split(" ").map(n => n[0]).join("").toUpperCase();

  return (
    <div className={`profile-root ${theme === "dark" ? "theme-dark" : "theme-light"}`}>
      <header className="profile-header">
        <div className="avatar">{initials}</div>
        <div className="profile-meta">
          <h2 className="name">{displayName}</h2>
          <p className="email">{user.email}</p>
          <p className="datetime">📅 {dateTime}</p>
        </div>

        <div className="header-actions">
          <button className="btn-theme" onClick={toggleTheme}>
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>
      </header>

      <section className="social-section">
        <h3>Social links</h3>
        <div className="social-inputs">
          <input
            placeholder="Twitter (https://twitter.com/...)"
            value={socialLinks.twitter}
            onChange={(e) => setSocialLinks(prev => ({ ...prev, twitter: e.target.value }))}
          />
          <input
            placeholder="LinkedIn (https://linkedin.com/...)"
            value={socialLinks.linkedin}
            onChange={(e) => setSocialLinks(prev => ({ ...prev, linkedin: e.target.value }))}
          />
          <input
            placeholder="GitHub (https://github.com/...)"
            value={socialLinks.github}
            onChange={(e) => setSocialLinks(prev => ({ ...prev, github: e.target.value }))}
          />
          <input
            placeholder="Instagram (https://instagram.com/...)"
            value={socialLinks.instagram}
            onChange={(e) => setSocialLinks(prev => ({ ...prev, instagram: e.target.value }))}
          />
        </div>
        <div className="social-actions">
          <button className="btn-save" onClick={saveSocialLinks}>Save links</button>
          <span className="saved-msg">{savedMsg}</span>
        </div>

        <div className="social-display">
          {socialLinks.twitter ? <a href={socialLinks.twitter} target="_blank" rel="noreferrer">Twitter</a> : null}
          {socialLinks.linkedin ? <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> : null}
          {socialLinks.github ? <a href={socialLinks.github} target="_blank" rel="noreferrer">GitHub</a> : null}
          {socialLinks.instagram ? <a href={socialLinks.instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
        </div>
      </section>

      <section className="stats-section" aria-live="polite">
        <div className="stat-card">
          <div className="stat-number">{personalCount}</div>
          <div className="stat-label">Personal</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{developerCount}</div>
          <div className="stat-label">Developer</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{totalCount}</div>
          <div className="stat-label">Total</div>
        </div>
      </section>

      <footer className="profile-footer">
        <small>Counts are fetched from your account (personal are from your saved items).</small>
        {loading ? <div className="loading-inline">Updating counts…</div> : null}
      </footer>
    </div>
  );
}
