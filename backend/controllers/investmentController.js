const asyncHandler = require('express-async-handler');
const Investment = require('../models/Investment');
const InvestmentPlan = require('../models/InvestmentPlan');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Get all investment plans
// @route   GET /api/investments/plans
// @access  Public
const getPlans = asyncHandler(async (req, res) => {
  const plans = await InvestmentPlan.getActivePlans();

  res.json({
    success: true,
    count: plans.length,
    data: {
      plans: plans.map(plan => plan.getPublicInfo())
    }
  });
});

// @desc    Get single investment plan
// @route   GET /api/investments/plans/:id
// @access  Public
const getPlan = asyncHandler(async (req, res) => {
  const plan = await InvestmentPlan.findById(req.params.id);

  if (!plan || !plan.isActive) {
    res.status(404);
    throw new Error('Investment plan not found');
  }

  res.json({
    success: true,
    data: {
      plan: plan.getPublicInfo()
    }
  });
});

// @desc    Create new investment
// @route   POST /api/investments
// @access  Private
const createInvestment = asyncHandler(async (req, res) => {
  const { planId, amount, currency = 'USDT' } = req.body;

  // Get user
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Get investment plan
  const plan = await InvestmentPlan.findById(planId);

  if (!plan || !plan.isActive) {
    res.status(404);
    throw new Error('Investment plan not found');
  }

  // Validate amount
  if (amount < plan.minAmount) {
    res.status(400);
    throw new Error(`Minimum investment amount is ${plan.minAmount}`);
  }

  if (amount > plan.maxAmount) {
    res.status(400);
    throw new Error(`Maximum investment amount is ${plan.maxAmount}`);
  }

  // Check if user has sufficient balance
  if (user.balance.availableBalance < amount) {
    res.status(400);
    throw new Error('Insufficient balance. Please deposit funds first.');
  }

  // Check max active investments
  const activeInvestmentsCount = await Investment.countDocuments({
    user: req.user.id,
    status: { $in: ['active', 'pending'] }
  });

  if (activeInvestmentsCount >= 10) { // Max 10 active investments
    res.status(400);
    throw new Error('You have reached the maximum number of active investments');
  }


  // Calculate expected return
  const profit = (amount * plan.dailyProfit * plan.duration) / 100;
  const total = amount + profit
  
  // Create investment
  const investment = await Investment.create({
    user: req.user.id,
    plan: {
      name: plan.name,
      type: plan.type,
      minAmount: plan.minAmount,
      maxAmount: plan.maxAmount,
      dailyProfit: plan.dailyProfit,
      duration: plan.duration,
      description: plan.description
    },
    amount,
    currency,
    expectedReturn: {
      profit,
      total
    },
    status: 'pending',
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Deduct from user's available balance
  user.balance.availableBalance -= amount;
  user.balance.activeInvestment += amount;
  await user.save();

  // Create transaction record
  await Transaction.create({
    user: req.user.id,
    type: 'deposit',
    category: 'investment',
    amount,
    currency,
    status: 'completed',
    description: `Investment in ${plan.name} plan`,
    investment: investment._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Activate investment immediately (or can be set to pending for admin approval)
  await investment.activate();

  // Update plan stats
  await plan.incrementStats(amount);

  // Add notification to user
  user.notifications.push({
    title: 'New Investment Created',
    message: `Your investment of ${amount} ${currency} in ${plan.name} plan has been created successfully.`,
    type: 'success'
  });
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Investment created successfully',
    data: {
      investment: investment.getSummary()
    }
  });
});

// @desc    Get user's investments
// @route   GET /api/investments
// @access  Private
const getInvestments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  const query = { user: req.user.id };

  if (status) {
    query.status = status;
  }

  const skip = (page - 1) * limit;

  const investments = await Investment.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    // IMPORTANT: Update profit before sending response
    for (let investment of investments) {
      if (investment.status === 'active') {
        investment.calculateDailyProfit();
        await investment.save()
      }
    }

  const total = await Investment.countDocuments(query);

  res.json({
    success: true,
    count: investments.length,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    },
    data: {
      investments: investments.map(inv => inv.getSummary())
    }
  });
});

// @desc    Get single investment
// @route   GET /api/investments/:id
// @access  Private

const mongoose = require('mongoose');

const getInvestment = asyncHandler(async (req, res) => {
  // Check if ID is valid Mongo ID
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({
      success: false,
      message: 'Invalid investment ID'
    });
  }

  const investment = await Investment.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!investment) {
    return res.status(404).json({
      success: false,
      message: 'Investment not found'
    });
  }

  if (investment.status === 'active') {
    investment.calculateDailyProfit();
    await investment.save()
  }

  res.status(200).json({
    success: true,
    data: {
      investment: investment.getSummary()
    }
  });
});


// const getInvestment = asyncHandler(async (req, res) => {
//   const investment = await Investment.findOne({
//     _id: req.params.id,
//     user: req.user.id
//   });

//   if (!investment) {
//     res.status(404);
//     throw new Error('Investment not found');
//   }

//   res.json({
//     success: true,
//     data: {
//       investment: investment.getSummary()
//     }
//   });
// });

// @desc    Withdraw investment (early withdrawal)
// @route   POST /api/investments/:id/withdraw
// @access  Private


const withdrawInvestment = asyncHandler(async (req, res) => {
  const investment = await Investment.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!investment) {
    res.status(404);
    throw new Error('Investment not found');
  }

  if (investment.status !== 'active') {
    res.status(400);
    throw new Error('Only active investments can be withdrawn');
  }

  // Check if early withdrawal is allowed
  const plan = await InvestmentPlan.findOne({ name: investment.plan.name });
  
  if (plan && !plan.earlyWithdrawal.enabled) {
    res.status(400);
    throw new Error('Early withdrawal is not allowed for this plan');
  }

  // Calculate withdrawal amount with penalty
  const penaltyPercentage = plan?.earlyWithdrawal?.penalty?.percentage || 10;
  const penaltyAmount = (investment.amount * penaltyPercentage) / 100;
  const withdrawalAmount = investment.amount - penaltyAmount;

  // Get user
  const user = await User.findById(req.user.id);

  // Update investment
  investment.status = 'withdrawn';
  investment.withdrawal = {
    isWithdrawn: true,
    withdrawnAt: new Date(),
    withdrawnAmount: withdrawalAmount,
    withdrawalFee: penaltyAmount
  };
  await investment.save();

  // Update user's balance
  user.balance.availableBalance += withdrawalAmount;
  user.balance.activeInvestment -= investment.amount;
  await user.save();

  // Create withdrawal transaction
  await Transaction.create({
    user: req.user.id,
    type: 'withdrawal',
    category: 'investment',
    amount: withdrawalAmount,
    currency: investment.currency,
    fees: {
      amount: penaltyAmount,
      percentage: penaltyPercentage,
      description: 'Early withdrawal penalty'
    },
    status: 'completed',
    description: `Early withdrawal from ${investment.plan.name} investment`,
    investment: investment._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Decrement plan active count
  if (plan) {
    await plan.decrementActive();
  }

  // Add notification
  user.notifications.push({
    title: 'Investment Withdrawn',
    message: `Your investment has been withdrawn. Amount: ${withdrawalAmount} ${investment.currency} (Penalty: ${penaltyAmount} ${investment.currency})`,
    type: 'warning'
  });
  await user.save();

  res.json({
    success: true,
    message: 'Investment withdrawn successfully',
    data: {
      investment: investment.getSummary(),
      withdrawalAmount,
      penaltyAmount
    }
  });
});

// @desc    Reinvest profits
// @route   POST /api/investments/:id/reinvest
// @access  Private
const reinvestProfits = asyncHandler(async (req, res) => {
  const { amount, planId } = req.body;

  const investment = await Investment.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!investment) {
    res.status(404);
    throw new Error('Investment not found');
  }

  if (investment.profitTracking.totalProfit < amount) {
    res.status(400);
    throw new Error('Insufficient profits to reinvest');
  }

  // Get the plan for reinvestment
  const plan = await InvestmentPlan.findById(planId);

  if (!plan || !plan.isActive) {
    res.status(404);
    throw new Error('Investment plan not found');
  }

  // Create new investment with profits
  const newInvestment = await Investment.create({
    user: req.user.id,
    plan: {
      name: plan.name,
      type: plan.type,
      minAmount: plan.minAmount,
      maxAmount: plan.maxAmount,
      dailyProfit: plan.dailyProfit,
      duration: plan.duration,
      description: plan.description
    },
    amount,
    currency: investment.currency,
    status: 'active',
    startDate: new Date(),
    endDate: new Date(Date.now() + plan.duration * 24 * 60 * 60 * 1000),
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Deduct from original investment's profit
  investment.profitTracking.totalProfit -= amount;
  await investment.save();

  // Update user's balance
  const user = await User.findById(req.user.id);
  user.balance.totalProfit -= amount;
  user.balance.activeInvestment += amount;
  await user.save();

  // Create transaction record
  await Transaction.create({
    user: req.user.id,
    type: 'deposit',
    category: 'investment',
    amount,
    currency: investment.currency,
    status: 'completed',
    description: `Reinvestment of profits into ${plan.name} plan`,
    investment: newInvestment._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  // Update plan stats
  await plan.incrementStats(amount);

  res.json({
    success: true,
    message: 'Profits reinvested successfully',
    data: {
      originalInvestment: investment.getSummary(),
      newInvestment: newInvestment.getSummary()
    }
  });
});

// @desc    Get investment statistics
// @route   GET /api/investments/statistics
// @access  Private
const getInvestmentStatistics = asyncHandler(async (req, res) => {
  const stats = await Investment.getUserStats(req.user.id);

  // Get profit history
  const profitHistory = await Investment.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: '$profitTracking.profitHistory' },
    {
      $group: {
        _id: {
          year: { $year: '$profitTracking.profitHistory.date' },
          month: { $month: '$profitTracking.profitHistory.date' },
          day: { $dayOfMonth: '$profitTracking.profitHistory.date' }
        },
        profit: { $sum: '$profitTracking.profitHistory.amount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 } },
    { $limit: 30 }
  ]);

  // Get investments by plan type
  const investmentsByPlan = await Investment.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: '$plan.type',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        totalProfit: { $sum: '$profitTracking.totalProfit' }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      overview: stats,
      profitHistory,
      investmentsByPlan
    }
  });
});

module.exports = {
  getPlans,
  getPlan,
  createInvestment,
  getInvestments,
  getInvestment,
  withdrawInvestment,
  reinvestProfits,
  getInvestmentStatistics
};
