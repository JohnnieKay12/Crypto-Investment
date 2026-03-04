const express = require('express');
const router = express.Router();
const {
  getPlans,
  getPlan,
  createInvestment,
  getInvestments,
  getInvestment,
  withdrawInvestment,
  reinvestProfits,
  getInvestmentStatistics
} = require('../controllers/investmentController');
const { protect } = require('../middleware/authMiddleware');
const {
  createInvestmentValidation,
  investmentIdValidation,
  paginationValidation
} = require('../middleware/validationMiddleware');

// Public routes
router.get('/plans', getPlans);
router.get('/plans/:id', getPlan);

// Protected routes
router.use(protect);

// Investment routes
router.post('/', createInvestmentValidation, createInvestment);
router.get('/', paginationValidation, getInvestments);
router.get('/statistics', getInvestmentStatistics);
router.get('/:id', investmentIdValidation, getInvestment);
router.post('/:id/withdraw', investmentIdValidation, withdrawInvestment);
router.post('/:id/reinvest', investmentIdValidation, reinvestProfits);


module.exports = router;
