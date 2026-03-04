import React, { useEffect, useState } from 'react';
import { userAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaUsers,
  FaCopy,
  FaCheck,
  FaGift,
  FaDollarSign,
  FaUserPlus,
  FaShareAlt
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Referrals = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    try {
      const response = await userAPI.getReferrals();
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching referrals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const referralLink = `${window.location.origin}/register?ref=${data?.referralCode}`;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Referral link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <Loading />;
  }

  const referralLink = `${window.location.origin}/register?ref=${data?.referralCode}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Referral Program</h1>
        <p className="text-slate-400">Invite friends and earn commissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <FaUsers className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Referrals</p>
              <p className="text-3xl font-bold text-white">{data?.referralCount || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center">
              <FaDollarSign className="w-7 h-7 text-green-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Earnings</p>
              <p className="text-3xl font-bold text-green-400">
                ${data?.referralEarnings?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <FaGift className="w-7 h-7 text-purple-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Commission Rate</p>
              <p className="text-3xl font-bold text-purple-400">5%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Referral Link */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <FaShareAlt className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Your Referral Link</h2>
            <p className="text-slate-400 text-sm">Share this link with your friends</p>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 p-3 bg-slate-800 rounded-lg font-mono text-sm text-white break-all">
            {referralLink}
          </div>
          <button
            onClick={handleCopy}
            className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
          >
            {copied ? <FaCheck /> : <FaCopy />}
          </button>
        </div>

        <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <h3 className="font-medium text-blue-400 mb-2">How it works</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">1.</span>
              Share your referral link with friends
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">2.</span>
              They sign up and make an investment
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">3.</span>
              You earn 5% commission on their investment
            </li>
          </ul>
        </div>
      </div>

      {/* Referrals List */}
      <div className="card">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-lg font-semibold text-white">Your Referrals</h2>
        </div>

        {data?.referrals?.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaUserPlus className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No Referrals Yet</h3>
            <p className="text-slate-400 mb-4">
              Start sharing your referral link to earn commissions
            </p>
            <button
              onClick={handleCopy}
              className="btn btn-primary"
            >
              <FaCopy className="w-4 h-4" />
              Copy Referral Link
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Joined Date</th>
                  <th>Commission Earned</th>
                </tr>
              </thead>
              <tbody>
                {data.referrals.map((referral, index) => (
                  <tr key={index}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {referral.user?.firstName?.[0]}{referral.user?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            {referral.user?.firstName} {referral.user?.lastName}
                          </p>
                          <p className="text-sm text-slate-500">{referral.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-slate-400">
                      {new Date(referral.joinedAt).toLocaleDateString()}
                    </td>
                    <td className="text-green-400 font-medium">
                      +${referral.commissionEarned?.toFixed(2) || '0.00'}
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

export default Referrals;
