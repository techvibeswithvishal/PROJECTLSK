import { useState, useEffect } from "react";
import axios from "axios";
import { getAuth } from "firebase/auth";
import "../../styles/SiteStreamMode/CommentSection.css";

export default function CommentSection({ postId, comments = [], backendUrl }) {
  const [text, setText] = useState("");
  const [commentList, setCommentList] = useState(comments);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (!currentUser) {
      alert("Please log in to comment");
      return;
    }

    try {
      const token = await currentUser.getIdToken(true);
      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/comments`,
        { text },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCommentList(res.data.comments || []);
      setText("");
    } catch (err) {
      console.error("Failed to add comment", err);
      alert("Failed to add comment. Try again.");
    }
  };

  return (
    <div className="comment-section">
      <form onSubmit={handleComment} className="comment-form">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="comment-input"
        />
        <button type="submit" className="comment-button">💬</button>
      </form>

      <div className="comment-list">
        {commentList.length > 0 ? (
          commentList.map((c, idx) => (
            <div key={idx} className="comment-item">
              <img
                src={c.user.photoURL || "/default-avatar.png"}
                alt={c.user.displayName || "Anonymous"}
                className="comment-avatar"
              />
              <div className="comment-text">
                <p className="comment-user">{c.user.displayName || "Anonymous"}</p>
                <p className="comment-content">{c.text}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="comment-empty">No comments yet</p>
        )}
      </div>
    </div>
  );
}
