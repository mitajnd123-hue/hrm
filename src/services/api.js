import axios from 'axios';

// API Base URL - Update this for production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('isLogin');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================
export const authAPI = {
  // Register new user
  register: (data) => api.post('/auth/register', data),
  
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Get current user
  getMe: () => api.get('/auth/me'),
  
  // Forgot password - request reset link
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  
  // Reset password with token
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword })
};

// ==================== EMPLOYEES API ====================
export const employeesAPI = {
  // Get all employees
  getAll: () => api.get('/employees'),
  
  // Get single employee by ID
  getById: (id) => api.get(`/employees/${id}`),
  
  // Create new employee
  create: (data) => api.post('/employees', data),
  
  // Update employee
  update: (id, data) => api.put(`/employees/${id}`, data),
  
  // Delete employee
  delete: (id) => api.delete(`/employees/${id}`)
};

// ==================== ATTENDANCE API ====================
export const attendanceAPI = {
  // Get all attendance records
  getAll: () => api.get('/attendance'),
  
  // Get attendance by specific date
  getByDate: (date) => api.get(`/attendance/${date}`),
  
  // Mark attendance
  mark: (data) => api.post('/attendance/mark', data),
  
  // Get employee attendance
  getEmployeeAttendance: (employeeId) => api.get(`/attendance/employee/${employeeId}`),
  
  // 🔥 AUTO UNPAID LEAVE SYSTEM
  // Automatically marks absent employees as unpaid leave if no leave request exists
  autoMarkUnpaidLeave: (date) => api.post('/attendance/auto-unpaid-leave', { date })
};

// ==================== LEAVE API ====================
export const leaveAPI = {
  // Get all leave applications
  getAll: () => api.get('/leaves'),
  
  // Apply for leave
  apply: (data) => api.post('/leaves', data),
  
  // Update leave status (Approve/Reject)
  updateStatus: (id, status) => api.put(`/leaves/${id}/status`, { status }),
  
  // Delete leave application
  delete: (id) => api.delete(`/leaves/${id}`),
  
  // Get leave balance for specific employee
  getBalance: (employeeId) => api.get(`/leave/balance/${employeeId}`),
  
  // Get all leave balances
  getAllBalances: () => api.get('/leave/balances')
};

// ==================== REVIEWS API ====================
export const reviewsAPI = {
  // Get all reviews
  getAll: () => api.get('/reviews'),
  
  // Add new review
  add: (data) => api.post('/reviews', data),
  
  // Delete review
  delete: (id) => api.delete(`/reviews/${id}`),
  
  // Get reviews for specific employee
  getByEmployee: (employeeId) => api.get(`/reviews/employee/${employeeId}`)
};

// Export default api instance for custom requests
export default api;
