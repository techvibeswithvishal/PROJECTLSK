import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Loader2, Sparkles, Layers3, Heart, User2 } from "lucide-react";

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

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${BACKEND_URL}/api/social/posts`);
      const data = res?.data;

      if (Array.isArray(data)) setPosts(data);
      else if (data) setPosts([data]);
      else setPosts([]);
    } catch (err) {
      console.error(err);
      setError("⚠️ Failed to load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostCreated = () => {
    setMessage("✅ Your project was submitted and is waiting for admin approval.");
  };

  const handlePostDeleted = async (postId) => {
    if (!user) return;

    try {
      const token = await user.getIdToken();

      await axios.delete(
        `${BACKEND_URL}/api/social/posts/${postId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPosts((prev) =>
        prev.filter((p) => p._id !== postId)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      if (tab === "your" && user) {
        return post?.user?.email === user.email;
      }

      if (tab === "favorite") {
        return post?.isFavorite === true;
      }

      return true;
    });
  }, [posts, tab, user]);

  const yourCount = user
    ? posts.filter(
        (p) => p?.user?.email === user.email
      ).length
    : 0;

  const favCount = posts.filter(
    (p) => p?.isFavorite === true
  ).length;

  return (
    <div className="stream-container">
      <div className="stream-bg-grid"></div>
      <div className="stream-orb orb-a"></div>
      <div className="stream-orb orb-b"></div>

      <div className="stream-wrapper">
        {/* HERO */}
        <div className="stream-header">
          <div className="stream-hero-left">
            <div className="stream-badge">
              <Sparkles size={15} />
              Creative Community
            </div>

            <h1 className="stream-title">
              🌐 ProjectStream
            </h1>

            <p className="stream-subtitle">
              Share projects, discover modes,
              connect ideas, and grow publicly.
            </p>
          </div>

          {user && (
            <div className="stream-user">
              <img
                src={
                  user.photoURL ||
                  "/default-avatar.png"
                }
                alt="User Avatar"
              />

              <div>
                <p className="user-name">
                  {user.displayName ||
                    "Anonymous"}
                </p>

                <p className="user-email">
                  {user.email}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* STATS */}
        <div className="stream-stats">
          <div className="stat-box">
            <Layers3 size={18} />
            <span>Total</span>
            <strong>{posts.length}</strong>
          </div>

          <div className="stat-box">
            <User2 size={18} />
            <span>Your</span>
            <strong>{yourCount}</strong>
          </div>

          <div className="stat-box">
            <Heart size={18} />
            <span>Favorites</span>
            <strong>{favCount}</strong>
          </div>
        </div>

        {/* FORM */}
        <div className="stream-post-form">
          {user ? (
            <>
              <SitePostForm
                onPostCreated={
                  handlePostCreated
                }
                backendUrl={BACKEND_URL}
                user={user}
              />

              {message && (
                <p className="stream-info">
                  {message}
                </p>
              )}
            </>
          ) : (
            <p className="stream-login">
              🔒 Please <strong>log in</strong>{" "}
              to share posts.
            </p>
          )}
        </div>

        {/* TABS */}
        {user && (
          <div className="stream-tabs">
            <button
              onClick={() =>
                setTab("all")
              }
              className={`stream-tab ${
                tab === "all"
                  ? "active"
                  : ""
              }`}
            >
              🌍 All Modes
            </button>

            <button
              onClick={() =>
                setTab("your")
              }
              className={`stream-tab ${
                tab === "your"
                  ? "active"
                  : ""
              }`}
            >
              👤 Your Modes
            </button>

            <button
              onClick={() =>
                setTab("favorite")
              }
              className={`stream-tab ${
                tab === "favorite"
                  ? "active"
                  : ""
              }`}
            >
              ⭐ Favorite Modes
            </button>
          </div>
        )}

        {/* FEED */}
        {loading ? (
          <div className="stream-loading">
            <Loader2
              className="loader-icon"
              size={22}
            />
            <span>Loading feed...</span>
          </div>
        ) : error ? (
          <p className="stream-error">
            {error}
          </p>
        ) : visiblePosts.length > 0 ? (
          <div className="stream-feed">
            {visiblePosts.map(
              (post, index) => (
                <div
                  key={post._id}
                  className="stream-feed-item"
                  style={{
                    animationDelay: `${
                      index * 0.08
                    }s`
                  }}
                >
                  <SitePostCard
                    post={post}
                    onUpdated={fetchPosts}
                    onDelete={
                      handlePostDeleted
                    }
                    currentUser={user}
                    backendUrl={
                      BACKEND_URL
                    }
                  />
                </div>
              )
            )}
          </div>
        ) : (
          <div className="stream-empty">
            <div className="empty-orb"></div>
            <h3>No posts yet</h3>
            <p>
              Be the first one to share
              something amazing.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}