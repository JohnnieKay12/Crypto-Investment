const mongoose = require('mongoose');

const investmentPlanSchema = new mongoose.Schema({
  // Plan Information
  name: {
    type: String,
    required: [true, 'Please provide plan name'],
    trim: true,
    unique: true
  },
  
  type: {
    type: String,
    enum: ['starter', 'basic', 'premium', 'enterprise', 'custom'],
    required: true
  },
  
  description: {
    type: String,
    required: [true, 'Please provide plan description']
  },
  
  // Investment Limits
  minAmount: {
    type: Number,
    required: [true, 'Please provide minimum investment amount'],
    min: [0, 'Minimum amount cannot be negative']
  },
  
  maxAmount: {
    type: Number,
    required: [true, 'Please provide maximum investment amount'],
    min: [0, 'Maximum amount cannot be negative']
  },
  
  // Profit Configuration
  dailyProfit: {
    type: Number,
    required: [true, 'Please provide daily profit percentage'],
    min: [0, 'Daily profit cannot be negative'],
    max: [100, 'Daily profit cannot exceed 100%']
  },
  
  // Duration in days
  duration: {
    type: Number,
    required: [true, 'Please provide investment duration in days'],
    min: [1, 'Duration must be at least 1 day']
  },
  
  // Total expected ROI (calculated)
  totalROI: {
    type: Number,
    default: 0
  },
  
  // Features
  features: [{
    type: String
  }],
  
  // Plan Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Plan Visibility
  isVisible: {
    type: Boolean,
    default: true
  },
  
  // Plan Priority (for ordering)
  priority: {
    type: Number,
    default: 0
  },
  
  // Currency Support
  supportedCurrencies: [{
    type: String,
    enum: ['BTC', 'ETH', 'USDT', 'USDC', 'USD']
  }],
  
  // Default Currency
  defaultCurrency: {
    type: String,
    enum: ['BTC', 'ETH', 'USDT', 'USDC', 'USD'],
    default: 'USDT'
  },
  
  // Referral Bonus for this plan
  referralBonus: {
    enabled: {
      type: Boolean,
      default: true
    },
    percentage: {
      type: Number,
      default: 5 // 5% referral bonus
    }
  },
  
  // Compounding Options
  compounding: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily'
    }
  },
  
  // Withdrawal Configuration
  withdrawal: {
    enabled: {
      type: Boolean,
      default: true
    },
    minAmount: {
      type: Number,
      default: 10
    },
    fee: {
      percentage: {
        type: Number,
        default: 0
      },
      fixed: {
        type: Number,
        default: 0
      }
    },
    processingTime: {
      type: String,
      default: '24-48 hours'
    }
  },
  
  // Early Withdrawal
  earlyWithdrawal: {
    enabled: {
      type: Boolean,
      default: false
    },
    penalty: {
      percentage: {
        type: Number,
        default: 10
      }
    }
  },
  
  // Plan Image/Icon
  image: {
    type: String,
    default: ''
  },
  
  // Plan Color (for UI)
  color: {
    type: String,
    default: '#3B82F6'
  },
  
  // Investment Count
  stats: {
    totalInvestments: {
      type: Number,
      default: 0
    },
    totalAmountInvested: {
      type: Number,
      default: 0
    },
    activeInvestments: {
      type: Number,
      default: 0
    }
  },
  
  // Created/Updated by
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
investmentPlanSchema.index({ type: 1, isActive: 1 });
investmentPlanSchema.index({ priority: -1 });

// Virtual for total expected return percentage
investmentPlanSchema.virtual('totalReturnPercentage').get(function() {
  return (this.dailyProfit * this.duration).toFixed(2);
});

// Virtual for formatted duration
investmentPlanSchema.virtual('formattedDuration').get(function() {
  if (this.duration >= 30) {
    const months = Math.floor(this.duration / 30);
    const days = this.duration % 30;
    if (days === 0) {
      return `${months} month${months > 1 ? 's' : ''}`;
    }
    return `${months} month${months > 1 ? 's' : ''} ${days} day${days > 1 ? 's' : ''}`;
  }
  return `${this.duration} day${this.duration > 1 ? 's' : ''}`;
});

// Pre-save middleware to calculate total ROI
investmentPlanSchema.pre('save', function(next) {
  this.totalROI = this.dailyProfit * this.duration;
  next();
});

// Method to increment stats
investmentPlanSchema.methods.incrementStats = async function(amount) {
  this.stats.totalInvestments += 1;
  this.stats.totalAmountInvested += amount;
  this.stats.activeInvestments += 1;
  return this.save();
};

// Method to decrement active investments
investmentPlanSchema.methods.decrementActive = async function() {
  this.stats.activeInvestments = Math.max(0, this.stats.activeInvestments - 1);
  return this.save();
};

// Method to get public info
investmentPlanSchema.methods.getPublicInfo = function() {
  return {
    id: this._id,
    name: this.name,
    type: this.type,
    description: this.description,
    minAmount: this.minAmount,
    maxAmount: this.maxAmount,
    dailyProfit: this.dailyProfit,
    duration: this.duration,
    formattedDuration: this.formattedDuration,
    totalROI: this.totalROI,
    totalReturnPercentage: this.totalReturnPercentage,
    features: this.features,
    supportedCurrencies: this.supportedCurrencies,
    defaultCurrency: this.defaultCurrency,
    compounding: this.compounding,
    withdrawal: this.withdrawal,
    image: this.image,
    color: this.color,
    isActive: this.isActive
  };
};

// Static method to get active plans
investmentPlanSchema.statics.getActivePlans = async function() {
  return this.find({ isActive: true, isVisible: true })
    .sort({ priority: -1, minAmount: 1 });
};

// Static method to get plan by type
investmentPlanSchema.statics.getByType = async function(type) {
  return this.findOne({ type, isActive: true });
};

module.exports = mongoose.model('InvestmentPlan', investmentPlanSchema);
