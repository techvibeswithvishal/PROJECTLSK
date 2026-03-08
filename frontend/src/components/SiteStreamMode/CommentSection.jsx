import { useState, useEffect } from "react";
import axios from "axios";
import { getAuth } from "firebase/auth";
import "../../styles/SiteStreamMode/CommentSection.css";

export default function CommentSection({ postId, comments = [], backendUrl }) {

  const [text, setText] = useState("");
  const [commentList, setCommentList] = useState(comments);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ===== Sync comments when parent updates ===== */

  useEffect(() => {
    setCommentList(comments);
  }, [comments]);

  /* ===== Detect logged in user ===== */

  useEffect(() => {

    const auth = getAuth();

    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();

  }, []);


  /* ===== Add Comment ===== */

  const handleComment = async (e) => {

    e.preventDefault();

    if (!text.trim()) return;

    if (!currentUser) {
      alert("Please log in to comment");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {

      const token = await currentUser.getIdToken();

      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/comments`,
        { text },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (res?.data?.comments) {
        setCommentList(res.data.comments);
      }

      setText("");

    } catch (err) {

      console.error("Failed to add comment", err);
      alert("Failed to add comment. Try again.");

    } finally {

      setLoading(false);

    }

  };


  /* ===== UI ===== */

  return (

    <div className="comment-section">

      {/* Comment Form */}

      <form onSubmit={handleComment} className="comment-form">

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="comment-input"
        />

        <button
          type="submit"
          className="comment-button"
          disabled={loading}
        >
          {loading ? "..." : "💬"}
        </button>

      </form>


      {/* Comment List */}

      <div className="comment-list">

        {commentList.length > 0 ? (

          commentList.map((c, idx) => {

            const user = c?.user || {};

            return (

              <div key={c._id || idx} className="comment-item">

                <img
                  src={user.photoURL || "/default-avatar.png"}
                  alt={user.displayName || "Anonymous"}
                  className="comment-avatar"
                />

                <div className="comment-text">

                  <p className="comment-user">
                    {user.displayName || "Anonymous"}
                  </p>

                  <p className="comment-content">
                    {c.text}
                  </p>

                </div>

              </div>

            );

          })

        ) : (

          <p className="comment-empty">
            No comments yet
          </p>

        )}

      </div>

    </div>

  );

}