const mongoose = require('mongoose');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Category = require('../models/Category');

// GET /api/v1/admin/stats
exports.getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalBlogs, publishedBlogs, draftBlogs, totalComments, totalCategories, viewsAgg] =
      await Promise.all([
        User.countDocuments(),
        Blog.countDocuments(),
        Blog.countDocuments({ status: 'published' }),
        Blog.countDocuments({ status: 'draft' }),
        Comment.countDocuments(),
        Category.countDocuments(),
        Blog.aggregate([
          {
            $group: {
              _id: null,
              totalViews: { $sum: '$viewsCount' },
              totalLikes: { $sum: '$likesCount' },
            },
          },
        ]),
      ]);

    const engagement = viewsAgg[0] || { totalViews: 0, totalLikes: 0 };

    res.status(200).json({
      success: true,
      message: 'Admin dashboard stats fetched successfully',
      data: {
        totalUsers,
        totalBlogs,
        publishedBlogs,
        draftBlogs,
        totalComments,
        totalCategories,
        totalViews: engagement.totalViews,
        totalLikes: engagement.totalLikes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/users/:id/suspend
exports.toggleUserSuspension = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot suspend your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isSuspended ? 'suspended' : 'unsuspended'} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/users/:id/role
exports.changeUserRole = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be either user or admin' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/blogs
exports.getAllBlogsAdmin = async (req, res, next) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'name email avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'All platform blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/blogs/:id/featured
exports.toggleBlogFeatured = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    blog.isFeatured = !blog.isFeatured;
    await blog.save();

    res.status(200).json({
      success: true,
      message: `Blog ${blog.isFeatured ? 'marked as featured' : 'removed from featured'}`,
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/comments
exports.getAllCommentsAdmin = async (req, res, next) => {
  try {
    const comments = await Comment.find()
      .populate('author', 'name email avatar')
      .populate('blog', 'title slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'All comments fetched successfully',
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};