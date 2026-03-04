import React, { useEffect, useState } from 'react';
import { transactionAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaBitcoin,
  FaEthereum,
  FaDollarSign,
  FaCopy,
  FaCheck,
  FaQrcode,
  FaInfoCircle,
  FaSpinner
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Deposit = () => {
  const [addresses, setAddresses] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedCrypto, setSelectedCrypto] = useState('USDT');
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const response = await transactionAPI.getDepositAddresses();
      setAddresses(response.data.data.addresses);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Address copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setSubmitting(true);
    try {
      await transactionAPI.createDeposit({
        amount: parseFloat(amount),
        currency: selectedCrypto,
        cryptoType: selectedCrypto,
        txHash: txHash || undefined
      });
      toast.success('Deposit request submitted successfully');
      setAmount('');
      setTxHash('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit deposit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  const cryptoOptions = [
    { id: 'BTC', name: 'Bitcoin', icon: FaBitcoin, color: '#F7931A' },
    { id: 'ETH', name: 'Ethereum', icon: FaEthereum, color: '#627EEA' },
    { id: 'USDT', name: 'Tether', icon: FaDollarSign, color: '#26A17B' },
  ];

  const selectedAddress = addresses[selectedCrypto]?.address;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Deposit Funds</h1>
        <p className="text-slate-400">Add funds to your account to start investing</p>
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

      {/* Deposit Address */}
      {selectedAddress && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Deposit Address</h2>
          
          <div className="flex flex-col items-center">
            {/* QR Code Placeholder */}
            <div className="w-48 h-48 bg-white rounded-xl flex items-center justify-center mb-4">
              <FaQrcode className="w-32 h-32 text-slate-900" />
            </div>

            {/* Address */}
            <div className="w-full">
              <label className="block text-sm text-slate-400 mb-2">
                Send {selectedCrypto} to this address
              </label>
              <div className="flex gap-2">
                <div className="flex-1 p-3 bg-slate-800 rounded-lg font-mono text-sm text-white break-all">
                  {selectedAddress}
                </div>
                <button
                  onClick={() => handleCopy(selectedAddress)}
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
                >
                  {copied ? <FaCheck /> : <FaCopy />}
                </button>
              </div>
            </div>

            {/* Network Info */}
            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg w-full">
              <div className="flex items-start gap-2">
                <FaInfoCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="text-yellow-400 font-medium mb-1">Important</p>
                  <p className="text-slate-400">
                    Only send {selectedCrypto} on the {addresses[selectedCrypto]?.network} network.
                    Sending any other asset may result in permanent loss.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deposit Form */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Submit Deposit</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Amount ({selectedCrypto})
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Enter amount in ${selectedCrypto}`}
              className="input"
              step="0.00000001"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Transaction Hash (Optional)
            </label>
            <input
              type="text"
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="Enter transaction hash if available"
              className="input"
            />
            <p className="mt-1 text-xs text-slate-500">
              Providing the transaction hash will speed up the verification process.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !amount}
            className="btn btn-success w-full disabled:opacity-50"
          >
            {submitting ? (
              <>
                <FaSpinner className="animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Deposit Request'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Deposit;
