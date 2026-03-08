import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import SitePostCard from "../components/SiteStreamMode/SitePostCard";
import { Loader2 } from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function ProfileSiteStream() {

  const { userId } = useParams();

  const [posts, setPosts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= Fetch Profile + Posts ================= */

  const fetchProfileAndPosts = async () => {

    try {

      setLoading(true);
      setError("");

      const [profileRes, postsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/users/${userId}`),
        axios.get(`${BACKEND_URL}/api/social/posts?userId=${userId}&status=approved`)
      ]);

      setProfile(profileRes?.data || null);

      if (Array.isArray(postsRes?.data)) {
        setPosts(postsRes.data);
      } else {
        setPosts([]);
      }

    } catch (err) {

      console.error("Profile fetch error:", err);
      setError("Failed to load profile.");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchProfileAndPosts();
  }, [userId]);



  /* ================= UI ================= */

  if (loading) {

    return (
      <div className="flex items-center gap-2 justify-center p-10">
        <Loader2 className="animate-spin" size={20} />
        <span>Loading profile...</span>
      </div>
    );

  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  if (!profile) {
    return <div className="text-center">User not found</div>;
  }

  return (

    <div className="profile-container">

      {/* ===== Profile Header ===== */}

      <div className="profile-header">

        <img
          src={profile.photoURL || "/default-avatar.png"}
          alt="Profile"
          className="profile-avatar"
        />

        <h2>{profile.displayName || "Anonymous"}</h2>

        <p>{profile.email}</p>

        <p>Posts: {posts.length}</p>

      </div>


      {/* ===== User Posts ===== */}

      <div className="profile-posts">

        {posts.length > 0 ? (

          posts.map(post => (

            <SitePostCard
              key={post._id}
              post={post}
              backendUrl={BACKEND_URL}
              onUpdated={fetchProfileAndPosts}
            />

          ))

        ) : (

          <p className="text-center">No posts yet.</p>

        )}

      </div>

    </div>

  );

}