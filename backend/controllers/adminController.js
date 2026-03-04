const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Investment = require('../models/Investment');
const Transaction = require('../models/Transaction');
const InvestmentPlan = require('../models/InvestmentPlan');
const Settings = require('../models/Settings');

// ==================== USER MANAGEMENT ====================

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, role, status } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (role) query.role = role;
  if (status) query.isActive = status === 'active';

  const skip = (page - 1) * limit;

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    count: users.length,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    },
    data: { users }
  });
});

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Admin
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get user's investments
  const investments = await Investment.find({ user: user._id });

  // Get user's transactions
  const transactions = await Transaction.find({ user: user._id })
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    success: true,
    data: {
      user,
      investments: investments.map(inv => inv.getSummary()),
      transactions: transactions.map(tx => tx.getSummary())
    }
  });
});

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Admin
const updateUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, role, isActive, isVerified } = req.body;

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent changing own role (can't demote yourself)
  if (user._id.toString() === req.user.id && role && role !== user.role) {
    res.status(400);
    throw new Error('Cannot change your own role');
  }

  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  if (isVerified !== undefined) user.isVerified = isVerified;

  await user.save();

  res.json({
    success: true,
    message: 'User updated successfully',
    data: { user: user.getPublicProfile() }
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent deleting yourself
  if (user._id.toString() === req.user.id) {
    res.status(400);
    throw new Error('Cannot delete your own account');
  }

  await user.deleteOne();

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

// @desc    Update user balance
// @route   PUT /api/admin/users/:id/balance
// @access  Admin
const updateUserBalance = asyncHandler(async (req, res) => {
  const { type, amount, description } = req.body;

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const amountNum = parseFloat(amount);

  if (type === 'add') {
    user.balance.availableBalance += amountNum;
  } else if (type === 'subtract') {
    if (user.balance.availableBalance < amountNum) {
      res.status(400);
      throw new Error('Insufficient available balance');
    }
    user.balance.availableBalance -= amountNum;
  } else if (type === 'set') {
    user.balance.availableBalance = amountNum;
  } else {
    res.status(400);
    throw new Error('Invalid balance update type');
  }

  await user.save();

  // Create transaction record
  await Transaction.create({
    user: user._id,
    type: type === 'add' ? 'bonus' : 'fee',
    amount: amountNum,
    currency: 'USDT',
    status: 'completed',
    description: description || `Balance ${type} by admin`,
    processedBy: req.user.id
  });

  // Add notification to user
  user.notifications.push({
    title: 'Balance Updated',
    message: `Your balance has been ${type === 'add' ? 'credited' : 'debited'} by ${amountNum} USDT.`,
    type: type === 'add' ? 'success' : 'warning'
  });
  await user.save();

  res.json({
    success: true,
    message: 'User balance updated successfully',
    data: { balance: user.balance }
  });
});

// ==================== INVESTMENT PLAN MANAGEMENT ====================

// @desc    Create investment plan
// @route   POST /api/admin/plans
// @access  Admin
const createPlan = asyncHandler(async (req, res) => {
  const {
    name,
    type,
    description,
    minAmount,
    maxAmount,
    dailyProfit,
    duration,
    features,
    supportedCurrencies,
    isActive
  } = req.body;

  // Check if plan name already exists
  const existingPlan = await InvestmentPlan.findOne({ name });
  if (existingPlan) {
    res.status(400);
    throw new Error('Plan with this name already exists');
  }

  const plan = await InvestmentPlan.create({
    name,
    type,
    description,
    minAmount,
    maxAmount,
    dailyProfit,
    duration,
    features: features || [],
    supportedCurrencies: supportedCurrencies || ['USDT'],
    isActive: isActive !== undefined ? isActive : true,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    message: 'Investment plan created successfully',
    data: { plan: plan.getPublicInfo() }
  });
});

// @desc    Get all investment plans
// @route   GET /api/admin/plans
// @access  Admin
const getPlans = asyncHandler(async (req, res) => {
  const plans = await InvestmentPlan.find().sort({ priority: -1, createdAt: -1 });

  res.json({
    success: true,
    count: plans.length,
    data: { plans: plans.map(plan => plan.getPublicInfo()) }
  });
});

// @desc    Update investment plan
// @route   PUT /api/admin/plans/:id
// @access  Admin
const updatePlan = asyncHandler(async (req, res) => {
  const plan = await InvestmentPlan.findById(req.params.id);

  if (!plan) {
    res.status(404);
    throw new Error('Investment plan not found');
  }

  const updates = req.body;
  updates.updatedBy = req.user.id;

  Object.assign(plan, updates);
  await plan.save();

  res.json({
    success: true,
    message: 'Investment plan updated successfully',
    data: { plan: plan.getPublicInfo() }
  });
});

// @desc    Delete investment plan
// @route   DELETE /api/admin/plans/:id
// @access  Admin
const deletePlan = asyncHandler(async (req, res) => {
  const plan = await InvestmentPlan.findById(req.params.id);

  if (!plan) {
    res.status(404);
    throw new Error('Investment plan not found');
  }

  // Check if there are active investments using this plan
  const activeInvestments = await Investment.countDocuments({
    'plan.name': plan.name,
    status: { $in: ['active', 'pending'] }
  });

  if (activeInvestments > 0) {
    res.status(400);
    throw new Error('Cannot delete plan with active investments');
  }

  await plan.deleteOne();

  res.json({
    success: true,
    message: 'Investment plan deleted successfully'
  });
});

// ==================== TRANSACTION MANAGEMENT ====================

// @desc    Get all transactions
// @route   GET /api/admin/transactions
// @access  Admin
const getTransactions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type, status, userId } = req.query;

  const query = {};

  if (type) query.type = type;
  if (status) query.status = status;
  if (userId) query.user = userId;

  const skip = (page - 1) * limit;

  const transactions = await Transaction.find(query)
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Transaction.countDocuments(query);

  res.json({
    success: true,
    count: transactions.length,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    },
    data: { transactions: transactions.map(tx => tx.getSummary()) }
  });
});

// @desc    Get pending transactions count
// @route   GET /api/admin/transactions/pending-count
// @access  Admin
const getPendingCount = asyncHandler(async (req, res) => {
  const pendingDeposits = await Transaction.countDocuments({
    type: 'deposit',
    status: 'pending'
  });

  const pendingWithdrawals = await Transaction.countDocuments({
    type: 'withdrawal',
    status: 'pending'
  });

  res.json({
    success: true,
    data: {
      pendingDeposits,
      pendingWithdrawals,
      total: pendingDeposits + pendingWithdrawals
    }
  });
});

// @desc    Update transaction status
// @route   PUT /api/admin/transactions/:id/status
// @access  Admin
const updateTransactionStatus = asyncHandler(async (req, res) => {
  const { status, notes, rejectionReason } = req.body;

  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  const user = await User.findById(transaction.user);

  // Handle different status updates
  if (status === 'completed') {
    if (transaction.type === 'deposit') {
      // Add to user's balance
      user.balance.totalDeposit += transaction.amount;
      user.balance.availableBalance += transaction.amount;
    } else if (transaction.type === 'withdrawal') {
      // Already deducted when created, just update totals
      user.balance.totalWithdrawal += transaction.amount;
    }

    await transaction.complete(req.user.id);

    // Add notification
    user.notifications.push({
      title: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Completed`,
      message: `Your ${transaction.type} of ${transaction.amount} ${transaction.currency} has been completed.`,
      type: 'success'
    });
  } else if (status === 'rejected') {
    if (transaction.type === 'withdrawal') {
      // Return amount to user's balance
      user.balance.availableBalance += transaction.amount;
    }

    await transaction.reject(rejectionReason, req.user.id);

    // Add notification
    user.notifications.push({
      title: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} Rejected`,
      message: `Your ${transaction.type} of ${transaction.amount} ${transaction.currency} has been rejected. Reason: ${rejectionReason}`,
      type: 'error'
    });
  } else if (status === 'processing') {
    await transaction.process(req.user.id);
  } else {
    transaction.status = status;
    if (notes) transaction.adminNotes = notes;
    await transaction.save();
  }

  await user.save();

  res.json({
    success: true,
    message: 'Transaction status updated successfully',
    data: { transaction: transaction.getSummary() }
  });
});

// ==================== INVESTMENT MANAGEMENT ====================

// @desc    Get all investments
// @route   GET /api/admin/investments
// @access  Admin
const getInvestments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, userId } = req.query;

  const query = {};

  if (status) query.status = status;
  if (userId) query.user = userId;

  const skip = (page - 1) * limit;

  const investments = await Investment.find(query)
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Investment.countDocuments(query);

  res.json({
    success: true,
    count: investments.length,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    },
    data: { investments: investments.map(inv => inv.getSummary()) }
  });
});

// @desc    Approve investment
// @route   PUT /api/admin/investments/:id/approve
// @access  Admin
const approveInvestment = asyncHandler(async (req, res) => {
  const investment = await Investment.findById(req.params.id);

  if (!investment) {
    res.status(404);
    throw new Error('Investment not found');
  }

  if (investment.status !== 'pending') {
    res.status(400);
    throw new Error('Only pending investments can be approved');
  }

  await investment.activate();

  // Notify user
  const user = await User.findById(investment.user);
  user.notifications.push({
    title: 'Investment Approved',
    message: `Your investment of ${investment.amount} ${investment.currency} in ${investment.plan.name} plan has been approved.`,
    type: 'success'
  });
  await user.save();

  res.json({
    success: true,
    message: 'Investment approved successfully',
    data: { investment: investment.getSummary() }
  });
});

// ==================== DASHBOARD & STATISTICS ====================

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboard = asyncHandler(async (req, res) => {
  // User statistics
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const newUsersToday = await User.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
  });

  // Investment statistics
  const totalInvestments = await Investment.countDocuments();
  const activeInvestments = await Investment.countDocuments({ status: 'active' });
  const pendingInvestments = await Investment.countDocuments({ status: 'pending' });

  const totalInvested = await Investment.aggregate([
    { $match: { status: { $in: ['active', 'completed'] } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  const totalProfits = await Investment.aggregate([
    { $group: { _id: null, total: { $sum: '$profitTracking.totalProfit' } } }
  ]);

  // Transaction statistics
  const pendingDeposits = await Transaction.countDocuments({
    type: 'deposit',
    status: 'pending'
  });

  const pendingWithdrawals = await Transaction.countDocuments({
    type: 'withdrawal',
    status: 'pending'
  });

  const totalDeposits = await Transaction.aggregate([
    { $match: { type: 'deposit', status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  const totalWithdrawals = await Transaction.aggregate([
    { $match: { type: 'withdrawal', status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  // Recent activity
  const recentUsers = await User.find()
    .select('firstName lastName email createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

  const recentTransactions = await Transaction.find()
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(10);

  const recentInvestments = await Investment.find()
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        active: activeUsers,
        newToday: newUsersToday
      },
      investments: {
        total: totalInvestments,
        active: activeInvestments,
        pending: pendingInvestments,
        totalInvested: totalInvested[0]?.total || 0,
        totalProfits: totalProfits[0]?.total || 0
      },
      transactions: {
        pendingDeposits,
        pendingWithdrawals,
        totalDeposits: totalDeposits[0]?.total || 0,
        totalWithdrawals: totalWithdrawals[0]?.total || 0
      },
      recentActivity: {
        users: recentUsers,
        transactions: recentTransactions.map(tx => tx.getSummary()),
        investments: recentInvestments.map(inv => inv.getSummary())
      }
    }
  });
});

// ==================== SETTINGS MANAGEMENT ====================

// @desc    Get settings
// @route   GET /api/admin/settings
// @access  Admin
const getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSettings();

  res.json({
    success: true,
    data: { settings }
  });
});

// @desc    Update settings
// @route   PUT /api/admin/settings
// @access  Admin
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.updateSettings(req.body, req.user.id);

  res.json({
    success: true,
    message: 'Settings updated successfully',
    data: { settings }
  });
});

module.exports = {
  // Users
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateUserBalance,

  // Plans
  createPlan,
  getPlans,
  updatePlan,
  deletePlan,

  // Transactions
  getTransactions,
  getPendingCount,
  updateTransactionStatus,

  // Investments
  getInvestments,
  approveInvestment,

  // Dashboard
  getDashboard,

  // Settings
  getSettings,
  updateSettings
};
