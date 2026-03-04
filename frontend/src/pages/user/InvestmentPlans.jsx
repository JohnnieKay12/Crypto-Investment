import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { investmentAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaCheck,
  FaArrowRight,
  FaBitcoin,
  FaInfoCircle
} from 'react-icons/fa';
import axios from 'axios';

const InvestmentPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await investmentAPI.getPlans();
      setPlans(response.data.data.plans);
    } catch (error) {
      console.error('Error fetching plans:', error);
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
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleCreateInvestment = async (planId, amount) => {
    console.log("Sending to backend:", { planId, amount });
  
    try {
      const response = await investmentAPI.createInvestment({
        planId,
        amount
      });
      console.log("Created:", response.data);

      // Redirect here
      navigate("/investments");
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Investment Plans</h1>
        <p className="text-slate-400">Choose a plan that fits your investment goals</p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <div
            key={plan._id}
            className="card card-hover relative overflow-hidden group"
            style={{ borderColor: plan.color }}
          >
            {/* Popular Badge */}
            {plan.type === 'premium' && (
              <div className="absolute top-4 right-4">
                <span className="badge badge-warning">Popular</span>
              </div>
            )}

            {/* Plan Header */}
            <div className="p-6 border-b border-slate-700/50" style={{ backgroundColor: `${plan.color}15` }}>
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: plan.color }}
              >
                <FaBitcoin className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-slate-400 text-sm">{plan.description}</p>
            </div>

            {/* Plan Details */}
            <div className="p-6 space-y-4">
              {/* ROI */}
              <div className="text-center py-4 border-b border-slate-700/50">
                <p className="text-4xl font-bold" style={{ color: plan.color }}>
                  {plan.dailyProfit}%
                </p>
                <p className="text-slate-400 text-sm">Daily Profit</p>
              </div>

              {/* Investment Range */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Min Investment</span>
                  <span className="text-white font-medium">{formatCurrency(plan.minAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Max Investment</span>
                  <span className="text-white font-medium">{formatCurrency(plan.maxAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Duration</span>
                  <span className="text-white font-medium">{plan.formattedDuration}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total ROI</span>
                  <span className="text-green-400 font-medium">{plan.totalReturnPercentage}%</span>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-2 pt-4 border-t border-slate-700/50">
                {plan.features.slice(0, 4).map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <FaCheck className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span className="text-slate-300">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              {/* <Link
                to={`/investments/${plan.id}`}
                className="btn w-full mt-4 group-hover:shadow-lg transition-all"
                style={{
                  backgroundColor: plan.color,
                  color: 'white'
                }}
              >
                Invest Now
                <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link> */}

              <button
                onClick={() => handleCreateInvestment(plan.id, plan.minAmount)}
                className="btn w-full mt-4 group-hover:shadow-lg transition-all"
                style={{
                  backgroundColor: plan.color,
                  color: "white"
                }}
              >
                Invest Now
                <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <FaInfoCircle className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">How It Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="p-4 bg-slate-800/50 rounded-lg">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <h4 className="font-medium text-white mb-1">Choose a Plan</h4>
                <p className="text-sm text-slate-400">Select an investment plan that matches your goals and budget.</p>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-lg">
                <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <h4 className="font-medium text-white mb-1">Make Deposit</h4>
                <p className="text-sm text-slate-400">Fund your account using cryptocurrency or other payment methods.</p>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <h4 className="font-medium text-white mb-1">Earn Daily Profits</h4>
                <p className="text-sm text-slate-400">Watch your investment grow with daily profits credited automatically.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentPlans;
