const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createPlanValidation,
  updatePlanValidation,
  updateTransactionStatusValidation,
  userIdValidation,
  updateUserValidation,
  investmentIdValidation,
  paginationValidation
} = require('../middleware/validationMiddleware');

// All routes are protected and require admin access
router.use(protect);
router.use(adminOnly);

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users', paginationValidation, getUsers);
router.get('/users/:id', userIdValidation, getUser);
router.put('/users/:id', userIdValidation, updateUserValidation, updateUser);
router.delete('/users/:id', userIdValidation, deleteUser);
router.put('/users/:id/balance', userIdValidation, updateUserBalance);

// Investment plan management
router.post('/plans', createPlanValidation, createPlan);
router.get('/plans', getPlans);
router.put('/plans/:id', updatePlanValidation, updatePlan);
router.delete('/plans/:id', deletePlan);

// Transaction management
router.get('/transactions', paginationValidation, getTransactions);
router.get('/transactions/pending-count', getPendingCount);
router.put('/transactions/:id/status', updateTransactionStatusValidation, updateTransactionStatus);

// Investment management
router.get('/investments', paginationValidation, getInvestments);
router.put('/investments/:id/approve', investmentIdValidation, approveInvestment);

// Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

module.exports = router;
