const express = require('express');
const router = express.Router();
const {
  getOwnProfile,
  updateOwnProfile,
  getAuthors,
  getAuthorById,
  getAuthorBlogs,
  getUserBookmarks,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, getOwnProfile);
router.put('/profile', protect, updateOwnProfile);
router.get('/bookmarks', protect, getUserBookmarks);
router.get('/authors', getAuthors);
router.get('/:id/blogs', getAuthorBlogs);
router.get('/:id', getAuthorById);

module.exports = router;