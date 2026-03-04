import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { transactionAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaBitcoin,
  FaEthereum,
  FaDollarSign,
  FaWallet,
  FaArrowUp,
  FaSpinner,
  FaInfoCircle,
  FaExclamationTriangle
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Withdraw = () => {
  const { user } = useAuth();
  const [selectedCrypto, setSelectedCrypto] = useState('USDT');
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cryptoOptions = [
    { id: 'BTC', name: 'Bitcoin', icon: FaBitcoin, color: '#F7931A', minAmount: 0.001 },
    { id: 'ETH', name: 'Ethereum', icon: FaEthereum, color: '#627EEA', minAmount: 0.01 },
    { id: 'USDT', name: 'Tether', icon: FaDollarSign, color: '#26A17B', minAmount: 10 },
  ];

  const selectedOption = cryptoOptions.find(c => c.id === selectedCrypto);
  const availableBalance = user?.balance?.availableBalance || 0;
  const fee = 1; // 1% fee
  const feeAmount = amount ? (parseFloat(amount) * fee / 100) : 0;
  const netAmount = amount ? (parseFloat(amount) - feeAmount) : 0;

  const validateWalletAddress =(address, crypto) => {
    const patterns = {
      BTC: /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,39}$/,
      ETH: /^0x[a-fA-F0-9]{40}$/,
      USDT: /^0x[a-fA-F0-9]{40}$/, //if ERC20
      TRX: /^T[a-zA-Z0-9]{33}$/,
    };

    const regex = patterns[crypto];

    if (!regex) return true;
    return regex.test(address);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) > availableBalance) {
      toast.error('Insufficient balance');
      return;
    }

    if (parseFloat(amount) < selectedOption.minAmount) {
      toast.error(`Minimum withdrawal amount is ${selectedOption.minAmount} ${selectedCrypto}`);
      return;
    }

    if (!walletAddress.trim()) {
      toast.error('Please enter a wallet address');
      return;
    }

    setSubmitting(true);
    try {
      if (!validateWalletAddress(walletAddress.trim(), selectedCrypto)){
        toast.error("Invalid wallet address for selected crypto");
        return;
      }
      await transactionAPI.createWithdrawal({
        amount: parseFloat(amount),
        currency: selectedCrypto,
        walletAddress: walletAddress.trim(),
        cryptoType: selectedCrypto
      });
      toast.success('Withdrawal request submitted successfully');
      setAmount('');
      setWalletAddress('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit withdrawal');
    } finally {
      setSubmitting(false);
    }
    
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Withdraw Funds</h1>
        <p className="text-slate-400">Withdraw your earnings to your wallet</p>
      </div>

      {/* Balance Card */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center">
            <FaWallet className="w-7 h-7 text-green-400" />
          </div>
          <div>
            <p className="text-slate-400">Available Balance</p>
            <p className="text-3xl font-bold text-white">
              ${availableBalance.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Crypto Selection */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Select Cryptocurrency</h2>
        <div className="grid grid-cols-3 gap-4">
          {cryptoOptions.map((crypto) => (
            <button
              key={crypto.id}
              onClick={() => setSelectedCrypto(crypto.id)}
              className={`p-4 rounded-xl border-2 transition-all ${
                selectedCrypto === crypto.id
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              <crypto.icon
                className="w-8 h-8 mx-auto mb-2"
                style={{ color: crypto.color }}
              />
              <p className="text-white font-medium">{crypto.id}</p>
              <p className="text-slate-400 text-sm">{crypto.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Withdrawal Form */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Withdrawal Details</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Amount ({selectedCrypto})
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Min: ${selectedOption.minAmount} ${selectedCrypto}`}
              className="input"
              step="0.00000001"
              min={selectedOption.minAmount}
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-slate-500">
                Min: {selectedOption.minAmount} {selectedCrypto}
              </p>
              <button
                type="button"
                onClick={() => setAmount(availableBalance.toString())}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                Max
              </button>
            </div>
          </div>

          {/* Wallet Address */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Wallet Address
            </label>
            <input
              type="text"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder={`Enter your ${selectedCrypto} wallet address`}
              className="input"
            />
          </div>

          {/* Fee Summary */}
          {amount && parseFloat(amount) > 0 && (
            <div className="p-4 bg-slate-800/50 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Amount</span>
                <span className="text-white">{parseFloat(amount).toFixed(8)} {selectedCrypto}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Fee ({fee}%)</span>
                <span className="text-red-400">-{feeAmount.toFixed(8)} {selectedCrypto}</span>
              </div>
              <div className="border-t border-slate-700 pt-2 flex justify-between">
                <span className="text-slate-300 font-medium">You will receive</span>
                <span className="text-green-400 font-bold">{netAmount.toFixed(8)} {selectedCrypto}</span>
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <FaExclamationTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="text-yellow-400 font-medium mb-1">Important</p>
                <p className="text-slate-400">
                  Please double-check your wallet address. Transactions cannot be reversed once submitted.
                  Withdrawals are processed within 24-48 hours.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !amount || !walletAddress}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {submitting ? (
              <>
                <FaSpinner className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <FaArrowUp className="w-4 h-4" />
                Submit Withdrawal
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Withdraw;
