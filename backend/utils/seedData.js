require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/database');
const User = require('../models/User');
const InvestmentPlan = require('../models/InvestmentPlan');
const Settings = require('../models/Settings');

// Connect to database
connectDB();

// Seed Investment Plans
const seedInvestmentPlans = async () => {
  const plans = [
    {
      name: 'Starter Plan',
      type: 'starter',
      description: 'Perfect for beginners. Start your crypto investment journey with a low entry point and steady daily returns.',
      minAmount: 50,
      maxAmount: 999,
      dailyProfit: 1.5,
      duration: 30,
      features: [
        '1.5% Daily Profit',
        '30 Days Duration',
        'Principal Return',
        '24/7 Support',
        'Instant Withdrawals'
      ],
      supportedCurrencies: ['BTC', 'ETH', 'USDT'],
      defaultCurrency: 'USDT',
      priority: 1,
      color: '#10B981',
      isActive: true
    },
    {
      name: 'Basic Plan',
      type: 'basic',
      description: 'A balanced investment option with moderate returns for those looking to grow their portfolio steadily.',
      minAmount: 1000,
      maxAmount: 4999,
      dailyProfit: 2.0,
      duration: 45,
      features: [
        '2.0% Daily Profit',
        '45 Days Duration',
        'Principal Return',
        'Priority Support',
        'Instant Withdrawals',
        'Weekly Reports'
      ],
      supportedCurrencies: ['BTC', 'ETH', 'USDT'],
      defaultCurrency: 'USDT',
      priority: 2,
      color: '#3B82F6',
      isActive: true
    },
    {
      name: 'Premium Plan',
      type: 'premium',
      description: 'Higher returns for serious investors. Maximize your earnings with our premium investment package.',
      minAmount: 5000,
      maxAmount: 19999,
      dailyProfit: 2.5,
      duration: 60,
      features: [
        '2.5% Daily Profit',
        '60 Days Duration',
        'Principal Return',
        'VIP Support',
        'Instant Withdrawals',
        'Daily Reports',
        'Personal Account Manager'
      ],
      supportedCurrencies: ['BTC', 'ETH', 'USDT'],
      defaultCurrency: 'USDT',
      priority: 3,
      color: '#8B5CF6',
      isActive: true
    },
    {
      name: 'Enterprise Plan',
      type: 'enterprise',
      description: 'Our highest tier plan designed for institutional investors and high-net-worth individuals.',
      minAmount: 20000,
      maxAmount: 100000,
      dailyProfit: 3.5,
      duration: 90,
      features: [
        '3.5% Daily Profit',
        '90 Days Duration',
        'Principal Return',
        'Dedicated Support Team',
        'Instant Withdrawals',
        'Real-time Analytics',
        'Personal Account Manager',
        'Custom Investment Options'
      ],
      supportedCurrencies: ['BTC', 'ETH', 'USDT'],
      defaultCurrency: 'USDT',
      priority: 4,
      color: '#F59E0B',
      isActive: true
    }
  ];

  try {
    // Clear existing plans
    await InvestmentPlan.deleteMany({});
    console.log('Cleared existing investment plans');

    // Insert new plans
    await InvestmentPlan.insertMany(plans);
    console.log(`Seeded ${plans.length} investment plans`);
  } catch (error) {
    console.error('Error seeding investment plans:', error.message);
  }
};

// Seed Admin User
const seedAdminUser = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@cryptoplatform.com' });

    if (adminExists) {
      console.log('Admin user already exists');
      return;
    }

    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: process.env.ADMIN_EMAIL || 'admin@cryptoplatform.com',
      password: adminPassword,
      role: 'superadmin',
      isVerified: true,
      isActive: true,
      referralCode: 'ADMIN001',
      balance: {
        totalDeposit: 0,
        totalWithdrawal: 0,
        totalProfit: 0,
        activeInvestment: 0,
        availableBalance: 0
      }
    });

    console.log('Admin user created successfully');
    console.log(`Email: ${admin.email}`);
    console.log(`Password: ${adminPassword}`);
  } catch (error) {
    console.error('Error seeding admin user:', error.message);
  }
};

// Seed Settings
const seedSettings = async () => {
  try {
    // Check if settings already exist
    const settingsExist = await Settings.findOne();

    if (settingsExist) {
      console.log('Settings already exist');
      return;
    }

    const settings = await Settings.create({
      platform: {
        name: 'Crypto Investment Platform',
        description: 'Your trusted crypto investment platform',
        contactEmail: 'support@cryptoplatform.com',
        supportPhone: '+1 (555) 123-4567'
      },
      registration: {
        enabled: true,
        requireEmailVerification: false,
        requireApproval: false,
        defaultRole: 'user'
      },
      deposit: {
        enabled: true,
        minAmount: {
          BTC: 0.001,
          ETH: 0.01,
          USDT: 10,
          USD: 10
        },
        maxAmount: {
          BTC: 100,
          ETH: 1000,
          USDT: 100000,
          USD: 100000
        },
        requireApproval: true,
        autoApproveThreshold: 100
      },
      withdrawal: {
        enabled: true,
        minAmount: {
          BTC: 0.001,
          ETH: 0.01,
          USDT: 10,
          USD: 10
        },
        maxAmount: {
          BTC: 10,
          ETH: 100,
          USDT: 50000,
          USD: 50000
        },
        dailyLimit: 10000,
        processingTime: '24-48 hours',
        fee: {
          percentage: 1,
          fixed: {
            BTC: 0.0001,
            ETH: 0.001,
            USDT: 1,
            USD: 1
          }
        }
      },
      investment: {
        enabled: true,
        minAmount: 50,
        maxAmount: 100000,
        allowMultipleInvestments: true,
        maxActiveInvestments: 10,
        profitCalculationInterval: 24
      },
      referral: {
        enabled: true,
        commissionPercentage: 5,
        levels: [
          { level: 1, percentage: 5 }
        ],
        minPayout: 10
      },
      wallets: {
        BTC: {
          address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
          network: 'Bitcoin'
        },
        ETH: {
          address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
          network: 'ERC20'
        },
        USDT: {
          address: 'TTrLfpMaoDPiD3UTZdS4dFq9s3X7p5TgL9',
          network: 'TRC20'
        },
        USDC: {
          address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
          network: 'ERC20'
        }
      },
      security: {
        maxLoginAttempts: 5,
        lockoutDuration: 120,
        passwordMinLength: 6,
        requireStrongPassword: false,
        sessionTimeout: 60,
        twoFactorAuth: {
          enabled: false,
          required: false
        }
      }
    });

    console.log('Settings created successfully');
  } catch (error) {
    console.error('Error seeding settings:', error.message);
  }
};

// Seed Demo Users
const seedDemoUsers = async () => {
  try {
    const demoUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'user123',
        phone: '+1234567890',
        country: 'United States',
        role: 'user',
        isVerified: true,
        balance: {
          availableBalance: 5000,
          totalDeposit: 5000
        }
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        password: 'user123',
        phone: '+0987654321',
        country: 'United Kingdom',
        role: 'user',
        isVerified: true,
        balance: {
          availableBalance: 2500,
          totalDeposit: 2500
        }
      },
      {
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike@example.com',
        password: 'user123',
        phone: '+1122334455',
        country: 'Canada',
        role: 'user',
        isVerified: true,
        balance: {
          availableBalance: 10000,
          totalDeposit: 10000
        }
      }
    ];

    for (const userData of demoUsers) {
      const userExists = await User.findOne({ email: userData.email });
      
      if (!userExists) {
        userData.referralCode = `USER${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        await User.create(userData);
        console.log(`Created demo user: ${userData.email}`);
      }
    }

    console.log('Demo users seeded successfully');
  } catch (error) {
    console.error('Error seeding demo users:', error.message);
  }
};

// Run all seed functions
const seedAll = async () => {
  try {
    console.log('Starting database seeding...');
    
    await seedSettings();
    await seedInvestmentPlans();
    await seedAdminUser();
    await seedDemoUsers();

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during database seeding:', error.message);
    process.exit(1);
  }
};

// Run seeding
seedAll();
