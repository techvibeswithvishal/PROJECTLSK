import { useState } from "react";
import axios from "axios";

export default function FavoriteButton({ postId, isFavorite: initialFavorite, backendUrl, currentUser }) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite || false);

  const toggleFavorite = async () => {
    if (!currentUser) return alert("Please log in to favorite posts");

    try {
      const token = await currentUser.getIdToken();
      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/favorite`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setIsFavorite(res.data.isFavorite);
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    }
  };

  return (
    <button onClick={toggleFavorite} className={`text-sm ${isFavorite ? "text-yellow-500" : "text-gray-500"}`}>
      ⭐ Favorite
    </button>
  );
}
