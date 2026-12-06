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
} = require('../controllers/blogController');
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

// Dynamic :id routes
router.post('/:id/view', incrementBlogView);
router.patch('/:id/publish', protect, publishBlog);
router.patch('/:id/unpublish', protect, unpublishBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.get('/:id', getBlogById);

module.exports = router;