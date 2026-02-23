// 🧠 Smart Logic & Utility Functions for HRM System

// ==================== DATE & TIME UTILITIES ====================

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

export const getTimeAgo = (timestamp) => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} mins ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(past);
};

export const getDaysDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
};

// ==================== SALARY CALCULATIONS ====================

export const calculateSalary = (baseSalary, options = {}) => {
  const {
    hraPercent = 40,
    daPercent = 20,
    pfPercent = 12,
    taxPercent = 10,
    bonus = 0,
    deductions = 0
  } = options;

  const hra = (baseSalary * hraPercent) / 100;
  const da = (baseSalary * daPercent) / 100;
  const grossSalary = baseSalary + hra + da + bonus;
  const pf = (baseSalary * pfPercent) / 100;
  const tax = (grossSalary * taxPercent) / 100;
  const totalDeductions = pf + tax + deductions;
  const netSalary = grossSalary - totalDeductions;

  return {
    baseSalary,
    hra,
    da,
    bonus,
    grossSalary,
    pf,
    tax,
    otherDeductions: deductions,
    totalDeductions,
    netSalary
  };
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatCurrencyCompact = (amount) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
};

// ==================== ATTENDANCE LOGIC ====================

export const checkAttendanceStatus = (checkInTime) => {
  if (!checkInTime) return 'Absent';
  
  const time = new Date(`2000-01-01 ${checkInTime}`);
  const cutoff = new Date('2000-01-01 09:30:00');
  
  return time > cutoff ? 'Late' : 'Present';
};

export const calculateWorkingHours = (checkInTime, checkOutTime) => {
  if (!checkInTime || !checkOutTime) return 0;
  
  const checkIn = new Date(`2000-01-01 ${checkInTime}`);
  const checkOut = new Date(`2000-01-01 ${checkOutTime}`);
  const diffMs = checkOut - checkIn;
  const hours = diffMs / (1000 * 60 * 60);
  
  return Math.max(0, hours).toFixed(2);
};

export const getAttendancePercentage = (attendanceRecords, employeeId) => {
  const empRecords = attendanceRecords.filter(a => a.employeeId === employeeId);
  if (empRecords.length === 0) return 0;
  
  const presentDays = empRecords.filter(a => a.status !== 'Absent').length;
  return Math.round((presentDays / empRecords.length) * 100);
};

export const isHoliday = (date, holidays) => {
  const dateStr = new Date(date).toISOString().split('T')[0];
  return holidays.some(h => h.date === dateStr);
};

export const isWeekend = (date) => {
  const day = new Date(date).getDay();
  return day === 0 || day === 6; // Sunday or Saturday
};

// ==================== LEAVE BALANCE LOGIC ====================

export const calculateLeaveBalance = (initialLeaves, usedLeaves) => {
  return Math.max(0, initialLeaves - usedLeaves);
};

export const canApplyLeave = (leaveBalance, requestedDays, leaveType) => {
  if (leaveType === 'Paid' && leaveBalance.paid < requestedDays) {
    return { allowed: false, reason: 'Insufficient paid leave balance' };
  }
  if (leaveType === 'Unpaid' && leaveBalance.unpaid < requestedDays) {
    return { allowed: false, reason: 'Insufficient unpaid leave balance' };
  }
  return { allowed: true };
};

export const getLeaveStatus = (leave) => {
  if (leave.status === 'Approved') {
    const today = new Date();
    const startDate = new Date(leave.startDate);
    const endDate = new Date(leave.endDate);
    
    if (today < startDate) return 'Upcoming';
    if (today > endDate) return 'Completed';
    return 'Active';
  }
  return leave.status;
};

// ==================== PERFORMANCE METRICS ====================

export const calculatePerformanceScore = (metrics) => {
  const {
    attendancePercent = 0,
    taskCompletionRate = 0,
    punctualityScore = 0,
    leaveBalance = 0
  } = metrics;

  const weights = {
    attendance: 0.4,
    taskCompletion: 0.3,
    punctuality: 0.2,
    leaveManagement: 0.1
  };

  const score = (
    (attendancePercent * weights.attendance) +
    (taskCompletionRate * weights.taskCompletion) +
    (punctualityScore * weights.punctuality) +
    (leaveBalance * weights.leaveManagement)
  );

  return Math.min(100, Math.round(score));
};

export const getPerformanceRating = (score) => {
  if (score >= 90) return { rating: 'Excellent', color: '#10b981', emoji: '🌟' };
  if (score >= 75) return { rating: 'Good', color: '#3b82f6', emoji: '👍' };
  if (score >= 60) return { rating: 'Average', color: '#f59e0b', emoji: '⚡' };
  return { rating: 'Needs Improvement', color: '#ef4444', emoji: '📈' };
};

// ==================== NOTIFICATIONS & ALERTS ====================

export const generateNotifications = (data) => {
  const notifications = [];
  const today = new Date();

  // Upcoming birthdays (within 7 days)
  data.employees?.forEach(emp => {
    if (emp.dateOfBirth) {
      const birthday = new Date(emp.dateOfBirth);
      birthday.setFullYear(today.getFullYear());
      const daysUntil = Math.ceil((birthday - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntil >= 0 && daysUntil <= 7) {
        notifications.push({
          type: 'birthday',
          priority: 'low',
          message: `${emp.name}'s birthday ${daysUntil === 0 ? 'today' : `in ${daysUntil} days`}`,
          icon: '🎂',
          employeeId: emp.id
        });
      }
    }
  });

  // Pending leave approvals
  const pendingLeaves = data.leaves?.filter(l => l.status === 'Pending').length || 0;
  if (pendingLeaves > 0) {
    notifications.push({
      type: 'leave',
      priority: 'high',
      message: `${pendingLeaves} leave ${pendingLeaves === 1 ? 'request' : 'requests'} pending approval`,
      icon: '📋',
      count: pendingLeaves
    });
  }

  // Salary processing reminders
  const currentMonth = today.getMonth();
  const processedThisMonth = data.salaries?.filter(s => {
    const salaryDate = new Date(s.generatedOn);
    return salaryDate.getMonth() === currentMonth;
  }).length || 0;

  if (processedThisMonth < data.employees?.length) {
    notifications.push({
      type: 'salary',
      priority: 'high',
      message: `${data.employees.length - processedThisMonth} salary slips pending for this month`,
      icon: '💰'
    });
  }

  return notifications.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
};

// ==================== VALIDATION UTILITIES ====================

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePhone = (phone) => {
  const regex = /^[+]?[\d\s-()]{10,}$/;
  return regex.test(phone);
};

export const validateDate = (date) => {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d);
};

export const validateSalary = (salary) => {
  return !isNaN(salary) && salary > 0;
};

// ==================== DATA EXPORT UTILITIES ====================

export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
};

// ==================== CHART DATA PROCESSORS ====================

export const getAttendanceTrendData = (attendanceRecords, days = 7) => {
  const today = new Date();
  const labels = [];
  const presentData = [];
  const lateData = [];
  const absentData = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    labels.push(date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }));
    
    const dayRecords = attendanceRecords.filter(a => a.date === dateStr);
    presentData.push(dayRecords.filter(a => a.status === 'Present').length);
    lateData.push(dayRecords.filter(a => a.status === 'Late').length);
    absentData.push(dayRecords.filter(a => a.status === 'Absent').length);
  }

  return { labels, presentData, lateData, absentData };
};

export const getDepartmentDistribution = (employees) => {
  const distribution = {};
  employees.forEach(emp => {
    const dept = emp.department || 'Unassigned';
    distribution[dept] = (distribution[dept] || 0) + 1;
  });
  return distribution;
};

export const getSalaryDistribution = (salaries) => {
  const ranges = {
    '0-30K': 0,
    '30K-50K': 0,
    '50K-75K': 0,
    '75K-100K': 0,
    '100K+': 0
  };

  salaries.forEach(sal => {
    const amount = sal.netSalary;
    if (amount < 30000) ranges['0-30K']++;
    else if (amount < 50000) ranges['30K-50K']++;
    else if (amount < 75000) ranges['50K-75K']++;
    else if (amount < 100000) ranges['75K-100K']++;
    else ranges['100K+']++;
  });

  return ranges;
};

// ==================== SEARCH & FILTER UTILITIES ====================

export const searchData = (data, searchTerm, fields) => {
  if (!searchTerm) return data;
  
  const lowerSearch = searchTerm.toLowerCase();
  return data.filter(item =>
    fields.some(field =>
      String(item[field] || '').toLowerCase().includes(lowerSearch)
    )
  );
};

export const filterByDateRange = (data, startDate, endDate, dateField) => {
  if (!startDate && !endDate) return data;
  
  return data.filter(item => {
    const itemDate = new Date(item[dateField]);
    if (startDate && itemDate < new Date(startDate)) return false;
    if (endDate && itemDate > new Date(endDate)) return false;
    return true;
  });
};

export const sortData = (data, field, order = 'asc') => {
  return [...data].sort((a, b) => {
    if (order === 'asc') {
      return a[field] > b[field] ? 1 : -1;
    }
    return a[field] < b[field] ? 1 : -1;
  });
};

export default {
  formatDate,
  formatTime,
  getTimeAgo,
  getDaysDifference,
  getGreeting,
  calculateSalary,
  formatCurrency,
  formatCurrencyCompact,
  checkAttendanceStatus,
  calculateWorkingHours,
  getAttendancePercentage,
  isHoliday,
  isWeekend,
  calculateLeaveBalance,
  canApplyLeave,
  getLeaveStatus,
  calculatePerformanceScore,
  getPerformanceRating,
  generateNotifications,
  validateEmail,
  validatePhone,
  validateDate,
  validateSalary,
  exportToCSV,
  getAttendanceTrendData,
  getDepartmentDistribution,
  getSalaryDistribution,
  searchData,
  filterByDateRange,
  sortData
};
