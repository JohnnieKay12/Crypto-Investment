const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updateWallet,
  getDashboard,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  getReferrals,
  getStatistics
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const {
  updateProfileValidation,
  updateWalletValidation,
  paginationValidation
} = require('../middleware/validationMiddleware');

// All routes are protected
router.use(protect);

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, updateProfile);

// Wallet routes
router.put('/wallet', updateWalletValidation, updateWallet);

// Dashboard route
router.get('/dashboard', getDashboard);

// Notification routes
router.get('/notifications', paginationValidation, getNotifications);
router.put('/notifications/read-all', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);
router.delete('/notifications/:id', deleteNotification);

// Referral routes
router.get('/referrals', getReferrals);

// Statistics route
router.get('/statistics', getStatistics);

module.exports = router;
