import React, { useEffect, useState } from 'react';
import { transactionAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaArrowDown,
  FaArrowUp,
  FaChartLine,
  FaUsers,
  FaGift,
  FaFilter,
  FaSearch,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchTransactions();
  }, [filter, page]);

  const fetchTransactions = async () => {
    try {
      const params = { page, limit: 10 };
      if (filter !== 'all') {
        params.type = filter;
      }
      const response = await transactionAPI.getTransactions(params);
      setTransactions(response.data.data.transactions);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return { icon: FaArrowDown, color: 'text-green-400', bg: 'bg-green-500/20' };
      case 'withdrawal': return { icon: FaArrowUp, color: 'text-red-400', bg: 'bg-red-500/20' };
      case 'profit': return { icon: FaChartLine, color: 'text-blue-400', bg: 'bg-blue-500/20' };
      case 'referral': return { icon: FaUsers, color: 'text-purple-400', bg: 'bg-purple-500/20' };
      case 'bonus': return { icon: FaGift, color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
      default: return { icon: FaChartLine, color: 'text-slate-400', bg: 'bg-slate-500/20' };
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      failed: 'bg-red-500/20 text-red-400 border-red-500/30',
      cancelled: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    };
    return colors[status] || colors.pending;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-slate-400">View your transaction history</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'deposit', 'withdrawal', 'profit'].map((type) => (
          <button
            key={type}
            onClick={() => {
              setFilter(type);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-all ${
              filter === type
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      <div className="card">
        {transactions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaFilter className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No Transactions Found</h3>
            <p className="text-slate-400">
              {filter === 'all' 
                ? "You haven't made any transactions yet."
                : `No ${filter} transactions found.`}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Reference</th>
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
                            <div>
                              <p className="font-medium text-white capitalize">{tx.type}</p>
                              <p className="text-sm text-slate-500">{tx.currency}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <p className={`font-medium ${
                            tx.type === 'deposit' || tx.type === 'profit' || tx.type === 'bonus' || tx.type === 'referral'
                              ? 'text-green-400'
                              : tx.type === 'withdrawal'
                              ? 'text-red-400'
                              : 'text-white'
                          }`}>
                            {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount} {tx.currency}
                          </p>
                          {tx.fees?.amount > 0 && (
                            <p className="text-xs text-slate-500">
                              Fee: {tx.fees.amount} {tx.currency}
                            </p>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(tx.status)}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td className="text-slate-400">
                          {formatDate(tx.createdAt)}
                        </td>
                        <td>
                          <span className="font-mono text-sm text-slate-500">
                            {tx.transactionRef}
                          </span>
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
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FaChevronLeft />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                    disabled={page === pagination.pages}
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FaChevronRight />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Transactions;
