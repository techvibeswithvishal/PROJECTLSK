import { useState, useEffect } from "react";
import axios from "axios";

export default function LikeButton({
  postId,
  likes = [],
  onUpdated,
  backendUrl,
  currentUser
}) {

  const [likeCount, setLikeCount] = useState(likes.length);
  const [liked, setLiked] = useState(false);

  /* ===== Detect if user liked ===== */

  useEffect(() => {
    if (currentUser && likes.includes(currentUser.email)) {
      setLiked(true);
    } else {
      setLiked(false);
    }

    setLikeCount(likes.length);

  }, [likes, currentUser]);


  /* ===== Handle Like ===== */

  const handleLike = async () => {

    if (!currentUser) {
      alert("Please log in to like posts");
      return;
    }

    try {

      const token = await currentUser.getIdToken();

      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedLikes = res.data.likes || [];

      setLikeCount(updatedLikes.length);
      setLiked(updatedLikes.includes(currentUser.email));

      if (onUpdated) onUpdated();

    } catch (err) {

      console.error("Failed to like post:", err);

    }

  };


  /* ===== UI ===== */

  return (

    <button
      onClick={handleLike}
      className={`text-sm font-medium transition ${
        liked ? "text-blue-500" : "text-gray-500"
      }`}
    >

      👍 {likeCount}

    </button>

  );

}