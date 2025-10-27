const Article = require("../models/Article");
const Category = require("../models/Category");

exports.getArticles = async (req, res) => {
  try {
    const { category } = req.query;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : null;
    let filter = {};

    if (category) {
      const categoryDoc = await Category.findOne({
        name: { $regex: new RegExp(category, "i") },
      });
      if (categoryDoc) {
        filter.category = categoryDoc._id;
      } else {
        return res.json([]); // Return empty if category doesn't exist
      }
    }

    let query = Article.find(filter)
      .populate("category", "name") // Show category name instead of just ID
      .sort({ publishedAt: -1 }); // Sort by newest first

    // Apply optional limit if provided (e.g., ?limit=100)
    if (limit && Number.isInteger(limit) && limit > 0) {
      query = query.limit(limit);
    }

    const articles = await query;

    res.json(articles);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).populate(
      "category",
      "name"
    );

    if (!article) {
      return res.status(404).json({ msg: "Article not found" });
    }

    res.json(article);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Article not found" });
    }
    res.status(500).send("Server Error");
  }
};
