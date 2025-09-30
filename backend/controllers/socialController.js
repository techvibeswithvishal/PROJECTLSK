import Post from "../models/Post.js";

// GET all posts
export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

// CREATE a new post
export const createPost = async (req, res) => {
  const { title, url } = req.body;
  if (!url) return res.status(400).json({ message: "URL is required" });

  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const newPost = new Post({
      title,
      url,
      user: {
        displayName: req.user.displayName,
        email: req.user.email,
        photoURL: req.user.photoURL,
        uid: req.user.uid,
      },
    });

    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create post" });
  }
};

// LIKE a post
export const likePost = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const { postId } = req.params;
  const userEmail = req.user.email;

  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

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

// FAVORITE a post
export const favoritePost = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const { postId } = req.params;

  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.isFavorite = !post.isFavorite;
    await post.save();
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to favorite post" });
  }
};

// ADD comment
export const addComment = async (req, res) => {
  const { postId } = req.params;
  const { text } = req.body;

  if (!text) return res.status(400).json({ message: "Comment text required" });
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({
      text,
      user: {
        displayName: req.user.displayName,
        email: req.user.email,
        photoURL: req.user.photoURL,
      },
    });

    await post.save();
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add comment" });
  }
};


// INCREMENT views
export const incrementView = async (req, res) => {
  const { postId } = req.params;
  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.views = (post.views || 0) + 1;
    await post.save();
    res.json({ views: post.views });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to increment views" });
  }
};

// DELETE post (only by creator)
export const deletePost = async (req, res) => {
  const { postId } = req.params;
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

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
