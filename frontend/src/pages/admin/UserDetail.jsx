import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaCalendar,
  FaDollarSign,
  FaBitcoin,
  FaExchangeAlt,
  FaEdit,
  FaSave,
  FaSpinner,
  FaCheck,
  FaTimes,
  FaPlus,
  FaMinus
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [balanceAction, setBalanceAction] = useState({ show: false, type: 'add', amount: '' });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      const response = await adminAPI.getUser(id);
      setData(response.data.data);
    } catch (error) {
      toast.error('Failed to load user');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (updates) => {
    setActionLoading(true);
    try {
      await adminAPI.updateUser(id, updates);
      toast.success('User updated successfully');
      fetchUser();
      setEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBalanceUpdate = async () => {
    if (!balanceAction.amount || parseFloat(balanceAction.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setActionLoading(true);
    try {
      await adminAPI.updateUserBalance(id, {
        type: balanceAction.type,
        amount: parseFloat(balanceAction.amount),
        description: `Balance ${balanceAction.type} by admin`
      });
      toast.success('Balance updated successfully');
      setBalanceAction({ show: false, type: 'add', amount: '' });
      fetchUser();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update balance');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  const { user, investments, transactions } = data;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const getStatusBadge = (isActive) => {
    return isActive
      ? 'bg-green-500/20 text-green-400 border-green-500/30'
      : 'bg-red-500/20 text-red-400 border-red-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/admin/users"
        className="inline-flex items-center text-slate-400 hover:text-white transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to Users
      </Link>

      {/* User Header */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <h1 className="text-2xl font-bold text-white">{user.firstName} {user.lastName}</h1>
              <span className={`badge ${getStatusBadge(user.isActive)}`}>
                {user.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className={`badge ${
                user.role === 'admin' || user.role === 'superadmin'
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                  : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-slate-400 flex items-center gap-2 mt-1">
              <FaEnvelope className="w-4 h-4" />
              {user.email}
            </p>
            <p className="text-slate-500 text-sm mt-1">
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(!editing)}
              className="btn btn-outline"
            >
              <FaEdit className="w-4 h-4" />
              Edit
            </button>
          </div>
        </div>
      </div>

      {/* Balance Card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center">
              <FaDollarSign className="w-7 h-7 text-green-400" />
            </div>
            <div>
              <p className="text-slate-400">Available Balance</p>
              <p className="text-3xl font-bold text-white">{formatCurrency(user.balance?.availableBalance)}</p>
            </div>
          </div>
          <button
            onClick={() => setBalanceAction({ show: true, type: 'add', amount: '' })}
            className="btn btn-primary"
          >
            <FaPlus className="w-4 h-4" />
            Update Balance
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-700/50">
          <div>
            <p className="text-slate-400 text-sm">Total Deposit</p>
            <p className="text-lg font-medium text-white">{formatCurrency(user.balance?.totalDeposit)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Total Withdrawal</p>
            <p className="text-lg font-medium text-white">{formatCurrency(user.balance?.totalWithdrawal)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Total Profit</p>
            <p className="text-lg font-medium text-green-400">{formatCurrency(user.balance?.totalProfit)}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Active Investment</p>
            <p className="text-lg font-medium text-blue-400">{formatCurrency(user.balance?.activeInvestment)}</p>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Edit User</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">First Name</label>
              <input
                type="text"
                defaultValue={user.firstName}
                id="edit-firstName"
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Last Name</label>
              <input
                type="text"
                defaultValue={user.lastName}
                id="edit-lastName"
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Role</label>
              <select
                defaultValue={user.role}
                id="edit-role"
                className="input"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Status</label>
              <select
                defaultValue={user.isActive ? 'active' : 'inactive'}
                id="edit-status"
                className="input"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setEditing(false)}
              className="btn btn-ghost"
            >
              Cancel
            </button>
            <button
              onClick={() => handleUpdateUser({
                firstName: document.getElementById('edit-firstName').value,
                lastName: document.getElementById('edit-lastName').value,
                role: document.getElementById('edit-role').value,
                isActive: document.getElementById('edit-status').value === 'active'
              })}
              disabled={actionLoading}
              className="btn btn-primary"
            >
              {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaSave /> Save</>}
            </button>
          </div>
        </div>
      )}

      {/* Balance Action Modal */}
      {balanceAction.show && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Update Balance</h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setBalanceAction({ ...balanceAction, type: 'add' })}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                balanceAction.type === 'add'
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-slate-700'
              }`}
            >
              <FaPlus className="w-5 h-5 mx-auto mb-1 text-green-400" />
              <span className="text-white">Add</span>
            </button>
            <button
              onClick={() => setBalanceAction({ ...balanceAction, type: 'subtract' })}
              className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                balanceAction.type === 'subtract'
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-slate-700'
              }`}
            >
              <FaMinus className="w-5 h-5 mx-auto mb-1 text-red-400" />
              <span className="text-white">Subtract</span>
            </button>
          </div>
          <input
            type="number"
            value={balanceAction.amount}
            onChange={(e) => setBalanceAction({ ...balanceAction, amount: e.target.value })}
            placeholder="Enter amount"
            className="input mb-4"
          />
          <div className="flex gap-3">
            <button
              onClick={() => setBalanceAction({ show: false, type: 'add', amount: '' })}
              className="btn btn-ghost flex-1"
            >
              Cancel
            </button>
            <button
              onClick={handleBalanceUpdate}
              disabled={actionLoading}
              className={`btn flex-1 ${balanceAction.type === 'add' ? 'btn-success' : 'btn-danger'}`}
            >
              {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaCheck /> Confirm</>}
            </button>
          </div>
        </div>
      )}

      {/* Investments & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Investments */}
        <div className="card">
          <div className="p-4 border-b border-slate-700/50">
            <h2 className="text-lg font-semibold text-white">Recent Investments</h2>
          </div>
          <div className="divide-y divide-slate-700/50">
            {investments?.slice(0, 5).map((inv, index) => (
              <div key={index} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <FaBitcoin className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{inv.plan.name}</p>
                      <p className="text-sm text-slate-500">{inv.status}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-white">${inv.amount}</p>
                    <p className="text-sm text-green-400">+${inv.totalProfit?.toFixed(2) || '0.00'}</p>
                  </div>
                </div>
              </div>
            ))}
            {(!investments || investments.length === 0) && (
              <div className="p-4 text-center text-slate-400">No investments</div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="p-4 border-b border-slate-700/50">
            <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
          </div>
          <div className="divide-y divide-slate-700/50">
            {transactions?.slice(0, 5).map((tx, index) => (
              <div key={index} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      tx.type === 'deposit' ? 'bg-green-500/20' : 'bg-red-500/20'
                    }`}>
                      {tx.type === 'deposit' ? (
                        <FaArrowLeft className="w-5 h-5 text-green-400 rotate-45" />
                      ) : (
                        <FaArrowLeft className="w-5 h-5 text-red-400 -rotate-45" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white capitalize">{tx.type}</p>
                      <p className="text-sm text-slate-500">{tx.status}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${
                      tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount} {tx.currency}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {(!transactions || transactions.length === 0) && (
              <div className="p-4 text-center text-slate-400">No transactions</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
