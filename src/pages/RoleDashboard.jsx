import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { employeesAPI, attendanceAPI } from "../services/api";

export default function RoleDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Get logged in user from localStorage
      const user = JSON.parse(localStorage.getItem("loggedInUser")) || { role: "HR Admin", name: "Admin", id: "admin1" };
      setCurrentUser(user);

      // Fetch from API
      const [empRes, attRes] = await Promise.all([
        employeesAPI.getAll(),
        attendanceAPI.getAll()
      ]);

      if (empRes.data.success) {
        setEmployees(empRes.data.data);
        generateNotifications(empRes.data.data);
      }
      if (attRes.data.success) {
        setAttendance(attRes.data.data);
      }

      // For now, leaves and salaries from localStorage until backend endpoints ready
      const savedLeaves = JSON.parse(localStorage.getItem("leaves")) || [];
      const savedSalaries = JSON.parse(localStorage.getItem("salaries")) || [];
      setLeaves(savedLeaves);
      setSalaries(savedSalaries);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNotifications = (employeesList) => {
    const today = new Date();
    const notifs = [];

    // Birthday notifications
    employeesList.forEach(emp => {
      if (emp.dateOfBirth) {
        const dob = new Date(emp.dateOfBirth);
        if (dob.getDate() === today.getDate() && dob.getMonth() === today.getMonth()) {
          notifs.push({
            type: "birthday",
            icon: "🎂",
            color: "#ec4899",
            message: `${emp.name}'s birthday today!`,
            action: "Send Wishes"
          });
        }
      }
    });

    // Work Anniversary
    savedEmployees.forEach(emp => {
      if (emp.joiningDate) {
        const joinDate = new Date(emp.joiningDate);
        if (joinDate.getDate() === today.getDate() && joinDate.getMonth() === today.getMonth()) {
          const years = today.getFullYear() - joinDate.getFullYear();
          if (years > 0) {
            notifs.push({
              type: "anniversary",
              icon: "🎉",
              color: "#8b5cf6",
              message: `${emp.name} completes ${years} year${years > 1 ? 's' : ''} today!`,
              action: "Celebrate"
            });
          }
        }
      }
    });

    // Pending approvals
    const savedLeaves = JSON.parse(localStorage.getItem("leaves")) || [];
    const pendingCount = savedLeaves.filter(lv => lv.status === 'Pending').length;
    if (pendingCount > 0) {
      notifs.push({
        type: "approval",
        icon: "⏳",
        color: "#f59e0b",
        message: `${pendingCount} leave request${pendingCount > 1 ? 's' : ''} pending approval`,
        action: "Review"
      });
    }

    setNotifications(notifs);
  };

  const getRoleBasedStats = () => {
    const role = currentUser?.role || "Employee";

    if (role === "HR Admin") {
      return {
        stats: [
          { title: "Total Employees", value: employees.length, icon: "👥", color: "#3b82f6" },
          { title: "Present Today", value: attendance.filter(att => att.status === 'Present' || att.status === 'On Time').length, icon: "✓", color: "#10b981" },
          { title: "Pending Leaves", value: leaves.filter(lv => lv.status === 'Pending').length, icon: "📅", color: "#f59e0b" },
          { title: "Payroll Due", value: `₹${salaries.filter(s => s.status === 'Pending').reduce((sum, s) => sum + s.netSalary, 0).toLocaleString()}`, icon: "💰", color: "#ef4444" }
        ],
        quickActions: [
          { icon: "➕", text: "Add Employee", color: "#3b82f6" },
          { icon: "📊", text: "View Analytics", color: "#8b5cf6" },
          { icon: "💰", text: "Process Payroll", color: "#10b981" },
          { icon: "📄", text: "Generate Reports", color: "#f59e0b" }
        ]
      };
    } else if (role === "Manager") {
      const myTeam = employees.filter(emp => emp.manager === currentUser?.id || emp.department === currentUser?.department);
      return {
        stats: [
          { title: "Team Members", value: myTeam.length, icon: "👥", color: "#3b82f6" },
          { title: "Team Present", value: attendance.filter(att => myTeam.some(emp => emp.id === att.employeeId) && (att.status === 'Present' || att.status === 'On Time')).length, icon: "✓", color: "#10b981" },
          { title: "Pending Approvals", value: leaves.filter(lv => lv.status === 'Pending' && myTeam.some(emp => emp.id === lv.employeeId)).length, icon: "📅", color: "#f59e0b" },
          { title: "Performance Reviews", value: "5", icon: "⭐", color: "#8b5cf6" }
        ],
        quickActions: [
          { icon: "✓", text: "Approve Leaves", color: "#10b981" },
          { icon: "📊", text: "Team Reports", color: "#3b82f6" },
          { icon: "⭐", text: "Performance Review", color: "#8b5cf6" },
          { icon: "🎯", text: "Set Goals", color: "#f59e0b" }
        ]
      };
    } else {
      // Employee view
      const myAttendance = attendance.filter(att => att.employeeId === currentUser?.id);
      const myLeaves = leaves.filter(lv => lv.employeeId === currentUser?.id);
      return {
        stats: [
          { title: "My Attendance", value: `${((myAttendance.filter(att => att.status === 'Present' || att.status === 'On Time').length / myAttendance.length) * 100 || 0).toFixed(0)}%`, icon: "✓", color: "#10b981" },
          { title: "Leave Balance", value: "12", icon: "📅", color: "#3b82f6" },
          { title: "Pending Requests", value: myLeaves.filter(lv => lv.status === 'Pending').length, icon: "⏳", color: "#f59e0b" },
          { title: "Performance", value: "A+", icon: "⭐", color: "#8b5cf6" }
        ],
        quickActions: [
          { icon: "📅", text: "Apply Leave", color: "#3b82f6" },
          { icon: "✓", text: "Mark Attendance", color: "#10b981" },
          { icon: "💰", text: "View Salary Slip", color: "#8b5cf6" },
          { icon: "👤", text: "Update Profile", color: "#64748b" }
        ]
      };
    }
  };

  const roleData = getRoleBasedStats();

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "20px", overflowY: "auto", background: "#f1f5f9" }}>
          
          {/* Header with Role Badge */}
          <div style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
              <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                Welcome, {currentUser?.name || "User"}! 👋
              </h1>
              <span style={{ 
                padding: "6px 16px", 
                background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", 
                color: "white", 
                borderRadius: "20px", 
                fontSize: "12px", 
                fontWeight: "700",
                boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)"
              }}>
                {currentUser?.role || "Employee"}
              </span>
            </div>
            <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>Here's what's happening with your {currentUser?.role === "HR Admin" ? "organization" : currentUser?.role === "Manager" ? "team" : "profile"} today</p>
          </div>

          {/* Notifications Banner */}
          {notifications.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {notifications.map((notif, idx) => (
                  <div key={idx} style={{ 
                    background: "white", 
                    padding: "16px 20px", 
                    borderRadius: "12px", 
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    borderLeft: `4px solid ${notif.color}`
                  }}>
                    <span style={{ fontSize: "32px" }}>{notif.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>{notif.message}</p>
                    </div>
                    <button style={{ 
                      padding: "8px 20px", 
                      background: notif.color, 
                      color: "white", 
                      border: "none", 
                      borderRadius: "8px", 
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600"
                    }}>
                      {notif.action}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Role-Based Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginBottom: "24px" }}>
            {roleData.stats.map((stat, idx) => (
              <div key={idx} style={{ 
                background: "white", 
                padding: "24px", 
                borderRadius: "12px", 
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                borderTop: `4px solid ${stat.color}`,
                transition: "all 0.3s"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#64748b", fontWeight: "600" }}>{stat.title}</p>
                    <h2 style={{ margin: 0, fontSize: "32px", fontWeight: "700", color: "#1e293b" }}>{stat.value}</h2>
                  </div>
                  <span style={{ fontSize: "32px" }}>{stat.icon}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions Grid */}
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "24px" }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>⚡ Quick Actions</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              {roleData.quickActions.map((action, idx) => (
                <button key={idx} style={{ 
                  padding: "20px", 
                  background: `linear-gradient(135deg, ${action.color}, ${action.color}dd)`,
                  color: "white",
                  border: "none",
                  borderRadius: "12px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  boxShadow: `0 4px 12px ${action.color}40`,
                  transition: "all 0.3s"
                }}>
                  <span style={{ fontSize: "24px" }}>{action.icon}</span>
                  <span>{action.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Performance Badges (Bonus Feature) */}
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: "24px" }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>🏆 Achievement Badges</h3>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ 
                padding: "16px 24px", 
                background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                borderRadius: "12px",
                border: "2px solid #fbbf24",
                textAlign: "center"
              }}>
                <span style={{ fontSize: "40px", display: "block", marginBottom: "8px" }}>⭐</span>
                <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "700", color: "#92400e" }}>Perfect Attendance</p>
                <p style={{ margin: 0, fontSize: "11px", color: "#78350f" }}>100% for 3 months</p>
              </div>
              <div style={{ 
                padding: "16px 24px", 
                background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                borderRadius: "12px",
                border: "2px solid #34d399",
                textAlign: "center"
              }}>
                <span style={{ fontSize: "40px", display: "block", marginBottom: "8px" }}>🎯</span>
                <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "700", color: "#065f46" }}>Top Performer</p>
                <p style={{ margin: 0, fontSize: "11px", color: "#064e3b" }}>Q4 2025</p>
              </div>
              <div style={{ 
                padding: "16px 24px", 
                background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                borderRadius: "12px",
                border: "2px solid #60a5fa",
                textAlign: "center"
              }}>
                <span style={{ fontSize: "40px", display: "block", marginBottom: "8px" }}>🚀</span>
                <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "700", color: "#1e3a8a" }}>Fast Learner</p>
                <p style={{ margin: 0, fontSize: "11px", color: "#1e40af" }}>Completed 10 courses</p>
              </div>
              <div style={{ 
                padding: "16px 24px", 
                background: "linear-gradient(135deg, #fae8ff 0%, #f3e8ff 100%)",
                borderRadius: "12px",
                border: "2px solid #c084fc",
                textAlign: "center"
              }}>
                <span style={{ fontSize: "40px", display: "block", marginBottom: "8px" }}>🤝</span>
                <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "700", color: "#6b21a8" }}>Team Player</p>
                <p style={{ margin: 0, fontSize: "11px", color: "#7e22ce" }}>5 star rating</p>
              </div>
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>📋 Recent Activity</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[
                { time: "2 hours ago", action: "Attendance marked", icon: "✓", color: "#10b981" },
                { time: "Yesterday", action: "Leave request approved", icon: "📅", color: "#3b82f6" },
                { time: "2 days ago", action: "Salary slip generated", icon: "💰", color: "#8b5cf6" },
                { time: "3 days ago", action: "Performance review completed", icon: "⭐", color: "#f59e0b" },
              ].map((activity, idx) => (
                <div key={idx} style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "16px",
                  paddingBottom: "16px",
                  borderBottom: idx < 3 ? "1px solid #f1f5f9" : "none"
                }}>
                  <div style={{ 
                    width: "40px", 
                    height: "40px", 
                    borderRadius: "50%", 
                    background: `${activity.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "18px"
                  }}>
                    {activity.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>{activity.action}</p>
                    <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
