import express from "express";
import {
  getPosts,
  createPost,
  likePost,
  favoritePost,
  addComment,
  deletePost,
} from "../controllers/socialController.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js"; // ✅

const router = express.Router();

// Public
router.get("/posts", getPosts);

// Auth required
router.post("/posts", verifyFirebaseToken, createPost);
router.post("/posts/:postId/like", verifyFirebaseToken, likePost);
router.post("/posts/:postId/favorite", verifyFirebaseToken, favoritePost);
router.post("/posts/:postId/comments", verifyFirebaseToken, addComment);
router.delete("/posts/:postId", verifyFirebaseToken, deletePost);

export default router;
