import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { investmentAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaBitcoin,
  FaArrowRight,
  FaPlus,
  FaCalendar,
  FaChartLine,
  FaClock
} from 'react-icons/fa';

const Investments = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchInvestments();
  }, []);

  const fetchInvestments = async () => {
    try {
      const response = await investmentAPI.getInvestments();
      setInvestments(response.data.data.investments);
    } catch (error) {
      console.error('Error fetching investments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvestments = investments.filter(inv => {
    if (filter === 'all') return true;
    return inv.status === filter;
  });

  if (loading) {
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Investments</h1>
          <p className="text-slate-400">Track and manage your investment portfolio</p>
        </div>
        <Link to="/investments/plans" className="btn btn-primary">
          <FaPlus className="w-4 h-4" />
          New Investment
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-slate-400 text-sm">Total Investments</p>
          <p className="text-2xl font-bold text-white">{investments.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-slate-400 text-sm">Active</p>
          <p className="text-2xl font-bold text-green-400">
            {investments.filter(i => i.status === 'active').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-slate-400 text-sm">Pending</p>
          <p className="text-2xl font-bold text-yellow-400">
            {investments.filter(i => i.status === 'pending').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-slate-400 text-sm">Completed</p>
          <p className="text-2xl font-bold text-blue-400">
            {investments.filter(i => i.status === 'completed').length}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'pending', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-all ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Investments List */}
      {filteredInvestments.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaBitcoin className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No Investments Found</h3>
          <p className="text-slate-400 mb-4">
            {filter === 'all' 
              ? "You haven't made any investments yet."
              : `No ${filter} investments found.`}
          </p>
          <Link to="/investments/plans" className="btn btn-primary">
            Start Investing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredInvestments.map((investment) => {
            console.log("Investment object:", investment);
            return(
              <div key={investment.id} className="card card-hover">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <FaBitcoin className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{investment.plan.name}</h3>
                      <p className="text-sm text-slate-400 capitalize">{investment.plan.type} Plan</p>
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadge(investment.status)}`}>
                    {investment.status}
                  </span>
                </div>

                {/* Amount & Profit */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-400 text-sm mb-1">Invested Amount</p>
                    <p className="text-lg font-bold text-white">
                      {formatCurrency(investment.amount)}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-400 text-sm mb-1">Total Profit</p>
                    <p className="text-lg font-bold text-green-400">
                      +{formatCurrency(investment.totalProfit)}
                    </p>
                  </div>
                </div>

                {/* Progress */}
                {investment.status === 'active' && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Progress</span>
                      <span className="text-white">{investment.progress?.percentageComplete?.toFixed(0) || 0}%</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                        style={{ width: `${investment.progress?.percentageComplete || 0}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>{investment.progress?.daysElapsed || 0} days elapsed</span>
                      <span>{investment.progress?.daysRemaining || 0} days remaining</span>
                    </div>
                  </div>
                )}

                {/* Details */}
                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <FaCalendar className="w-4 h-4" />
                    <span>Started: {investment.startDate ? new Date(investment.startDate).toLocaleDateString() : 'Pending'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FaClock className="w-4 h-4" />
                    <span>Ends: {investment.endDate ? new Date(investment.endDate).toLocaleDateString() : 'Pending'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FaChartLine className="w-4 h-4" />
                    <span>Daily: {investment.plan.dailyProfit}%</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="text-green-400">Expected Return:</span>
                    <span className="text-white">{formatCurrency(investment.expectedReturn?.total)}</span>
                  </div>
                </div>

                {/* Action */}
                <Link
                  to={`/investments/${investment.id}`}
                  className="btn btn-outline w-full"
                >
                  View Details
                  <FaArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            )
          })}
        </div>
      )}
    </div>
  );
};

export default Investments;
