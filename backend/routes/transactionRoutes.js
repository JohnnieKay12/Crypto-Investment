const express = require('express');
const router = express.Router();
const {
  createDeposit,
  createWithdrawal,
  getTransactions,
  getTransaction,
  cancelTransaction,
  uploadPaymentProof,
  getDepositAddresses,
  getTransactionStatistics
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');
const {
  depositValidation,
  withdrawalValidation,
  transactionIdValidation,
  paginationValidation
} = require('../middleware/validationMiddleware');

// All routes are protected
router.use(protect);

// Deposit routes
router.post('/deposit', depositValidation, createDeposit);
router.get('/deposit-addresses', getDepositAddresses);

// Withdrawal routes
router.post('/withdrawal', withdrawalValidation, createWithdrawal);

// Transaction routes
router.get('/', paginationValidation, getTransactions);
router.get('/statistics', getTransactionStatistics);
router.get('/:id', transactionIdValidation, getTransaction);
router.put('/:id/cancel', transactionIdValidation, cancelTransaction);
router.put('/:id/upload-proof', transactionIdValidation, uploadPaymentProof);

module.exports = router;
