import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { employeesAPI, attendanceAPI } from "../services/api";

export default function Analytics() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [empRes, attRes] = await Promise.all([
        employeesAPI.getAll(),
        attendanceAPI.getAll()
      ]);

      const empData = empRes.data.success ? empRes.data.data : [];
      const attData = attRes.data.success ? attRes.data.data : [];

      // For now, leaves and salaries from localStorage until backend ready
      const savedLeaves = JSON.parse(localStorage.getItem("leaves")) || [];
      const savedSalaries = JSON.parse(localStorage.getItem("salaries")) || [];
      
      setEmployees(empData);
      setAttendance(attData);
      setLeaves(savedLeaves);
      setSalaries(savedSalaries);
      
      calculateAnalytics(empData, attData, savedLeaves, savedSalaries);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = (emps, atts, lvs, sals) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Headcount by Department
    const deptCount = emps.reduce((acc, emp) => {
      acc[emp.department || 'Other'] = (acc[emp.department || 'Other'] || 0) + 1;
      return acc;
    }, {});

    // Attendance Rate
    const thisMonthAttendance = atts.filter(att => {
      const attDate = new Date(att.date);
      return attDate.getMonth() === currentMonth && attDate.getFullYear() === currentYear;
    });
    const presentCount = thisMonthAttendance.filter(att => att.status === 'Present' || att.status === 'On Time').length;
    const attendanceRate = thisMonthAttendance.length > 0 ? ((presentCount / thisMonthAttendance.length) * 100).toFixed(1) : 0;

    // Leave Analytics
    const approvedLeaves = lvs.filter(lv => lv.status === 'Approved').length;
    const pendingLeaves = lvs.filter(lv => lv.status === 'Pending').length;
    const rejectedLeaves = lvs.filter(lv => lv.status === 'Rejected').length;

    // Leave Types Distribution
    const leaveTypes = lvs.reduce((acc, lv) => {
      acc[lv.leaveType] = (acc[lv.leaveType] || 0) + 1;
      return acc;
    }, {});

    // Salary Analytics
    const avgSalary = sals.length > 0 ? (sals.reduce((sum, sal) => sum + sal.netSalary, 0) / sals.length).toFixed(0) : 0;
    const totalPayroll = sals.filter(sal => sal.status === 'Paid').reduce((sum, sal) => sum + sal.netSalary, 0);
    const pendingPayroll = sals.filter(sal => sal.status === 'Pending').reduce((sum, sal) => sum + sal.netSalary, 0);

    // Gender Distribution
    const genderCount = emps.reduce((acc, emp) => {
      acc[emp.gender || 'Other'] = (acc[emp.gender || 'Other'] || 0) + 1;
      return acc;
    }, {});

    // Age Distribution
    const ageGroups = { '20-30': 0, '31-40': 0, '41-50': 0, '51+': 0 };
    emps.forEach(emp => {
      const age = emp.age || 30;
      if (age <= 30) ageGroups['20-30']++;
      else if (age <= 40) ageGroups['31-40']++;
      else if (age <= 50) ageGroups['41-50']++;
      else ageGroups['51+']++;
    });

    // Recent Joiners (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const recentJoiners = emps.filter(emp => {
      if (!emp.joiningDate) return false;
      return new Date(emp.joiningDate) >= sixMonthsAgo;
    }).length;

    // Turnover Rate (simulated)
    const turnoverRate = ((recentJoiners / emps.length) * 100).toFixed(1);

    setAnalytics({
      deptCount,
      attendanceRate,
      approvedLeaves,
      pendingLeaves,
      rejectedLeaves,
      leaveTypes,
      avgSalary,
      totalPayroll,
      pendingPayroll,
      genderCount,
      ageGroups,
      recentJoiners,
      turnoverRate
    });
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "20px", overflowY: "auto", background: "#f1f5f9" }}>
          
          {/* Header */}
          <div style={{ marginBottom: "24px" }}>
            <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>📊 HR Analytics Dashboard</h1>
            <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "14px" }}>Comprehensive workforce insights and analytics</p>
          </div>

          {/* Key Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "24px" }}>
            <div style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", padding: "20px", borderRadius: "12px", color: "white", boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "12px", opacity: 0.9 }}>Total Employees</p>
              <h2 style={{ margin: 0, fontSize: "32px", fontWeight: "700" }}>{employees.length}</h2>
            </div>
            <div style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", padding: "20px", borderRadius: "12px", color: "white", boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "12px", opacity: 0.9 }}>Attendance Rate</p>
              <h2 style={{ margin: 0, fontSize: "32px", fontWeight: "700" }}>{analytics.attendanceRate}%</h2>
            </div>
            <div style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", padding: "20px", borderRadius: "12px", color: "white", boxShadow: "0 4px 12px rgba(245, 158, 11, 0.3)" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "12px", opacity: 0.9 }}>Avg Salary</p>
              <h2 style={{ margin: 0, fontSize: "32px", fontWeight: "700" }}>₹{analytics.avgSalary}</h2>
            </div>
            <div style={{ background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", padding: "20px", borderRadius: "12px", color: "white", boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "12px", opacity: 0.9 }}>Recent Joiners</p>
              <h2 style={{ margin: 0, fontSize: "32px", fontWeight: "700" }}>{analytics.recentJoiners}</h2>
            </div>
          </div>

          {/* Charts Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "20px", marginBottom: "24px" }}>
            
            {/* Department Distribution */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>👥 Headcount by Department</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(analytics.deptCount || {}).map(([dept, count]) => (
                  <div key={dept}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>{dept}</span>
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#1e293b" }}>{count}</span>
                    </div>
                    <div style={{ width: "100%", height: "8px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
                      <div style={{ width: `${(count / employees.length) * 100}%`, height: "100%", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)", borderRadius: "4px" }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Leave Analytics */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>📅 Leave Status Distribution</h3>
              <div style={{ display: "flex", gap: "16px", justifyContent: "space-around", marginTop: "20px" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                    <span style={{ fontSize: "24px", fontWeight: "700", color: "#065f46" }}>{analytics.approvedLeaves}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Approved</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                    <span style={{ fontSize: "24px", fontWeight: "700", color: "#92400e" }}>{analytics.pendingLeaves}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Pending</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#fecaca", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                    <span style={{ fontSize: "24px", fontWeight: "700", color: "#7f1d1d" }}>{analytics.rejectedLeaves}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Rejected</p>
                </div>
              </div>
            </div>

            {/* Gender Distribution */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>⚧ Gender Distribution</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px" }}>
                {Object.entries(analytics.genderCount || {}).map(([gender, count]) => (
                  <div key={gender} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "60px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>{gender}</div>
                    <div style={{ flex: 1, height: "32px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden", position: "relative" }}>
                      <div style={{ 
                        width: `${(count / employees.length) * 100}%`, 
                        height: "100%", 
                        background: gender === 'Male' ? "linear-gradient(90deg, #3b82f6, #2563eb)" : gender === 'Female' ? "linear-gradient(90deg, #ec4899, #be185d)" : "linear-gradient(90deg, #8b5cf6, #7c3aed)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontSize: "12px",
                        fontWeight: "700"
                      }}>
                        {count}
                      </div>
                    </div>
                    <div style={{ width: "50px", textAlign: "right", fontSize: "13px", fontWeight: "700", color: "#1e293b" }}>
                      {((count / employees.length) * 100).toFixed(0)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Age Distribution */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>🎂 Age Distribution</h3>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-around", height: "180px", paddingTop: "20px" }}>
                {Object.entries(analytics.ageGroups || {}).map(([range, count]) => {
                  const maxCount = Math.max(...Object.values(analytics.ageGroups || {}));
                  const heightPercent = (count / maxCount) * 100;
                  return (
                    <div key={range} style={{ textAlign: "center", flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>{count}</div>
                      <div style={{ 
                        height: `${heightPercent}%`, 
                        background: "linear-gradient(180deg, #8b5cf6, #7c3aed)",
                        borderRadius: "8px 8px 0 0",
                        minHeight: "20px",
                        transition: "all 0.3s"
                      }}></div>
                      <div style={{ marginTop: "8px", fontSize: "12px", fontWeight: "600", color: "#64748b" }}>{range}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Salary Analytics */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>💰 Payroll Summary</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ padding: "16px", background: "#f0fdf4", borderRadius: "8px", border: "2px solid #bbf7d0" }}>
                  <p style={{ margin: "0 0 6px 0", fontSize: "12px", color: "#166534", fontWeight: "600" }}>Total Paid</p>
                  <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#15803d" }}>₹{analytics.totalPayroll?.toLocaleString()}</p>
                </div>
                <div style={{ padding: "16px", background: "#fef3c7", borderRadius: "8px", border: "2px solid #fde68a" }}>
                  <p style={{ margin: "0 0 6px 0", fontSize: "12px", color: "#92400e", fontWeight: "600" }}>Pending Payment</p>
                  <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#b45309" }}>₹{analytics.pendingPayroll?.toLocaleString()}</p>
                </div>
                <div style={{ padding: "16px", background: "#eff6ff", borderRadius: "8px", border: "2px solid #bfdbfe" }}>
                  <p style={{ margin: "0 0 6px 0", fontSize: "12px", color: "#1e40af", fontWeight: "600" }}>Average Salary</p>
                  <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#1e3a8a" }}>₹{analytics.avgSalary}</p>
                </div>
              </div>
            </div>

            {/* Leave Types */}
            <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>📋 Leave Types Breakdown</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(analytics.leaveTypes || {}).map(([type, count], idx) => {
                  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
                  return (
                    <div key={type} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ 
                        width: "12px", 
                        height: "12px", 
                        borderRadius: "50%", 
                        background: colors[idx % colors.length] 
                      }}></div>
                      <div style={{ flex: 1, fontSize: "13px", fontWeight: "600", color: "#475569" }}>{type}</div>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#1e293b" }}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Insights */}
          <div style={{ background: "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>💡 Key Insights</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
              <div style={{ padding: "16px", background: "white", borderRadius: "8px", borderLeft: "4px solid #8b5cf6" }}>
                <p style={{ margin: "0 0 8px 0", fontSize: "13px", fontWeight: "700", color: "#7c3aed" }}>Workforce Growth</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  {analytics.recentJoiners} new employees joined in the last 6 months ({analytics.turnoverRate}% growth rate)
                </p>
              </div>
              <div style={{ padding: "16px", background: "white", borderRadius: "8px", borderLeft: "4px solid #10b981" }}>
                <p style={{ margin: "0 0 8px 0", fontSize: "13px", fontWeight: "700", color: "#059669" }}>Attendance Excellence</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  Current attendance rate of {analytics.attendanceRate}% {parseFloat(analytics.attendanceRate) >= 90 ? "exceeds" : "is below"} the target
                </p>
              </div>
              <div style={{ padding: "16px", background: "white", borderRadius: "8px", borderLeft: "4px solid #f59e0b" }}>
                <p style={{ margin: "0 0 8px 0", fontSize: "13px", fontWeight: "700", color: "#d97706" }}>Leave Management</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  {analytics.pendingLeaves} leave requests pending approval - requires attention
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
