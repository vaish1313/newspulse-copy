// routes/comments.js
const express = require("express");
const router = express.Router();
const Comment = require("../models/comment");
const Article = require("../models/Article");
const User = require("../models/User");

// 🟢 GET all comments for a specific article
router.get("/:articleId", async (req, res) => {
  try {
    // Get all comments for this article
    const comments = await Comment.find({
      articleId: req.params.articleId,
    }).sort({ createdAt: -1 });

    // Only return comments where the commenter exists in the Users collection
    const usernames = comments.map((c) => c.username);
    const existingUsers = await User.find({ name: { $in: usernames } }).select(
      "name"
    );
    const existingNames = new Set(existingUsers.map((u) => u.name));

    const filtered = comments.filter((c) => existingNames.has(c.username));

    res.status(200).json({ success: true, comments: filtered });
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🟢 POST a new comment for an article
router.post("/:articleId", async (req, res) => {
  try {
    const { articleId } = req.params;
    const { username, message } = req.body;

    // ✅ Check if article exists
    const article = await Article.findById(articleId);
    if (!article) {
      return res
        .status(404)
        .json({ success: false, message: "Article not found" });
    }

    // ✅ Create a new comment document (separate collection)
    // Only allow comments when the username corresponds to a registered user
    const userExists = await User.findOne({ name: username });
    if (!userExists) {
      return res
        .status(400)
        .json({ success: false, message: "Only registered users may comment" });
    }

    const newComment = new Comment({
      articleId,
      username,
      message,
    });

    await newComment.save();

    res.status(201).json({ success: true, comment: newComment });
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
