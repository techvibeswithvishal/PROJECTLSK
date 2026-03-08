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

    if (!url) {
      alert("Project URL is required");
      return;
    }

    setLoading(true);

    try {

      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        alert("Please log in to post");
        setLoading(false);
        return;
      }

      const token = await user.getIdToken();

      const res = await axios.post(
        `${backendUrl}/api/social/posts`,
        { title, url },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Notify parent component
      if (onPostCreated) {
        onPostCreated(res.data);
      }

      // reset fields
      setTitle("");
      setUrl("");

      alert("✅ Project submitted. Waiting for admin approval.");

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
        placeholder="Project Title (optional)"
        className="w-full p-2 rounded border"
      />

      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Project URL (required)"
        className="w-full p-2 rounded border"
        required
      />

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "Posting..." : "Post Project"}
      </button>

    </form>

  );

}