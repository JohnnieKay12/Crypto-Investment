import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaWallet,
  FaChartLine,
  FaArrowUp,
  FaArrowDown,
  FaBitcoin,
  FaEye,
  FaEyeSlash,
  FaArrowRight
} from 'react-icons/fa';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await userAPI.getDashboard();
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  const { user, balance, stats, activeInvestments, recentTransactions } = data;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'completed': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Overview of your investment portfolio</p>
        </div>
        <div className="flex gap-3">
          <Link to="/deposit" className="btn btn-success">
            <FaArrowDown className="w-4 h-4" />
            Deposit
          </Link>
          <Link to="/withdraw" className="btn btn-primary">
            <FaArrowUp className="w-4 h-4" />
            Withdraw
          </Link>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Balance */}
        <div className="card card-hover p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <FaWallet className="w-6 h-6 text-blue-400" />
            </div>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              {showBalance ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <p className="text-slate-400 text-sm mb-1">Available Balance</p>
          <p className="text-2xl font-bold text-white">
            {showBalance ? formatCurrency(balance.availableBalance) : '****'}
          </p>
        </div>

        {/* Total Invested */}
        <div className="card card-hover p-6">
          <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4">
            <FaBitcoin className="w-6 h-6 text-purple-400" />
          </div>
          <p className="text-slate-400 text-sm mb-1">Total Invested</p>
          <p className="text-2xl font-bold text-white">
            {showBalance ? formatCurrency(stats.totalInvested) : '****'}
          </p>
        </div>

        {/* Total Profit */}
        <div className="card card-hover p-6">
          <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-4">
            <FaChartLine className="w-6 h-6 text-green-400" />
          </div>
          <p className="text-slate-400 text-sm mb-1">Total Profit</p>
          <p className="text-2xl font-bold text-green-400">
            {showBalance ? formatCurrency(stats.totalProfit) : '****'}
          </p>
        </div>

        {/* Active Investments */}
        <div className="card card-hover p-6">
          <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mb-4">
            <FaChartLine className="w-6 h-6 text-orange-400" />
          </div>
          <p className="text-slate-400 text-sm mb-1">Active Investments</p>
          <p className="text-2xl font-bold text-white">{stats.activeInvestments}</p>
        </div>
      </div>

      {/* Active Investments Section */}
      <div className="card">
        <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Active Investments</h2>
          <Link to="/investments" className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
            View All <FaArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        {activeInvestments.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaBitcoin className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No Active Investments</h3>
            <p className="text-slate-400 mb-4">Start investing to see your portfolio grow</p>
            <Link to="/investments/plans" className="btn btn-primary">
              View Investment Plans
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Profit</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                {activeInvestments.slice(0, 5).map((investment) => (
                  <tr key={investment.id}>
                    <td>
                      <div>
                        <p className="font-medium text-white">{investment.plan.name}</p>
                        <p className="text-sm text-slate-500">{investment.plan.type}</p>
                      </div>
                    </td>
                    <td className="font-medium text-white">
                      ${investment.amount.toLocaleString()}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(investment.status)}`}>
                        {investment.status}
                      </span>
                    </td>
                    <td className="text-green-400">
                      +${investment.totalProfit?.toFixed(2) || '0.00'}
                    </td>
                    <td>
                      <div className="w-full max-w-xs">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">{investment.progress?.percentageComplete?.toFixed(0) || 0}%</span>
                          <span className="text-slate-500">{investment.progress?.daysRemaining || 0} days left</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                            style={{ width: `${investment.progress?.percentageComplete || 0}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
          <Link to="/transactions" className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
            View All <FaArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400">No transactions yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.slice(0, 5).map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          tx.type === 'deposit' ? 'bg-green-500/20' :
                          tx.type === 'withdrawal' ? 'bg-red-500/20' :
                          'bg-blue-500/20'
                        }`}>
                          {tx.type === 'deposit' ? <FaArrowDown className="w-4 h-4 text-green-400" /> :
                           tx.type === 'withdrawal' ? <FaArrowUp className="w-4 h-4 text-red-400" /> :
                           <FaChartLine className="w-4 h-4 text-blue-400" />}
                        </div>
                        <span className="capitalize text-white">{tx.type}</span>
                      </div>
                    </td>
                    <td className={`font-medium ${
                      tx.type === 'deposit' || tx.type === 'profit' ? 'text-green-400' :
                      tx.type === 'withdrawal' ? 'text-red-400' :
                      'text-white'
                    }`}>
                      {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount} {tx.currency}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(tx.status)}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="text-slate-400">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
