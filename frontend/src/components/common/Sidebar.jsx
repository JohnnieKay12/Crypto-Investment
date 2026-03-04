import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaHome,
  FaChartLine,
  FaWallet,
  FaExchangeAlt,
  FaUser,
  FaUsers,
  FaBell,
  FaSignOutAlt,
  FaBitcoin,
  FaArrowUp,
  FaArrowDown,
  FaCog
} from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: FaHome, label: 'Dashboard' },
    { path: '/investments/plans', icon: FaChartLine, label: 'Investment Plans' },
    { path: '/investments', icon: FaBitcoin, label: 'My Investments' },
    { path: '/deposit', icon: FaArrowDown, label: 'Deposit' },
    { path: '/withdraw', icon: FaArrowUp, label: 'Withdraw' },
    { path: '/transactions', icon: FaExchangeAlt, label: 'Transactions' },
    { path: '/referrals', icon: FaUsers, label: 'Referrals' },
    { path: '/notifications', icon: FaBell, label: 'Notifications' },
    { path: '/profile', icon: FaUser, label: 'Profile' },
  ];

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-40 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <NavLink to="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <FaBitcoin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Crypto<span className="text-blue-400">Invest</span></h1>
          </div>
        </NavLink>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 p-3 bg-slate-800/50 rounded-lg">
          <p className="text-xs text-slate-400">Available Balance</p>
          <p className="text-lg font-bold text-green-400">
            ${user?.balance?.availableBalance?.toLocaleString() || '0.00'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Admin Link */}
        {isAdmin() && (
          <div className="mt-6 px-3">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Administration
            </p>
            <NavLink
              to="/admin"
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                location.pathname.startsWith('/admin')
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FaCog className="w-5 h-5" />
              <span className="font-medium">Admin Panel</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200"
        >
          <FaSignOutAlt className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
