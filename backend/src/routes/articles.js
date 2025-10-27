const express = require('express');
const router = express.Router();
const { getArticles, getArticleById } = require('../controllers/articleController');

// @route   GET api/articles
// @desc    Get all articles (can filter by category)
// @access  Public
// Example: GET /api/articles?category=Technology
router.get('/', getArticles);

// @route   GET api/articles/:id
// @desc    Get single article by ID
// @access  Public
router.get('/:id', getArticleById);

module.exports = router;