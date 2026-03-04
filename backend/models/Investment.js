const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Investment Plan Details
  plan: {
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['starter', 'basic', 'premium', 'enterprise', 'custom'],
      required: true
    },
    minAmount: {
      type: Number,
      required: true
    },
    maxAmount: {
      type: Number,
      required: true
    },
    dailyProfit: {
      type: Number,
      required: true
    },
    duration: {
      type: Number, // in days
      required: true
    },
    description: String
  },
  
  // Investment Amount
  amount: {
    type: Number,
    required: [true, 'Please provide investment amount'],
    min: [0, 'Investment amount cannot be negative']
  },
  
  // Currency
  currency: {
    type: String,
    enum: ['BTC', 'ETH', 'USDT', 'USD'],
    default: 'USDT'
  },
  
  // Investment Status
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'cancelled', 'withdrawn'],
    default: 'pending'
  },
  
  // Dates
  startDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  },
  
  // Profit Tracking
  profitTracking: {
    dailyProfit: {
      type: Number,
      default: 0
    },
    totalProfit: {
      type: Number,
      default: 0
    },
    lastProfitCalculated: {
      type: Date,
      default: null
    },
    profitHistory: [{
      date: Date,
      amount: Number,
      type: {
        type: String,
        enum: ['daily', 'bonus', 'referral']
      }
    }]
  },
  
  // Expected Returns
  expectedReturn: {
    total: {
      type: Number,
      required: true
    },
    profit: {
      type: Number,
      required: true
    }
  },
  
  // Progress
  progress: {
    daysElapsed: {
      type: Number,
      default: 0
    },
    daysRemaining: {
      type: Number,
      default: 0
    },
    percentageComplete: {
      type: Number,
      default: 0
    }
  },
  
  // Withdrawal
  withdrawal: {
    isWithdrawn: {
      type: Boolean,
      default: false
    },
    withdrawnAt: Date,
    withdrawnAmount: Number,
    withdrawalFee: Number
  },
  
  // Auto-reinvest
  autoReinvest: {
    enabled: {
      type: Boolean,
      default: false
    },
    reinvestPercentage: {
      type: Number,
      default: 0
    }
  },
  
  // Transaction Reference
  transactionRef: {
    type: String,
    unique: true
  },
  
  // Admin Notes
  adminNotes: {
    type: String,
    default: ''
  },
  
  // Metadata
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
investmentSchema.index({ user: 1, status: 1 });
investmentSchema.index({ status: 1, startDate: 1 });
investmentSchema.index({ transactionRef: 1 });

// Virtual for ROI percentage
investmentSchema.virtual('roiPercentage').get(function() {
  if (this.amount === 0) return 0;
  return ((this.profitTracking.totalProfit / this.amount) * 100).toFixed(2);
});

// Virtual for isActive
investmentSchema.virtual('isActive').get(function() {
  return this.status === 'active';
});

// Pre-save middleware to calculate expected returns
investmentSchema.pre('save', function(next) {
  if (this.isNew) {
    // Calculate expected return
    const dailyProfitRate = this.plan.dailyProfit / 100;
    const totalDays = this.plan.duration;
    const dailyProfitAmount = this.amount * dailyProfitRate;
    const totalProfit = dailyProfitAmount * totalDays;
    
    this.expectedReturn = {
      total: this.amount + totalProfit,
      profit: totalProfit
    };
    
    this.profitTracking.dailyProfit = dailyProfitAmount;
    
    // Generate transaction reference
    if (!this.transactionRef) {
      this.transactionRef = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    }
  }
  next();
});

// Method to activate investment
investmentSchema.methods.activate = function() {
  this.status = 'active';
  this.startDate = new Date();
  this.endDate = new Date(Date.now() + this.plan.duration * 24 * 60 * 60 * 1000);
  this.progress.daysRemaining = this.plan.duration;
  return this.save();
};

// Method to calculate daily profit
investmentSchema.methods.calculateDailyProfit = function() {
  if (this.status !== 'active') return 0;
  
  const now = new Date();
  const lastCalculated = this.profitTracking.lastProfitCalculated || this.startDate;

  const timeDiff = now - lastCalculated;
  const daysPassed = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

  if (daysPassed <= 0) return 0;

  let totalAdded = 0;

  for (let i = 0; i < daysPassed; i++) {
    if (this.progress.daysRemaining <= 0)
      break;

    const dailyProfit = this.profitTracking.dailyProfit;

    this.profitTracking.totalProfit += dailyProfit;
    totalAdded += dailyProfit;

    this.profitTracking.profitHistory.push({
      date: new Date(lastCalculated.getTime() + (i + 1) * 86400000),
      amount: dailyProfit,
      type: 'daily'
    });

    this.progress.daysElapsed += 1;
    this.progress.daysRemaining -= 1;
  }

  this.progress.percentageComplete = (this.progress.daysElapsed / this.plan.duration) * 100;

  this.profitTracking.lastProfitCalculated = now;

  if (this.progress.daysRemaining <= 0) {
    this.status= 'completed';
  }

  return totalAdded;
  
  // // Check if a day has passed
  // const hoursSinceLastCalc = (now - lastCalculated) / (1000 * 60 * 60);
  
  // if (hoursSinceLastCalc >= 24) {
  //   const dailyProfit = this.profitTracking.dailyProfit;
  //   this.profitTracking.totalProfit += dailyProfit;
  //   this.profitTracking.lastProfitCalculated = now;
    
  //   // Add to profit history
  //   this.profitTracking.profitHistory.push({
  //     date: now,
  //     amount: dailyProfit,
  //     type: 'daily'
  //   });
    
  //   // Update progress
  //   this.progress.daysElapsed += 1;
  //   this.progress.daysRemaining = Math.max(0, this.plan.duration - this.progress.daysElapsed);
  //   this.progress.percentageComplete = (this.progress.daysElapsed / this.plan.duration) * 100;
    
  //   // Check if investment period is complete
  //   if (this.progress.daysRemaining === 0) {
  //     this.status = 'completed';
  //   }
    
  //   return dailyProfit;
  // }
  
  // return 0;
};

// Method to get summary
investmentSchema.methods.getSummary = function() {
  return {
    id: this._id,
    plan: this.plan,
    amount: this.amount,
    currency: this.currency,
    status: this.status,
    startDate: this.startDate,
    endDate: this.endDate,
    expectedReturn: this.expectedReturn,
    totalProfit: this.profitTracking.totalProfit,
    roiPercentage: this.roiPercentage,
    progress: this.progress,
    daysElapsed: this.progress.daysElapsed,
    daysRemaining: this.progress.daysRemaining,
    transactionRef: this.transactionRef,
    createdAt: this.createdAt
  };
};

// Static method to get user's active investments
investmentSchema.statics.getUserActiveInvestments = async function(userId) {
  return this.find({
    user: userId,
    status: { $in: ['active', 'pending'] }
  }).sort({ createdAt: -1 });
};

// Static method to get user's investment stats
investmentSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalInvested: { $sum: '$amount' },
        totalProfit: { $sum: '$profitTracking.totalProfit' },
        activeInvestments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'active'] }, 1, 0]
          }
        },
        completedInvestments: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
          }
        },
        totalInvestments: { $sum: 1 }
      }
    }
  ]);
  
  return stats[0] || {
    totalInvested: 0,
    totalProfit: 0,
    activeInvestments: 0,
    completedInvestments: 0,
    totalInvestments: 0
  };
};

module.exports = mongoose.model('Investment', investmentSchema);
