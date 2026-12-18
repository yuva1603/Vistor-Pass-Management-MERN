import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL
});

// Automatically inject JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Session expired or invalid: clear it and go back to the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  },
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getCurrentUser: () => api.get('/auth/me')
};

// Receptionist API
export const receptionistAPI = {
  getDashboard: () => api.get('/receptionist/dashboard'),
  registerVisitor: (data) => api.post('/receptionist/register-visitor', data),
  checkInVisitor: (visitorRequestId) => api.post('/receptionist/check-in', { visitorRequestId }),
  checkOutVisitor: (visitorRequestId) => api.post('/receptionist/check-out', { visitorRequestId }),
  getVisitorHistory: (params) => api.get('/receptionist/visitor-history', { params }),
  getPendingToday: () => api.get('/receptionist/pending-today')
};

// Employee API
export const employeeAPI = {
  getDashboardStats: () => api.get('/employee/dashboard-stats'),
  getPendingRequests: () => api.get('/employee/pending-requests'),
  getAllRequests: () => api.get('/employee/all-requests'),
  approveRequest: (visitorRequestId, remarks) => api.post('/employee/approve-request', { visitorRequestId, remarks }),
  rejectRequest: (visitorRequestId, remarks) => api.post('/employee/reject-request', { visitorRequestId, remarks })
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/create-user', data),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getEmployees: () => api.get('/admin/employees'),
  createEmployee: (data) => api.post('/admin/create-employee', data),
  getVisitorReports: (params) => api.get('/admin/visitor-reports', { params }),
  getActivityHistory: () => api.get('/admin/activity-history')
};

// Reports API
export const reportsAPI = {
  getTodayReport: () => api.get('/reports/today'),
  getThisWeekReport: () => api.get('/reports/this-week'),
  getCustomRangeReport: (startDate, endDate) => api.post('/reports/custom-range', { startDate, endDate }),
  searchVisitors: (params) => api.get('/reports/search', { params })
};

export default api;
