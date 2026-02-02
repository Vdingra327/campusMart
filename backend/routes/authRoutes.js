const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);

// Protected routes
router.route('/profile')
  .get(protect, authController.getUserProfile)
  .put(protect, authController.updateUserProfile);

module.exports = router;