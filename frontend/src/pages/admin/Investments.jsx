import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaBitcoin,
  FaCheck,
  FaEye,
  FaFilter,
  FaChevronLeft,
  FaChevronRight,
  FaSpinner,
  FaTimes
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminInvestments = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchInvestments();
  }, [filter, page]);

  const fetchInvestments = async () => {
    try {
      const params = { page, limit: 10 };
      if (filter !== 'all') params.status = filter;
      
      const response = await adminAPI.getInvestments(params);
      setInvestments(response.data.data.investments);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to load investments');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await adminAPI.approveInvestment(id);
      toast.success('Investment approved successfully');
      setShowModal(false);
      fetchInvestments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve investment');
    } finally {
      setActionLoading(false);
    }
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

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Investments</h1>
        <p className="text-slate-400">Manage user investments</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
          className="input w-48"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </div>

      {/* Investments Table */}
      <div className="card">
        {investments.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400">No investments found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Profit</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {investments.map((inv) => (
                    <tr key={inv.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                            <FaBitcoin className="w-5 h-5 text-blue-400" />
                          </div>
                          <div>
                            <p className="font-medium text-white">{inv.plan.name}</p>
                            <p className="text-sm text-slate-500">{inv.plan.dailyProfit}% daily</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <p className="font-medium text-white">{inv.user?.firstName} {inv.user?.lastName}</p>
                          <p className="text-sm text-slate-500">{inv.user?.email}</p>
                        </div>
                      </td>
                      <td className="font-medium text-white">
                        ${inv.amount.toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(inv.status)}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="text-green-400">
                        +${inv.totalProfit?.toFixed(2) || '0.00'}
                      </td>
                      <td className="text-slate-400">
                        {new Date(inv.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          {inv.status === 'pending' && (
                            <button
                              onClick={() => handleApprove(inv.id)}
                              disabled={actionLoading}
                              className="p-2 text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
                              title="Approve"
                            >
                              <FaCheck className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedInvestment(inv);
                              setShowModal(true);
                            }}
                            className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="View"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      {/* Investment Detail Modal */}
      {showModal && selectedInvestment && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg">
            <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Investment Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Plan</p>
                  <p className="text-white">{selectedInvestment.plan.name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Status</p>
                  <span className={`badge ${getStatusBadge(selectedInvestment.status)}`}>
                    {selectedInvestment.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-400">User</p>
                <p className="text-white">{selectedInvestment.user?.firstName} {selectedInvestment.user?.lastName}</p>
                <p className="text-slate-500 text-sm">{selectedInvestment.user?.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Amount</p>
                  <p className="text-white">${selectedInvestment.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Currency</p>
                  <p className="text-white">{selectedInvestment.currency}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Daily Profit</p>
                  <p className="text-white">{selectedInvestment.plan.dailyProfit}%</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Duration</p>
                  <p className="text-white">{selectedInvestment.plan.duration} days</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Total Profit</p>
                  <p className="text-green-400">${selectedInvestment.totalProfit?.toFixed(2) || '0.00'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Expected Return</p>
                  <p className="text-white">${selectedInvestment.expectedReturn?.total?.toFixed(2) || '0.00'}</p>
                </div>
              </div>

              {selectedInvestment.status === 'active' && (
                <div>
                  <p className="text-sm text-slate-400 mb-2">Progress</p>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                      style={{ width: `${selectedInvestment.progress?.percentageComplete || 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>{selectedInvestment.progress?.daysElapsed || 0} days elapsed</span>
                    <span>{selectedInvestment.progress?.daysRemaining || 0} days remaining</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Start Date</p>
                  <p className="text-white">
                    {selectedInvestment.startDate 
                      ? new Date(selectedInvestment.startDate).toLocaleDateString() 
                      : 'Not started'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">End Date</p>
                  <p className="text-white">
                    {selectedInvestment.endDate 
                      ? new Date(selectedInvestment.endDate).toLocaleDateString() 
                      : 'Not set'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="btn btn-ghost w-full mt-4"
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

export default AdminInvestments;
