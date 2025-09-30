// src/components/SiteStreamMode/SitePostForm.jsx
import { useState } from "react";
import axios from "axios";
import { getAuth } from "firebase/auth";

export default function SitePostForm({ onPostCreated, backendUrl }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title && !url) return;

    setLoading(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        alert("Please log in to post");
        setLoading(false);
        return;
      }

      const token = await user.getIdToken(); // ✅ Firebase ID token

      const res = await axios.post(
        `${backendUrl}/api/social/posts`,
        { title, url },
        {
          headers: {
            Authorization: `Bearer ${token}`, // send token to backend
          },
        }
      );

      onPostCreated(res.data);
      setTitle("");
      setUrl("");
    } catch (err) {
      console.error(err);
      alert("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (optional)"
        className="w-full p-2 rounded border"
      />
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="URL (optional)"
        className="w-full p-2 rounded border"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        disabled={loading}
      >
        {loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
}
