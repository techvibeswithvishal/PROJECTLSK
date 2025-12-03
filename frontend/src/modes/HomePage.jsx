// src/pages/HomePage.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api"; // ✅ Import utility
import "../styles/HomePage.css";

// ✅ Default internal modes for everyone (internal paths)
const defaultFeatures = [
  { title: "🌐 Project Stream 🔥", description: "In this mode, you can publish your deployed project links for everyone to view, test, and review. If a user wants to buy your project, you can connect with them and finalize the purchase.", path: "/sitestream" },
  { title: "Text ➡️ Text", description: "In this mode, LSK acts like a friendly companion who knows your platform and chats with you casually. It’s not a universal chat mode, but you can enjoy fun conversations here.", path: "/text-to-text" },
  { title: "Voice 🎙️ ➡️ Voice 🔊", description: "In this mode, LSK acts like a friendly companion who knows your platform and chats with you casually. It’s not a universal voice chat mode, but you can enjoy fun conversations here.", path: "/voice-to-voice" },
  { title: "🧍 Face-Pose Detection", description:" In this mode, LSK detects your face, analyzes your emotions, and estimates your age also get intractive ui.", path: "/pose-detection" },
  { title: "📄 PDF extractor", description: "In this mode, you can extract PDF text, listen to it using text-to-speech, and download the extracted content.", path: "/PDF-extractor" },
  { title: "⏰ Scheduler", description: "In this mode, you can schedule your day in a tabular form and access multiple productivity features.", path: "/scheduler" }
  
];

// ✅ External developer modes (external links)
const developerFeatures = [
 
   {
    title: "💬 Chatroom  🔥",
    description: "In this mode, you can enter with your name or stay anonymous. Your chat timeline starts when you join, and you can talk with real people from that moment onward. Once you close the chatroom, everything resets for a fresh start.",
    link: "https://chatroom-3sd4.onrender.com/"
  }

];

export default function HomePage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [customModes, setCustomModes] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [newMode, setNewMode] = useState({ title: "", description: "", link: "" });
  const [editingMode, setEditingMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [operationLoading, setOperationLoading] = useState(false);

  // Fetch user custom modes
  useEffect(() => {
    if (!user?.uid) return;

    const initUserAndModes = async () => {
      setLoading(true);
      try {
        // ✅ Register or ensure user exists
        await apiFetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: user.uid,
            name: user.displayName || "Unknown",
            email: user.email,
            photo: user.photoURL || ""
          })
        });

        // ✅ Fetch user's personal modes
        const data = await apiFetch(`/api/users/${user.uid}/modes`);
        setCustomModes(
          Array.isArray(data)
            ? data.map((mode, i) => ({
                _id: mode._id || `${i}-${Date.now()}`,
                path: `/custom-mode/${mode._id || `${i}-${Date.now()}`}`,
                ...mode
              }))
            : []
        );
      } catch (err) {
        console.error("Error initializing user or fetching modes:", err);
      } finally {
        setLoading(false);
      }
    };

    initUserAndModes();
  }, [user]);

  // Save/update personal mode
  const handleSaveMode = async () => {
    if (!newMode.title.trim() || !newMode.description.trim()) {
      alert("Please fill all fields.");
      return;
    }

    let normalizedLink = newMode.link.trim();
    if (
      normalizedLink &&
      !normalizedLink.startsWith("http://") &&
      !normalizedLink.startsWith("https://") &&
      !normalizedLink.startsWith("/")
    ) {
      normalizedLink = "https://" + normalizedLink;
    }

    setOperationLoading(true);
    try {
      let url = `/api/users/${user.uid}/modes`;
      let method = "POST";

      if (editingMode) {
        url += `/${editingMode._id}`;
        method = "PUT";
      }

      const updatedModes = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newMode, link: normalizedLink })
      });

      setCustomModes(
        updatedModes.map((mode, i) => ({
          _id: mode._id || `${i}-${Date.now()}`,
          path: `/custom-mode/${mode._id || `${i}-${Date.now()}`}`,
          ...mode
        }))
      );

      setShowModal(false);
      setNewMode({ title: "", description: "", link: "" });
      setEditingMode(null);
    } catch (err) {
      console.error("Error saving mode:", err);
      alert("Failed to save mode. Try again.");
    } finally {
      setOperationLoading(false);
    }
  };

  // Delete personal mode
  const handleDeleteMode = async (modeId) => {
    if (!window.confirm("Are you sure you want to delete this mode?")) return;

    setOperationLoading(true);
    try {
      const result = await apiFetch(`/api/users/${user.uid}/modes/${modeId}`, { method: "DELETE" });

      setCustomModes(
        result.customModes.map((mode, i) => ({
          _id: mode._id || `${i}-${Date.now()}`,
          path: `/custom-mode/${mode._id || `${i}-${Date.now()}`}`,
          ...mode
        }))
      );
    } catch (err) {
      console.error("Error deleting mode:", err);
      alert("Failed to delete mode.");
    } finally {
      setOperationLoading(false);
    }
  };

  const openEditModal = (mode) => {
    setEditingMode(mode);
    setNewMode({ title: mode.title, description: mode.description, link: mode.link });
    setShowModal(true);
  };

  // Filter modes based on tab and search
  const filteredModes = (() => {
    let modes = [];
    if (activeTab === "all") modes = [...defaultFeatures, ...developerFeatures, ...customModes];
    else if (activeTab === "developer") modes = [...defaultFeatures, ...developerFeatures];
    else if (activeTab === "personal") modes = [...customModes];

    return modes.filter(
      (mode) =>
        mode.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mode.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  })();

  return (
    <main className="homepage-container">
      {/* Search */}
      <div className="search-container">
        <input
          type="text"
          placeholder="🔍 Search a mode..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Typewriter */}
      <div className="typewriter-section">
        <p className="typewriter-text">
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

      {/* Tabs */}
      <div className="tab-buttons">
        {["all", "developer", "personal"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
          >
            {tab === "all" ? "All Modes" : tab === "developer" ? "Developer" : "Personal"}
          </button>
        ))}
      </div>

      {/* Modes Grid */}
      <div className="homepage-grid">
        {loading ? (
          <p>Loading modes...</p>
        ) : filteredModes.length > 0 ? (
          filteredModes.map((feature) => {
            const isExternal = feature.link?.startsWith("http");
            return (
              <div key={feature._id || feature.title} className="mode-card-wrapper">
                {feature._id ? (
                  <Link to={feature.path} className="mode-card-link">
                    <div className="mode-card">
                      <h2 className="mode-title">{feature.title}</h2>
                      <p className="mode-description">{feature.description}</p>
                      <div className="try-now">Try now →</div>
                    </div>
                  </Link>
                ) : isExternal ? (
                  <Link
                    to="/external-mode"
                    state={{ link: feature.link }}
                    className="mode-card-link"
                  >
                    <div className="mode-card">
                      <h2 className="mode-title">{feature.title}</h2>
                      <p className="mode-description">{feature.description}</p>
                      <div className="try-now">Try now →</div>
                    </div>
                  </Link>
                ) : (
                  <Link to={feature.path} className="mode-card-link">
                    <div className="mode-card">
                      <h2 className="mode-title">{feature.title}</h2>
                      <p className="mode-description">{feature.description}</p>
                      <div className="try-now">Try now →</div>
                    </div>
                  </Link>
                )}

                {/* Edit/Delete for personal modes */}
                {feature._id && activeTab === "personal" && (
                  <div className="mode-actions">
                    <button onClick={() => openEditModal(feature)} className="edit-btn">
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteMode(feature._id)}
                      className="delete-btn"
                      disabled={operationLoading}
                    >
                      {operationLoading ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p className="no-results">No results found 😕</p>
        )}

        {/* + Add personal mode */}
        {user && activeTab === "personal" && (
          <div onClick={() => setShowModal(true)} className="add-mode-card">
            +
          </div>
        )}
      </div>

      {/* Modal for personal modes */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => !operationLoading && setShowModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {editingMode ? "Edit Custom Mode" : "Add Custom Mode"}
            </h2>
            <input
              type="text"
              placeholder="Title"
              className="modal-input"
              value={newMode.title}
              onChange={(e) => setNewMode({ ...newMode, title: e.target.value })}
            />
            <textarea
              placeholder="Description"
              className="modal-input"
              value={newMode.description}
              onChange={(e) => setNewMode({ ...newMode, description: e.target.value })}
            />
            <input
              type="text"
              placeholder="Link"
              className="modal-input"
              value={newMode.link}
              onChange={(e) => setNewMode({ ...newMode, link: e.target.value })}
            />
            <div className="modal-actions">
              <button
                onClick={() => !operationLoading && setShowModal(false)}
                className="cancel-btn"
                disabled={operationLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveMode}
                className="save-btn"
                disabled={operationLoading}
              >
                {operationLoading
                  ? editingMode
                    ? "Updating..."
                    : "Saving..."
                  : editingMode
                  ? "Update"
                  : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
