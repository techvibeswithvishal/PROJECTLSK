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

  useEffect(() => {
    async function fetchProfileAndPosts() {
      setLoading(true);
      try {
        const [profileRes, postsRes] = await Promise.all([
          axios.get(`${BACKEND_URL}/api/users/${userId}`),
          axios.get(`${BACKEND_URL}/api/social/posts?userId=${userId}&status=approved`)
        ]);
        setProfile(profileRes.data);
        setPosts(postsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfileAndPosts();
  }, [userId]);

  if (loading) return <div><Loader2 className="animate-spin" /> Loading profile...</div>;
  if (!profile) return <div>User not found</div>;

  return (
    <div className="profile-container">
      {/* Profile Header */}
      <div className="profile-header">
        <img src={profile.photoURL || "/default-avatar.png"} alt="Profile" />
        <h2>{profile.displayName || "Anonymous"}</h2>
        <p>{profile.email}</p>
        <p>Posts: {posts.length}</p>
      </div>

      {/* User Posts */}
      <div className="profile-posts">
        {posts.length > 0 ? posts.map(post => (
          <SitePostCard key={post._id} post={post} />
        )) : <p>No posts yet.</p>}
      </div>
    </div>
  );
}
