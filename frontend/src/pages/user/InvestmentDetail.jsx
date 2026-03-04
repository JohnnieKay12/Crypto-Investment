import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { investmentAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import { useLocation } from 'react-router-dom';
import {
  FaBitcoin,
  FaArrowLeft,
  FaCalendar,
  FaChartLine,
  FaClock,
  FaDollarSign,
  FaPercentage,
  FaExchangeAlt,
  FaArrowUp,
  FaSpinner,
  FaExclamationTriangle
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const InvestmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [investment, setInvestment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  const location = useLocation();

  useEffect(() => {
    console.log("ID from URL:", id)
    fetchInvestment();
  }, [id]);


  const fetchInvestment = async () => {
    try {
      console.log("Fetching investment with id:", id);
  
      let response;
  
      try {
        response = await investmentAPI.getInvestment(id);
        console.log("Investment response:", response);
        setInvestment(response.data.data.investment);
        return;
      } catch (err) {
        console.log("Not real investment, trying plan...");
        response = await investmentAPI.getPlanById(id);
        console.log("Plan response:", response);
        setInvestment({
          plan: response.data.data.plan,
          amount: 0,
          status: 'preview'
        });
      }
  
    } catch (error) {
      console.log("FINAL ERROR:", error);
      toast.error('Failed to load investment');
      navigate('/investments');
    } finally {
      console.log("Setting loading to false");
      setLoading(false);
    }
  };


  // const fetchInvestment = async () => {
  //   try {
  //     const response = await investmentAPI.getInvestment(id);
  //     setInvestment(response.data.data.investment);
  //   } catch (error) {
  //     toast.error('Failed to load investment');
  //     navigate('/investments');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleWithdraw = async () => {
    if (!confirm('Are you sure you want to withdraw this investment? Early withdrawal may incur penalties.')) {
      return;
    }

    setWithdrawing(true);
    try {
      await investmentAPI.withdrawInvestment(id);
      toast.success('Investment withdrawn successfully');
      fetchInvestment();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to withdraw investment');
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return <Loading />;
  }
  
  if (!investment || !investment.plan) {
    return <Loading />;
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
      withdrawn: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/investments"
        className="inline-flex items-center text-slate-400 hover:text-white transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to Investments
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <FaBitcoin className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{investment?.plan?.name}</h1>
            <span className={`badge ${getStatusBadge(investment?.status)} mt-1`}>
              {investment?.status}
            </span>
          </div>
        </div>
        
        {investment.status === 'active' && (
          <button
            onClick={handleWithdraw}
            disabled={withdrawing}
            className="btn btn-danger"
          >
            {withdrawing ? (
              <><FaSpinner className="animate-spin" /> Processing...</>
            ) : (
              <><FaArrowUp /> Withdraw Early</>
            )}
          </button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaDollarSign className="w-5 h-5 text-blue-400" />
            <span className="text-slate-400">Invested Amount</span>
          </div>
          <p className="text-2xl font-bold text-white">{formatCurrency(investment.amount)}</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaChartLine className="w-5 h-5 text-green-400" />
            <span className="text-slate-400">Total Profit</span>
          </div>
          <p className="text-2xl font-bold text-green-400">{formatCurrency(investment.totalProfit)}</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaPercentage className="w-5 h-5 text-purple-400" />
            <span className="text-slate-400">Daily Profit</span>
          </div>
          <p className="text-2xl font-bold text-white">{investment.plan.dailyProfit}%</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <FaClock className="w-5 h-5 text-orange-400" />
            <span className="text-slate-400">Days Remaining</span>
          </div>
          <p className="text-2xl font-bold text-white">{investment.progress?.daysRemaining || 0}</p>
        </div>
      </div>

      {/* Progress Section */}
      {investment.status === 'active' && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Investment Progress</h2>
          
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">Progress</span>
              <span className="text-white">{investment.progress?.percentageComplete?.toFixed(1) || 0}%</span>
            </div>
            <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                style={{ width: `${investment.progress?.percentageComplete || 0}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white">{investment.progress?.daysElapsed || 0}</p>
              <p className="text-sm text-slate-400">Days Elapsed</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white">{investment.progress?.daysRemaining || 0}</p>
              <p className="text-sm text-slate-400">Days Remaining</p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-2xl font-bold text-white">{investment.plan.duration}</p>
              <p className="text-sm text-slate-400">Total Days</p>
            </div>
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Investment Details */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Investment Details</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-slate-700/50">
              <span className="text-slate-400">Transaction Reference</span>
              <span className="text-white font-mono">{investment.transactionRef}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700/50">
              <span className="text-slate-400">Plan Type</span>
              <span className="text-white capitalize">{investment.plan.type}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700/50">
              <span className="text-slate-400">Currency</span>
              <span className="text-white">{investment.currency}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700/50">
              <span className="text-slate-400">Daily Profit Rate</span>
              <span className="text-white">{investment.plan.dailyProfit}%</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700/50">
              <span className="text-slate-400">Expected Total Return</span>
              <span className="text-white">{formatCurrency(investment.expectedReturn?.total)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Expected Profit</span>
              <span className="text-green-400">{formatCurrency(investment.expectedReturn?.profit)}</span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Timeline</h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <FaCalendar className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium">Investment Created</p>
                <p className="text-slate-400 text-sm">
                  {new Date(investment.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            {investment.startDate && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FaChartLine className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Investment Started</p>
                  <p className="text-slate-400 text-sm">
                    {new Date(investment.startDate).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {investment.endDate && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FaClock className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Expected Completion</p>
                  <p className="text-slate-400 text-sm">
                    {new Date(investment.endDate).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {investment.withdrawal?.isWithdrawn && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FaExchangeAlt className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Withdrawn</p>
                  <p className="text-slate-400 text-sm">
                    {new Date(investment.withdrawal.withdrawnAt).toLocaleString()}
                  </p>
                  <p className="text-red-400 text-sm">
                    Amount: {formatCurrency(investment.withdrawal.withdrawnAmount)}
                  </p>
                  {investment.withdrawal.withdrawalFee > 0 && (
                    <p className="text-orange-400 text-sm">
                      Fee: {formatCurrency(investment.withdrawal.withdrawalFee)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Warning for Early Withdrawal */}
      {investment.status === 'active' && (
        <div className="card p-4 border-yellow-500/30">
          <div className="flex items-start gap-3">
            <FaExclamationTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-400 font-medium">Early Withdrawal Notice</p>
              <p className="text-slate-400 text-sm">
                Withdrawing your investment before the completion date may result in penalties.
                Please review the terms before proceeding.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestmentDetail;
