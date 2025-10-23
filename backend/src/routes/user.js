const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');

// User routes
router.get('/profile', authenticateToken, userController.getProfile);
router.put('/profile', authenticateToken, userController.updateProfile);
router.post('/upload-avatar', authenticateToken, userController.uploadAvatar);
router.post('/change-password', authenticateToken, userController.changePassword);
router.get('/notifications', authenticateToken, userController.getNotifications);

module.exports = router;
