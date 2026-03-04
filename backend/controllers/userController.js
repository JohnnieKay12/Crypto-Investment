const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Investment = require('../models/Investment');
const Transaction = require('../models/Transaction');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get user's investment stats
  const investmentStats = await Investment.getUserStats(req.user.id);

  // Get user's transaction summary
  const transactionSummary = await Transaction.getUserSummary(req.user.id);

  res.json({
    success: true,
    data: {
      user: user.getPublicProfile(),
      stats: {
        investments: investmentStats,
        transactions: transactionSummary
      }
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, country } = req.body;
console.log(req.body)
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Update fields
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phone) user.phone = phone;
  if (country) user.country = country;

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.getPublicProfile()
    }
  });
});

// @desc    Update wallet addresses
// @route   PUT /api/users/wallet
// @access  Private
const updateWallet = asyncHandler(async (req, res) => {
  const { btc, eth, usdt } = req.body;

  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Update wallet addresses
  if (btc !== undefined) user.wallet.btc = btc;
  if (eth !== undefined) user.wallet.eth = eth;
  if (usdt !== undefined) user.wallet.usdt = usdt;

  await user.save();

  res.json({
    success: true,
    message: 'Wallet addresses updated successfully',
    data: {
      wallet: user.wallet
    }
  });
});

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
const getDashboard = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get active investments
  const activeInvestments = await Investment.find({
    user: req.user.id,
    status: { $in: ['active', 'pending'] }
  }).sort({ createdAt: -1 });

  // Get recent transactions
  const recentTransactions = await Transaction.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(10);

  // Get investment stats
  const investmentStats = await Investment.getUserStats(req.user.id);

  // Get unread notifications count
  const unreadNotifications = user.notifications.filter(n => !n.isRead).length;

  res.json({
    success: true,
    data: {
      user: user.getPublicProfile(),
      balance: user.balance,
      stats: {
        totalInvested: investmentStats.totalInvested || 0,
        totalProfit: investmentStats.totalProfit || 0,
        activeInvestments: investmentStats.activeInvestments || 0,
        completedInvestments: investmentStats.completedInvestments || 0,
        unreadNotifications
      },
      activeInvestments: activeInvestments.map(inv => inv.getSummary()),
      recentTransactions: recentTransactions.map(tx => tx.getSummary())
    }
  });
});

// @desc    Get user notifications
// @route   GET /api/users/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { page = 1, limit = 20, unreadOnly = false } = req.query;

  let notifications = user.notifications;

  if (unreadOnly === 'true') {
    notifications = notifications.filter(n => !n.isRead);
  }

  // Sort by date (newest first)
  notifications.sort((a, b) => b.createdAt - a.createdAt);

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const paginatedNotifications = notifications.slice(startIndex, endIndex);

  res.json({
    success: true,
    data: {
      notifications: paginatedNotifications,
      pagination: {
        total: notifications.length,
        page: parseInt(page),
        pages: Math.ceil(notifications.length / limit)
      },
      unreadCount: user.notifications.filter(n => !n.isRead).length
    }
  });
});

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
const markNotificationRead = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const notification = user.notifications.id(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  notification.isRead = true;
  await user.save();

  res.json({
    success: true,
    message: 'Notification marked as read'
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/users/notifications/read-all
// @access  Private
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.notifications.forEach(notification => {
    notification.isRead = true;
  });

  await user.save();

  res.json({
    success: true,
    message: 'All notifications marked as read'
  });
});

// @desc    Delete notification
// @route   DELETE /api/users/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const notification = user.notifications.id(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  notification.deleteOne();
  await user.save();

  res.json({
    success: true,
    message: 'Notification deleted'
  });
});

// @desc    Get user referrals
// @route   GET /api/users/referrals
// @access  Private
const getReferrals = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate('referrals.user', 'firstName lastName email createdAt');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({
    success: true,
    data: {
      referralCode: user.referralCode,
      referralEarnings: user.referralEarnings,
      referralCount: user.referrals.length,
      referrals: user.referrals.map(ref => ({
        user: ref.user,
        joinedAt: ref.joinedAt,
        commissionEarned: ref.commissionEarned
      }))
    }
  });
});

// @desc    Get user statistics
// @route   GET /api/users/statistics
// @access  Private
const getStatistics = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get investment stats
  const investmentStats = await Investment.getUserStats(req.user.id);

  // Get transaction summary
  const transactionSummary = await Transaction.getUserSummary(req.user.id);

  // Get monthly investment data (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyData = await Investment.aggregate([
    {
      $match: {
        user: user._id,
        createdAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        totalInvested: { $sum: '$amount' },
        totalProfit: { $sum: '$profitTracking.totalProfit' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } }
  ]);

  // Get profit history
  const profitHistory = await Investment.aggregate([
    { $match: { user: user._id } },
    { $unwind: '$profitTracking.profitHistory' },
    {
      $group: {
        _id: {
          year: { $year: '$profitTracking.profitHistory.date' },
          month: { $month: '$profitTracking.profitHistory.date' }
        },
        totalProfit: { $sum: '$profitTracking.profitHistory.amount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  res.json({
    success: true,
    data: {
      overview: {
        totalInvested: investmentStats.totalInvested || 0,
        totalProfit: investmentStats.totalProfit || 0,
        totalDeposits: transactionSummary.totalDeposits || 0,
        totalWithdrawals: transactionSummary.totalWithdrawals || 0,
        activeInvestments: investmentStats.activeInvestments || 0,
        completedInvestments: investmentStats.completedInvestments || 0,
        currentBalance: user.balance.availableBalance,
        referralEarnings: user.referralEarnings
      },
      monthlyData,
      profitHistory
    }
  });
});

module.exports = {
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
};
