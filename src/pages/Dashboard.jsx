import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import HolidayCalendar from "../components/HolidayCalendar";
import { employeesAPI, attendanceAPI, leaveAPI } from "../services/api";
import { ModernCard, StatsCard } from "../components/UIComponents";

export default function Dashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee', name: 'User' };
  });

  const [birthdays, setBirthdays] = useState([]);
  const [newJoiners, setNewJoiners] = useState([]);
  const [onLeaveEmployees, setOnLeaveEmployees] = useState([]);
  const [remoteWorkEmployees, setRemoteWorkEmployees] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [attendanceStatus, setAttendanceStatus] = useState(null);
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [totalHours, setTotalHours] = useState(null);
  
  // Auto attendance states
  const [isLocationTracking, setIsLocationTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState('unknown');
  const [autoCheckInEnabled, setAutoCheckInEnabled] = useState(false);
  const [locationWatchId, setLocationWatchId] = useState(null);

  // ==================== AUTO ATTENDANCE SYSTEM ====================
  // This system automatically checks employees in/out based on their location
  // 
  // HOW IT WORKS:
  // 1. Employee clicks "Start Auto" to enable location tracking
  // 2. System monitors GPS location continuously
  // 3. When employee enters office radius (100m), auto check-in occurs
  // 4. When employee leaves office radius, auto check-out occurs
  // 5. Browser notifications alert user of auto check-in/out events
  //
  // CONFIGURATION:
  // - Update OFFICE_LOCATION coordinates for your office
  // - Adjust radius as needed (currently 100 meters)
  // - Requires location permission from browser
  //
  // SECURITY NOTES:
  // - Location data stays in browser, not sent to server
  // - Only triggers attendance when crossing office boundaries
  // - Manual check-in/out still available as fallback

  // Office location (configurable - update these coordinates for your office)
  // You can get coordinates from Google Maps by right-clicking on your office location
  const OFFICE_LOCATION = {
    latitude: 28.6139,  // New Delhi coordinates as default (change this)
    longitude: 77.2090, // New Delhi coordinates as default (change this)
    radius: 100  // 100 meters radius (adjust as needed)
  };

  // Listen for profile updates
  useEffect(() => {
    const handleProfileUpdate = () => {
      const user = localStorage.getItem('loggedInUser');
      if (user) {
        setCurrentUser(JSON.parse(user));
      }
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, []);

  const [stats, setStats] = useState({
    employees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    totalAttendance: 0
  });

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);

  // Fetch dashboard data from backend
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Try to fetch from backend API
      const empResponse = await employeesAPI.getAll();

      if (empResponse.data.success) {
        const employeeData = empResponse.data.data;
        setEmployees(employeeData);

        // Fetch attendance
        const attResponse = await attendanceAPI.getAll();
        const attendanceData = attResponse.data.success ? attResponse.data.data : [];

        // Fetch leaves
        const leaveResponse = await leaveAPI.getAll();
        const leaveData = leaveResponse.data.success ? leaveResponse.data.data : [];

        // Calculate stats
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = attendanceData.filter(att => att.date === today);

        const newStats = {
          employees: employeeData.length,
          presentToday: todayAttendance.filter(att => att.status === 'Present').length,
          pendingLeaves: leaveData.filter(leave => leave.status === 'Pending').length,
          totalAttendance: attendanceData.length
        };

        setStats(newStats);

        // Process additional dashboard data
        processBirthdays(employeeData);
        processNewJoiners(employeeData);
        processOnLeave(leaveData, employeeData);
        processRemoteWork(attendanceData, employeeData);
        processLeaveBalance(leaveData);
        checkTodayAttendance(attendanceData);

        // Generate recent activities
        generateRecentActivities(employeeData, attendanceData, leaveData);
      }
    } catch (error) {
      // Backend not available - use mock data
      console.log('📡 Backend not available, using local data');
      
      // Load mock data
      const mockEmployees = [
        {
          id: 1,
          name: "Rajesh Kumar",
          role: "Senior Developer",
          department: "Engineering",
          email: "rajesh@company.com",
          phone: "+91 98765 43210",
          salary: 85000,
          status: "Active",
          joining_date: "2023-01-15",
          date_of_birth: "1990-05-20"
        },
        {
          id: 2,
          name: "Priya Sharma",
          role: "HR Manager",
          department: "Human Resources",
          email: "priya@company.com",
          phone: "+91 98765 43211",
          salary: 75000,
          status: "Active",
          joining_date: "2023-03-10",
          date_of_birth: "1988-08-15"
        },
        {
          id: 3,
          name: "Admin User",
          role: "CEO",
          department: "Management",
          email: "admin@company.com",
          phone: "+91 98765 43212",
          salary: 150000,
          status: "Active",
          joining_date: "2022-01-01",
          date_of_birth: "1985-12-25"
        },
        {
          id: 4,
          name: currentUser.name || "John Doe",
          role: currentUser.role || "Employee",
          department: currentUser.department || "General",
          email: currentUser.email || "user@company.com",
          phone: currentUser.phone || "+91 00000 00000",
          salary: currentUser.salary || 50000,
          status: "Active",
          joining_date: "2024-01-15",
          date_of_birth: "1992-03-10"
        }
      ];

      setEmployees(mockEmployees);

      // Set mock stats
      const mockStats = {
        employees: mockEmployees.length,
        presentToday: 3,
        pendingLeaves: 2,
        totalAttendance: 45
      };

      setStats(mockStats);

      // Generate mock activities
      setRecentActivities([
        {
          id: 1,
          type: "check-in",
          user: currentUser.name || "You",
          message: "checked in",
          time: "Just now",
          icon: "✅"
        },
        {
          id: 2,
          type: "leave",
          user: "Priya Sharma",
          message: "requested leave",
          time: "2 hours ago",
          icon: "📅"
        },
        {
          id: 3,
          type: "join",
          user: "New Employee",
          message: "joined the team",
          time: "Yesterday",
          icon: "👋"
        }
      ]);

      // Process with mock data
      processBirthdays(mockEmployees);
      processNewJoiners(mockEmployees);
      setOnLeaveEmployees([]);
      setRemoteWorkEmployees([]);
      
      // Set mock leave balance for employee
      if (currentUser.role === 'Employee') {
        setLeaveBalance({
          total: 20,
          used: 8,
          remaining: 12
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Process birthdays today
  const processBirthdays = (employeeData) => {
    const today = new Date();
    const todayBirthdays = employeeData.filter(emp => {
      if (!emp.date_of_birth) return false;
      const dob = new Date(emp.date_of_birth);
      return dob.getDate() === today.getDate() && dob.getMonth() === today.getMonth();
    });
    setBirthdays(todayBirthdays);
  };

  // Process new joiners (last 30 days)
  const processNewJoiners = (employeeData) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const newEmployees = employeeData.filter(emp => {
      if (!emp.joining_date) return false;
      const joinDate = new Date(emp.joining_date);
      return joinDate >= thirtyDaysAgo;
    }).sort((a, b) => new Date(b.joining_date) - new Date(a.joining_date));
    
    setNewJoiners(newEmployees.slice(0, 5)); // Show latest 5
  };

  // Process employees on leave today
  const processOnLeave = (leaveData, employeeData) => {
    const today = new Date().toISOString().split('T')[0];
    const todayLeaves = leaveData.filter(leave => {
      if (leave.status !== 'Approved') return false;

      try {
        const start = new Date(leave.start_date);
        const end = new Date(leave.end_date);

        // Check if dates are valid
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return false;

        const startStr = start.toISOString().split('T')[0];
        const endStr = end.toISOString().split('T')[0];
        return today >= startStr && today <= endStr;
      } catch (error) {
        console.warn('Invalid date in leave data:', leave);
        return false;
      }
    });

    const employeesOnLeave = todayLeaves.map(leave => {
      const emp = employeeData.find(e => e.id === leave.employee_id);
      return emp ? { ...emp, leaveType: leave.type } : null;
    }).filter(Boolean);

    setOnLeaveEmployees(employeesOnLeave);
  };

  // Process employees on remote work today
  const processRemoteWork = (attendanceData, employeeData) => {
    const today = new Date().toISOString().split('T')[0];
    const remoteToday = attendanceData.filter(att => 
      att.date === today && att.status === 'Remote'
    );

    const remoteEmployees = remoteToday.map(att => {
      return employeeData.find(e => e.id === att.employee_id);
    }).filter(Boolean);

    setRemoteWorkEmployees(remoteEmployees);
  };

  // Process leave balance for current employee
  const processLeaveBalance = (leaveData) => {
    if (currentUser.role === 'Employee') {
      const myLeaves = leaveData.filter(leave => 
        leave.employee_id === currentUser.id && leave.status === 'Approved'
      );
      
      const usedDays = myLeaves.reduce((sum, leave) => {
        const start = new Date(leave.start_date);
        const end = new Date(leave.end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        return sum + days;
      }, 0);

      const totalAllowed = 20; // Total annual leave
      const balance = totalAllowed - usedDays;
      
      setLeaveBalance({
        total: totalAllowed,
        used: usedDays,
        remaining: balance
      });
    }
  };

  const generateRecentActivities = (employees, attendance, leaves) => {
    const activities = [];
    
    // Add recent attendance (last 5)
    attendance.slice(-5).reverse().forEach(att => {
      const emp = employees.find(e => e.id === att.employee_id);
      if (emp) {
        activities.push({
          icon: att.status === 'Present' ? '✅' : '❌',
          text: `${emp.name} marked ${att.status}`,
          time: att.date,
          type: 'attendance'
        });
      }
    });

    // Add recent leaves (last 3)
    leaves.slice(-3).reverse().forEach(leave => {
      const emp = employees.find(e => e.id === leave.employee_id);
      if (emp) {
        activities.push({
          icon: '📅',
          text: `${emp.name} applied for leave (${leave.status})`,
          time: leave.start_date,
          type: 'leave'
        });
      }
    });

    setRecentActivities(activities.slice(0, 8));
  };

  // Calculate time difference in minutes
  const calculateTimeDifference = (checkIn, checkOut) => {
    const [inHours, inMinutes] = checkIn.split(':').map(Number);
    const [outHours, outMinutes] = checkOut.split(':').map(Number);
    
    const inTotalMinutes = inHours * 60 + inMinutes;
    const outTotalMinutes = outHours * 60 + outMinutes;
    
    return outTotalMinutes - inTotalMinutes;
  };

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  };

  // Check if user is within office premises
  const isWithinOffice = (latitude, longitude) => {
    const distance = calculateDistance(
      latitude, 
      longitude, 
      OFFICE_LOCATION.latitude, 
      OFFICE_LOCATION.longitude
    );
    return distance <= OFFICE_LOCATION.radius;
  };

  // Request location permission and start tracking
  const requestLocationPermission = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return false;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      setLocationPermission(permission.state);
      
      if (permission.state === 'denied') {
        alert('Location permission is required for automatic attendance.');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking location permission:', error);
      return false;
    }
  };

  // Start automatic location tracking
  const startLocationTracking = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) return;

    setIsLocationTracking(true);
    
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ latitude, longitude });
        
        // Check if within office and handle auto check-in/out
        const withinOffice = isWithinOffice(latitude, longitude);
        
        if (withinOffice && !attendanceStatus && !autoCheckInEnabled) {
          // Employee entered office - auto check-in
          handleAutoCheckIn();
        } else if (!withinOffice && attendanceStatus === 'Present' && !checkOutTime && autoCheckInEnabled) {
          // Employee left office - auto check-out
          handleAutoCheckOut();
        }
      },
      (error) => {
        console.error('Location tracking error:', error);
        setIsLocationTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000 // Accept locations up to 30 seconds old
      }
    );
    
    setLocationWatchId(watchId);
  };

  // Stop location tracking
  const stopLocationTracking = () => {
    if (locationWatchId) {
      navigator.geolocation.clearWatch(locationWatchId);
      setLocationWatchId(null);
    }
    setIsLocationTracking(false);
    setCurrentLocation(null);
  };

  // Auto check-in when entering office
  const handleAutoCheckIn = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit'
      });

      const attendanceData = {
        employee_id: currentUser.id,
        date: today,
        status: 'Present',
        check_in_time: currentTime,
        check_out_time: null
      };

      const response = await attendanceAPI.mark(attendanceData);
      
      if (response.data.success) {
        setAttendanceStatus('Present');
        setCheckInTime(currentTime);
        setTotalHours(null);
        setAutoCheckInEnabled(true);
        
        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('✅ Auto Check-in', {
            body: `Checked in at ${currentTime}`,
            icon: '/favicon.ico'
          });
        }
        
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Auto check-in error:', error);
    }
  };

  // Auto check-out when leaving office
  const handleAutoCheckOut = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit'
      });

      const attendanceData = {
        employee_id: currentUser.id,
        date: today,
        check_in_time: checkInTime,
        check_out_time: currentTime,
        status: 'Present'
      };

      const response = await attendanceAPI.mark(attendanceData);
      
      if (response.data.success) {
        setCheckOutTime(currentTime);
        setAutoCheckInEnabled(false);
        
        // Calculate total hours
        if (checkInTime) {
          const totalMinutes = calculateTimeDifference(checkInTime, currentTime);
          const hours = Math.floor(totalMinutes / 60);
          const minutes = totalMinutes % 60;
          setTotalHours(`${hours}:${minutes.toString().padStart(2, '0')}`);
        }
        
        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🏠 Auto Check-out', {
            body: `Checked out at ${currentTime}`,
            icon: '/favicon.ico'
          });
        }
        
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Auto check-out error:', error);
    }
  };

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  // Initialize auto attendance on component mount
  useEffect(() => {
    if (currentUser.role === 'Employee') {
      requestNotificationPermission();
    }
    
    return () => {
      stopLocationTracking();
    };
  }, [currentUser.role]);

  // Check today's attendance status for current employee
  const checkTodayAttendance = (attendanceData) => {
    if (currentUser.role === 'Employee') {
      const today = new Date().toISOString().split('T')[0];
      const todayAttendance = attendanceData.find(att => 
        att.employee_id === currentUser.id && att.date === today
      );

      if (todayAttendance) {
        setAttendanceStatus(todayAttendance.status);
        if (todayAttendance.check_in_time) {
          setCheckInTime(todayAttendance.check_in_time);
        }
        if (todayAttendance.check_out_time) {
          setCheckOutTime(todayAttendance.check_out_time);
          // Calculate total hours worked
          if (todayAttendance.check_in_time) {
            const totalMinutes = calculateTimeDifference(todayAttendance.check_in_time, todayAttendance.check_out_time);
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            setTotalHours(`${hours}:${minutes.toString().padStart(2, '0')}`);
          }
        }
      } else {
        setAttendanceStatus(null);
        setCheckInTime(null);
        setCheckOutTime(null);
        setTotalHours(null);
      }
    }
  };

  // Role-based stats cards (3-Tier Industry Standard)
  const getDashboardStats = () => {
    const role = currentUser.role;

    // 1️⃣ ADMIN: Full system access & control
    if (role === 'Admin') {
      return [
        {
          title: "Total Employees",
          value: stats.employees,
          icon: "👥",
          color: "#3b82f6",
          bgColor: "#eff6ff",
          link: "/employees"
        },
        {
          title: "Present Today",
          value: stats.presentToday,
          icon: "✅",
          color: "#10b981",
          bgColor: "#f0fdf4",
          link: "/attendance"
        },
        {
          title: "Pending Leaves",
          value: stats.pendingLeaves,
          icon: "📅",
          color: "#f59e0b",
          bgColor: "#fffbeb",
          link: "/leave"
        },
        {
          title: "Total Records",
          value: stats.totalAttendance,
          icon: "📊",
          color: "#8b5cf6",
          bgColor: "#faf5ff",
          link: "/analytics"
        }
      ];
    } 
    // 2️⃣ HR: Employee management & payroll
    else if (role === 'HR') {
      return [
        {
          title: "Total Employees",
          value: stats.employees,
          icon: "👥",
          color: "#3b82f6",
          bgColor: "#eff6ff",
          link: "/employees"
        },
        {
          title: "Present Today",
          value: stats.presentToday,
          icon: "✅",
          color: "#10b981",
          bgColor: "#f0fdf4",
          link: "/attendance"
        },
        {
          title: "Leave Requests",
          value: stats.pendingLeaves,
          icon: "📅",
          color: "#f59e0b",
          bgColor: "#fffbeb",
          link: "/leave"
        },
        {
          title: "Salary Processing",
          value: "Process",
          icon: "💰",
          color: "#8b5cf6",
          bgColor: "#faf5ff",
          link: "/salary"
        }
      ];
    } 
    // 3️⃣ EMPLOYEE: View own data only
    else {
      const myAttendancePercent = 95; // Calculate from actual data
      return [
        {
          title: "My Attendance",
          value: `${myAttendancePercent}%`,
          icon: "📊",
          color: "#3b82f6",
          bgColor: "#eff6ff",
          link: "/attendance"
        },
        {
          title: "Leave Balance",
          value: leaveBalance ? `${leaveBalance.remaining} days` : "12 days",
          icon: "🏖️",
          color: "#10b981",
          bgColor: "#f0fdf4",
          link: "/leave"
        },
        {
          title: "My Salary",
          value: currentUser.salary ? `₹${(currentUser.salary/1000).toFixed(0)}K` : "View",
          icon: "💰",
          color: "#f59e0b",
          bgColor: "#fffbeb",
          link: "/salary"
        },
        {
          title: "Profile",
          value: "View",
          icon: "👤",
          color: "#8b5cf6",
          bgColor: "#faf5ff",
          link: "/profile"
        }
      ];
    }
  };

  const dashboardStats = getDashboardStats();

  // Handle check in
  const handleCheckIn = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit'
      });

      const attendanceData = {
        employee_id: currentUser.id,
        date: today,
        status: 'Present',
        check_in_time: currentTime,
        check_out_time: null
      };

      const response = await attendanceAPI.mark(attendanceData);
      if (response.data.success) {
        setAttendanceStatus('Present');
        setCheckInTime(currentTime);
        setTotalHours(null); // Reset total hours for new check-in
        // Refresh dashboard data
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  // Handle check out
  const handleCheckOut = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit'
      });

      const attendanceData = {
        employee_id: currentUser.id,
        date: today,
        check_in_time: checkInTime, // Include existing check-in time
        check_out_time: currentTime,
        status: 'Present' // Keep status as Present
      };

      const response = await attendanceAPI.mark(attendanceData);
      if (response.data.success) {
        setCheckOutTime(currentTime);
        // Calculate total hours worked
        if (checkInTime) {
          const totalMinutes = calculateTimeDifference(checkInTime, currentTime);
          const hours = Math.floor(totalMinutes / 60);
          const minutes = totalMinutes % 60;
          setTotalHours(`${hours}:${minutes.toString().padStart(2, '0')}`);
        }
        // Refresh dashboard data
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
          {loading ? (
            <div style={{ 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center", 
              height: "400px" 
            }}>
              <div style={{ fontSize: "18px", color: "#64748b" }}>Loading dashboard...</div>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "20px",
                marginBottom: "24px"
              }}>
                {dashboardStats.map((stat, index) => (
                  <div
                    key={index}
                    onClick={() => stat.link && navigate(stat.link)}
                    style={{
                      background: "white",
                      padding: "24px",
                      borderRadius: "12px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                      cursor: stat.link ? "pointer" : "default",
                      transition: "all 0.3s ease",
                      border: "1px solid #e2e8f0"
                    }}
                    onMouseEnter={(e) => {
                      if (stat.link) {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ 
                          color: "#64748b", 
                          fontSize: "13px", 
                          fontWeight: "500",
                          marginBottom: "8px"
                        }}>
                          {stat.title}
                        </p>
                        <p style={{ 
                          fontSize: "32px", 
                          fontWeight: "700", 
                          color: stat.color,
                          margin: 0
                        }}>
                          {stat.value}
                        </p>
                      </div>
                      <div style={{
                        width: "60px",
                        height: "60px",
                        background: stat.bgColor,
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "28px"
                      }}>
                        {stat.icon}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Check In/Check Out and Recent Activity */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
                gap: "24px",
                marginBottom: "24px"
              }}>
                {/* Check In/Check Out for Employees */}
                {currentUser.role === 'Employee' && (
                  <div style={{
                    background: "white",
                    padding: "24px",
                    borderRadius: "12px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                    border: "1px solid #e2e8f0"
                  }}>
                    <h2 style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#1e293b",
                      marginBottom: "20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}>
                      🏢 Office Attendance
                    </h2>

                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {/* Auto Attendance Controls */}
                      <div style={{
                        padding: "12px",
                        borderRadius: "8px",
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                          <span style={{ fontSize: "14px", fontWeight: "600", color: "#374151" }}>
                            🔄 Auto Attendance
                          </span>
                          <button
                            onClick={isLocationTracking ? stopLocationTracking : startLocationTracking}
                            style={{
                              padding: "6px 12px",
                              background: isLocationTracking ? "#ef4444" : "#10b981",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer"
                            }}
                          >
                            {isLocationTracking ? "Stop Auto" : "Start Auto"}
                          </button>
                        </div>
                        
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#6b7280" }}>
                          <span>📍</span>
                          <span>
                            {isLocationTracking ? 
                              (currentLocation ? 
                                `Tracking Active (${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)})` : 
                                "Getting location..."
                              ) : 
                              "Location tracking disabled"
                            }
                          </span>
                        </div>
                        
                        {locationPermission === 'denied' && (
                          <div style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>
                            ⚠️ Location permission required for auto attendance
                          </div>
                        )}
                      </div>

                      {/* Status Display */}
                      <div style={{
                        padding: "16px",
                        borderRadius: "8px",
                        background: attendanceStatus === 'Present' ? "#f0fdf4" : "#fef3c7",
                        border: `1px solid ${attendanceStatus === 'Present' ? "#bbf7d0" : "#fde68a"}`
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: attendanceStatus === 'Present' ? "#10b981" : "#f59e0b",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontSize: "18px"
                          }}>
                            {attendanceStatus === 'Present' ? "✅" : "⏰"}
                          </div>
                          <div>
                            <p style={{
                              margin: 0,
                              fontSize: "16px",
                              fontWeight: "600",
                              color: attendanceStatus === 'Present' ? "#047857" : "#92400e"
                            }}>
                              {attendanceStatus === 'Present' ? 
                                (autoCheckInEnabled ? "Auto Checked In" : "Checked In") : 
                                "Not Checked In"
                              }
                            </p>
                            {checkInTime && (
                              <p style={{
                                margin: "4px 0 0 0",
                                fontSize: "14px",
                                color: "#6b7280"
                              }}>
                                Check-in: {checkInTime}
                                {checkOutTime && ` | Check-out: ${checkOutTime}`}
                                {autoCheckInEnabled && !checkOutTime && (
                                  <span style={{ color: "#10b981", marginLeft: "4px" }}>🔄 Auto</span>
                                )}
                              </p>
                            )}
                            {totalHours && (
                              <p style={{
                                margin: "4px 0 0 0",
                                fontSize: "14px",
                                color: "#6b7280",
                                fontWeight: "500"
                              }}>
                                Total Hours: {totalHours} 
                                {(() => {
                                  const [h, m] = totalHours.split(':').map(Number);
                                  const decimalHours = h + m / 60;
                                  return decimalHours >= 8.5 ? 
                                    <span style={{ color: "#10b981", marginLeft: "4px" }}>✓ Complete</span> : 
                                    <span style={{ color: "#f59e0b", marginLeft: "4px" }}>⚠️ Incomplete</span>;
                                })()}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display: "flex", gap: "12px" }}>
                        {!attendanceStatus && (
                          <button
                            onClick={handleCheckIn}
                            style={{
                              flex: 1,
                              padding: "12px 16px",
                              background: "#10b981",
                              color: "white",
                              border: "none",
                              borderRadius: "8px",
                              fontSize: "14px",
                              fontWeight: "600",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px"
                            }}
                          >
                            🏢 Check In
                          </button>
                        )}

                        {attendanceStatus === 'Present' && !checkOutTime && (
                          <button
                            onClick={handleCheckOut}
                            style={{
                              flex: 1,
                              padding: "12px 16px",
                              background: "#f59e0b",
                              color: "white",
                              border: "none",
                              borderRadius: "8px",
                              fontSize: "14px",
                              fontWeight: "600",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "8px"
                            }}
                          >
                            🏠 Check Out
                          </button>
                        )}

                        {checkOutTime && (
                          <div style={{
                            flex: 1,
                            padding: "12px 16px",
                            background: "#e5e7eb",
                            color: "#6b7280",
                            borderRadius: "8px",
                            fontSize: "14px",
                            fontWeight: "600",
                            textAlign: "center"
                          }}>
                            ✓ Completed for Today
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Activities */}
                <div style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0"
                }}>
                  <h2 style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "#1e293b",
                    marginBottom: "20px"
                  }}>
                    Recent Activities
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {recentActivities.length > 0 ? (
                      recentActivities.map((activity, index) => (
                        <div
                          key={index}
                          style={{
                            padding: "12px",
                            background: "#f8fafc",
                            borderRadius: "8px",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            border: "1px solid #e2e8f0"
                          }}
                        >
                          <span style={{ fontSize: "20px" }}>{activity.icon}</span>
                          <div style={{ flex: 1 }}>
                            <p style={{
                              margin: 0,
                              fontSize: "13px",
                              color: "#334155",
                              fontWeight: "500"
                            }}>
                              {activity.text}
                            </p>
                            <p style={{
                              margin: "4px 0 0 0",
                              fontSize: "11px",
                              color: "#94a3b8"
                            }}>
                              {activity.time}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p style={{ color: "#64748b", fontSize: "14px", textAlign: "center", padding: "20px" }}>
                        No recent activities
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Birthdays & New Joiners Section */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
                gap: "24px",
                marginBottom: "24px"
              }}>
                {/* Birthdays Today */}
                <div style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0"
                }}>
                  <h2 style={{ 
                    fontSize: "18px", 
                    fontWeight: "600", 
                    color: "#1e293b",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    🎂 Birthdays Today
                  </h2>
                  {birthdays.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {birthdays.map((emp, index) => (
                        <div key={index} style={{
                          padding: "12px",
                          background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px"
                        }}>
                          <div style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: emp.photo ? `url(${emp.photo})` : "#f59e0b",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: "700",
                            fontSize: "16px"
                          }}>
                            {!emp.photo && emp.name[0]}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "600", color: "#78350f" }}>{emp.name}</div>
                            <div style={{ fontSize: "12px", color: "#92400e" }}>{emp.department || 'N/A'}</div>
                          </div>
                          <span style={{ fontSize: "24px" }}>🎉</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                      No birthdays today
                    </div>
                  )}
                </div>

                {/* New Joiners */}
                <div style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0"
                }}>
                  <h2 style={{ 
                    fontSize: "18px", 
                    fontWeight: "600", 
                    color: "#1e293b",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    👋 New Joiners (Last 30 Days)
                  </h2>
                  {newJoiners.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {newJoiners.map((emp, index) => (
                        <div key={index} style={{
                          padding: "12px",
                          background: "#f0fdf4",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          border: "1px solid #bbf7d0"
                        }}>
                          <div style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: emp.photo ? `url(${emp.photo})` : "#10b981",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: "700",
                            fontSize: "16px"
                          }}>
                            {!emp.photo && emp.name[0]}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "600", color: "#064e3b" }}>{emp.name}</div>
                            <div style={{ fontSize: "12px", color: "#059669" }}>
                              {emp.role} • Joined {new Date(emp.joining_date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                      No new joiners in last 30 days
                    </div>
                  )}
                </div>
              </div>

              {/* Holiday Calendar */}
              <HolidayCalendar />

              {/* On Leave & Remote Work Section */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
                gap: "24px",
                marginBottom: "24px"
              }}>
                {/* On Leave Today */}
                <div style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0"
                }}>
                  <h2 style={{ 
                    fontSize: "18px", 
                    fontWeight: "600", 
                    color: "#1e293b",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    🏖️ On Leave Today
                  </h2>
                  {onLeaveEmployees.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {onLeaveEmployees.map((emp, index) => (
                        <div key={index} style={{
                          padding: "12px",
                          background: "#fef3c7",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          border: "1px solid #fde68a"
                        }}>
                          <div style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: emp.photo ? `url(${emp.photo})` : "#f59e0b",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: "700",
                            fontSize: "16px"
                          }}>
                            {!emp.photo && emp.name[0]}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "600", color: "#78350f" }}>{emp.name}</div>
                            <div style={{ fontSize: "12px", color: "#92400e" }}>
                              {emp.leaveType || 'On Leave'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                      No one on leave today
                    </div>
                  )}
                </div>

                {/* Remote Work Today */}
                <div style={{
                  background: "white",
                  padding: "24px",
                  borderRadius: "12px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0"
                }}>
                  <h2 style={{ 
                    fontSize: "18px", 
                    fontWeight: "600", 
                    color: "#1e293b",
                    marginBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}>
                    🏠 Working Remotely Today
                  </h2>
                  {remoteWorkEmployees.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {remoteWorkEmployees.map((emp, index) => (
                        <div key={index} style={{
                          padding: "12px",
                          background: "#f0f9ff",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          border: "1px solid #bae6fd"
                        }}>
                          <div style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            background: emp.photo ? `url(${emp.photo})` : "#0ea5e9",
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: "700",
                            fontSize: "16px"
                          }}>
                            {!emp.photo && emp.name[0]}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "600", color: "#075985" }}>{emp.name}</div>
                            <div style={{ fontSize: "12px", color: "#0284c7" }}>
                              {emp.role || 'Remote Work'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                      No remote workers today
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
