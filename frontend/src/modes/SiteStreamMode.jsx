// src/modes/SiteStreamMode.jsx
import { useEffect, useState } from "react";
import SitePostCard from "../components/SiteStreamMode/SitePostCard";
import SitePostForm from "../components/SiteStreamMode/SitePostForm";

import axios from "axios";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/SiteStreamMode/SiteStreamMode.css";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function SiteStreamMode() {
  const { user } = useAuth(); 
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("all"); // "all" | "your" | "favorite"

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${BACKEND_URL}/api/social/posts`);
      setPosts(Array.isArray(res.data) ? res.data : res.data ? [res.data] : []);
    } catch (err) {
      console.error(err);
      setError("⚠️ Failed to load posts. Please try again.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handlePostCreated = (newPost) => {
    if (newPost && newPost._id) setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = async (postId) => {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      await axios.delete(`${BACKEND_URL}/api/social/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) { console.error("Failed to delete post:", err); }
  };

  // Filter posts based on active tab
  const visiblePosts = tab === "your" && user
    ? posts.filter((p) => p.user?.email === user.email)
    : tab === "favorite" && user
    ? posts.filter((p) => p.isFavorite)
    : posts;

  return (
    <div className="sitestream-container">
      <div className="sitestream-wrapper">

        {/* Header */}
        <div className="sitestream-header">
          <h1 className="sitestream-title">🌐 ProjectStream</h1>
          {user && (
            <div className="sitestream-user">
              <img src={user.photoURL || "/default-avatar.png"} alt="Avatar" />
              <div>
                <p className="user-name">{user.displayName || "Anonymous"}</p>
                <p className="user-email">{user.email}</p>
              </div>
            </div>
          )}
        </div>

        {/* Post Form */}
        <div className="sitestream-post-form">
          {user ? (
            <SitePostForm onPostCreated={handlePostCreated} backendUrl={BACKEND_URL} user={user} />
          ) : (
            <p className="login-prompt">
              🔒 Please <span className="font-semibold">log in</span> to share your posts.
            </p>
          )}
        </div>

        {/* Tabs */}
        {user && (
          <div className="sitestream-tabs">
            <button
              onClick={() => setTab("all")}
              className={`sitestream-tab ${tab === "all" ? "active" : "inactive"}`}
            >🌍 All Modes</button>
            <button
              onClick={() => setTab("your")}
              className={`sitestream-tab ${tab === "your" ? "active" : "inactive"}`}
            >👤 Your Modes</button>
            <button
              onClick={() => setTab("favorite")}
              className={`sitestream-tab ${tab === "favorite" ? "active" : "inactive"}`}
            >⭐ Favorite Modes</button>
          </div>
        )}

        {/* Feed */}
        {loading ? (
          <div className="loading-container">
            <Loader2 className="animate-spin h-6 w-6 mr-2" /> Loading feed...
          </div>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : visiblePosts.length > 0 ? (
          <div className="sitestream-feed">
            {visiblePosts.map((post) => (
              <SitePostCard
                key={post._id}
                post={post}
                onUpdated={fetchPosts}
                onDelete={handlePostDeleted}
                currentUser={user}
                backendUrl={BACKEND_URL}
              />
            ))}
          </div>
        ) : (
          <p className="no-posts-message">
            🚀 No posts yet. {tab === "your" ? "You haven’t added any modes." : tab === "favorite" ? "No favorites yet." : "Be the first to share!"}
          </p>
        )}

      </div>
    </div>
  );
}
