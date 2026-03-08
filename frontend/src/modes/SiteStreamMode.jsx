// src/modes/SiteStreamMode.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";

import SitePostCard from "../components/SiteStreamMode/SitePostCard";
import SitePostForm from "../components/SiteStreamMode/SitePostForm";
import { useAuth } from "../context/AuthContext";

import "./styling/sitestreammode.css";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function SiteStreamMode() {

  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [message, setMessage] = useState("");

  /* ================= Fetch Posts ================= */

  const fetchPosts = async () => {

    try {

      setLoading(true);
      setError("");

      const res = await axios.get(`${BACKEND_URL}/api/social/posts`);

      const data = res?.data;

      if (Array.isArray(data)) {
        setPosts(data);
      } else if (data) {
        setPosts([data]);
      } else {
        setPosts([]);
      }

    } catch (err) {

      console.error("Fetch posts error:", err);
      setError("⚠️ Failed to load posts. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchPosts();
  }, []);

  /* ================= Post Created ================= */

  const handlePostCreated = () => {

    // Do NOT insert post immediately because it is pending approval
    setMessage("✅ Your project was submitted and is waiting for admin approval.");

  };

  /* ================= Delete Post ================= */

  const handlePostDeleted = async (postId) => {

    if (!user) return;

    try {

      const token = await user.getIdToken();

      await axios.delete(`${BACKEND_URL}/api/social/posts/${postId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setPosts(prev => prev.filter(p => p._id !== postId));

    } catch (err) {

      console.error("Delete post error:", err);

    }

  };

  /* ================= Filter Posts ================= */

  const visiblePosts = posts.filter(post => {

    if (tab === "your" && user) {
      return post?.user?.email === user.email;
    }

    if (tab === "favorite") {
      return post?.isFavorite === true;
    }

    return true;

  });

  /* ================= UI ================= */

  return (

    <div className="stream-container">

      <div className="stream-wrapper">

        {/* ===== Header ===== */}

        <div className="stream-header">

          <h1 className="stream-title">🌐 ProjectStream</h1>

          {user && (

            <div className="stream-user">

              <img
                src={user.photoURL || "/default-avatar.png"}
                alt="User Avatar"
              />

              <div>

                <p className="user-name">
                  {user.displayName || "Anonymous"}
                </p>

                <p className="user-email">
                  {user.email}
                </p>

              </div>

            </div>

          )}

        </div>


        {/* ===== Post Form ===== */}

        <div className="stream-post-form">

          {user ? (

            <>
              <SitePostForm
                onPostCreated={handlePostCreated}
                backendUrl={BACKEND_URL}
                user={user}
              />

              {message && (
                <p className="stream-info">{message}</p>
              )}
            </>

          ) : (

            <p className="stream-login">
              🔒 Please <strong>log in</strong> to share posts.
            </p>

          )}

        </div>


        {/* ===== Tabs ===== */}

        {user && (

          <div className="stream-tabs">

            <button
              onClick={() => setTab("all")}
              className={`stream-tab ${tab === "all" ? "active" : ""}`}
            >
              🌍 All Modes
            </button>

            <button
              onClick={() => setTab("your")}
              className={`stream-tab ${tab === "your" ? "active" : ""}`}
            >
              👤 Your Modes
            </button>

            <button
              onClick={() => setTab("favorite")}
              className={`stream-tab ${tab === "favorite" ? "active" : ""}`}
            >
              ⭐ Favorite Modes
            </button>

          </div>

        )}


        {/* ===== Feed ===== */}

        {loading ? (

          <div className="stream-loading">

            <Loader2 className="loader-icon" size={22} />

            <span>Loading feed...</span>

          </div>

        ) : error ? (

          <p className="stream-error">{error}</p>

        ) : visiblePosts.length > 0 ? (

          <div className="stream-feed">

            {visiblePosts.map(post => (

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

          <p className="stream-empty">
            🚀 No posts yet.
          </p>

        )}

      </div>

    </div>

  );

}