const mongoose = require('mongoose');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Bookmark = require('../models/Bookmark');

// Route 6: GET /api/v1/users/profile
exports.getOwnProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// Route 7: PUT /api/v1/users/profile
exports.updateOwnProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar, socialLinks } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(avatar && { avatar }),
        ...(socialLinks && { socialLinks }),
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// Route 8: GET /api/v1/users/authors
exports.getAuthors = async (req, res, next) => {
  try {
    const authors = await Blog.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$author', publishedBlogsCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'authorInfo',
        },
      },
      { $unwind: '$authorInfo' },
      {
        $project: {
          _id: '$authorInfo._id',
          name: '$authorInfo.name',
          avatar: '$authorInfo.avatar',
          bio: '$authorInfo.bio',
          publishedBlogsCount: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: 'Authors fetched successfully',
      data: authors,
    });
  } catch (error) {
    next(error);
  }
};

// Route 9: GET /api/v1/users/:id
exports.getAuthorById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid author ID' });
    }

    const user = await User.findById(req.params.id).select('-isSuspended');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Author profile fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Route 10: GET /api/v1/users/:id/blogs
exports.getAuthorBlogs = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid author ID' });
    }

    const blogs = await Blog.find({ author: req.params.id, status: 'published' })
      .populate('author', 'name avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Author blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};
// GET /api/v1/users/bookmarks
exports.getUserBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'blog',
        populate: [
          { path: 'author', select: 'name avatar' },
          { path: 'category', select: 'name slug' },
        ],
      })
      .sort({ createdAt: -1 });

    const blogs = bookmarks.map((b) => b.blog).filter(Boolean);

    res.status(200).json({
      success: true,
      message: 'Bookmarked blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};