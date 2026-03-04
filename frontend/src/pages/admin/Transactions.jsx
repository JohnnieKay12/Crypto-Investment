import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaArrowDown,
  FaArrowUp,
  FaCheck,
  FaTimes,
  FaSpinner,
  FaSearch,
  FaFilter,
  FaChevronLeft,
  FaChevronRight,
  FaEye
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, [filter, statusFilter, page]);

  const fetchTransactions = async () => {
    try {
      const params = { page, limit: 10 };
      if (filter !== 'all') params.type = filter;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await adminAPI.getTransactions(params);
      setTransactions(response.data.data.transactions);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    setActionLoading(true);
    try {
      await adminAPI.updateTransactionStatus(id, {
        status,
        rejectionReason: status === 'rejected' ? rejectionReason : undefined
      });
      toast.success(`Transaction ${status} successfully`);
      setShowModal(false);
      setRejectionReason('');
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update transaction');
    } finally {
      setActionLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    return type === 'deposit' 
      ? { icon: FaArrowDown, color: 'text-green-400', bg: 'bg-green-500/20' }
      : { icon: FaArrowUp, color: 'text-red-400', bg: 'bg-red-500/20' };
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      cancelled: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-slate-400">Manage deposits and withdrawals</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
          className="input w-full sm:w-48"
        >
          <option value="all">All Types</option>
          <option value="deposit">Deposits</option>
          <option value="withdrawal">Withdrawals</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input w-full sm:w-48"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="card">
        {transactions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400">No transactions found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
                    const { icon: Icon, color, bg } = getTransactionIcon(tx.type);
                    return (
                      <tr key={tx.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}>
                              <Icon className={`w-5 h-5 ${color}`} />
                            </div>
                            <span className="capitalize text-white">{tx.type}</span>
                          </div>
                        </td>
                        <td>
                          <div>
                            <p className="font-medium text-white">{tx.user?.firstName} {tx.user?.lastName}</p>
                            <p className="text-sm text-slate-500">{tx.user?.email}</p>
                          </div>
                        </td>
                        <td>
                          <p className="font-medium text-white">{tx.amount} {tx.currency}</p>
                          {tx.fees?.amount > 0 && (
                            <p className="text-xs text-slate-500">Fee: {tx.fees.amount}</p>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(tx.status)}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className="text-slate-400">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setSelectedTransaction(tx);
                              setShowModal(true);
                            }}
                            className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="p-4 border-t border-slate-700/50 flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  Showing {((page - 1) * 10) + 1} - {Math.min(page * 10, pagination.total)} of {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50"
                  >
                    <FaChevronLeft />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                    disabled={page === pagination.pages}
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50"
                  >
                    <FaChevronRight />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Transaction Detail Modal */}
      {showModal && selectedTransaction && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg">
            <div className="p-6 border-b border-slate-700/50">
              <h2 className="text-xl font-semibold text-white">Transaction Details</h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Type</p>
                  <p className="text-white capitalize">{selectedTransaction.type}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Status</p>
                  <span className={`badge ${getStatusBadge(selectedTransaction.status)}`}>
                    {selectedTransaction.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-400">User</p>
                <p className="text-white">{selectedTransaction.user?.firstName} {selectedTransaction.user?.lastName}</p>
                <p className="text-slate-500 text-sm">{selectedTransaction.user?.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Amount</p>
                  <p className="text-white">{selectedTransaction.amount} {selectedTransaction.currency}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Net Amount</p>
                  <p className="text-white">{selectedTransaction.netAmount} {selectedTransaction.currency}</p>
                </div>
              </div>

              {selectedTransaction.deposit?.walletAddress && (
                <div>
                  <p className="text-sm text-slate-400">Deposit Address</p>
                  <p className="text-white font-mono text-sm">{selectedTransaction.deposit.walletAddress}</p>
                </div>
              )}

              {selectedTransaction.withdrawal?.walletAddress && (
                <div>
                  <p className="text-sm text-slate-400">Withdrawal Address</p>
                  <p className="text-white font-mono text-sm">{selectedTransaction.withdrawal.walletAddress}</p>
                </div>
              )}

              {selectedTransaction.description && (
                <div>
                  <p className="text-sm text-slate-400">Description</p>
                  <p className="text-white">{selectedTransaction.description}</p>
                </div>
              )}

              {/* Action Buttons for Pending Transactions */}
              {selectedTransaction.status === 'pending' && (
                <div className="space-y-3 pt-4 border-t border-slate-700/50">
                  <p className="text-sm text-slate-400">Actions</p>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusUpdate(selectedTransaction.id, 'completed')}
                      disabled={actionLoading}
                      className="btn btn-success flex-1"
                    >
                      {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaCheck /> Approve</>}
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(selectedTransaction.id, 'rejected')}
                      disabled={actionLoading}
                      className="btn btn-danger flex-1"
                    >
                      {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaTimes /> Reject</>}
                    </button>
                  </div>
                  
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Rejection reason (optional)"
                    className="input"
                    rows="2"
                  />
                </div>
              )}

              <button
                onClick={() => setShowModal(false)}
                className="btn btn-ghost w-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTransactions;
