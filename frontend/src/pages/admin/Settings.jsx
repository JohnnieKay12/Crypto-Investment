import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import {
  FaSave,
  FaSpinner,
  FaCog,
  FaWallet,
  FaToggleOn,
  FaPercentage
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await adminAPI.getSettings();
      setSettings(response.data.data.settings);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminAPI.updateSettings(settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (path, value) => {
    const keys = path.split('.');
    const newSettings = { ...settings };
    let current = newSettings;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setSettings(newSettings);
  };

  if (loading) {
    return <Loading />;
  }

  const tabs = [
    { id: 'general', label: 'General', icon: FaCog },
    { id: 'wallets', label: 'Wallet Addresses', icon: FaWallet },
    { id: 'fees', label: 'Fees & Limits', icon: FaPercentage },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-slate-400">Configure platform settings</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? (
            <><FaSpinner className="animate-spin" /> Saving...</>
          ) : (
            <><FaSave /> Save Changes</>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-white">Platform Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Platform Name
              </label>
              <input
                type="text"
                value={settings?.platform?.name || ''}
                onChange={(e) => updateSetting('platform.name', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Contact Email
              </label>
              <input
                type="email"
                value={settings?.platform?.contactEmail || ''}
                onChange={(e) => updateSetting('platform.contactEmail', e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description
            </label>
            <textarea
              value={settings?.platform?.description || ''}
              onChange={(e) => updateSetting('platform.description', e.target.value)}
              className="input"
              rows="2"
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-white">Features</h3>
            
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div>
                <p className="text-white">Registration</p>
                <p className="text-sm text-slate-400">Allow new user registrations</p>
              </div>
              <button
                onClick={() => updateSetting('registration.enabled', !settings?.registration?.enabled)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  settings?.registration?.enabled ? 'bg-green-500' : 'bg-slate-600'
                }`}
              >
                <span className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  settings?.registration?.enabled ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div>
                <p className="text-white">Deposits</p>
                <p className="text-sm text-slate-400">Allow user deposits</p>
              </div>
              <button
                onClick={() => updateSetting('deposit.enabled', !settings?.deposit?.enabled)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  settings?.deposit?.enabled ? 'bg-green-500' : 'bg-slate-600'
                }`}
              >
                <span className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  settings?.deposit?.enabled ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div>
                <p className="text-white">Withdrawals</p>
                <p className="text-sm text-slate-400">Allow user withdrawals</p>
              </div>
              <button
                onClick={() => updateSetting('withdrawal.enabled', !settings?.withdrawal?.enabled)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  settings?.withdrawal?.enabled ? 'bg-green-500' : 'bg-slate-600'
                }`}
              >
                <span className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  settings?.withdrawal?.enabled ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div>
                <p className="text-white">Investments</p>
                <p className="text-sm text-slate-400">Allow new investments</p>
              </div>
              <button
                onClick={() => updateSetting('investment.enabled', !settings?.investment?.enabled)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  settings?.investment?.enabled ? 'bg-green-500' : 'bg-slate-600'
                }`}
              >
                <span className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  settings?.investment?.enabled ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wallet Addresses */}
      {activeTab === 'wallets' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-white">Deposit Wallet Addresses</h2>
          <p className="text-slate-400">These addresses will be shown to users for deposits</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Bitcoin (BTC) Address
              </label>
              <input
                type="text"
                value={settings?.wallets?.BTC?.address || ''}
                onChange={(e) => updateSetting('wallets.BTC.address', e.target.value)}
                placeholder="Enter BTC address"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Ethereum (ETH) Address
              </label>
              <input
                type="text"
                value={settings?.wallets?.ETH?.address || ''}
                onChange={(e) => updateSetting('wallets.ETH.address', e.target.value)}
                placeholder="Enter ETH address"
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Tether (USDT) Address
              </label>
              <input
                type="text"
                value={settings?.wallets?.USDT?.address || ''}
                onChange={(e) => updateSetting('wallets.USDT.address', e.target.value)}
                placeholder="Enter USDT address"
                className="input"
              />
            </div>
          </div>
        </div>
      )}

      {/* Fees & Limits */}
      {activeTab === 'fees' && (
        <div className="card p-6 space-y-6">
          <h2 className="text-lg font-semibold text-white">Withdrawal Fees</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Withdrawal Fee (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={settings?.withdrawal?.fee?.percentage || 0}
                onChange={(e) => updateSetting('withdrawal.fee.percentage', parseFloat(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Daily Withdrawal Limit ($)
              </label>
              <input
                type="number"
                value={settings?.withdrawal?.dailyLimit || 0}
                onChange={(e) => updateSetting('withdrawal.dailyLimit', parseFloat(e.target.value))}
                className="input"
              />
            </div>
          </div>

          <h2 className="text-lg font-semibold text-white pt-4 border-t border-slate-700/50">Deposit Limits</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Minimum Deposit (USDT)
              </label>
              <input
                type="number"
                value={settings?.deposit?.minAmount?.USDT || 0}
                onChange={(e) => updateSetting('deposit.minAmount.USDT', parseFloat(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Maximum Deposit (USDT)
              </label>
              <input
                type="number"
                value={settings?.deposit?.maxAmount?.USDT || 0}
                onChange={(e) => updateSetting('deposit.maxAmount.USDT', parseFloat(e.target.value))}
                className="input"
              />
            </div>
          </div>

          <h2 className="text-lg font-semibold text-white pt-4 border-t border-slate-700/50">Investment Limits</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Minimum Investment ($)
              </label>
              <input
                type="number"
                value={settings?.investment?.minAmount || 0}
                onChange={(e) => updateSetting('investment.minAmount', parseFloat(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Maximum Investment ($)
              </label>
              <input
                type="number"
                value={settings?.investment?.maxAmount || 0}
                onChange={(e) => updateSetting('investment.maxAmount', parseFloat(e.target.value))}
                className="input"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
