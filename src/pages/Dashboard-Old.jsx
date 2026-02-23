import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

export default function Dashboard() {
  // Get current logged-in user
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'HR Admin', name: 'Admin', id: 'admin1' };
  });

  const [employees, setEmployees] = useState(() => {
    const savedEmployees = localStorage.getItem('employees');
    return savedEmployees ? JSON.parse(savedEmployees) : [];
  });

  const [activities, setActivities] = useState(() => {
    const savedActivities = localStorage.getItem('activities');
    return savedActivities ? JSON.parse(savedActivities) : [];
  });

  // Check-In/Check-Out State
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [checkInTime, setCheckInTime] = useState(null);

  // Save activities to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('activities', JSON.stringify(activities));
  }, [activities]);

  // Calculate stats dynamically from employees
  const totalEmployees = employees.length;
  const presentToday = employees.filter(emp => emp.status === "present").length;
  const pendingLeaves = employees.filter(emp => emp.status === "on_leave" || emp.status === "emergency_leave").length;
  const departments = 8; // You can make this dynamic too

  // Get salary and attendance data for calculations
  const [salaries, setSalaries] = useState(() => {
    const saved = localStorage.getItem('salaries');
    return saved ? JSON.parse(saved) : [];
  });

  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('attendance');
    return saved ? JSON.parse(saved) : [];
  });

  // Calculate role-based stats
  const getRoleBasedStats = () => {
    const role = currentUser.role;
    
    if (role === 'Admin' || role === 'HR Admin') {
      // ADMIN DASHBOARD STATS
      const totalSalaryPaid = salaries.reduce((sum, sal) => sum + (sal.netSalary || 0), 0);
      return [
        { id: 1, title: "Total Employees", value: totalEmployees.toString(), icon: "👥", color: "#3b82f6", bgColor: "#eff6ff" },
        { id: 2, title: "Total Salary Paid", value: `₹${(totalSalaryPaid / 100000).toFixed(1)}L`, icon: "💰", color: "#10b981", bgColor: "#f0fdf4" },
        { id: 3, title: "Pending Leaves", value: pendingLeaves.toString(), icon: "📅", color: "#f59e0b", bgColor: "#fffbeb" },
        { id: 4, title: "Attendance Reports", value: attendance.length.toString(), icon: "📊", color: "#8b5cf6", bgColor: "#faf5ff" }
      ];
    } else if (role === 'Manager' || role === 'HR') {
      // HR DASHBOARD STATS
      const pendingSalaries = salaries.filter(s => s.status === 'pending').length;
      return [
        { id: 1, title: "Employee List", value: totalEmployees.toString(), icon: "👥", color: "#3b82f6", bgColor: "#eff6ff" },
        { id: 2, title: "Attendance Today", value: presentToday.toString(), icon: "✅", color: "#10b981", bgColor: "#f0fdf4" },
        { id: 3, title: "Salary To Generate", value: pendingSalaries.toString(), icon: "💵", color: "#f59e0b", bgColor: "#fffbeb" },
        { id: 4, title: "Mark Paid", value: salaries.filter(s => s.status === 'paid').length.toString(), icon: "✓", color: "#8b5cf6", bgColor: "#faf5ff" }
      ];
    } else {
      // EMPLOYEE DASHBOARD STATS
      const myAttendance = attendance.filter(att => att.employeeId === currentUser.id);
      const attendancePercent = myAttendance.length > 0 
        ? Math.round((myAttendance.filter(a => a.status !== 'Absent').length / myAttendance.length) * 100)
        : 0;
      const mySalary = salaries.find(s => s.employeeId === currentUser.id);
      const myLeaveBalance = 24; // You can make this dynamic
      
      return [
        { id: 1, title: "My Attendance", value: `${attendancePercent}%`, icon: "📊", color: "#3b82f6", bgColor: "#eff6ff" },
        { id: 2, title: "My Salary", value: mySalary ? `₹${(mySalary.netSalary / 1000).toFixed(0)}K` : "N/A", icon: "💰", color: "#10b981", bgColor: "#f0fdf4" },
        { id: 3, title: "Leave Balance", value: myLeaveBalance.toString(), icon: "🏖️", color: "#f59e0b", bgColor: "#fffbeb" },
        { id: 4, title: "Payslips", value: salaries.filter(s => s.employeeId === currentUser.id).length.toString(), icon: "📄", color: "#8b5cf6", bgColor: "#faf5ff" }
      ];
    }
  };

  const [stats, setStats] = useState(getRoleBasedStats());

  // Update stats when data changes
  useEffect(() => {
    setStats(getRoleBasedStats());
  }, [employees, salaries, attendance, currentUser]);

  // Role-based Quick Actions
  const getQuickActions = () => {
    if (currentUser.role === 'HR Admin' || currentUser.role === 'Admin') {
      return [
        { id: 1, icon: "➕", text: "Add Employee", roles: ['Admin', 'HR Admin'] },
        { id: 2, icon: "📊", text: "View Reports", roles: ['Admin', 'HR Admin'] },
        { id: 3, icon: "💰", text: "Add Salary", roles: ['Admin', 'HR Admin'] },
        { id: 4, icon: "✏️", text: "Edit Salary", roles: ['Admin', 'HR Admin'] },
        { id: 5, icon: "🗑️", text: "Delete Salary", roles: ['Admin', 'HR Admin'] },
        { id: 6, icon: "📈", text: "View Charts", roles: ['Admin', 'HR Admin'] },
        { id: 7, icon: "📅", text: "View Attendance", roles: ['Admin', 'HR Admin'] },
        { id: 8, icon: "⚙️", text: "Settings", roles: ['Admin', 'HR Admin'] }
      ];
    } else if (currentUser.role === 'Manager' || currentUser.role === 'HR') {
      return [
        { id: 1, icon: "👥", text: "View Employee List", roles: ['Manager', 'HR'] },
        { id: 2, icon: "✅", text: "Mark Attendance", roles: ['Manager', 'HR'] },
        { id: 3, icon: "💵", text: "Generate Salary", roles: ['Manager', 'HR'] },
        { id: 4, icon: "✓", text: "Mark Paid", roles: ['Manager', 'HR'] },
        { id: 5, icon: "📊", text: "View Reports", roles: ['Manager', 'HR'] }
      ];
    } else {
      return [
        { id: 1, icon: "📊", text: "My Attendance", roles: ['Employee'] },
        { id: 2, icon: "💰", text: "My Salary", roles: ['Employee'] },
        { id: 3, icon: "📄", text: "Download Payslip", roles: ['Employee'] },
        { id: 4, icon: "🏖️", text: "Apply Leave", roles: ['Employee'] }
      ];
    }
  };

  const [quickActions, setQuickActions] = useState(getQuickActions());

  // Update quick actions when role changes
  useEffect(() => {
    setQuickActions(getQuickActions());
  }, [currentUser]);

  const [showEmergencyLeave, setShowEmergencyLeave] = useState(false);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [showHolidays, setShowHolidays] = useState(false);
  const [showLeaveBalance, setShowLeaveBalance] = useState(false);
  const [showAutoLeaveExplanation, setShowAutoLeaveExplanation] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

  // User Profile State
  const [userProfile, setUserProfile] = useState(() => {
    const savedProfile = localStorage.getItem('userProfile');
    return savedProfile ? JSON.parse(savedProfile) : {
      name: "Admin User",
      email: "admin@hrm.com",
      phone: "+91 98765 43210",
      role: "Administrator",
      department: "Management",
      photo: null,
      dateOfBirth: "1990-01-15",
      joiningDate: "2020-01-01",
      address: "Mumbai, Maharashtra, India"
    };
  });

  // Save user profile to localStorage
  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Load today's attendance on mount
  useEffect(() => {
    loadTodayAttendance();
  }, [currentUser]);

  // Load today's attendance for current user
  const loadTodayAttendance = () => {
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    const today = new Date().toISOString().split('T')[0];
    
    const todayRecord = attendance.find(att => 
      att.employeeId === currentUser.id && 
      att.date === today
    );
    
    if (todayRecord) {
      setTodayAttendance(todayRecord);
      setCheckInTime(todayRecord.checkInTime);
    }
  };

  // Handle Check-In
  const handleCheckIn = () => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const time = now.toLocaleTimeString('en-IN', { hour12: false });
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    // Check for duplicate check-in
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    const alreadyCheckedIn = attendance.find(att => 
      att.employeeId === currentUser.id && 
      att.date === today
    );
    
    if (alreadyCheckedIn) {
      alert('❌ You have already checked in today!');
      return;
    }
    
    // Determine status based on time
    let status = 'On Time';
    if (hours > 10 || (hours === 10 && minutes > 30)) {
      status = 'Late';
    }
    
    const newAttendance = {
      id: Date.now().toString(),
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      date: today,
      checkInTime: time,
      checkOutTime: null,
      status: status,
      createdAt: now.toISOString()
    };
    
    const updatedAttendance = [...attendance, newAttendance];
    localStorage.setItem('attendance', JSON.stringify(updatedAttendance));
    
    setTodayAttendance(newAttendance);
    setCheckInTime(time);
    
    // Add to activities
    const newActivity = {
      id: Date.now(),
      type: 'check-in',
      message: `${currentUser.name} checked in at ${time} - ${status}`,
      time: now.toLocaleString('en-IN'),
      date: today,
      icon: status === 'Late' ? '⏰' : '✅'
    };
    
    const updatedActivities = [newActivity, ...activities].slice(0, 50);
    setActivities(updatedActivities);
    localStorage.setItem('activities', JSON.stringify(updatedActivities));
    
    alert(`✅ Check-In Successful!\nTime: ${time}\nStatus: ${status}`);
  };

  // Handle Check-Out
  const handleCheckOut = () => {
    if (!todayAttendance || !checkInTime) {
      alert('❌ Please check in first!');
      return;
    }
    
    if (todayAttendance.checkOutTime) {
      alert('❌ You have already checked out today!');
      return;
    }
    
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour12: false });
    const today = now.toISOString().split('T')[0];
    
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    const updatedAttendance = attendance.map(att => {
      if (att.id === todayAttendance.id) {
        return { ...att, checkOutTime: time };
      }
      return att;
    });
    
    localStorage.setItem('attendance', JSON.stringify(updatedAttendance));
    
    const updated = { ...todayAttendance, checkOutTime: time };
    setTodayAttendance(updated);
    
    // Add to activities
    const newActivity = {
      id: Date.now(),
      type: 'check-out',
      message: `${currentUser.name} checked out at ${time}`,
      time: now.toLocaleString('en-IN'),
      date: today,
      icon: '🚪'
    };
    
    const updatedActivities = [newActivity, ...activities].slice(0, 50);
    setActivities(updatedActivities);
    localStorage.setItem('activities', JSON.stringify(updatedActivities));
    
    alert(`✅ Check-Out Successful!\nTime: ${time}`);
  };

  // Auto-check for unpaid leaves (runs once per day)
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastCheckDate = localStorage.getItem('lastUnpaidLeaveCheck');
    
    // If not checked today, run automatic check
    if (lastCheckDate !== today) {
      // Wait 2 seconds after page load to run check
      const timer = setTimeout(() => {
        checkAndMarkUnpaidLeaves(true); // true = silent auto-check
        localStorage.setItem('lastUnpaidLeaveCheck', today);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, []);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    role: "",
    department: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    joiningDate: "",
    status: "Active"
  });
  
  const [employeeReviews, setEmployeeReviews] = useState(() => {
    const savedReviews = localStorage.getItem('employeeReviews');
    return savedReviews ? JSON.parse(savedReviews) : [];
  });
  
  const [newReview, setNewReview] = useState({
    employeeId: "",
    rating: 5,
    feedback: "",
    reviewDate: new Date().toISOString().split('T')[0]
  });

  // India Public Holidays 2026
  const indiaHolidays2026 = [
    { date: "2026-01-26", name: "Republic Day" },
    { date: "2026-03-14", name: "Holi" },
    { date: "2026-04-02", name: "Ram Navami" },
    { date: "2026-04-06", name: "Mahavir Jayanti" },
    { date: "2026-04-10", name: "Good Friday" },
    { date: "2026-04-21", name: "Eid ul-Fitr" },
    { date: "2026-05-01", name: "May Day" },
    { date: "2026-08-15", name: "Independence Day" },
    { date: "2026-08-26", name: "Janmashtami" },
    { date: "2026-10-02", name: "Gandhi Jayanti" },
    { date: "2026-10-19", name: "Dussehra" },
    { date: "2026-11-08", name: "Diwali" },
    { date: "2026-11-09", name: "Govardhan Puja" },
    { date: "2026-11-25", name: "Guru Nanak Jayanti" },
    { date: "2026-12-25", name: "Christmas" }
  ];

  // Initialize leave balance for employees (18 paid, 12 unpaid per year)
  const [leaveBalances, setLeaveBalances] = useState(() => {
    const savedBalances = localStorage.getItem('leaveBalances');
    if (savedBalances) return JSON.parse(savedBalances);
    
    // Initialize balances for all employees
    const initialBalances = {};
    employees.forEach(emp => {
      initialBalances[emp.id] = {
        paidLeaves: 12,
        unpaidLeaves: 18,
        usedPaid: 0,
        usedUnpaid: 0
      };
    });
    return initialBalances;
  });

  // Save reviews to localStorage
  useEffect(() => {
    localStorage.setItem('employeeReviews', JSON.stringify(employeeReviews));
  }, [employeeReviews]);

  // Save leave balances to localStorage
  useEffect(() => {
    localStorage.setItem('leaveBalances', JSON.stringify(leaveBalances));
  }, [leaveBalances]);

  // Initialize leave balance for new employees
  useEffect(() => {
    const updatedBalances = {...leaveBalances};
    let hasChanges = false;
    
    employees.forEach(emp => {
      if (!updatedBalances[emp.id]) {
        updatedBalances[emp.id] = {
          paidLeaves: 12,
          unpaidLeaves: 18,
          usedPaid: 0,
          usedUnpaid: 0
        };
        hasChanges = true;
      }
    });
    
    if (hasChanges) {
      setLeaveBalances(updatedBalances);
    }
  }, [employees]);

  // Update stats when employees change
  const updateStats = (newEmployees) => {
    const total = newEmployees.length;
    const present = newEmployees.filter(emp => emp.status === "present").length;
    const leaves = newEmployees.filter(emp => emp.status === "on_leave" || emp.status === "emergency_leave").length;
    
    setStats([
      { id: 1, title: "Total Employees", value: total.toString(), icon: "👥", color: "#3b82f6", bgColor: "#eff6ff" },
      { id: 2, title: "Present Today", value: present.toString(), icon: "✓", color: "#10b981", bgColor: "#f0fdf4" },
      { id: 3, title: "Pending Leaves", value: leaves.toString(), icon: "📅", color: "#f59e0b", bgColor: "#fffbeb" },
      { id: 4, title: "Departments", value: departments.toString(), icon: "🏢", color: "#8b5cf6", bgColor: "#faf5ff" }
    ]);
  };

  const handleQuickAction = (action) => {
    if (action === "Emergency Leave") {
      setShowEmergencyLeave(true);
    } else if (action === "Add Employee") {
      setShowAddEmployee(true);
    } else if (action === "View Reports") {
      setShowReports(true);
    } else if (action === "Mark Unpaid Leaves") {
      checkAndMarkUnpaidLeaves();
    } else if (action === "View Holidays") {
      showHolidaysList();
    } else if (action === "Leave Balance") {
      showLeaveBalances();
    } else if (action === "Auto Leave System") {
      setShowAutoLeaveExplanation(true);
    } else if (action === "Edit Profile") {
      setShowEditProfile(true);
    } else {
      alert(`${action} clicked!`);
    }
  };

  const showHolidaysList = () => {
    setShowHolidays(true);
  };

  const showLeaveBalances = () => {
    setShowLeaveBalance(true);
  };

  const handleAddEmployee = (e) => {
    e.preventDefault();
    const employeeToAdd = {
      id: Date.now(),
      ...newEmployee
    };
    const updatedEmployees = [...employees, employeeToAdd];
    setEmployees(updatedEmployees);
    localStorage.setItem('employees', JSON.stringify(updatedEmployees));
    
    // Add activity
    const newActivity = {
      id: activities.length + 1,
      name: newEmployee.name,
      action: "joined the organization",
      time: "Just now"
    };
    setActivities([newActivity, ...activities]);
    
    updateStats(updatedEmployees);
    setShowAddEmployee(false);
    setNewEmployee({
      name: "",
      role: "",
      department: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      joiningDate: "",
      status: "Active"
    });
    alert(`${employeeToAdd.name} added successfully!`);
  };

  // Handle Profile Photo Upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserProfile({ ...userProfile, photo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Profile Update
  const handleProfileUpdate = (e) => {
    e.preventDefault();
    setShowEditProfile(false);
    alert("Profile updated successfully!");
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    const employee = employees.find(emp => emp.id === parseInt(newReview.employeeId));
    if (!employee) return;
    
    const reviewToAdd = {
      id: Date.now(),
      employeeName: employee.name,
      employeeRole: employee.role,
      ...newReview,
      employeeId: parseInt(newReview.employeeId)
    };
    
    setEmployeeReviews([reviewToAdd, ...employeeReviews]);
    
    // Add activity
    const newActivity = {
      id: activities.length + 1,
      name: employee.name,
      action: `received a performance review (${newReview.rating}★)`,
      time: "Just now"
    };
    setActivities([newActivity, ...activities]);
    
    setNewReview({
      employeeId: "",
      rating: 5,
      feedback: "",
      reviewDate: new Date().toISOString().split('T')[0]
    });
    
    alert(`Review added for ${employee.name}!`);
  };

  const handleDeleteReview = (reviewId) => {
    if (confirm('Are you sure you want to delete this review?')) {
      setEmployeeReviews(employeeReviews.filter(review => review.id !== reviewId));
    }
  };

  // Automatic Unpaid Leave Marking System
  const checkAndMarkUnpaidLeaves = (isSilent = false) => {
    const today = new Date().toISOString().split('T')[0];
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const leaveApplications = JSON.parse(localStorage.getItem('leaveApplications') || '[]');
    
    // Check if today is a holiday
    const isHoliday = indiaHolidays2026.some(holiday => holiday.date === today);
    if (isHoliday) {
      if (!isSilent) alert('Today is a public holiday. No unpaid leave will be marked.');
      return;
    }
    
    // Check if it's weekend (Saturday or Sunday)
    const dayOfWeek = new Date(today).getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      if (!isSilent) alert('Today is weekend. No unpaid leave will be marked.');
      return;
    }
    
    let markedCount = 0;
    const updatedAttendance = [...attendanceRecords];
    const updatedBalances = {...leaveBalances};
    const newActivities = [];
    const markedEmployees = [];
    
    employees.forEach(emp => {
      // Check if employee has attendance record for today
      const todayAttendance = attendanceRecords.find(
        record => record.employeeId === emp.id && record.date === today
      );
      
      // Check if employee has approved leave for today
      const hasApprovedLeave = leaveApplications.some(leave => {
        if (leave.employeeId && leave.status === 'Approved') {
          const startDate = new Date(leave.startDate);
          const endDate = new Date(leave.endDate);
          const checkDate = new Date(today);
          return checkDate >= startDate && checkDate <= endDate;
        }
        return false;
      });
      
      // If no attendance and no approved leave, mark as unpaid leave
      if (!todayAttendance && !hasApprovedLeave) {
        // Check if employee has unpaid leave balance
        const balance = updatedBalances[emp.id] || { unpaidLeaves: 18, usedUnpaid: 0 };
        
        if (balance.unpaidLeaves - balance.usedUnpaid > 0) {
          // Mark unpaid leave in attendance
          updatedAttendance.push({
            id: Date.now() + emp.id,
            employeeId: emp.id,
            employeeName: emp.name,
            date: today,
            status: 'Unpaid Leave',
            checkIn: '-',
            checkOut: '-'
          });
          
          // Update leave balance
          updatedBalances[emp.id] = {
            ...balance,
            usedUnpaid: balance.usedUnpaid + 1
          };
          
          // Add activity
          newActivities.push({
            id: activities.length + markedCount + 1,
            name: emp.name,
            action: 'marked as Unpaid Leave (Auto)',
            time: 'Just now'
          });
          
          markedEmployees.push(emp.name);
          markedCount++;
        } else {
          // No unpaid leave balance left
          if (!isSilent) {
            console.warn(`${emp.name} has no unpaid leave balance left!`);
          }
        }
      }
    });
    
    if (markedCount > 0) {
      localStorage.setItem('attendanceRecords', JSON.stringify(updatedAttendance));
      setLeaveBalances(updatedBalances);
      setActivities([...newActivities, ...activities]);
      
      if (!isSilent) {
        alert(`✅ Auto Leave System\n\n${markedCount} employee(s) marked as Unpaid Leave:\n\n${markedEmployees.join('\n')}\n\nReason: Absent without approved leave application`);
      }
    } else {
      if (!isSilent) {
        alert('✅ All employees are either:\n- Present today\n- Have approved leave\n- Weekend/Holiday\n\nNo unpaid leave marked.');
      }
    }
  };

  // Analytics calculations
  const getAttendanceData = () => {
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayRecords = attendanceRecords.filter(r => r.date === dateStr);
      const presentCount = dayRecords.filter(r => r.status === 'Present').length;
      last7Days.push({
        date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        present: presentCount,
        total: employees.length
      });
    }
    return last7Days;
  };

  const getDepartmentStats = () => {
    const deptMap = {};
    employees.forEach(emp => {
      if (emp.department) {
        deptMap[emp.department] = (deptMap[emp.department] || 0) + 1;
      }
    });
    return Object.entries(deptMap).map(([dept, count]) => ({ dept, count })).slice(0, 5);
  };

  const getPerformanceStats = () => {
    const stats = employees.map(emp => {
      const empReviews = employeeReviews.filter(r => r.employeeId === emp.id);
      const avgRating = empReviews.length > 0 
        ? (empReviews.reduce((sum, r) => sum + r.rating, 0) / empReviews.length).toFixed(1)
        : 0;
      return {
        name: emp.name,
        role: emp.role,
        avgRating: parseFloat(avgRating),
        reviewCount: empReviews.length
      };
    }).filter(s => s.reviewCount > 0).sort((a, b) => b.avgRating - a.avgRating).slice(0, 5);
    return stats;
  };

  // Get upcoming birthdays (within next 7 days)
  const getUpcomingBirthdays = () => {
    const today = new Date();
    return employees.filter(emp => {
      if (!emp.dateOfBirth) return false;
      const dob = new Date(emp.dateOfBirth);
      const thisYearBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
      const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
      return daysUntil >= 0 && daysUntil <= 7;
    }).slice(0, 3);
  };

  // Get work anniversaries (within next 7 days)
  const getUpcomingAnniversaries = () => {
    const today = new Date();
    return employees.filter(emp => {
      if (!emp.joiningDate) return false;
      const joinDate = new Date(emp.joiningDate);
      const thisYearAnniversary = new Date(today.getFullYear(), joinDate.getMonth(), joinDate.getDate());
      const daysUntil = Math.ceil((thisYearAnniversary - today) / (1000 * 60 * 60 * 24));
      return daysUntil >= 0 && daysUntil <= 7;
    }).slice(0, 3);
  };

  // Get recent joiners (last 30 days)
  const getRecentJoiners = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return employees.filter(emp => {
      if (!emp.joiningDate) return false;
      const joinDate = new Date(emp.joiningDate);
      return joinDate >= thirtyDaysAgo;
    }).sort((a, b) => new Date(b.joiningDate) - new Date(a.joiningDate)).slice(0, 5);
  };

  const upcomingBirthdays = getUpcomingBirthdays();
  const upcomingAnniversaries = getUpcomingAnniversaries();
  const recentJoiners = getRecentJoiners();

  const handleEmergencyLeave = (employeeId, employeeName) => {
    // Update employee status
    const updatedEmployees = employees.map(emp => 
      emp.id === employeeId ? { ...emp, status: "emergency_leave" } : emp
    );
    setEmployees(updatedEmployees);
    
    // Update stats dynamically
    updateStats(updatedEmployees);

    // Add activity
    const newActivity = {
      id: activities.length + 1,
      name: employeeName,
      action: "marked as emergency leave",
      time: "Just now"
    };
    setActivities([newActivity, ...activities]);

    setShowEmergencyLeave(false);
    alert(`${employeeName} has been marked as emergency leave`);
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f1f5f9" }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar userProfile={userProfile} />

        <div style={{ padding: "30px", overflow: "auto" }}>
          <div style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            padding: "36px 40px",
            borderRadius: "20px",
            marginBottom: "24px",
            boxShadow: "0 8px 32px rgba(102, 126, 234, 0.25)",
            position: "relative",
            overflow: "hidden"
          }}>
            {/* Decorative Background Elements */}
            <div style={{
              position: "absolute",
              top: "-50px",
              right: "-50px",
              width: "200px",
              height: "200px",
              background: "rgba(255, 255, 255, 0.08)",
              borderRadius: "50%",
              filter: "blur(40px)"
            }}></div>
            <div style={{
              position: "absolute",
              bottom: "-30px",
              left: "-30px",
              width: "150px",
              height: "150px",
              background: "rgba(255, 255, 255, 0.06)",
              borderRadius: "50%",
              filter: "blur(30px)"
            }}></div>

            <div style={{ position: "relative", zIndex: 1 }}>
              {/* Welcome Header with Avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                <div style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.25)",
                  backdropFilter: "blur(10px)",
                  border: "3px solid rgba(255, 255, 255, 0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "28px",
                  fontWeight: "700",
                  color: "white",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)"
                }}>
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '👤'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <h2 style={{ margin: 0, color: "#fff", fontSize: "32px", fontWeight: "700", letterSpacing: "-0.5px" }}>
                      Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'} 👋
                    </h2>
                  </div>
                  <p style={{ margin: "6px 0 0 0", color: "rgba(255, 255, 255, 0.9)", fontSize: "16px", fontWeight: "500" }}>
                    {currentUser.name} • {currentUser.role}
                  </p>
                </div>

                {/* Current Time Display */}
                <div style={{
                  padding: "16px 24px",
                  background: "rgba(255, 255, 255, 0.15)",
                  borderRadius: "16px",
                  backdropFilter: "blur(10px)",
                  border: "2px solid rgba(255, 255, 255, 0.25)",
                  textAlign: "center"
                }}>
                  <div style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.75)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                  </div>
                  <div style={{ fontSize: "28px", color: "#fff", fontWeight: "700", marginTop: "4px", letterSpacing: "-1px" }}>
                    {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.75)", marginTop: "2px" }}>
                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
              </div>
            {/* Role-specific welcome message */}
            {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
              <>
                <h2 style={{ marginBottom: "8px", color: "#fff", fontSize: "32px", fontWeight: "700" }}>
                  🧑‍💼 Admin Dashboard
                </h2>
                <p style={{ color: "rgba(255, 255, 255, 0.9)", marginBottom: 0, fontSize: "16px" }}>
                  Welcome back, {userProfile.name} • Full access to manage employees, salaries, and reports
                </p>
              </>
            )}
            
            {(currentUser.role === 'Manager' || currentUser.role === 'HR') && (
              <>
                <h2 style={{ marginBottom: "8px", color: "#fff", fontSize: "32px", fontWeight: "700" }}>
                  🧾 HR Dashboard
                </h2>
                <p style={{ color: "rgba(255, 255, 255, 0.9)", marginBottom: 0, fontSize: "16px" }}>
                  Welcome back, {userProfile.name} • Manage attendance, generate salaries, and mark payments
                </p>
              </>
            )}
            
            {currentUser.role === 'Employee' && (
              <>
                <h2 style={{ marginBottom: "8px", color: "#fff", fontSize: "32px", fontWeight: "700" }}>
                  👩‍💻 Employee Dashboard
                </h2>
                <p style={{ color: "rgba(255, 255, 255, 0.9)", marginBottom: 0, fontSize: "16px" }}>
                  Welcome back, {userProfile.name} • View your attendance, salary, and download payslips
                </p>
              </>
            )}
            </div>

            {/* Keka-Style Check-In / Check-Out Section */}
            <div style={{
              marginTop: "24px",
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "16px",
              position: "relative",
              zIndex: 1
            }}>
              {/* Check-In Card */}
              <div
                onClick={handleCheckIn}
                style={{
                  padding: "20px 24px",
                  background: todayAttendance && checkInTime 
                    ? "rgba(255, 255, 255, 0.15)" 
                    : "rgba(16, 185, 129, 0.25)",
                  borderRadius: "16px",
                  backdropFilter: "blur(10px)",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  cursor: todayAttendance && checkInTime ? "not-allowed" : "pointer",
                  transition: "all 0.3s ease",
                  opacity: todayAttendance && checkInTime ? 0.6 : 1,
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)"
                }}
                onMouseEnter={(e) => {
                  if (!todayAttendance || !checkInTime) {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(0, 0, 0, 0.15)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)";
                }}
              >
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>✅</div>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "4px" }}>
                  Check-In
                </div>
                <div style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.85)" }}>
                  {checkInTime ? `Checked in at ${checkInTime}` : 'Start your day'}
                </div>
              </div>

              {/* Check-Out Card */}
              <div
                onClick={handleCheckOut}
                style={{
                  padding: "20px 24px",
                  background: !checkInTime 
                    ? "rgba(255, 255, 255, 0.15)" 
                    : todayAttendance && todayAttendance.checkOutTime 
                      ? "rgba(255, 255, 255, 0.15)"
                      : "rgba(239, 68, 68, 0.25)",
                  borderRadius: "16px",
                  backdropFilter: "blur(10px)",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  cursor: !checkInTime || (todayAttendance && todayAttendance.checkOutTime) 
                    ? "not-allowed" 
                    : "pointer",
                  transition: "all 0.3s ease",
                  opacity: !checkInTime || (todayAttendance && todayAttendance.checkOutTime) ? 0.6 : 1,
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)"
                }}
                onMouseEnter={(e) => {
                  if (checkInTime && (!todayAttendance || !todayAttendance.checkOutTime)) {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(0, 0, 0, 0.15)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.1)";
                }}
              >
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>🚪</div>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "4px" }}>
                  Check-Out
                </div>
                <div style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.85)" }}>
                  {todayAttendance?.checkOutTime ? `Left at ${todayAttendance.checkOutTime}` : 'End your day'}
                </div>
              </div>

              {/* Status Card */}
              <div style={{
                padding: "20px 24px",
                background: "rgba(255, 255, 255, 0.15)",
                borderRadius: "16px",
                backdropFilter: "blur(10px)",
                border: "2px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)"
              }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>
                  {todayAttendance ? (todayAttendance.status === 'Late' ? '⏰' : '✅') : '⏸️'}
                </div>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "4px" }}>
                  Status
                </div>
                <div style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.85)" }}>
                  {todayAttendance ? (todayAttendance.status === 'Late' ? 'Arrived Late' : 'On Time') : 'Not checked in'}
                </div>
              </div>
            </div>

            {(() => {
              const today = new Date().toISOString().split('T')[0];
              const todayHoliday = indiaHolidays2026.find(h => h.date === today);
              if (todayHoliday) {
                return (
                  <div style={{
                    marginTop: "12px",
                    padding: "12px 16px",
                    background: "rgba(255, 255, 255, 0.2)",
                    borderRadius: "10px",
                    border: "2px solid rgba(255, 255, 255, 0.3)",
                    backdropFilter: "blur(10px)"
                  }}>
                    <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>
                      🎉 Today is {todayHoliday.name} - Public Holiday
                    </p>
                  </div>
                );
              }
              const nextHoliday = indiaHolidays2026.find(h => new Date(h.date) > new Date());
              if (nextHoliday) {
                const daysUntil = Math.ceil((new Date(nextHoliday.date) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div style={{
                    marginTop: "12px",
                    padding: "10px 14px",
                    background: "rgba(255, 255, 255, 0.15)",
                    borderRadius: "8px",
                    border: "1px solid rgba(255, 255, 255, 0.2)"
                  }}>
                    <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.95)", fontSize: "13px" }}>
                      📅 Next Holiday: {nextHoliday.name} in {daysUntil} days
                    </p>
                  </div>
                );
              }
            })()}
          </div>

          <div style={statsGrid}>
            {stats.map((stat) => (
              <StatCard 
                key={stat.id}
                title={stat.title} 
                value={stat.value} 
                icon={stat.icon}
                color={stat.color}
                bgColor={stat.bgColor}
              />
            ))}
          </div>

          <div style={{ marginTop: "30px", display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
            <div style={sectionCard}>
              <h3 style={sectionTitle}>
                {currentUser.role === 'Employee' ? 'My Recent Activities' : 'Recent Activities'}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {activities.length > 0 ? (
                  activities
                    .filter(activity => {
                      // Employee sees only their activities
                      if (currentUser.role === 'Employee') {
                        return activity.userId === currentUser.id || activity.name === currentUser.name;
                      }
                      return true; // Admin and HR see all
                    })
                    .map((activity) => (
                      <ActivityItem 
                        key={activity.id}
                        name={activity.name} 
                        action={activity.action} 
                        time={activity.time} 
                      />
                    ))
                ) : (
                  <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                    <p style={{ margin: 0, fontSize: "14px" }}>No recent activities</p>
                    <p style={{ margin: "8px 0 0 0", fontSize: "12px" }}>Activities will appear here when actions are performed</p>
                  </div>
                )}
              </div>
            </div>

            <div style={sectionCard}>
              <h3 style={sectionTitle}>
                {currentUser.role === 'Employee' ? 'My Actions' : 'Quick Actions'}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {quickActions.map((action) => (
                  <QuickActionBtn 
                    key={action.id}
                    icon={action.icon} 
                    text={action.text}
                    onClick={() => handleQuickAction(action.text)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Role-specific information sections */}
          {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
            <div style={{ marginTop: "30px", padding: "20px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(102, 126, 234, 0.15)" }}>
              <h3 style={{ margin: "0 0 12px 0", color: "#fff", fontSize: "18px", fontWeight: "600" }}>
                🧑‍💼 Admin Capabilities
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>✅ Add/Edit/Delete Employees</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>💰 Manage Salaries</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>📊 View All Reports & Charts</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>📅 Full Attendance Access</p>
                </div>
              </div>
            </div>
          )}

          {(currentUser.role === 'Manager' || currentUser.role === 'HR') && (
            <div style={{ marginTop: "30px", padding: "20px", background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)" }}>
              <h3 style={{ margin: "0 0 12px 0", color: "#fff", fontSize: "18px", fontWeight: "600" }}>
                🧾 HR Capabilities
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>👥 View Employee List</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>✅ Mark Attendance</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>💵 Generate & Mark Paid</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>❌ No Delete Access</p>
                </div>
              </div>
            </div>
          )}

          {currentUser.role === 'Employee' && (
            <div style={{ marginTop: "30px", padding: "20px", background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", borderRadius: "12px", boxShadow: "0 4px 12px rgba(59, 130, 246, 0.15)" }}>
              <h3 style={{ margin: "0 0 12px 0", color: "#fff", fontSize: "18px", fontWeight: "600" }}>
                👩‍💻 Your Access
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>📊 View My Attendance</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>💰 View My Salary</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>📄 Download Payslip</p>
                </div>
                <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.15)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
                  <p style={{ margin: 0, color: "#fff", fontSize: "14px", fontWeight: "600" }}>❌ No Add/Delete Access</p>
                </div>
              </div>
            </div>
          )}

          {/* Birthdays, Anniversaries & Recent Joiners Section */}
          <div style={{ marginTop: "30px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
            {/* Upcoming Birthdays */}
            <div style={sectionCard}>
              <h3 style={sectionTitle}>🎂 Upcoming Birthdays</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {upcomingBirthdays.length > 0 ? (
                  upcomingBirthdays.map((emp) => {
                    const dob = new Date(emp.dateOfBirth);
                    const today = new Date();
                    const thisYearBirthday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
                    const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
                    return (
                      <div 
                        key={emp.id}
                        style={{
                          padding: "12px",
                          background: "#fef3c7",
                          borderRadius: "8px",
                          border: "2px solid #fbbf24",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}
                      >
                        <div>
                          <p style={{ margin: 0, fontWeight: "600", color: "#1e293b", fontSize: "14px" }}>{emp.name}</p>
                          <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>{emp.role}</p>
                        </div>
                        <span style={{
                          background: "#f59e0b",
                          color: "white",
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600"
                        }}>
                          {daysUntil === 0 ? "Today!" : `${daysUntil} days`}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ textAlign: "center", color: "#94a3b8", padding: "20px", fontSize: "14px" }}>
                    No upcoming birthdays
                  </p>
                )}
              </div>
            </div>

            {/* Work Anniversaries */}
            <div style={sectionCard}>
              <h3 style={sectionTitle}>🎉 Work Anniversaries</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {upcomingAnniversaries.length > 0 ? (
                  upcomingAnniversaries.map((emp) => {
                    const joinDate = new Date(emp.joiningDate);
                    const today = new Date();
                    const thisYearAnniversary = new Date(today.getFullYear(), joinDate.getMonth(), joinDate.getDate());
                    const daysUntil = Math.ceil((thisYearAnniversary - today) / (1000 * 60 * 60 * 24));
                    const years = today.getFullYear() - joinDate.getFullYear();
                    return (
                      <div 
                        key={emp.id}
                        style={{
                          padding: "12px",
                          background: "#dbeafe",
                          borderRadius: "8px",
                          border: "2px solid #60a5fa",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}
                      >
                        <div>
                          <p style={{ margin: 0, fontWeight: "600", color: "#1e293b", fontSize: "14px" }}>{emp.name}</p>
                          <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>{years} {years === 1 ? 'year' : 'years'} with us</p>
                        </div>
                        <span style={{
                          background: "#3b82f6",
                          color: "white",
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600"
                        }}>
                          {daysUntil === 0 ? "Today!" : `${daysUntil} days`}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ textAlign: "center", color: "#94a3b8", padding: "20px", fontSize: "14px" }}>
                    No upcoming anniversaries
                  </p>
                )}
              </div>
            </div>

            {/* Recent Joiners */}
            <div style={sectionCard}>
              <h3 style={sectionTitle}>👋 New Joiners</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {recentJoiners.length > 0 ? (
                  recentJoiners.map((emp) => (
                    <div 
                      key={emp.id}
                      style={{
                        padding: "12px",
                        background: "#f0fdf4",
                        borderRadius: "8px",
                        border: "2px solid #86efac",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontWeight: "600", color: "#1e293b", fontSize: "14px" }}>{emp.name}</p>
                        <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>{emp.role}</p>
                      </div>
                      <span style={{
                        background: "#10b981",
                        color: "white",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600"
                      }}>
                        {new Date(emp.joiningDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ textAlign: "center", color: "#94a3b8", padding: "20px", fontSize: "14px" }}>
                    No new joiners recently
                  </p>
                )}
              </div>
            </div>
          </div>

          {showEmergencyLeave && (
            <div style={modalOverlay} onClick={() => setShowEmergencyLeave(false)}>
              <div style={modalContent} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                    Emergency Leave
                  </h3>
                  <button 
                    onClick={() => setShowEmergencyLeave(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "24px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>
                <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
                  Select employee to mark emergency leave (for urgent situations without prior application)
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "400px", overflow: "auto" }}>
                  {employees.filter(emp => emp.status === "present").map((employee) => (
                    <div 
                      key={employee.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px",
                        background: "#f8fafc",
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0"
                      }}
                    >
                      <span style={{ color: "#1e293b", fontWeight: "500" }}>{employee.name}</span>
                      <button
                        onClick={() => handleEmergencyLeave(employee.id, employee.name)}
                        style={{
                          background: "#ef4444",
                          color: "white",
                          border: "none",
                          padding: "8px 16px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600"
                        }}
                      >
                        Mark Leave
                      </button>
                    </div>
                  ))}
                  {employees.filter(emp => emp.status === "present").length === 0 && (
                    <p style={{ textAlign: "center", color: "#94a3b8", padding: "20px" }}>
                      No employees present today
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* View Reports Modal */}
          {showReports && (
            <div style={modalOverlay} onClick={() => setShowReports(false)}>
              <div style={{...modalContent, maxWidth: "1100px", maxHeight: "90vh"}} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
                    📊 Analytics & Reports
                  </h3>
                  <button 
                    onClick={() => setShowReports(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "28px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Attendance Graph */}
                <div style={{ marginBottom: "30px" }}>
                  <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                    📈 Attendance Trend (Last 7 Days)
                  </h4>
                  <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: "12px", height: "200px" }}>
                      {getAttendanceData().map((day, index) => {
                        const percentage = (day.present / day.total) * 100;
                        return (
                          <div key={index} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                            <div style={{ 
                              background: "linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)",
                              width: "100%",
                              height: `${percentage}%`,
                              minHeight: "20px",
                              borderRadius: "6px 6px 0 0",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontSize: "12px",
                              fontWeight: "600",
                              position: "relative",
                              boxShadow: "0 -2px 8px rgba(59, 130, 246, 0.3)"
                            }}>
                              <span style={{ position: "absolute", top: "-20px", color: "#1e293b" }}>{day.present}</span>
                            </div>
                            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "500" }}>{day.date}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "30px" }}>
                  {/* Department Distribution */}
                  <div>
                    <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                      🏢 Department Distribution
                    </h4>
                    <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                      {getDepartmentStats().map((dept, index) => {
                        const maxCount = Math.max(...getDepartmentStats().map(d => d.count));
                        const percentage = (dept.count / maxCount) * 100;
                        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
                        return (
                          <div key={index} style={{ marginBottom: "16px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                              <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "500" }}>{dept.dept}</span>
                              <span style={{ fontSize: "14px", color: "#64748b", fontWeight: "600" }}>{dept.count}</span>
                            </div>
                            <div style={{ 
                              background: "#e2e8f0",
                              height: "10px",
                              borderRadius: "10px",
                              overflow: "hidden"
                            }}>
                              <div style={{
                                background: colors[index % colors.length],
                                width: `${percentage}%`,
                                height: "100%",
                                borderRadius: "10px",
                                transition: "width 0.3s ease"
                              }}></div>
                            </div>
                          </div>
                        );
                      })}
                      {getDepartmentStats().length === 0 && (
                        <p style={{ textAlign: "center", color: "#94a3b8", margin: 0 }}>No department data</p>
                      )}
                    </div>
                  </div>

                  {/* Top Performers */}
                  <div>
                    <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                      ⭐ Top Performers
                    </h4>
                    <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                      {getPerformanceStats().map((emp, index) => (
                        <div key={index} style={{ 
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "12px",
                          background: "white",
                          borderRadius: "8px",
                          marginBottom: "10px",
                          border: "1px solid #e2e8f0"
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <div style={{
                              width: "32px",
                              height: "32px",
                              borderRadius: "50%",
                              background: index === 0 ? "#fbbf24" : index === 1 ? "#94a3b8" : "#c2410c",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontSize: "14px",
                              fontWeight: "700"
                            }}>
                              {index + 1}
                            </div>
                            <div>
                              <p style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>{emp.name}</p>
                              <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>{emp.role}</p>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <p style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#f59e0b" }}>⭐ {emp.avgRating}</p>
                            <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#94a3b8" }}>{emp.reviewCount} reviews</p>
                          </div>
                        </div>
                      ))}
                      {getPerformanceStats().length === 0 && (
                        <p style={{ textAlign: "center", color: "#94a3b8", margin: 0 }}>No reviews yet</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Employee Review Management */}
                <div>
                  <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                    ✍️ Employee Reviews
                  </h4>
                  
                  {/* Add Review Form */}
                  <div style={{ background: "#f0fdf4", padding: "20px", borderRadius: "12px", marginBottom: "20px", border: "2px solid #86efac" }}>
                    <h5 style={{ margin: "0 0 16px 0", color: "#166534", fontSize: "16px", fontWeight: "600" }}>Add New Review</h5>
                    <form onSubmit={handleAddReview} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr auto", gap: "12px", alignItems: "end" }}>
                      <div>
                        <label style={labelStyle}>Employee</label>
                        <select
                          value={newReview.employeeId}
                          onChange={(e) => setNewReview({...newReview, employeeId: e.target.value})}
                          required
                          style={inputStyle}
                        >
                          <option value="">Select Employee</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Rating</label>
                        <select
                          value={newReview.rating}
                          onChange={(e) => setNewReview({...newReview, rating: parseInt(e.target.value)})}
                          style={inputStyle}
                        >
                          <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                          <option value="4">⭐⭐⭐⭐ (4)</option>
                          <option value="3">⭐⭐⭐ (3)</option>
                          <option value="2">⭐⭐ (2)</option>
                          <option value="1">⭐ (1)</option>
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Feedback</label>
                        <input
                          type="text"
                          value={newReview.feedback}
                          onChange={(e) => setNewReview({...newReview, feedback: e.target.value})}
                          placeholder="Enter review feedback..."
                          required
                          style={inputStyle}
                        />
                      </div>
                      <button type="submit" style={{...primaryButtonStyle, padding: "10px 20px"}}>
                        Add Review
                      </button>
                    </form>
                  </div>

                  {/* Reviews List */}
                  <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", maxHeight: "300px", overflow: "auto" }}>
                    {employeeReviews.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {employeeReviews.map(review => (
                          <div key={review.id} style={{
                            background: "white",
                            padding: "16px",
                            borderRadius: "10px",
                            border: "1px solid #e2e8f0",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                          }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                                <h6 style={{ margin: 0, color: "#1e293b", fontSize: "15px", fontWeight: "600" }}>{review.employeeName}</h6>
                                <span style={{ color: "#64748b", fontSize: "13px" }}>• {review.employeeRole}</span>
                                <span style={{ marginLeft: "auto", fontSize: "16px" }}>{"⭐".repeat(review.rating)}</span>
                              </div>
                              <p style={{ margin: "0 0 6px 0", color: "#475569", fontSize: "14px" }}>{review.feedback}</p>
                              <span style={{ fontSize: "12px", color: "#94a3b8" }}>{new Date(review.reviewDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                            <button
                              onClick={() => handleDeleteReview(review.id)}
                              style={{
                                background: "#fee2e2",
                                color: "#dc2626",
                                border: "none",
                                padding: "8px 14px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "13px",
                                fontWeight: "600",
                                marginLeft: "16px"
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ textAlign: "center", color: "#94a3b8", margin: 0 }}>No reviews added yet. Add your first review above!</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Auto Leave System Explanation Modal */}
          {showAutoLeaveExplanation && (
            <div style={modalOverlay} onClick={() => setShowAutoLeaveExplanation(false)}>
              <div style={{...modalContent, maxWidth: "900px", maxHeight: "90vh"}} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
                    🤖 Automatic Unpaid Leave System
                  </h3>
                  <button 
                    onClick={() => setShowAutoLeaveExplanation(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "28px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>

                <div style={{ background: "#f0f9ff", padding: "20px", borderRadius: "12px", marginBottom: "24px", border: "2px solid #60a5fa" }}>
                  <h4 style={{ margin: "0 0 12px 0", color: "#1e40af", fontSize: "18px", fontWeight: "600" }}>
                    📋 System Overview
                  </h4>
                  <p style={{ margin: 0, color: "#1e293b", fontSize: "14px", lineHeight: "1.6" }}>
                    This system automatically checks if any employee did not come to office without informing and did not apply for leave, 
                    then the system automatically marks their <strong>Unpaid Leave</strong>. This process runs automatically every day.
                  </p>
                </div>

                <div style={{ marginBottom: "24px" }}>
                  <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                    ⚙️ How It Works (Step by Step Logic)
                  </h4>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {[
                      {
                        step: "1",
                        title: "Daily Auto-Check",
                        desc: "System automatically checks 2 seconds after page load (only once per day)\n• Runs in background without interruption\n• Date is stored in localStorage to prevent duplicate checks",
                        color: "#3b82f6"
                      },
                      {
                        step: "2",
                        title: "Holiday & Weekend Validation",
                        desc: "First checks if today is a public holiday or weekend (Saturday/Sunday)\n• If YES: Skip (no action taken)\n• If NO: Continue to next step",
                        color: "#10b981"
                      },
                      {
                        step: "3",
                        title: "Employee Status Check",
                        desc: "For each employee, system checks 3 conditions:\n• Did they mark attendance today?\n• Do they have approved leave application?\n• Do they have unpaid leave balance available?",
                        color: "#f59e0b"
                      },
                      {
                        step: "4",
                        title: "Automatic Marking Decision",
                        desc: "If employee:\n• Did NOT mark attendance\n• Did NOT apply for leave\n• HAS unpaid leave balance\n\nThen: System automatically marks Unpaid Leave",
                        color: "#ef4444"
                      },
                      {
                        step: "5",
                        title: "Balance Update",
                        desc: "Employee's unpaid leave balance is automatically reduced by 1\n• From 12 total, 1 is consumed\n• Remaining balance is updated in real-time",
                        color: "#8b5cf6"
                      },
                      {
                        step: "6",
                        title: "Activity & Notification",
                        desc: "Dashboard activity feed is updated with:\n• 'Employee Name marked as Unpaid Leave (Auto)'\n• Timestamp: 'Just now'\n• Visible to all users instantly",
                        color: "#06b6d4"
                      }
                    ].map((item, index) => (
                      <div key={index} style={{
                        display: "flex",
                        gap: "16px",
                        padding: "16px",
                        background: "white",
                        borderRadius: "10px",
                        border: "2px solid #e2e8f0",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
                      }}>
                        <div style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          background: item.color,
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "20px",
                          fontWeight: "700",
                          flexShrink: 0
                        }}>
                          {item.step}
                        </div>
                        <div>
                          <h5 style={{ margin: "0 0 8px 0", color: "#1e293b", fontSize: "15px", fontWeight: "600" }}>
                            {item.title}
                          </h5>
                          <p style={{ margin: 0, color: "#64748b", fontSize: "13px", lineHeight: "1.5", whiteSpace: "pre-line" }}>
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: "24px" }}>
                  <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
                    ✅ Benefits & Features
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    {[
                      { icon: "🎯", text: "100% Automatic - No manual work" },
                      { icon: "📅", text: "Skips Holidays & Weekends" },
                      { icon: "💰", text: "Auto leave balance management" },
                      { icon: "📊", text: "Saves in attendance records" },
                      { icon: "🔔", text: "Notifications in activity feed" },
                      { icon: "⚡", text: "Real-time updates throughout system" }
                    ].map((item, index) => (
                      <div key={index} style={{
                        padding: "12px",
                        background: "#f0fdf4",
                        borderRadius: "8px",
                        border: "1px solid #86efac",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                      }}>
                        <span style={{ fontSize: "20px" }}>{item.icon}</span>
                        <span style={{ color: "#166534", fontSize: "13px", fontWeight: "500" }}>{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: "#fef2f2", padding: "16px", borderRadius: "10px", border: "1px solid #fecaca", marginBottom: "20px" }}>
                  <h5 style={{ margin: "0 0 8px 0", color: "#dc2626", fontSize: "15px", fontWeight: "600" }}>
                    ⚠️ Important Notes
                  </h5>
                  <ul style={{ margin: 0, paddingLeft: "20px", color: "#991b1b", fontSize: "13px", lineHeight: "1.8" }}>
                    <li>If employee's unpaid leave balance is exhausted, a warning will be shown</li>
                    <li>You can also manually trigger using "Mark Unpaid Leaves" button</li>
                    <li>System runs automatically only once per day (no duplicate marking)</li>
                    <li>No automatic marking on weekends (Sat/Sun) and public holidays</li>
                  </ul>
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  <button 
                    onClick={() => {
                      setShowAutoLeaveExplanation(false);
                      checkAndMarkUnpaidLeaves();
                    }}
                    style={{
                      flex: 1,
                      background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                      color: "white",
                      border: "none",
                      padding: "14px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "600",
                      boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
                    }}
                  >
                    🚀 Run Manual Check Now
                  </button>
                  <button 
                    onClick={() => setShowAutoLeaveExplanation(false)}
                    style={{
                      flex: 1,
                      background: "#e5e7eb",
                      color: "#374151",
                      border: "none",
                      padding: "14px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "600"
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Leave Balance Modal */}
          {showLeaveBalance && (
            <div style={modalOverlay} onClick={() => setShowLeaveBalance(false)}>
              <div style={{...modalContent, maxWidth: "900px", maxHeight: "90vh"}} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                  <div>
                    <h3 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
                      📋 Employee Leave Balances
                    </h3>
                    <p style={{ margin: "6px 0 0 0", color: "#64748b", fontSize: "14px" }}>
                      Annual Leave Allocation: 12 Paid + 18 Unpaid per employee
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowLeaveBalance(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "28px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Summary Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
                  {(() => {
                    let totalPaidUsed = 0;
                    let totalUnpaidUsed = 0;
                    let totalEmployees = employees.length;
                    
                    employees.forEach(emp => {
                      const balance = leaveBalances[emp.id] || { usedPaid: 0, usedUnpaid: 0 };
                      totalPaidUsed += balance.usedPaid;
                      totalUnpaidUsed += balance.usedUnpaid;
                    });
                    
                    const totalPaidAvailable = totalEmployees * 12;
                    const totalUnpaidAvailable = totalEmployees * 18;
                    
                    return (
                      <>
                        <div style={{
                          background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                          padding: "20px",
                          borderRadius: "12px",
                          boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
                        }}>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.9)", fontSize: "13px", fontWeight: "600" }}>Total Paid Leaves</p>
                          <h2 style={{ margin: "8px 0 4px 0", color: "white", fontSize: "32px", fontWeight: "700" }}>{totalPaidAvailable}</h2>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.85)", fontSize: "12px" }}>Used: {totalPaidUsed}</p>
                        </div>
                        <div style={{
                          background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                          padding: "20px",
                          borderRadius: "12px",
                          boxShadow: "0 4px 12px rgba(245, 158, 11, 0.3)"
                        }}>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.9)", fontSize: "13px", fontWeight: "600" }}>Total Unpaid Leaves</p>
                          <h2 style={{ margin: "8px 0 4px 0", color: "white", fontSize: "32px", fontWeight: "700" }}>{totalUnpaidAvailable}</h2>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.85)", fontSize: "12px" }}>Used: {totalUnpaidUsed}</p>
                        </div>
                        <div style={{
                          background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                          padding: "20px",
                          borderRadius: "12px",
                          boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
                        }}>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.9)", fontSize: "13px", fontWeight: "600" }}>Total Employees</p>
                          <h2 style={{ margin: "8px 0 4px 0", color: "white", fontSize: "32px", fontWeight: "700" }}>{totalEmployees}</h2>
                          <p style={{ margin: 0, color: "rgba(255, 255, 255, 0.85)", fontSize: "12px" }}>Active workforce</p>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Employee Leave Details */}
                <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "20px", border: "1px solid #e2e8f0", maxHeight: "500px", overflow: "auto" }}>
                  {employees.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {employees.map(emp => {
                        const balance = leaveBalances[emp.id] || { 
                          paidLeaves: 12, 
                          unpaidLeaves: 18, 
                          usedPaid: 0, 
                          usedUnpaid: 0 
                        };
                        const remainingPaid = balance.paidLeaves - balance.usedPaid;
                        const remainingUnpaid = balance.unpaidLeaves - balance.usedUnpaid;
                        const paidPercentage = (remainingPaid / balance.paidLeaves) * 100;
                        const unpaidPercentage = (remainingUnpaid / balance.unpaidLeaves) * 100;
                        
                        return (
                          <div key={emp.id} style={{
                            background: "white",
                            padding: "20px",
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)"
                          }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                              <div>
                                <h4 style={{ margin: 0, color: "#1e293b", fontSize: "16px", fontWeight: "600" }}>{emp.name}</h4>
                                <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "13px" }}>{emp.role} • {emp.department}</p>
                              </div>
                              <div style={{ display: "flex", gap: "12px" }}>
                                <div style={{ textAlign: "center" }}>
                                  <p style={{ margin: 0, color: "#3b82f6", fontSize: "20px", fontWeight: "700" }}>{remainingPaid}</p>
                                  <p style={{ margin: "2px 0 0 0", color: "#94a3b8", fontSize: "11px" }}>Paid Left</p>
                                </div>
                                <div style={{ textAlign: "center" }}>
                                  <p style={{ margin: 0, color: "#f59e0b", fontSize: "20px", fontWeight: "700" }}>{remainingUnpaid}</p>
                                  <p style={{ margin: "2px 0 0 0", color: "#94a3b8", fontSize: "11px" }}>Unpaid Left</p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Paid Leave Progress Bar */}
                            <div style={{ marginBottom: "12px" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                                <span style={{ fontSize: "13px", color: "#1e293b", fontWeight: "600" }}>💵 Paid Leaves</span>
                                <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>
                                  {balance.usedPaid} used / {balance.paidLeaves} total
                                </span>
                              </div>
                              <div style={{
                                background: "#e0e7ff",
                                height: "12px",
                                borderRadius: "10px",
                                overflow: "hidden",
                                position: "relative"
                              }}>
                                <div style={{
                                  background: paidPercentage > 30 
                                    ? "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)" 
                                    : "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)",
                                  width: `${100 - paidPercentage}%`,
                                  height: "100%",
                                  borderRadius: "10px",
                                  transition: "width 0.3s ease",
                                  boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.1)"
                                }}></div>
                              </div>
                            </div>
                            
                            {/* Unpaid Leave Progress Bar */}
                            <div>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                                <span style={{ fontSize: "13px", color: "#1e293b", fontWeight: "600" }}>💳 Unpaid Leaves</span>
                                <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>
                                  {balance.usedUnpaid} used / {balance.unpaidLeaves} total
                                </span>
                              </div>
                              <div style={{
                                background: "#fef3c7",
                                height: "12px",
                                borderRadius: "10px",
                                overflow: "hidden",
                                position: "relative"
                              }}>
                                <div style={{
                                  background: unpaidPercentage > 30 
                                    ? "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)" 
                                    : "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)",
                                  width: `${100 - unpaidPercentage}%`,
                                  height: "100%",
                                  borderRadius: "10px",
                                  transition: "width 0.3s ease",
                                  boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.1)"
                                }}></div>
                              </div>
                            </div>
                            
                            {/* Warning if low balance */}
                            {(remainingPaid <= 3 || remainingUnpaid <= 3) && (
                              <div style={{
                                marginTop: "12px",
                                padding: "8px 12px",
                                background: "#fef2f2",
                                borderRadius: "6px",
                                border: "1px solid #fecaca",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                              }}>
                                <span style={{ fontSize: "16px" }}>⚠️</span>
                                <p style={{ margin: 0, color: "#dc2626", fontSize: "12px", fontWeight: "600" }}>
                                  Low leave balance - Please plan accordingly
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p style={{ textAlign: "center", color: "#94a3b8", padding: "40px", margin: 0 }}>No employees found</p>
                  )}
                </div>

                {/* Info Footer */}
                <div style={{
                  marginTop: "20px",
                  padding: "16px",
                  background: "#f0f9ff",
                  borderRadius: "10px",
                  border: "1px solid #bae6fd"
                }}>
                  <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#3b82f6" }}></div>
                      <span style={{ fontSize: "13px", color: "#0c4a6e", fontWeight: "600" }}>Paid Leaves (12/year)</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#f59e0b" }}></div>
                      <span style={{ fontSize: "13px", color: "#0c4a6e", fontWeight: "600" }}>Unpaid Leaves (18/year)</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#ef4444" }}></div>
                      <span style={{ fontSize: "13px", color: "#0c4a6e", fontWeight: "600" }}>Critical (≤ 30% remaining)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Holidays Modal */}
          {showHolidays && (
            <div style={modalOverlay} onClick={() => setShowHolidays(false)}>
              <div style={{...modalContent, maxWidth: "700px"}} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
                    🇮🇳 India Public Holidays 2026
                  </h3>
                  <button 
                    onClick={() => setShowHolidays(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "28px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>

                {(() => {
                  const today = new Date();
                  const nextHoliday = indiaHolidays2026.find(h => new Date(h.date) >= today);
                  
                  if (nextHoliday) {
                    const holidayDate = new Date(nextHoliday.date);
                    const isToday = nextHoliday.date === today.toISOString().split('T')[0];
                    const daysUntil = Math.ceil((holidayDate - today) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div style={{
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        padding: "20px",
                        borderRadius: "12px",
                        marginBottom: "24px",
                        boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                          <div style={{
                            width: "60px",
                            height: "60px",
                            background: "rgba(255, 255, 255, 0.2)",
                            borderRadius: "12px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            backdropFilter: "blur(10px)",
                            border: "2px solid rgba(255, 255, 255, 0.3)"
                          }}>
                            <span style={{ color: "white", fontSize: "24px", fontWeight: "700", lineHeight: 1 }}>
                              {holidayDate.getDate()}
                            </span>
                            <span style={{ color: "rgba(255, 255, 255, 0.9)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase" }}>
                              {holidayDate.toLocaleDateString('en-IN', { month: 'short' })}
                            </span>
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: 0, color: "white", fontSize: "18px", fontWeight: "700" }}>
                              {isToday ? "🎉 Today's Holiday!" : "🔜 Next Holiday"}
                            </p>
                            <p style={{ margin: "4px 0 0 0", color: "rgba(255, 255, 255, 0.95)", fontSize: "16px", fontWeight: "500" }}>
                              {nextHoliday.name}
                            </p>
                            {!isToday && (
                              <p style={{ margin: "4px 0 0 0", color: "rgba(255, 255, 255, 0.85)", fontSize: "13px" }}>
                                {daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }
                })()}

                <div style={{ background: "#f8fafc", borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" }}>
                        <th style={{ padding: "14px 20px", textAlign: "left", color: "white", fontSize: "14px", fontWeight: "600" }}>Date</th>
                        <th style={{ padding: "14px 20px", textAlign: "left", color: "white", fontSize: "14px", fontWeight: "600" }}>Day</th>
                        <th style={{ padding: "14px 20px", textAlign: "left", color: "white", fontSize: "14px", fontWeight: "600" }}>Holiday</th>
                        <th style={{ padding: "14px 20px", textAlign: "center", color: "white", fontSize: "14px", fontWeight: "600" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {indiaHolidays2026.map((holiday, index) => {
                        const holidayDate = new Date(holiday.date);
                        const today = new Date();
                        const isPast = holidayDate < today && holiday.date !== today.toISOString().split('T')[0];
                        const isToday = holiday.date === today.toISOString().split('T')[0];
                        const isUpcoming = holidayDate > today;
                        
                        return (
                          <tr 
                            key={index}
                            style={{
                              background: index % 2 === 0 ? "white" : "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                              opacity: isPast ? 0.5 : 1
                            }}
                          >
                            <td style={{ padding: "16px 20px" }}>
                              <span style={{ color: "#1e293b", fontSize: "14px", fontWeight: "600" }}>
                                {holidayDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                            </td>
                            <td style={{ padding: "16px 20px" }}>
                              <span style={{ color: "#64748b", fontSize: "14px" }}>
                                {holidayDate.toLocaleDateString('en-IN', { weekday: 'long' })}
                              </span>
                            </td>
                            <td style={{ padding: "16px 20px" }}>
                              <span style={{ color: "#1e293b", fontSize: "14px", fontWeight: "500" }}>
                                {holiday.name}
                              </span>
                            </td>
                            <td style={{ padding: "16px 20px", textAlign: "center" }}>
                              {isToday && (
                                <span style={{
                                  background: "#10b981",
                                  color: "white",
                                  padding: "4px 12px",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                  fontWeight: "600"
                                }}>
                                  Today
                                </span>
                              )}
                              {isUpcoming && (
                                <span style={{
                                  background: "#dbeafe",
                                  color: "#1e40af",
                                  padding: "4px 12px",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                  fontWeight: "600"
                                }}>
                                  Upcoming
                                </span>
                              )}
                              {isPast && (
                                <span style={{
                                  background: "#f1f5f9",
                                  color: "#94a3b8",
                                  padding: "4px 12px",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                  fontWeight: "600"
                                }}>
                                  Past
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{
                  marginTop: "20px",
                  padding: "16px",
                  background: "#f0f9ff",
                  borderRadius: "10px",
                  border: "1px solid #bae6fd",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px"
                }}>
                  <span style={{ fontSize: "24px" }}>ℹ️</span>
                  <div>
                    <p style={{ margin: 0, color: "#0c4a6e", fontSize: "13px", fontWeight: "600" }}>
                      Total: {indiaHolidays2026.length} National & Regional Holidays
                    </p>
                    <p style={{ margin: "4px 0 0 0", color: "#075985", fontSize: "12px" }}>
                      No unpaid leave will be marked on public holidays
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add Employee Modal */}
          {showAddEmployee && (
            <div style={modalOverlay} onClick={() => setShowAddEmployee(false)}>
              <div style={modalContent} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                    Add New Employee
                  </h3>
                  <button 
                    onClick={() => setShowAddEmployee(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "24px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={handleAddEmployee} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={labelStyle}>Full Name *</label>
                      <input
                        type="text"
                        value={newEmployee.name}
                        onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                        required
                        placeholder="John Doe"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Role *</label>
                      <input
                        type="text"
                        value={newEmployee.role}
                        onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                        required
                        placeholder="Software Engineer"
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={labelStyle}>Department *</label>
                      <input
                        type="text"
                        value={newEmployee.department}
                        onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                        required
                        placeholder="Engineering"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Email *</label>
                      <input
                        type="email"
                        value={newEmployee.email}
                        onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                        required
                        placeholder="john@company.com"
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={labelStyle}>Phone *</label>
                      <input
                        type="tel"
                        value={newEmployee.phone}
                        onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
                        required
                        placeholder="+91 98765 43210"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Status</label>
                      <select
                        value={newEmployee.status}
                        onChange={(e) => setNewEmployee({...newEmployee, status: e.target.value})}
                        style={inputStyle}
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={labelStyle}>Date of Birth</label>
                      <input
                        type="date"
                        value={newEmployee.dateOfBirth}
                        onChange={(e) => setNewEmployee({...newEmployee, dateOfBirth: e.target.value})}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Joining Date *</label>
                      <input
                        type="date"
                        value={newEmployee.joiningDate}
                        onChange={(e) => setNewEmployee({...newEmployee, joiningDate: e.target.value})}
                        required
                        style={inputStyle}
                      />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button type="submit" style={primaryButtonStyle}>
                      Add Employee
                    </button>
                    <button type="button" onClick={() => setShowAddEmployee(false)} style={secondaryButtonStyle}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Profile Modal */}
          {showEditProfile && (
            <div style={modalOverlay} onClick={() => setShowEditProfile(false)}>
              <div style={{...modalContent, maxWidth: "800px", maxHeight: "90vh", overflow: "auto"}} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h3 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
                    👤 Edit Profile
                  </h3>
                  <button 
                    onClick={() => setShowEditProfile(false)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "28px",
                      cursor: "pointer",
                      color: "#64748b"
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Profile Photo Section */}
                <div style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  alignItems: "center", 
                  marginBottom: "30px",
                  padding: "20px",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: "16px"
                }}>
                  <div style={{ 
                    position: "relative",
                    marginBottom: "16px"
                  }}>
                    <div style={{
                      width: "120px",
                      height: "120px",
                      borderRadius: "50%",
                      background: userProfile.photo ? `url(${userProfile.photo})` : "#e5e7eb",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      border: "4px solid white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "48px",
                      color: "#64748b",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
                    }}>
                      {!userProfile.photo && "👤"}
                    </div>
                    <label 
                      htmlFor="photo-upload"
                      style={{
                        position: "absolute",
                        bottom: "0",
                        right: "0",
                        background: "#3b82f6",
                        color: "white",
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        border: "3px solid white",
                        fontSize: "18px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                      }}
                    >
                      📷
                    </label>
                    <input 
                      id="photo-upload"
                      type="file" 
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      style={{ display: "none" }}
                    />
                  </div>
                  <h4 style={{ margin: 0, color: "white", fontSize: "20px", fontWeight: "600" }}>
                    {userProfile.name}
                  </h4>
                  <p style={{ margin: "4px 0 0 0", color: "rgba(255, 255, 255, 0.9)", fontSize: "14px" }}>
                    {userProfile.role}
                  </p>
                </div>

                <form onSubmit={handleProfileUpdate} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  {/* Personal Information */}
                  <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "16px", fontWeight: "600" }}>
                      📝 Personal Information
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <div>
                        <label style={labelStyle}>Full Name *</label>
                        <input
                          type="text"
                          value={userProfile.name}
                          onChange={(e) => setUserProfile({...userProfile, name: e.target.value})}
                          required
                          placeholder="Enter full name"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Email *</label>
                        <input
                          type="email"
                          value={userProfile.email}
                          onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                          required
                          placeholder="email@example.com"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Phone *</label>
                        <input
                          type="tel"
                          value={userProfile.phone}
                          onChange={(e) => setUserProfile({...userProfile, phone: e.target.value})}
                          required
                          placeholder="+91 98765 43210"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Date of Birth</label>
                        <input
                          type="date"
                          value={userProfile.dateOfBirth}
                          onChange={(e) => setUserProfile({...userProfile, dateOfBirth: e.target.value})}
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "16px", fontWeight: "600" }}>
                      💼 Professional Information
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                      <div>
                        <label style={labelStyle}>Role *</label>
                        <input
                          type="text"
                          value={userProfile.role}
                          onChange={(e) => setUserProfile({...userProfile, role: e.target.value})}
                          required
                          placeholder="Administrator"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Department *</label>
                        <input
                          type="text"
                          value={userProfile.department}
                          onChange={(e) => setUserProfile({...userProfile, department: e.target.value})}
                          required
                          placeholder="Management"
                          style={inputStyle}
                        />
                      </div>
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label style={labelStyle}>Joining Date</label>
                        <input
                          type="date"
                          value={userProfile.joiningDate}
                          onChange={(e) => setUserProfile({...userProfile, joiningDate: e.target.value})}
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 16px 0", color: "#1e293b", fontSize: "16px", fontWeight: "600" }}>
                      📍 Address Information
                    </h4>
                    <div>
                      <label style={labelStyle}>Address</label>
                      <textarea
                        value={userProfile.address}
                        onChange={(e) => setUserProfile({...userProfile, address: e.target.value})}
                        placeholder="Enter full address"
                        rows="3"
                        style={{
                          ...inputStyle,
                          resize: "vertical",
                          minHeight: "80px"
                        }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "12px", marginTop: "10px" }}>
                    <button type="submit" style={{
                      ...primaryButtonStyle,
                      flex: 1
                    }}>
                      💾 Save Changes
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowEditProfile(false)} 
                      style={{
                        ...secondaryButtonStyle,
                        flex: 1
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, bgColor }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      style={{
        ...cardStyle,
        background: "white",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        transform: isHovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: isHovered ? "0 8px 24px rgba(0,0,0,0.12)" : "0 1px 3px rgba(0,0,0,0.1)",
        transition: "all 0.3s ease",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden"
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{
        position: "absolute",
        top: 0,
        right: 0,
        width: "100px",
        height: "100px",
        background: bgColor,
        borderRadius: "50%",
        transform: "translate(30%, -30%)",
        opacity: 0.3
      }}></div>
      <div style={{
        width: "60px",
        height: "60px",
        borderRadius: "12px",
        background: bgColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "28px",
        boxShadow: `0 4px 12px ${bgColor}`,
        position: "relative",
        zIndex: 1
      }}>
        {icon}
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>
        <p style={{ color: "#64748b", fontSize: "14px", margin: 0, fontWeight: "500" }}>{title}</p>
        <h2 style={{ color: color, fontSize: "36px", margin: "4px 0 0 0", fontWeight: "700" }}>{value}</h2>
      </div>
    </div>
  );
}

function ActivityItem({ name, action, time }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 16px",
        background: isHovered ? "#f1f5f9" : "#f8fafc",
        borderRadius: "10px",
        borderLeft: "3px solid #3b82f6",
        transition: "all 0.2s ease",
        cursor: "pointer"
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          background: "#3b82f6",
          boxShadow: "0 0 8px rgba(59, 130, 246, 0.4)"
        }}></div>
        <p style={{ margin: 0, color: "#1e293b", fontSize: "14px" }}>
          <strong>{name}</strong> {action}
        </p>
      </div>
      <span style={{ 
        color: "#94a3b8", 
        fontSize: "12px",
        background: "#e2e8f0",
        padding: "4px 10px",
        borderRadius: "12px",
        fontWeight: "500"
      }}>{time}</span>
    </div>
  );
}

function QuickActionBtn({ icon, text, onClick }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <button 
      style={{
        background: isHovered 
          ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
          : "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
        color: "white",
        border: "none",
        padding: "14px 18px",
        borderRadius: "10px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "600",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        transition: "all 0.3s ease",
        transform: isHovered ? "translateY(-2px)" : "translateY(0)",
        boxShadow: isHovered ? "0 8px 20px rgba(59, 130, 246, 0.3)" : "0 2px 8px rgba(59, 130, 246, 0.2)",
        position: "relative",
        overflow: "hidden"
      }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span style={{ fontSize: "20px" }}>{icon}</span>
      <span>{text}</span>
      <span style={{ 
        marginLeft: "auto", 
        fontSize: "16px",
        opacity: isHovered ? 1 : 0,
        transition: "opacity 0.3s ease"
      }}>→</span>
    </button>
  );
}

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: "20px"
};

const cardStyle = {
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
};

const sectionCard = {
  background: "white",
  padding: "26px",
  borderRadius: "16px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  border: "1px solid #f1f5f9"
};

const sectionTitle = {
  margin: "0 0 20px 0",
  color: "#1e293b",
  fontSize: "20px",
  fontWeight: "700",
  paddingBottom: "12px",
  borderBottom: "2px solid #f1f5f9"
};

const modalOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000
};

const modalContent = {
  background: "white",
  padding: "30px",
  borderRadius: "12px",
  maxWidth: "600px",
  width: "90%",
  maxHeight: "80vh",
  overflow: "auto",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
};

const labelStyle = {
  display: "block",
  marginBottom: "6px",
  color: "#1e293b",
  fontSize: "14px",
  fontWeight: "600"
};

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  border: "2px solid #e2e8f0",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box",
  transition: "border-color 0.2s"
};

const primaryButtonStyle = {
  flex: 1,
  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
  color: "white",
  border: "none",
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
  boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
};

const secondaryButtonStyle = {
  flex: 1,
  background: "#e5e7eb",
  color: "#374151",
  border: "none",
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600"
};
