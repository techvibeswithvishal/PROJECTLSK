import { useState, useEffect, useRef } from "react";
import LikeButton from "./LikeButton";
import FavoriteButton from "./FavoriteButton";
import CommentSection from "./CommentSection";
import { Trash2, MessageCircle, Loader2, Eye } from "lucide-react";
import { getAuth } from "firebase/auth";
import "../../styles/SiteStreamMode/SitePostCard.css";

export default function SitePostCard({
  post,
  onUpdated,
  backendUrl,
  currentUser,
  onDelete
}) {

  const [showComments, setShowComments] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [views, setViews] = useState(post?.views || 0);

  const hasViewed = useRef(false);

  const auth = getAuth();
  const firebaseUser = currentUser || auth.currentUser;

  /* ===== Safe User Data ===== */

  const user = post?.user || {
    displayName: firebaseUser?.displayName || "Anonymous",
    email: firebaseUser?.email || "",
    photoURL: firebaseUser?.photoURL || "/default-avatar.png",
  };

  /* ================= Increment Views ================= */

  useEffect(() => {

    if (!post?._id || hasViewed.current) return;

    hasViewed.current = true;

    const incrementView = async () => {
      try {

        const res = await fetch(
          `${backendUrl}/api/social/posts/${post._id}/view`,
          { method: "POST" }
        );

        if (!res.ok) return;

        const data = await res.json();

        if (data?.views !== undefined) {
          setViews(data.views);
        }

      } catch (err) {
        console.error("Failed to increment views", err);
      }
    };

    incrementView();

  }, [post?._id, backendUrl]);



  /* ================= Delete Post ================= */

  const handleDelete = async () => {

    if (!firebaseUser) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmDelete) return;

    setDeleting(true);

    try {

      const token = await firebaseUser.getIdToken();

      await onDelete(post._id, token);

    } catch (err) {

      console.error("Delete failed", err);

    } finally {

      setDeleting(false);

    }

  };


  /* ================= UI ================= */

  return (

    <div className="sitestream-card">

      {/* ===== Header ===== */}

      <div className="sitestream-card-header flex justify-between items-center">

        <div className="flex items-center gap-3">

          <img
            src={user.photoURL}
            alt={user.displayName}
            className="sitestream-card-avatar"
          />

          <p className="sitestream-card-user-name">
            {user.displayName}
          </p>

        </div>

        {/* Views */}

        <div className="flex items-center gap-1 text-gray-500 font-medium">

          <Eye className="h-4 w-4" />

          <span>{views}</span>

        </div>

      </div>


      {/* ===== Title ===== */}

      <h2 className="sitestream-card-title mt-2">
        {post?.title || post?.url}
      </h2>


      {/* ===== Project Link ===== */}

      {post?.url && (

        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="sitestream-card-link"
        >
          {post.url}
        </a>

      )}


      {/* ===== Actions ===== */}

      <div className="sitestream-card-actions flex flex-wrap gap-2 mt-2 items-center">

        <LikeButton
          postId={post._id}
          likes={post.likes || []}
          onUpdated={onUpdated}
          backendUrl={backendUrl}
          currentUser={firebaseUser}
        />

        <FavoriteButton
          postId={post._id}
          isFavorite={post.isFavorite}
          backendUrl={backendUrl}
          currentUser={firebaseUser}
        />

        <button
          onClick={() => setShowComments(!showComments)}
          className="sitestream-card-button flex items-center gap-1"
        >
          <MessageCircle className="h-4 w-4" />
          {showComments ? "🙈 Hide comments" : "💬 View comments"}
        </button>


        {/* Delete button */}

        {firebaseUser && user.email === firebaseUser.email && (

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="sitestream-card-button sitestream-card-delete flex items-center gap-1"
          >

            {deleting
              ? <Loader2 className="animate-spin h-4 w-4" />
              : <Trash2 className="h-4 w-4" />
            }

            Delete

          </button>

        )}

      </div>


      {/* ===== Comments ===== */}

      {showComments && (

        <div className="sitestream-card-comments mt-2">

          <CommentSection
            postId={post._id}
            comments={post.comments || []}
            backendUrl={backendUrl}
            currentUser={firebaseUser}
          />

        </div>

      )}

    </div>

  );

}