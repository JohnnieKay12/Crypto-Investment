const { body, param, query, validationResult } = require('express-validator');

// Helper to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Auth validations
const registerValidation = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?\d{10,15}$/)
    .withMessage('Please provide a valid phone number'),
  body('country')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Country must be between 2 and 100 characters'),
  body('referralCode')
    .optional()
    .trim(),
  handleValidationErrors
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const forgotPasswordValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  handleValidationErrors
];

const resetPasswordValidation = [
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword')
    .notEmpty().withMessage('Confirm password is required')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  handleValidationErrors
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  body('confirmNewPassword')
    .notEmpty().withMessage('Confirm new password is required')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  handleValidationErrors
];

// User validations
const updateProfileValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage('Please provide a valid phone number'),
  body('country')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }),
  handleValidationErrors
];

const updateWalletValidation = [
  body('btc')
    .optional()
    .trim()
    .matches(/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/)
    .withMessage('Invalid Bitcoin address'),
  body('eth')
    .optional()
    .trim()
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid Ethereum address'),
  body('usdt')
    .optional()
    .trim()
    .matches(/^0x[a-fA-F0-9]{40}$|^T[a-zA-Z0-9]{33}$/)
    .withMessage('Invalid USDT address'),
  handleValidationErrors
];

// Investment validations
const createInvestmentValidation = [
  body('planId')
    .notEmpty().withMessage('Plan ID is required')
    .isMongoId().withMessage('Invalid plan ID'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('currency')
    .optional()
    .isIn(['BTC', 'ETH', 'USDT', 'USD']).withMessage('Invalid currency'),
  handleValidationErrors
];

const investmentIdValidation = [
  param('id')
    .notEmpty().withMessage('Investment ID is required')
    .isMongoId().withMessage('Invalid investment ID'),
  handleValidationErrors
];

// Transaction validations
const depositValidation = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('currency')
    .notEmpty().withMessage('Currency is required')
    .isIn(['BTC', 'ETH', 'USDT', 'USD']).withMessage('Invalid currency'),
  body('cryptoType')
    .optional()
    .isIn(['BTC', 'ETH', 'USDT', 'USDC', 'BNB']).withMessage('Invalid crypto type'),
  body('txHash')
    .optional()
    .trim(),
  handleValidationErrors
];

const withdrawalValidation = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('currency')
    .notEmpty().withMessage('Currency is required')
    .isIn(['BTC', 'ETH', 'USDT', 'USD']).withMessage('Invalid currency'),
  body('walletAddress')
    .notEmpty().withMessage('Wallet address is required')
    .trim(),
  body('cryptoType')
    .optional()
    .isIn(['BTC', 'ETH', 'USDT', 'USDC', 'BNB']).withMessage('Invalid crypto type'),
  handleValidationErrors
];

const transactionIdValidation = [
  param('id')
    .notEmpty().withMessage('Transaction ID is required')
    .isMongoId().withMessage('Invalid transaction ID'),
  handleValidationErrors
];

// Admin validations
const createPlanValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Plan name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Plan name must be between 2 and 100 characters'),
  body('type')
    .notEmpty().withMessage('Plan type is required')
    .isIn(['starter', 'basic', 'premium', 'enterprise', 'custom']).withMessage('Invalid plan type'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  body('minAmount')
    .notEmpty().withMessage('Minimum amount is required')
    .isFloat({ min: 0 }).withMessage('Minimum amount must be a positive number'),
  body('maxAmount')
    .notEmpty().withMessage('Maximum amount is required')
    .isFloat({ min: 0 }).withMessage('Maximum amount must be a positive number')
    .custom((value, { req }) => {
      if (value <= req.body.minAmount) {
        throw new Error('Maximum amount must be greater than minimum amount');
      }
      return true;
    }),
  body('dailyProfit')
    .notEmpty().withMessage('Daily profit is required')
    .isFloat({ min: 0, max: 100 }).withMessage('Daily profit must be between 0 and 100'),
  body('duration')
    .notEmpty().withMessage('Duration is required')
    .isInt({ min: 1 }).withMessage('Duration must be at least 1 day'),
  body('features')
    .optional()
    .isArray().withMessage('Features must be an array'),
  body('supportedCurrencies')
    .optional()
    .isArray().withMessage('Supported currencies must be an array'),
  handleValidationErrors
];

const updatePlanValidation = [
  param('id')
    .notEmpty().withMessage('Plan ID is required')
    .isMongoId().withMessage('Invalid plan ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }),
  body('minAmount')
    .optional()
    .isFloat({ min: 0 }),
  body('maxAmount')
    .optional()
    .isFloat({ min: 0 }),
  body('dailyProfit')
    .optional()
    .isFloat({ min: 0, max: 100 }),
  body('duration')
    .optional()
    .isInt({ min: 1 }),
  body('isActive')
    .optional()
    .isBoolean(),
  handleValidationErrors
];

const updateTransactionStatusValidation = [
  param('id')
    .notEmpty().withMessage('Transaction ID is required')
    .isMongoId().withMessage('Invalid transaction ID'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['pending', 'processing', 'completed', 'failed', 'cancelled', 'rejected'])
    .withMessage('Invalid status'),
  body('notes')
    .optional()
    .trim(),
  body('rejectionReason')
    .optional()
    .trim(),
  handleValidationErrors
];

const userIdValidation = [
  param('id')
    .notEmpty().withMessage('User ID is required')
    .isMongoId().withMessage('Invalid user ID'),
  handleValidationErrors
];

const updateUserValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }),
  body('role')
    .optional()
    .isIn(['user', 'admin']).withMessage('Invalid role'),
  body('isActive')
    .optional()
    .isBoolean(),
  body('isVerified')
    .optional()
    .isBoolean(),
  handleValidationErrors
];

// Pagination validation
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .trim(),
  query('order')
    .optional()
    .isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
  handleValidationErrors
];

module.exports = {
  // Auth
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
  
  // User
  updateProfileValidation,
  updateWalletValidation,
  
  // Investment
  createInvestmentValidation,
  investmentIdValidation,
  
  // Transaction
  depositValidation,
  withdrawalValidation,
  transactionIdValidation,
  
  // Admin
  createPlanValidation,
  updatePlanValidation,
  updateTransactionStatusValidation,
  userIdValidation,
  updateUserValidation,
  
  // Common
  paginationValidation,
  handleValidationErrors
};
