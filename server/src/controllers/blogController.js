const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');
const slugify = require('../utils/slugify');

// Helper: Unique slug generator
const generateUniqueSlug = async (title) => {
  let baseSlug = slugify(title);
  let slug = baseSlug;
  let counter = 1;
  while (await Blog.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
};

// UPGRADED Route 11: GET /api/v1/blogs (Search, Filter, Sort, Pagination)
exports.getAllBlogs = async (req, res, next) => {
  try {
    const { search, category, tag, author, sort = 'latest', page = 1, limit = 6 } = req.query;

    const query = { status: 'published' };

    // 1. Search by title or excerpt (case-insensitive)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
      ];
    }

    // 2. Filter by category (accepts either category slug or MongoDB ObjectId)
    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          return res.status(200).json({
            success: true,
            message: 'Blogs fetched successfully',
            data: [],
            pagination: { total: 0, page: Number(page), limit: Number(limit), totalPages: 0 },
          });
        }
      }
    }

    // 3. Filter by tag
    if (tag) {
      query.tags = { $in: [tag.toLowerCase()] };
    }

    // 4. Filter by author ID
    if (author && mongoose.Types.ObjectId.isValid(author)) {
      query.author = author;
    }

    // 5. Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'popular') sortOption = { viewsCount: -1, likesCount: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    // 6. Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .populate('author', 'name avatar')
        .populate('category', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Blog.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      message: 'Blogs fetched successfully',
      data: blogs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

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

exports.getBlogById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id)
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

exports.getMyBlogs = async (req, res, next) => {
  try {
    const filter = { author: req.user._id };
    if (req.query.status && ['draft', 'published'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const blogs = await Blog.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Your blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyBlogStats = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ author: req.user._id });

    const stats = {
      totalBlogs: blogs.length,
      publishedBlogs: blogs.filter((b) => b.status === 'published').length,
      draftBlogs: blogs.filter((b) => b.status === 'draft').length,
      totalViews: blogs.reduce((sum, b) => sum + b.viewsCount, 0),
      totalLikes: blogs.reduce((sum, b) => sum + b.likesCount, 0),
    };

    res.status(200).json({
      success: true,
      message: 'Author blog stats fetched successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

exports.createBlog = async (req, res, next) => {
  try {
    const { title, excerpt, content, coverImage, category, tags, status } = req.body;

    if (!title || !excerpt || !content || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, excerpt, content, and category are required',
      });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const slug = await generateUniqueSlug(title);

    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      ...(coverImage && { coverImage }),
      author: req.user._id,
      category,
      tags: Array.isArray(tags) ? tags : [],
      status: status === 'published' ? 'published' : 'draft',
    });

    const populatedBlog = await Blog.findById(blog._id)
      .populate('author', 'name avatar')
      .populate('category', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: populatedBlog,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this blog',
      });
    }

    const { title, excerpt, content, coverImage, category, tags, status } = req.body;

    if (title && title !== blog.title) {
      blog.title = title;
      blog.slug = await generateUniqueSlug(title);
    }
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (coverImage !== undefined) blog.coverImage = coverImage;
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
      blog.category = category;
    }
    if (Array.isArray(tags)) blog.tags = tags;
    if (status && ['draft', 'published'].includes(status)) blog.status = status;

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id)
      .populate('author', 'name avatar')
      .populate('category', 'name slug');

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      data: updatedBlog,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blog',
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.publishBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to publish this blog' });
    }

    blog.status = 'published';
    await blog.save();

    res.status(200).json({
      success: true,
      message: 'Blog published successfully',
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

exports.unpublishBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to unpublish this blog' });
    }

    blog.status = 'draft';
    await blog.save();

    res.status(200).json({
      success: true,
      message: 'Blog moved to drafts',
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// --- NEW ENGAGEMENT ROUTES (Milestone 7: Likes & Bookmarks) ---

// POST /api/v1/blogs/:id/like
exports.likeBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const existingLike = await Like.findOne({ user: req.user._id, blog: blog._id });
    if (existingLike) {
      return res.status(400).json({ success: false, message: 'You have already liked this blog' });
    }

    await Like.create({ user: req.user._id, blog: blog._id });
    const updatedBlog = await Blog.findByIdAndUpdate(
      blog._id,
      { $inc: { likesCount: 1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Blog liked successfully',
      data: { likesCount: updatedBlog.likesCount },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/blogs/:id/like
exports.unlikeBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const deletedLike = await Like.findOneAndDelete({ user: req.user._id, blog: req.params.id });
    if (!deletedLike) {
      return res.status(400).json({ success: false, message: 'You have not liked this blog' });
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $inc: { likesCount: -1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Blog unliked successfully',
      data: { likesCount: updatedBlog ? updatedBlog.likesCount : 0 },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/blogs/:id/bookmark
exports.bookmarkBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const existingBookmark = await Bookmark.findOne({ user: req.user._id, blog: blog._id });
    if (existingBookmark) {
      return res.status(400).json({ success: false, message: 'Blog already bookmarked' });
    }

    await Bookmark.create({ user: req.user._id, blog: blog._id });

    res.status(201).json({
      success: true,
      message: 'Blog bookmarked successfully',
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/blogs/:id/bookmark
exports.unbookmarkBlog = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const deletedBookmark = await Bookmark.findOneAndDelete({
      user: req.user._id,
      blog: req.params.id,
    });

    if (!deletedBookmark) {
      return res.status(400).json({ success: false, message: 'Bookmark not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Bookmark removed successfully',
    });
  } catch (error) {
    next(error);
  }
};