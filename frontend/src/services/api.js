import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.put(`/auth/reset-password/${token}`, data),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updateWallet: (data) => api.put('/users/wallet', data),
  getDashboard: () => api.get('/users/dashboard'),
  getNotifications: (params) => api.get('/users/notifications', { params }),
  markNotificationRead: (id) => api.put(`/users/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/users/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/users/notifications/${id}`),
  getReferrals: () => api.get('/users/referrals'),
  getStatistics: () => api.get('/users/statistics'),
};

// Investment API
export const investmentAPI = {
  getPlans: () => api.get('/investments/plans'),
  getPlan: (id) => api.get(`/investments/plans/${id}`),
  getPlanById: (id) => api.get(`/investments/plans/${id}`),
  createInvestment: (data) => api.post('/investments', data),
  getInvestments: (params) => api.get('/investments', { params }),
  getInvestment: (id) => api.get(`/investments/${id}`),
  withdrawInvestment: (id) => api.post(`/investments/${id}/withdraw`),
  reinvestProfits: (id, data) => api.post(`/investments/${id}/reinvest`, data),
  getStatistics: () => api.get('/investments/statistics'),
};

// Transaction API
export const transactionAPI = {
  createDeposit: (data) => api.post('/transactions/deposit', data),
  createWithdrawal: (data) => api.post('/transactions/withdrawal', data),
  getTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  cancelTransaction: (id) => api.put(`/transactions/${id}/cancel`),
  uploadPaymentProof: (id, data) => api.put(`/transactions/${id}/upload-proof`, data),
  getDepositAddresses: () => api.get('/transactions/deposit-addresses'),
  getStatistics: () => api.get('/transactions/statistics'),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateUserBalance: (id, data) => api.put(`/admin/users/${id}/balance`, data),
  
  // Plans
  getPlans: () => api.get('/admin/plans'),
  createPlan: (data) => api.post('/admin/plans', data),
  updatePlan: (id, data) => api.put(`/admin/plans/${id}`, data),
  deletePlan: (id) => api.delete(`/admin/plans/${id}`),
  
  // Transactions
  getTransactions: (params) => api.get('/admin/transactions', { params }),
  getPendingCount: () => api.get('/admin/transactions/pending-count'),
  updateTransactionStatus: (id, data) => api.put(`/admin/transactions/${id}/status`, data),
  
  // Investments
  getInvestments: (params) => api.get('/admin/investments', { params }),
  approveInvestment: (id) => api.put(`/admin/investments/${id}/approve`),
  
  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
};

export default api;
