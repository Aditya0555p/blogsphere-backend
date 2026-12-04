const express = require('express');
const router = express.Router();
const {
  getAllBlogs,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
  incrementBlogView,
} = require('../controllers/blogController');

router.get('/', getAllBlogs);
router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.post('/:id/view', incrementBlogView);
router.get('/:id', getBlogById);

module.exports = router;