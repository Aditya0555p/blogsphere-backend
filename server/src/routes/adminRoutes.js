const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  toggleUserSuspension,
  changeUserRole,
  deleteUser,
  getAllBlogsAdmin,
  toggleBlogFeatured,
  getAllCommentsAdmin,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Apply protect and admin role check to all routes in this router
router.use(protect, authorizeRoles('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/suspend', toggleUserSuspension);
router.patch('/users/:id/role', changeUserRole);
router.delete('/users/:id', deleteUser);
router.get('/blogs', getAllBlogsAdmin);
router.patch('/blogs/:id/featured', toggleBlogFeatured);
router.get('/comments', getAllCommentsAdmin);

module.exports = router;