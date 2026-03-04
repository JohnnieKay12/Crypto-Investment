import React from 'react';
import { FaSpinner, FaBitcoin } from 'react-icons/fa';

const Loading = ({ fullScreen = false, size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    xl: 'text-lg'
  };

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
          <FaBitcoin className={`${sizeClasses.xl} text-blue-500 animate-bounce relative z-10`} />
        </div>
        <p className={`mt-4 ${textSizes.lg} text-slate-400 animate-pulse`}>{text}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <FaSpinner className={`${sizeClasses[size]} text-blue-500 animate-spin`} />
      {text && <p className={`mt-2 ${textSizes[size]} text-slate-400`}>{text}</p>}
    </div>
  );
};

export default Loading;
