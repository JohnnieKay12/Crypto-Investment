import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaUsers,
  FaBitcoin,
  FaExchangeAlt,
  FaChartLine,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaEye
} from 'react-icons/fa';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-slate-400">Platform overview and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Users */}
        <div className="card card-hover p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <FaUsers className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-xs text-green-400 flex items-center gap-1">
              <FaArrowUp className="w-3 h-3" />
              +{data?.users?.newToday || 0} today
            </span>
          </div>
          <p className="text-slate-400 text-sm">Total Users</p>
          <p className="text-2xl font-bold text-white">{data?.users?.total || 0}</p>
          <p className="text-sm text-slate-500 mt-1">{data?.users?.active || 0} active</p>
        </div>

        {/* Investments */}
        <div className="card card-hover p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <FaBitcoin className="w-6 h-6 text-purple-400" />
            </div>
            <span className="text-xs text-yellow-400 flex items-center gap-1">
              <FaClock className="w-3 h-3" />
              {data?.investments?.pending || 0} pending
            </span>
          </div>
          <p className="text-slate-400 text-sm">Total Invested</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(data?.investments?.totalInvested)}</p>
          <p className="text-sm text-slate-500 mt-1">{data?.investments?.active || 0} active investments</p>
        </div>

        {/* Deposits */}
        <div className="card card-hover p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <FaArrowDown className="w-6 h-6 text-green-400" />
            </div>
            {data?.transactions?.pendingDeposits > 0 && (
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                {data.transactions.pendingDeposits} pending
              </span>
            )}
          </div>
          <p className="text-slate-400 text-sm">Total Deposits</p>
          <p className="text-2xl font-bold text-green-400">{formatCurrency(data?.transactions?.totalDeposits)}</p>
        </div>

        {/* Withdrawals */}
        <div className="card card-hover p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
              <FaArrowUp className="w-6 h-6 text-red-400" />
            </div>
            {data?.transactions?.pendingWithdrawals > 0 && (
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                {data.transactions.pendingWithdrawals} pending
              </span>
            )}
          </div>
          <p className="text-slate-400 text-sm">Total Withdrawals</p>
          <p className="text-2xl font-bold text-red-400">{formatCurrency(data?.transactions?.totalWithdrawals)}</p>
        </div>
      </div>

      {/* Pending Actions */}
      {(data?.transactions?.pendingDeposits > 0 || data?.transactions?.pendingWithdrawals > 0) && (
        <div className="card p-6 border-yellow-500/30">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FaClock className="w-5 h-5 text-yellow-400" />
            Pending Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.transactions.pendingDeposits > 0 && (
              <Link
                to="/admin/transactions"
                className="flex items-center justify-between p-4 bg-yellow-500/10 rounded-lg hover:bg-yellow-500/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FaArrowDown className="w-5 h-5 text-yellow-400" />
                  <span className="text-white">Pending Deposits</span>
                </div>
                <span className="px-3 py-1 bg-yellow-500 text-slate-900 font-bold rounded-full">
                  {data.transactions.pendingDeposits}
                </span>
              </Link>
            )}
            {data.transactions.pendingWithdrawals > 0 && (
              <Link
                to="/admin/transactions"
                className="flex items-center justify-between p-4 bg-yellow-500/10 rounded-lg hover:bg-yellow-500/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FaArrowUp className="w-5 h-5 text-yellow-400" />
                  <span className="text-white">Pending Withdrawals</span>
                </div>
                <span className="px-3 py-1 bg-yellow-500 text-slate-900 font-bold rounded-full">
                  {data.transactions.pendingWithdrawals}
                </span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="card">
          <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Users</h2>
            <Link to="/admin/users" className="text-blue-400 hover:text-blue-300 text-sm">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-700/50">
            {data?.recentActivity?.users?.map((user, index) => (
              <div key={index} className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {user.firstName[0]}{user.lastName[0]}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-white">{user.firstName} {user.lastName}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
            <Link to="/admin/transactions" className="text-blue-400 hover:text-blue-300 text-sm">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-700/50">
            {data?.recentActivity?.transactions?.slice(0, 5).map((tx, index) => (
              <div key={index} className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  tx.type === 'deposit' ? 'bg-green-500/20' :
                  tx.type === 'withdrawal' ? 'bg-red-500/20' :
                  'bg-blue-500/20'
                }`}>
                  {tx.type === 'deposit' ? <FaArrowDown className="w-5 h-5 text-green-400" /> :
                   tx.type === 'withdrawal' ? <FaArrowUp className="w-5 h-5 text-red-400" /> :
                   <FaChartLine className="w-5 h-5 text-blue-400" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-white capitalize">{tx.type}</p>
                  <p className="text-sm text-slate-500">{tx.currency}</p>
                </div>
                <span className={`font-medium ${
                  tx.type === 'deposit' || tx.type === 'profit' ? 'text-green-400' :
                  tx.type === 'withdrawal' ? 'text-red-400' :
                  'text-white'
                }`}>
                  {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
