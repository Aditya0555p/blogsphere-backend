const express = require('express');
const router = express.Router();
const {
  getAllBlogs,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
  incrementBlogView,
  getMyBlogs,
  getMyBlogStats,
  createBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog,
  likeBlog,
  unlikeBlog,
  bookmarkBlog,
  unbookmarkBlog,
} = require('../controllers/blogController');
const { getBlogComments, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// Public static routes
router.get('/', getAllBlogs);
router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);

// Protected static routes (must be before /:id)
router.get('/my', protect, getMyBlogs);
router.get('/my/stats', protect, getMyBlogStats);
router.post('/', protect, createBlog);

// Engagement & Comments sub-routes
router.post('/:id/view', incrementBlogView);
router.post('/:id/like', protect, likeBlog);
router.delete('/:id/like', protect, unlikeBlog);
router.post('/:id/bookmark', protect, bookmarkBlog);
router.delete('/:id/bookmark', protect, unbookmarkBlog);
router.get('/:id/comments', getBlogComments);
router.post('/:id/comments', protect, addComment);

// Blog status & CRUD by :id
router.patch('/:id/publish', protect, publishBlog);
router.patch('/:id/unpublish', protect, unpublishBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.get('/:id', getBlogById);

module.exports = router;