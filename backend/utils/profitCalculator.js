const cron = require('node-cron');
const Investment = require('../models/Investment');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

/**
 * Calculate daily profits for all active investments
 */
const calculateDailyProfits = async () => {
  console.log('Starting daily profit calculation...');

  try {
    // Get all active investments
    const activeInvestments = await Investment.find({ status: 'active' });

    console.log(`Found ${activeInvestments.length} active investments`);

    let totalProfitDistributed = 0;
    let investmentsUpdated = 0;

    for (const investment of activeInvestments) {
      try {
        // Calculate daily profit
        const profit = investment.calculateDailyProfit();

        if (profit > 0) {
          // Save investment with updated profit
          await investment.save();

          // Update user's balance
          const user = await User.findById(investment.user);
          if (user) {
            user.balance.totalProfit += profit;
            user.balance.availableBalance += profit;
            await user.save();

            // Create profit transaction record
            await Transaction.create({
              user: investment.user,
              type: 'profit',
              category: 'investment',
              amount: profit,
              currency: investment.currency,
              status: 'completed',
              description: `Daily profit from ${investment.plan.name} investment`,
              investment: investment._id
            });

            // Add notification (only once per day per investment)
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const existingNotification = user.notifications.find(n => {
              const notifDate = new Date(n.createdAt);
              notifDate.setHours(0, 0, 0, 0);
              return n.title === 'Daily Profit Credited' && 
                     notifDate.getTime() === today.getTime() &&
                     n.message.includes(investment.plan.name);
            });

            if (!existingNotification) {
              user.notifications.push({
                title: 'Daily Profit Credited',
                message: `You have received ${profit.toFixed(8)} ${investment.currency} as daily profit from your ${investment.plan.name} investment.`,
                type: 'success'
              });
              await user.save();
            }
          }

          totalProfitDistributed += profit;
          investmentsUpdated++;

          console.log(`Profit calculated for investment ${investment._id}: ${profit} ${investment.currency}`);
        }
      } catch (error) {
        console.error(`Error calculating profit for investment ${investment._id}:`, error.message);
      }
    }

    console.log(`Daily profit calculation completed. Updated ${investmentsUpdated} investments, distributed ${totalProfitDistributed} total profit.`);

    return {
      success: true,
      investmentsUpdated,
      totalProfitDistributed
    };
  } catch (error) {
    console.error('Error in daily profit calculation:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Calculate profits for a specific investment
 */
const calculateInvestmentProfit = async (investmentId) => {
  try {
    const investment = await Investment.findById(investmentId);

    if (!investment) {
      throw new Error('Investment not found');
    }

    if (investment.status !== 'active') {
      throw new Error('Investment is not active');
    }

    const profit = investment.calculateDailyProfit();

    if (profit > 0) {
      await investment.save();

      // Update user's balance
      const user = await User.findById(investment.user);
      if (user) {
        user.balance.totalProfit += profit;
        user.balance.availableBalance += profit;
        await user.save();

        // Create profit transaction
        await Transaction.create({
          user: investment.user,
          type: 'profit',
          category: 'investment',
          amount: profit,
          currency: investment.currency,
          status: 'completed',
          description: `Daily profit from ${investment.plan.name} investment`,
          investment: investment._id
        });
      }
    }

    return {
      success: true,
      profit,
      totalProfit: investment.profitTracking.totalProfit
    };
  } catch (error) {
    console.error('Error calculating investment profit:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Process referral commissions
 */
const processReferralCommission = async (userId, investmentAmount, planType) => {
  try {
    const user = await User.findById(userId);

    if (!user || !user.referredBy) {
      return { success: false, message: 'No referrer found' };
    }

    const referrer = await User.findById(user.referredBy);

    if (!referrer) {
      return { success: false, message: 'Referrer not found' };
    }

    // Get commission rate based on plan type
    let commissionRate = 0.05; // Default 5%

    // Calculate commission
    const commission = investmentAmount * commissionRate;

    // Update referrer's earnings
    referrer.referralEarnings += commission;
    referrer.balance.availableBalance += commission;

    // Update referral record
    const referralIndex = referrer.referrals.findIndex(
      ref => ref.user.toString() === userId.toString()
    );

    if (referralIndex !== -1) {
      referrer.referrals[referralIndex].commissionEarned += commission;
    }

    await referrer.save();

    // Create commission transaction
    await Transaction.create({
      user: referrer._id,
      type: 'referral',
      category: 'system',
      amount: commission,
      currency: 'USDT',
      status: 'completed',
      description: `Referral commission from ${user.firstName} ${user.lastName}'s investment`
    });

    // Add notification
    referrer.notifications.push({
      title: 'Referral Commission Earned',
      message: `You have earned ${commission.toFixed(2)} USDT as referral commission!`,
      type: 'success'
    });
    await referrer.save();

    return {
      success: true,
      commission,
      referrer: referrer._id
    };
  } catch (error) {
    console.error('Error processing referral commission:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Start the profit calculation cron job
 * Runs every 24 hours by default (configurable via env)
 */
const startProfitCalculationJob = () => {
  const interval = process.env.PROFIT_CALCULATION_INTERVAL || 24;

  console.log(`Starting profit calculation cron job (every ${interval} hours)`);

  // Schedule cron job - runs at midnight every day by default
  // For testing, you can change this to run more frequently
  const cronSchedule = interval === '1' ? '0 * * * *' : '0 0 * * *';

  cron.schedule(cronSchedule, async () => {
    console.log('Running scheduled profit calculation...');
    await calculateDailyProfits();
  });

  console.log('Profit calculation cron job scheduled successfully');
};

/**
 * Manual profit calculation (for admin use)
 */
const manualProfitCalculation = async () => {
  console.log('Starting manual profit calculation...');
  return await calculateDailyProfits();
};

/**
 * Get profit calculation status
 */
const getProfitStatus = async () => {
  try {
    const activeInvestments = await Investment.countDocuments({ status: 'active' });
    const pendingProfits = await Investment.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          totalDailyProfit: { $sum: '$profitTracking.dailyProfit' },
          totalProfitToDate: { $sum: '$profitTracking.totalProfit' }
        }
      }
    ]);

    return {
      success: true,
      activeInvestments,
      estimatedDailyProfit: pendingProfits[0]?.totalDailyProfit || 0,
      totalProfitDistributed: pendingProfits[0]?.totalProfitToDate || 0
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  calculateDailyProfits,
  calculateInvestmentProfit,
  processReferralCommission,
  startProfitCalculationJob,
  manualProfitCalculation,
  getProfitStatus
};
