import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { FaEnvelope, FaArrowLeft, FaSpinner, FaCheckCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authAPI.forgotPassword({ email });
      setSubmitted(true);
      toast.success('Password reset instructions sent to your email');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to send reset email';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <FaCheckCircle className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Check Your Email</h2>
        <p className="text-slate-400 mb-6">
          We've sent password reset instructions to <strong className="text-white">{email}</strong>
        </p>
        <p className="text-slate-500 text-sm mb-6">
          If you don't see the email, check your spam folder or try again.
        </p>
        <Link
          to="/login"
          className="btn btn-primary inline-flex"
        >
          <FaArrowLeft className="mr-2" />
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/login"
        className="inline-flex items-center text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to Login
      </Link>

      <h2 className="text-2xl font-bold text-white mb-2">Forgot Password?</h2>
      <p className="text-slate-400 mb-6">
        Enter your email address and we'll send you instructions to reset your password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Email Address
          </label>
          <div className="relative">
            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="Enter your email"
              className={`input pl-12 ${error ? 'input-error' : ''}`}
            />
          </div>
          {error && (
            <p className="mt-1 text-sm text-red-400">{error}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <FaSpinner className="animate-spin" />
              Sending...
            </>
          ) : (
            'Send Reset Instructions'
          )}
        </button>
      </form>
    </div>
  );
};

export default ForgotPassword;
