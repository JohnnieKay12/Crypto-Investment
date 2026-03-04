const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Platform Information
  platform: {
    name: {
      type: String,
      default: 'Crypto Investment Platform'
    },
    logo: {
      type: String,
      default: ''
    },
    favicon: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: 'Your trusted crypto investment platform'
    },
    contactEmail: {
      type: String,
      default: 'support@cryptoplatform.com'
    },
    supportPhone: {
      type: String,
      default: ''
    }
  },
  
  // Registration Settings
  registration: {
    enabled: {
      type: Boolean,
      default: true
    },
    requireEmailVerification: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    defaultRole: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  
  // Deposit Settings
  deposit: {
    enabled: {
      type: Boolean,
      default: true
    },
    minAmount: {
      BTC: { type: Number, default: 0.001 },
      ETH: { type: Number, default: 0.01 },
      USDT: { type: Number, default: 10 },
      USD: { type: Number, default: 10 }
    },
    maxAmount: {
      BTC: { type: Number, default: 100 },
      ETH: { type: Number, default: 1000 },
      USDT: { type: Number, default: 100000 },
      USD: { type: Number, default: 100000 }
    },
    requireApproval: {
      type: Boolean,
      default: true
    },
    autoApproveThreshold: {
      type: Number,
      default: 100 // Auto-approve deposits below this amount
    }
  },
  
  // Withdrawal Settings
  withdrawal: {
    enabled: {
      type: Boolean,
      default: true
    },
    minAmount: {
      BTC: { type: Number, default: 0.001 },
      ETH: { type: Number, default: 0.01 },
      USDT: { type: Number, default: 10 },
      USD: { type: Number, default: 10 }
    },
    maxAmount: {
      BTC: { type: Number, default: 10 },
      ETH: { type: Number, default: 100 },
      USDT: { type: Number, default: 50000 },
      USD: { type: Number, default: 50000 }
    },
    dailyLimit: {
      type: Number,
      default: 10000
    },
    processingTime: {
      type: String,
      default: '24-48 hours'
    },
    fee: {
      percentage: {
        type: Number,
        default: 1
      },
      fixed: {
        BTC: { type: Number, default: 0.0001 },
        ETH: { type: Number, default: 0.001 },
        USDT: { type: Number, default: 1 },
        USD: { type: Number, default: 1 }
      }
    }
  },
  
  // Investment Settings
  investment: {
    enabled: {
      type: Boolean,
      default: true
    },
    minAmount: {
      type: Number,
      default: 10
    },
    maxAmount: {
      type: Number,
      default: 100000
    },
    allowMultipleInvestments: {
      type: Boolean,
      default: true
    },
    maxActiveInvestments: {
      type: Number,
      default: 10
    },
    profitCalculationInterval: {
      type: Number,
      default: 24 // hours
    }
  },
  
  // Referral Settings
  referral: {
    enabled: {
      type: Boolean,
      default: true
    },
    commissionPercentage: {
      type: Number,
      default: 5
    },
    levels: [{
      level: Number,
      percentage: Number
    }],
    minPayout: {
      type: Number,
      default: 10
    }
  },
  
  // KYC Settings
  kyc: {
    required: {
      type: Boolean,
      default: false
    },
    requiredForWithdrawal: {
      type: Boolean,
      default: true
    },
    requiredForInvestment: {
      type: Boolean,
      default: false
    },
    requiredAmount: {
      type: Number,
      default: 1000 // Require KYC for investments above this amount
    }
  },
  
  // Notification Settings
  notifications: {
    email: {
      enabled: {
        type: Boolean,
        default: true
      },
      onDeposit: {
        type: Boolean,
        default: true
      },
      onWithdrawal: {
        type: Boolean,
        default: true
      },
      onInvestment: {
        type: Boolean,
        default: true
      },
      onProfit: {
        type: Boolean,
        default: true
      }
    },
    sms: {
      enabled: {
        type: Boolean,
        default: false
      }
    }
  },
  
  // Maintenance Mode
  maintenance: {
    enabled: {
      type: Boolean,
      default: false
    },
    message: {
      type: String,
      default: 'We are currently performing maintenance. Please check back later.'
    },
    allowedIPs: [String]
  },
  
  // Security Settings
  security: {
    maxLoginAttempts: {
      type: Number,
      default: 5
    },
    lockoutDuration: {
      type: Number,
      default: 120 // minutes
    },
    passwordMinLength: {
      type: Number,
      default: 6
    },
    requireStrongPassword: {
      type: Boolean,
      default: false
    },
    sessionTimeout: {
      type: Number,
      default: 60 // minutes
    },
    twoFactorAuth: {
      enabled: {
        type: Boolean,
        default: false
      },
      required: {
        type: Boolean,
        default: false
      }
    }
  },
  
  // Wallet Addresses (for deposits)
  wallets: {
    BTC: {
      address: { type: String, default: '' },
      network: { type: String, default: 'Bitcoin' }
    },
    ETH: {
      address: { type: String, default: '' },
      network: { type: String, default: 'ERC20' }
    },
    USDT: {
      address: { type: String, default: '' },
      network: { type: String, default: 'TRC20' }
    },
    USDC: {
      address: { type: String, default: '' },
      network: { type: String, default: 'ERC20' }
    }
  },
  
  // Social Links
  social: {
    facebook: { type: String, default: '' },
    twitter: { type: String, default: '' },
    telegram: { type: String, default: '' },
    discord: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' }
  },
  
  // Terms and Policies
  terms: {
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    url: {
      type: String,
      default: '/terms'
    },
    privacyUrl: {
      type: String,
      default: '/privacy'
    }
  },
  
  // Custom CSS/JS
  custom: {
    css: {
      type: String,
      default: ''
    },
    js: {
      type: String,
      default: ''
    }
  },
  
  // Updated by
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Static method to get settings (singleton pattern)
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

// Static method to update settings
settingsSchema.statics.updateSettings = async function(data, userId) {
  let settings = await this.findOne();
  if (!settings) {
    settings = new this(data);
  } else {
    Object.assign(settings, data);
  }
  settings.updatedBy = userId;
  return settings.save();
};

module.exports = mongoose.model('Settings', settingsSchema);
