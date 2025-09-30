// models/post.js
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  user: {
    displayName: { type: String, default: "Anonymous" },
    email: { type: String, default: "anonymous@example.com" },
    photoURL: { type: String, default: "/default-avatar.png" },
  },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  url: { type: String, required: true },
  likes: { type: [String], default: [] },
  isFavorite: { type: Boolean, default: false },
  comments: { type: [commentSchema], default: [] },
  user: {
    displayName: { type: String, default: "Anonymous" },
    email: { type: String, required: true },
    photoURL: { type: String, default: "/default-avatar.png" },
  },
  createdAt: { type: Date, default: Date.now },
});

const Post = mongoose.model("Post", postSchema);

export default Post;
