import { useState, useEffect } from "react";
import axios from "axios";

export default function FavoriteButton({
  postId,
  isFavorite: initialFavorite = false,
  backendUrl,
  currentUser
}) {

  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [loading, setLoading] = useState(false);

  /* ===== Sync state with props ===== */

  useEffect(() => {
    setIsFavorite(initialFavorite);
  }, [initialFavorite]);


  /* ===== Toggle Favorite ===== */

  const toggleFavorite = async () => {

    if (!currentUser) {
      alert("Please log in to favorite posts");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {

      const token = await currentUser.getIdToken();

      const res = await axios.post(
        `${backendUrl}/api/social/posts/${postId}/favorite`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (res?.data?.isFavorite !== undefined) {
        setIsFavorite(res.data.isFavorite);
      }

    } catch (err) {

      console.error("Failed to toggle favorite:", err);

    } finally {

      setLoading(false);

    }

  };


  /* ===== UI ===== */

  return (

    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`text-sm font-medium transition ${
        isFavorite ? "text-yellow-500" : "text-gray-500"
      }`}
    >

      ⭐ {isFavorite ? "Favorited" : "Favorite"}

    </button>

  );

}