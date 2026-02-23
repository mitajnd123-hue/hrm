// 🔄 Global Data Context for Dynamic HRM System
import { createContext, useContext, useState, useEffect } from 'react';

const HRMContext = createContext();

export const useHRM = () => {
  const context = useContext(HRMContext);
  if (!context) {
    throw new Error('useHRM must be used within HRMProvider');
  }
  return context;
};

export const HRMProvider = ({ children }) => {
  // ==================== STATE MANAGEMENT ====================
  
  // Current User
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : null;
  });

  // Employees Data
  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem('employees');
    return saved ? JSON.parse(saved) : [
      {
        id: 1,
        name: "Rajesh Kumar",
        role: "Senior Developer",
        department: "Engineering",
        email: "rajesh@company.com",
        phone: "+91 98765 43210",
        dateOfBirth: "1995-05-15",
        joiningDate: "2022-01-10",
        salary: 85000,
        status: "Active",
        avatar: null
      },
      {
        id: 2,
        name: "Priya Sharma",
        role: "HR Manager",
        department: "Human Resources",
        email: "priya@company.com",
        phone: "+91 98765 43211",
        dateOfBirth: "1992-08-20",
        joiningDate: "2021-03-15",
        salary: 75000,
        status: "Active",
        avatar: null
      }
    ];
  });

  // Attendance Records
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('attendanceRecords');
    return saved ? JSON.parse(saved) : [];
  });

  // Leave Applications
  const [leaves, setLeaves] = useState(() => {
    const saved = localStorage.getItem('leaveApplications');
    return saved ? JSON.parse(saved) : [];
  });

  // Salary Records
  const [salaries, setSalaries] = useState(() => {
    const saved = localStorage.getItem('salaries');
    return saved ? JSON.parse(saved) : [];
  });

  // Activities/Notifications
  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('activities');
    return saved ? JSON.parse(saved) : [];
  });

  // Leave Balances
  const [leaveBalances, setLeaveBalances] = useState(() => {
    const saved = localStorage.getItem('leaveBalances');
    return saved ? JSON.parse(saved) : {};
  });

  // ==================== AUTO SAVE TO LOCALSTORAGE ====================
  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('attendanceRecords', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('leaveApplications', JSON.stringify(leaves));
  }, [leaves]);

  useEffect(() => {
    localStorage.setItem('salaries', JSON.stringify(salaries));
  }, [salaries]);

  useEffect(() => {
    localStorage.setItem('activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('leaveBalances', JSON.stringify(leaveBalances));
  }, [leaveBalances]);

  // ==================== EMPLOYEE OPERATIONS ====================
  const addEmployee = (employeeData) => {
    const newEmployee = {
      id: Date.now(),
      ...employeeData,
      status: 'Active',
      joiningDate: new Date().toISOString().split('T')[0]
    };
    setEmployees(prev => [...prev, newEmployee]);
    
    // Initialize leave balance
    setLeaveBalances(prev => ({
      ...prev,
      [newEmployee.id]: {
        paidLeaves: 12,
        unpaidLeaves: 18,
        usedPaid: 0,
        usedUnpaid: 0
      }
    }));

    addActivity({
      name: newEmployee.name,
      action: 'joined the organization',
      time: 'Just now'
    });
    return newEmployee;
  };

  const updateEmployee = (id, updates) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, ...updates } : emp
    ));
    addActivity({
      name: employees.find(e => e.id === id)?.name,
      action: 'profile updated',
      time: 'Just now'
    });
  };

  const deleteEmployee = (id) => {
    const employee = employees.find(e => e.id === id);
    setEmployees(prev => prev.filter(emp => emp.id !== id));
    if (employee) {
      addActivity({
        name: employee.name,
        action: 'removed from organization',
        time: 'Just now'
      });
    }
  };

  // ==================== ATTENDANCE OPERATIONS ====================
  const markAttendance = (employeeId, status, time) => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendance.find(
      att => att.employeeId === employeeId && att.date === today
    );

    if (existing) {
      // Update existing attendance
      setAttendance(prev => prev.map(att =>
        att.employeeId === employeeId && att.date === today
          ? { ...att, checkOutTime: time, status }
          : att
      ));
    } else {
      // Create new attendance record
      const newAttendance = {
        id: Date.now(),
        employeeId,
        employeeName: employees.find(e => e.id === employeeId)?.name,
        date: today,
        checkInTime: time,
        checkOutTime: null,
        status,
        type: 'check-in'
      };
      setAttendance(prev => [...prev, newAttendance]);
    }
  };

  // ==================== LEAVE OPERATIONS ====================
  const applyLeave = (leaveData) => {
    const newLeave = {
      id: Date.now(),
      ...leaveData,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };
    setLeaves(prev => [...prev, newLeave]);
    addActivity({
      name: currentUser?.name || 'User',
      action: `applied for ${leaveData.leaveType}`,
      time: 'Just now'
    });
    return newLeave;
  };

  const updateLeaveStatus = (leaveId, status) => {
    setLeaves(prev => prev.map(leave =>
      leave.id === leaveId ? { ...leave, status } : leave
    ));
    
    const leave = leaves.find(l => l.id === leaveId);
    if (leave && status === 'Approved') {
      // Update leave balance
      const days = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      setLeaveBalances(prev => ({
        ...prev,
        [leave.employeeId]: {
          ...prev[leave.employeeId],
          usedPaid: (prev[leave.employeeId]?.usedPaid || 0) + days
        }
      }));
    }
    
    if (leave) {
      addActivity({
        name: leave.employeeName,
        action: `leave ${status.toLowerCase()}`,
        time: 'Just now'
      });
    }
  };

  // ==================== SALARY OPERATIONS ====================
  const generateSalary = (employeeId, month, year) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return null;

    const baseSalary = employee.salary || 50000;
    const hra = baseSalary * 0.4;
    const da = baseSalary * 0.2;
    const grossSalary = baseSalary + hra + da;
    const pf = baseSalary * 0.12;
    const tax = grossSalary * 0.1;
    const netSalary = grossSalary - pf - tax;

    const newSalary = {
      id: Date.now(),
      employeeId,
      employeeName: employee.name,
      month,
      year,
      baseSalary,
      hra,
      da,
      grossSalary,
      pf,
      tax,
      netSalary,
      status: 'Generated',
      generatedOn: new Date().toISOString().split('T')[0]
    };

    setSalaries(prev => [...prev, newSalary]);
    addActivity({
      name: employee.name,
      action: `salary generated for ${month} ${year}`,
      time: 'Just now'
    });
    return newSalary;
  };

  const markSalaryPaid = (salaryId) => {
    setSalaries(prev => prev.map(sal =>
      sal.id === salaryId ? { ...sal, status: 'Paid', paidOn: new Date().toISOString().split('T')[0] } : sal
    ));
    const salary = salaries.find(s => s.id === salaryId);
    if (salary) {
      addActivity({
        name: salary.employeeName,
        action: 'salary marked as paid',
        time: 'Just now'
      });
    }
  };

  // ==================== ACTIVITY OPERATIONS ====================
  const addActivity = (activity) => {
    const newActivity = {
      id: Date.now(),
      ...activity,
      timestamp: new Date().toISOString()
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 50)); // Keep last 50 activities
  };

  // ==================== STATISTICS & ANALYTICS ====================
  const getStats = () => {
    return {
      totalEmployees: employees.length,
      activeEmployees: employees.filter(e => e.status === 'Active').length,
      presentToday: attendance.filter(a => 
        a.date === new Date().toISOString().split('T')[0] && a.checkInTime
      ).length,
      pendingLeaves: leaves.filter(l => l.status === 'Pending').length,
      approvedLeaves: leaves.filter(l => l.status === 'Approved').length,
      totalSalaryPaid: salaries
        .filter(s => s.status === 'Paid')
        .reduce((sum, s) => sum + s.netSalary, 0),
      pendingSalaries: salaries.filter(s => s.status === 'Generated').length
    };
  };

  const getEmployeeStats = (employeeId) => {
    const empAttendance = attendance.filter(a => a.employeeId === employeeId);
    const empLeaves = leaves.filter(l => l.employeeId === employeeId);
    const empSalaries = salaries.filter(s => s.employeeId === employeeId);
    const balance = leaveBalances[employeeId] || { paidLeaves: 12, usedPaid: 0, unpaidLeaves: 18, usedUnpaid: 0 };

    return {
      totalAttendance: empAttendance.length,
      presentDays: empAttendance.filter(a => a.status !== 'Absent').length,
      lateDays: empAttendance.filter(a => a.status === 'Late').length,
      totalLeaves: empLeaves.length,
      approvedLeaves: empLeaves.filter(l => l.status === 'Approved').length,
      leaveBalance: {
        paid: balance.paidLeaves - balance.usedPaid,
        unpaid: balance.unpaidLeaves - balance.usedUnpaid
      },
      totalSalaryReceived: empSalaries
        .filter(s => s.status === 'Paid')
        .reduce((sum, s) => sum + s.netSalary, 0)
    };
  };

  // ==================== CONTEXT VALUE ====================
  const value = {
    // State
    currentUser,
    employees,
    attendance,
    leaves,
    salaries,
    activities,
    leaveBalances,
    
    // Setters
    setCurrentUser,
    setEmployees,
    setAttendance,
    setLeaves,
    setSalaries,
    setActivities,
    setLeaveBalances,
    
    // Operations
    addEmployee,
    updateEmployee,
    deleteEmployee,
    markAttendance,
    applyLeave,
    updateLeaveStatus,
    generateSalary,
    markSalaryPaid,
    addActivity,
    
    // Statistics
    getStats,
    getEmployeeStats
  };

  return <HRMContext.Provider value={value}>{children}</HRMContext.Provider>;
};

export default HRMContext;
