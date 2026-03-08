import Post from "../models/Post.js";
import validator from "validator";


/* ================= GET POSTS ================= */
export const getPosts = async (req, res) => {
  try {

    const { userId, status } = req.query;

    let filter = {};

    if (status) {
      filter.status = status;
    } else {
      filter.status = "approved";
    }

    if (userId) {
      filter["user.uid"] = userId;
    }

    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    res.json(posts);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to fetch posts" });

  }
};



/* ================= CREATE POST ================= */
export const createPost = async (req, res) => {

  const { title, url } = req.body;

  if (!url) {
    return res.status(400).json({ message: "URL is required" });
  }

  if (!validator.isURL(url)) {
    return res.status(400).json({ message: "Invalid URL" });
  }

  try {

    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const newPost = new Post({
      title,
      url,
      status: "pending",
      user: {
        displayName: req.user.displayName,
        email: req.user.email,
        photoURL: req.user.photoURL,
        uid: req.user.uid
      }
    });

    await newPost.save();

    res.status(201).json({
      message: "Project submitted and waiting for admin approval",
      post: newPost
    });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to create post" });

  }
};



/* ================= APPROVE POST (ADMIN) ================= */
export const approvePost = async (req, res) => {

  const { postId } = req.params;

  try {

    const post = await Post.findByIdAndUpdate(
      postId,
      { status: "approved" },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json({ message: "Post approved", post });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to approve post" });

  }

};



/* ================= LIKE POST ================= */
export const likePost = async (req, res) => {

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { postId } = req.params;
  const userEmail = req.user.email;

  try {

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.status !== "approved") {
      return res.status(403).json({ message: "Post not approved yet" });
    }

    if (post.likes.includes(userEmail)) {
      post.likes = post.likes.filter((u) => u !== userEmail);
    } else {
      post.likes.push(userEmail);
    }

    await post.save();

    res.json(post);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to like post" });

  }

};



/* ================= FAVORITE POST ================= */
export const favoritePost = async (req, res) => {

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { postId } = req.params;

  try {

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.isFavorite = !post.isFavorite;

    await post.save();

    res.json(post);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to favorite post" });

  }

};



/* ================= ADD COMMENT ================= */
export const addComment = async (req, res) => {

  const { postId } = req.params;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: "Comment text required" });
  }

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({
      text,
      user: {
        displayName: req.user.displayName,
        email: req.user.email,
        photoURL: req.user.photoURL
      },
      createdAt: new Date()
    });

    await post.save();

    res.json(post);

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to add comment" });

  }

};



/* ================= INCREMENT VIEW ================= */
export const incrementView = async (req, res) => {

  const { postId } = req.params;

  try {

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.views = (post.views || 0) + 1;

    await post.save();

    res.json({ views: post.views });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to increment views" });

  }

};



/* ================= DELETE POST ================= */
export const deletePost = async (req, res) => {

  const { postId } = req.params;

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.email !== req.user.email) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await Post.findByIdAndDelete(postId);

    res.json({ message: "Post deleted" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Failed to delete post" });

  }

};