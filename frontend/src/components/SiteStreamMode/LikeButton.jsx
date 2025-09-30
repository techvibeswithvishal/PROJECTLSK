import { useState } from "react";
import axios from "axios";

export default function LikeButton({ postId, likes, onUpdated, backendUrl, currentUser }) {
  const [likeCount, setLikeCount] = useState(likes?.length || 0);

  const handleLike = async () => {
    if (!currentUser) return alert("Please log in to like posts");

    try {
      const token = await currentUser.getIdToken();
      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLikeCount(res.data.likes.length);
      onUpdated(); // refresh feed
    } catch (err) {
      console.error("Failed to like post:", err);
    }
  };

  return (
    <button onClick={handleLike} className={`text-sm ${likeCount > 0 ? "text-blue-500" : "text-gray-500"}`}>
      👍 {likeCount}
    </button>
  );
}
