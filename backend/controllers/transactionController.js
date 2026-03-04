const asyncHandler = require('express-async-handler');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Settings = require('../models/Settings');

// @desc    Create deposit request
// @route   POST /api/transactions/deposit
// @access  Private
const createDeposit = asyncHandler(async (req, res) => {
  const { amount, currency, cryptoType, txHash, userNotes } = req.body;

  // Get user
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get settings
  const settings = await Settings.getSettings();

  // Check if deposits are enabled
  if (!settings.deposit.enabled) {
    res.status(400);
    throw new Error('Deposits are currently disabled');
  }

  // Validate minimum amount
  const minAmount = settings.deposit.minAmount[currency] || 0;
  if (amount < minAmount) {
    res.status(400);
    throw new Error(`Minimum deposit amount is ${minAmount} ${currency}`);
  }

  // Validate maximum amount
  const maxAmount = settings.deposit.maxAmount[currency] || Infinity;
  if (amount > maxAmount) {
    res.status(400);
    throw new Error(`Maximum deposit amount is ${maxAmount} ${currency}`);
  }

  // Get wallet address from settings
  const walletAddress = settings.wallets[currency]?.address || '';

  // Create deposit transaction
  const transaction = await Transaction.create({
    user: req.user.id,
    type: 'deposit',
    amount,
    currency,
    status: txHash ? 'processing' : 'pending',
    deposit: {
      method: 'crypto',
      cryptoType: cryptoType || currency,
      walletAddress,
      txHash: txHash || null,
      requiredConfirmations: 3,
      depositInstructions: `Please send ${amount} ${currency} to the following address: ${walletAddress}`
    },
    description: `Deposit of ${amount} ${currency}`,
    userNotes,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Add notification to user
  user.notifications.push({
    title: 'Deposit Request Created',
    message: `Your deposit request of ${amount} ${currency} has been created. ${txHash ? 'Awaiting confirmations.' : 'Please complete the transfer.'}`,
    type: 'info'
  });
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Deposit request created successfully',
    data: {
      transaction: transaction.getSummary(),
      depositAddress: walletAddress,
      instructions: transaction.deposit.depositInstructions
    }
  });
});

// @desc    Create withdrawal request
// @route   POST /api/transactions/withdrawal
// @access  Private
const createWithdrawal = asyncHandler(async (req, res) => {
  const { amount, currency, walletAddress, cryptoType, userNotes } = req.body;

  // Get user
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get settings
  const settings = await Settings.getSettings();

  // Check if withdrawals are enabled
  if (!settings.withdrawal.enabled) {
    res.status(400);
    throw new Error('Withdrawals are currently disabled');
  }

  // Validate minimum amount
  const minAmount = settings.withdrawal.minAmount[currency] || 0;
  if (amount < minAmount) {
    res.status(400);
    throw new Error(`Minimum withdrawal amount is ${minAmount} ${currency}`);
  }

  // Validate maximum amount
  const maxAmount = settings.withdrawal.maxAmount[currency] || Infinity;
  if (amount > maxAmount) {
    res.status(400);
    throw new Error(`Maximum withdrawal amount is ${maxAmount} ${currency}`);
  }

  // Check if user has sufficient balance
  if (user.balance.availableBalance < amount) {
    res.status(400);
    throw new Error('Insufficient available balance');
  }

  // Calculate fees
  const feePercentage = settings.withdrawal.fee.percentage || 0;
  const fixedFee = settings.withdrawal.fee[currency] || 0;
  const feeAmount = (amount * feePercentage) / 100 + fixedFee;
  const netAmount = amount - feeAmount;

  // Check daily withdrawal limit
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dailyWithdrawals = await Transaction.aggregate([
    {
      $match: {
        user: user._id,
        type: 'withdrawal',
        status: { $in: ['pending', 'processing', 'completed'] },
        createdAt: { $gte: today }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ]);

  const dailyTotal = dailyWithdrawals[0]?.total || 0;
  if (dailyTotal + amount > settings.withdrawal.dailyLimit) {
    res.status(400);
    throw new Error(`Daily withdrawal limit of ${settings.withdrawal.dailyLimit} exceeded`);
  }

  // Create withdrawal transaction
  const transaction = await Transaction.create({
    user: req.user.id,
    type: 'withdrawal',
    amount,
    currency,
    fees: {
      amount: feeAmount,
      percentage: feePercentage,
      description: `Withdrawal fee (${feePercentage}% + ${fixedFee} ${currency})`
    },
    netAmount,
    status: 'pending',
    withdrawal: {
      method: 'crypto',
      cryptoType: cryptoType || currency,
      walletAddress
    },
    description: `Withdrawal of ${amount} ${currency}`,
    userNotes,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Reserve the amount from user's balance
  user.balance.availableBalance -= amount;
  await user.save();

  // Add notification to user
  user.notifications.push({
    title: 'Withdrawal Request Created',
    message: `Your withdrawal request of ${amount} ${currency} has been submitted for approval.`,
    type: 'info'
  });
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Withdrawal request created successfully',
    data: {
      transaction: transaction.getSummary(),
      fees: {
        percentage: feePercentage,
        fixed: fixedFee,
        total: feeAmount
      },
      netAmount,
      processingTime: settings.withdrawal.processingTime
    }
  });
});

// @desc    Get user's transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = asyncHandler(async (req, res) => {
  const { type, status, page = 1, limit = 10 } = req.query;

  const query = { user: req.user.id };

  if (type) query.type = type;
  if (status) query.status = status;

  const skip = (page - 1) * limit;

  const transactions = await Transaction.find(query)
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
    data: {
      transactions: transactions.map(tx => tx.getSummary())
    }
  });
});

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  res.json({
    success: true,
    data: {
      transaction: transaction.getSummary()
    }
  });
});

// @desc    Cancel pending transaction
// @route   PUT /api/transactions/:id/cancel
// @access  Private
const cancelTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  // Only pending transactions can be cancelled
  if (transaction.status !== 'pending') {
    res.status(400);
    throw new Error(`Cannot cancel ${transaction.status} transaction`);
  }

  // If it's a withdrawal, return the amount to user's balance
  if (transaction.type === 'withdrawal') {
    const user = await User.findById(req.user.id);
    user.balance.availableBalance += transaction.amount;
    await user.save();
  }

  transaction.status = 'cancelled';
  transaction.cancelledAt = new Date();
  await transaction.save();

  res.json({
    success: true,
    message: 'Transaction cancelled successfully',
    data: {
      transaction: transaction.getSummary()
    }
  });
});

// @desc    Upload payment proof for deposit
// @route   PUT /api/transactions/:id/upload-proof
// @access  Private
const uploadPaymentProof = asyncHandler(async (req, res) => {
  const { proofUrl } = req.body;

  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user.id,
    type: 'deposit'
  });

  if (!transaction) {
    res.status(404);
    throw new Error('Deposit transaction not found');
  }

  if (transaction.status !== 'pending') {
    res.status(400);
    throw new Error('Cannot upload proof for non-pending transaction');
  }

  transaction.deposit.proofOfPayment = proofUrl;
  await transaction.save();

  res.json({
    success: true,
    message: 'Payment proof uploaded successfully',
    data: {
      transaction: transaction.getSummary()
    }
  });
});

// @desc    Get deposit addresses
// @route   GET /api/transactions/deposit-addresses
// @access  Private
const getDepositAddresses = asyncHandler(async (req, res) => {
  const settings = await Settings.getSettings();

  res.json({
    success: true,
    data: {
      addresses: settings.wallets
    }
  });
});

// @desc    Get transaction statistics
// @route   GET /api/transactions/statistics
// @access  Private
const getTransactionStatistics = asyncHandler(async (req, res) => {
  const summary = await Transaction.getUserSummary(req.user.id);

  // Get monthly transaction data
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyData = await Transaction.aggregate([
    {
      $match: {
        user: req.user._id,
        status: 'completed',
        createdAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          type: '$type'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } }
  ]);

  // Get recent pending transactions
  const pendingTransactions = await Transaction.find({
    user: req.user.id,
    status: 'pending'
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      summary,
      monthlyData,
      pendingTransactions: pendingTransactions.map(tx => tx.getSummary())
    }
  });
});

module.exports = {
  createDeposit,
  createWithdrawal,
  getTransactions,
  getTransaction,
  cancelTransaction,
  uploadPaymentProof,
  getDepositAddresses,
  getTransactionStatistics
};
