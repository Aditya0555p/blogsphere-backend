const mongoose = require('mongoose');
const Blog = require('../models/Blog');

// Route 11: GET /api/v1/blogs
exports.getAllBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// Route 12: GET /api/v1/blogs/featured
exports.getFeaturedBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ status: 'published', isFeatured: true })
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Featured blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// Route 13: GET /api/v1/blogs/recent
exports.getRecentBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      message: 'Recent blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// Route 14: GET /api/v1/blogs/slug/:slug
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' })
      .populate('author', 'name avatar bio socialLinks')
      .populate('category', 'name slug');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// Route 15: GET /api/v1/blogs/:id
exports.getBlogById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findOne({ _id: req.params.id, status: 'published' })
      .populate('author', 'name avatar bio')
      .populate('category', 'name slug');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// Route 16: POST /api/v1/blogs/:id/view ($inc operator)
exports.incrementBlogView = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    res.status(200).json({
      success: true,
      message: 'View count incremented',
      data: { viewsCount: blog.viewsCount },
    });
  } catch (error) {
    next(error);
  }
};

// Route 40: GET /api/v1/tags
exports.getAllTags = async (req, res, next) => {
  try {
    const tags = await Blog.distinct('tags', { status: 'published' });
    res.status(200).json({
      success: true,
      message: 'Tags fetched successfully',
      data: tags,
    });
  } catch (error) {
    next(error);
  }
};