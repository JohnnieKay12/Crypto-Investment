const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  // User who made the transaction
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Transaction Type
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'profit', 'bonus', 'referral', 'fee', 'refund'],
    required: true
  },
  
  // Transaction Category
  category: {
    type: String,
    enum: ['investment', 'wallet', 'system'],
    default: 'wallet'
  },
  
  // Amount Details
  amount: {
    type: Number,
    required: [true, 'Please provide transaction amount'],
    min: [0, 'Amount cannot be negative']
  },
  
  // Currency
  currency: {
    type: String,
    enum: ['BTC', 'ETH', 'USDT', 'USD'],
    required: true
  },
  
  // Fees
  fees: {
    amount: {
      type: Number,
      default: 0
    },
    percentage: {
      type: Number,
      default: 0
    },
    description: String
  },
  
  // Net amount after fees
  netAmount: {
    type: Number,
    required: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  
  // For Deposits
  deposit: {
    method: {
      type: String,
      enum: ['crypto', 'bank_transfer', 'credit_card', 'debit_card', 'paypal', 'other'],
      default: 'crypto'
    },
    cryptoType: {
      type: String,
      enum: ['BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'OTHER', null],
      default: null
    },
    walletAddress: String,
    txHash: String, // Blockchain transaction hash
    confirmationCount: {
      type: Number,
      default: 0
    },
    requiredConfirmations: {
      type: Number,
      default: 3
    },
    proofOfPayment: String, // URL to uploaded proof
    depositInstructions: String
  },
  
  // For Withdrawals
  withdrawal: {
    method: {
      type: String,
      enum: ['crypto', 'bank_transfer', 'paypal', 'other'],
      default: 'crypto'
    },
    cryptoType: {
      type: String,
      enum: ['BTC', 'ETH', 'USDT', 'USDC', 'BNB', 'OTHER', null],
      default: null
    },
    walletAddress: String,
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      swiftCode: String,
      routingNumber: String
    },
    processedAt: Date,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Related Investment (if applicable)
  investment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investment',
    default: null
  },
  
  // Transaction Reference
  transactionRef: {
    type: String,
    unique: true,
    required: true
  },
  
  // External Reference (from payment processor)
  externalRef: String,
  
  // Description
  description: {
    type: String,
    default: ''
  },
  
  // Notes (for admin)
  adminNotes: {
    type: String,
    default: ''
  },
  
  // User Notes
  userNotes: {
    type: String,
    default: ''
  },
  
  // Rejection Reason
  rejectionReason: String,
  
  // Timestamps
  processedAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  
  // Processed by (admin)
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // IP and User Agent
  ipAddress: String,
  userAgent: String,
  
  // Metadata for additional data
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for faster queries
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ status: 1, type: 1 });
transactionSchema.index({ transactionRef: 1 });
transactionSchema.index({ 'deposit.txHash': 1 });
transactionSchema.index({ createdAt: -1 });

// Virtual for isCompleted
transactionSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed';
});

// Virtual for isPending
transactionSchema.virtual('isPending').get(function() {
  return this.status === 'pending';
});

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  return `${this.amount.toFixed(8)} ${this.currency}`;
});

// Pre-save middleware to generate transaction reference and calculate net amount
transactionSchema.pre('validate', function(next) {
  if (this.isNew) {
    // Generate transaction reference if not already set
    if (!this.transactionRef) {
      const prefix = this.type.substring(0, 3).toUpperCase();
      const timestamp = Date.now();
      const random = Math.random().toString(36).substr(2, 6).toUpperCase();
      this.transactionRef = `${prefix}-${timestamp}-${random}`;
    }

    // Calculate net amount if not already set
    if (!this.netAmount && this.amount) {
      this.netAmount = this.amount - (this.fees?.amount || 0);
    }
  }
  next();
});


// transactionSchema.pre('save', function(next) {
//   if (this.isNew) {
//     // Generate transaction reference
//     const prefix = this.type.substring(0, 3).toUpperCase();
//     const timestamp = Date.now();
//     const random = Math.random().toString(36).substr(2, 6).toUpperCase();
//     this.transactionRef = `${prefix}-${timestamp}-${random}`;
    
//     // Calculate net amount
//     this.netAmount = this.amount - (this.fees?.amount || 0);
//   }
//   next();
// });

// Method to complete transaction
transactionSchema.methods.complete = async function(adminId) {
  this.status = 'completed';
  this.completedAt = new Date();
  this.processedBy = adminId;
  return this.save();
};

// Method to reject transaction
transactionSchema.methods.reject = async function(reason, adminId) {
  this.status = 'rejected';
  this.rejectionReason = reason;
  this.processedBy = adminId;
  this.cancelledAt = new Date();
  return this.save();
};

// Method to process transaction
transactionSchema.methods.process = async function(adminId) {
  this.status = 'processing';
  this.processedAt = new Date();
  this.processedBy = adminId;
  return this.save();
};

// Method to get summary
transactionSchema.methods.getSummary = function() {
  return {
    id: this._id,
    type: this.type,
    category: this.category,
    amount: this.amount,
    currency: this.currency,
    netAmount: this.netAmount,
    fees: this.fees,
    status: this.status,
    transactionRef: this.transactionRef,
    description: this.description,
    createdAt: this.createdAt,
    completedAt: this.completedAt,
    deposit: this.deposit,
    withdrawal: this.withdrawal
  };
};

// Static method to get user's transaction summary
transactionSchema.statics.getUserSummary = async function(userId) {
  const summary = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId), status: 'completed' } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);
  
  const result = {
    totalDeposits: 0,
    totalWithdrawals: 0,
    totalProfits: 0,
    totalBonuses: 0,
    totalReferrals: 0,
    depositCount: 0,
    withdrawalCount: 0
  };
  
  summary.forEach(item => {
    if (item._id === 'deposit') {
      result.totalDeposits = item.total;
      result.depositCount = item.count;
    } else if (item._id === 'withdrawal') {
      result.totalWithdrawals = item.total;
      result.withdrawalCount = item.count;
    } else if (item._id === 'profit') {
      result.totalProfits = item.total;
    } else if (item._id === 'bonus') {
      result.totalBonuses = item.total;
    } else if (item._id === 'referral') {
      result.totalReferrals = item.total;
    }
  });
  
  return result;
};

// Static method to get pending transactions count
transactionSchema.statics.getPendingCount = async function() {
  return this.countDocuments({ status: 'pending' });
};

// Static method to get recent transactions
transactionSchema.statics.getRecent = async function(limit = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'firstName lastName email');
};

module.exports = mongoose.model('Transaction', transactionSchema);
