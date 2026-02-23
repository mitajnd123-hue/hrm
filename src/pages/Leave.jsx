import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { employeesAPI } from "../services/api";

export default function Leave() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [leaveApplications, setLeaveApplications] = useState(() => {
    const savedLeaves = localStorage.getItem('leaveApplications');
    return savedLeaves ? JSON.parse(savedLeaves) : [];
  });

  // Current user (manager/employee)
  const [currentUser, setCurrentUser] = useState(() => {
    const loggedUser = localStorage.getItem('loggedInUser');
    if (loggedUser) {
      const user = JSON.parse(loggedUser);
      return {
        id: user.id,
        name: user.name,
        role: user.role,
        isManager: user.role === "Manager" || user.role === "HR Admin" || user.role === "Admin"
      };
    }
    // Fallback
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
      id: user.id || 1,
      name: user.username || "Admin User",
      role: user.role || "Manager",
      isManager: user.role === "Manager" || user.role === "Administrator"
    };
  });

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [selectedEmployeeForPrediction, setSelectedEmployeeForPrediction] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [viewMode, setViewMode] = useState("all"); // all, myRequests, pendingApprovals
  const [searchQuery, setSearchQuery] = useState("");
  const [approvalAction, setApprovalAction] = useState({ comments: "", decision: "" });

  // Fetch employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await employeesAPI.getAll();
        if (response.data.success) {
          setEmployees(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  // Leave Balance per employee (can be customized)
  const [leaveBalances] = useState({
    casualLeave: 12,
    sickLeave: 10,
    earnedLeave: 15,
    maternityLeave: 180,
    paternityLeave: 7,
    unpaidLeave: 0
  });

  const [newLeave, setNewLeave] = useState({
    employeeId: "",
    employeeName: "",
    leaveType: "Casual Leave",
    startDate: "",
    endDate: "",
    reason: "",
    status: "Pending",
    managerId: null,
    managerName: ""
  });

  // Save to localStorage whenever leave applications change
  useEffect(() => {
    localStorage.setItem('leaveApplications', JSON.stringify(leaveApplications));
  }, [leaveApplications]);

  // Filter applications based on view mode
  const getFilteredApplications = () => {
    let filtered = leaveApplications;

    // Apply view mode filter
    if (viewMode === "myRequests") {
      filtered = filtered.filter(leave => leave.employeeId === currentUser.id);
    } else if (viewMode === "pendingApprovals" && currentUser.isManager) {
      filtered = filtered.filter(leave => 
        leave.status === "Pending" && leave.managerId === currentUser.id
      );
    }

    // Apply search and status filters
    filtered = filtered.filter(leave => {
      const matchesSearch = leave.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === "All" || leave.status === filterStatus;
      return matchesSearch && matchesStatus;
    });

    return filtered;
  };

  const filteredApplications = getFilteredApplications();

  // Calculate stats
  const pendingCount = leaveApplications.filter(l => 
    l.status === "Pending" && (currentUser.isManager ? l.managerId === currentUser.id : l.employeeId === currentUser.id)
  ).length;
  const approvedCount = leaveApplications.filter(l => 
    l.status === "Approved" && (currentUser.isManager || l.employeeId === currentUser.id)
  ).length;
  const rejectedCount = leaveApplications.filter(l => 
    l.status === "Rejected" && (currentUser.isManager || l.employeeId === currentUser.id)
  ).length;
  const totalLeaves = currentUser.isManager 
    ? leaveApplications.filter(l => l.managerId === currentUser.id).length
    : leaveApplications.filter(l => l.employeeId === currentUser.id).length;

  const handleApplyLeave = (e) => {
    e.preventDefault();
    
    // Find selected employee to get their manager
    const selectedEmployee = employees.find(emp => emp.id === parseInt(newLeave.employeeId));
    
    if (!selectedEmployee) {
      alert("Please select a valid employee");
      return;
    }

    // Find manager (for now, assume first manager role employee)
    const manager = employees.find(emp => emp.role === "Manager") || 
                   { id: 1, name: "Default Manager" };

    const newApplication = {
      id: Date.now(),
      employeeId: parseInt(newLeave.employeeId),
      employeeName: selectedEmployee.name,
      employeeEmail: selectedEmployee.email,
      department: selectedEmployee.department,
      leaveType: newLeave.leaveType,
      startDate: newLeave.startDate,
      endDate: newLeave.endDate,
      reason: newLeave.reason,
      status: "Pending",
      managerId: manager.id,
      managerName: manager.name,
      appliedDate: new Date().toISOString(),
      appliedDateDisplay: new Date().toLocaleDateString('en-IN'),
      days: calculateDays(newLeave.startDate, newLeave.endDate),
      approvalHistory: []
    };

    setLeaveApplications([newApplication, ...leaveApplications]);
    setShowApplyModal(false);
    setNewLeave({
      employeeId: "",
      employeeName: "",
      leaveType: "Casual Leave",
      startDate: "",
      endDate: "",
      reason: "",
      status: "Pending",
      managerId: null,
      managerName: ""
    });
    alert("✅ Leave application submitted successfully!\n\nYour manager will review and respond soon.");
  };

  const handleOpenApproval = (leave) => {
    if (!currentUser.isManager) {
      alert("Only managers can approve/reject leave requests");
      return;
    }
    if (leave.managerId !== currentUser.id) {
      alert("You can only approve leave requests assigned to you");
      return;
    }
    setSelectedLeave(leave);
    setApprovalAction({ comments: "", decision: "" });
    setShowApprovalModal(true);
  };

  const handleApprovalSubmit = () => {
    if (!approvalAction.decision) {
      alert("Please select Approve or Reject");
      return;
    }

    const updatedLeave = {
      ...selectedLeave,
      status: approvalAction.decision,
      approvedBy: currentUser.name,
      approvedDate: new Date().toISOString(),
      approvedDateDisplay: new Date().toLocaleDateString('en-IN'),
      managerComments: approvalAction.comments,
      approvalHistory: [
        ...selectedLeave.approvalHistory,
        {
          action: approvalAction.decision,
          by: currentUser.name,
          date: new Date().toISOString(),
          comments: approvalAction.comments
        }
      ]
    };

    setLeaveApplications(leaveApplications.map(leave =>
      leave.id === selectedLeave.id ? updatedLeave : leave
    ));

    setShowApprovalModal(false);
    setSelectedLeave(null);
    
    const emoji = approvalAction.decision === "Approved" ? "✅" : "❌";
    alert(`${emoji} Leave request has been ${approvalAction.decision.toLowerCase()}!\n\nEmployee: ${selectedLeave.employeeName}\nDuration: ${selectedLeave.days} day(s)\nStatus: ${approvalAction.decision}`);
  };

  const handleStatusChange = (leaveId, newStatus) => {
    const leave = leaveApplications.find(l => l.id === leaveId);
    
    if (!currentUser.isManager) {
      alert("Only managers can change leave status");
      return;
    }

    const updatedLeave = {
      ...leave,
      status: newStatus,
      approvedBy: currentUser.name,
      approvedDate: new Date().toISOString(),
      approvedDateDisplay: new Date().toLocaleDateString('en-IN'),
      approvalHistory: [
        ...leave.approvalHistory,
        {
          action: newStatus,
          by: currentUser.name,
          date: new Date().toISOString(),
          comments: "Quick action"
        }
      ]
    };

    setLeaveApplications(leaveApplications.map(l =>
      l.id === leaveId ? updatedLeave : l
    ));
    
    alert(`Leave ${newStatus.toLowerCase()} successfully!`);
  };

  const handleDeleteLeave = (leaveId) => {
    if (window.confirm("Are you sure you want to delete this leave application?")) {
      setLeaveApplications(leaveApplications.filter(l => l.id !== leaveId));
      alert("Leave application deleted successfully!");
    }
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  // AI-Like Prediction Functions 🤖
  const getEmployeeLeavePattern = (employeeId) => {
    const employeeLeaves = leaveApplications.filter(l => 
      l.employeeId === employeeId && l.status === "Approved"
    );

    if (employeeLeaves.length === 0) {
      return {
        totalDaysTaken: 0,
        averageLeaveDuration: 0,
        mostFrequentLeaveType: "Casual Leave",
        preferredMonths: [],
        leaveFrequency: 0,
        pattern: "New User - No History"
      };
    }

    // Calculate total days taken
    const totalDaysTaken = employeeLeaves.reduce((sum, leave) => sum + (leave.days || 0), 0);

    // Average leave duration
    const averageLeaveDuration = (totalDaysTaken / employeeLeaves.length).toFixed(1);

    // Most frequent leave type
    const leaveTypeCounts = {};
    employeeLeaves.forEach(leave => {
      leaveTypeCounts[leave.leaveType] = (leaveTypeCounts[leave.leaveType] || 0) + 1;
    });
    const mostFrequentLeaveType = Object.keys(leaveTypeCounts).reduce((a, b) => 
      leaveTypeCounts[a] > leaveTypeCounts[b] ? a : b, "Casual Leave"
    );

    // Preferred months (analyze patterns)
    const monthCounts = {};
    employeeLeaves.forEach(leave => {
      const month = new Date(leave.startDate).getMonth();
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });
    const preferredMonths = Object.keys(monthCounts)
      .sort((a, b) => monthCounts[b] - monthCounts[a])
      .slice(0, 3)
      .map(m => new Date(2026, parseInt(m)).toLocaleString('en-US', { month: 'long' }));

    // Leave frequency (leaves per month)
    const oldestLeave = new Date(Math.min(...employeeLeaves.map(l => new Date(l.appliedDate))));
    const monthsSinceFirstLeave = Math.max(1, (new Date() - oldestLeave) / (1000 * 60 * 60 * 24 * 30));
    const leaveFrequency = (employeeLeaves.length / monthsSinceFirstLeave).toFixed(2);

    // Determine pattern
    let pattern = "Regular User";
    if (leaveFrequency > 1.5) pattern = "Frequent User";
    else if (leaveFrequency < 0.5) pattern = "Infrequent User";
    if (totalDaysTaken > 30) pattern = "Heavy User";

    return {
      totalDaysTaken,
      averageLeaveDuration,
      mostFrequentLeaveType,
      preferredMonths,
      leaveFrequency,
      pattern,
      totalLeaves: employeeLeaves.length
    };
  };

  const predictLeaveBalance = (employeeId) => {
    const pattern = getEmployeeLeavePattern(employeeId);
    const employeeLeaves = leaveApplications.filter(l => 
      l.employeeId === employeeId && l.status === "Approved"
    );

    // Calculate remaining balance
    const casualUsed = employeeLeaves.filter(l => l.leaveType === "Casual Leave").reduce((sum, l) => sum + l.days, 0);
    const sickUsed = employeeLeaves.filter(l => l.leaveType === "Sick Leave").reduce((sum, l) => sum + l.days, 0);
    const earnedUsed = employeeLeaves.filter(l => l.leaveType === "Earned Leave").reduce((sum, l) => sum + l.days, 0);

    const remainingBalance = {
      casualLeave: leaveBalances.casualLeave - casualUsed,
      sickLeave: leaveBalances.sickLeave - sickUsed,
      earnedLeave: leaveBalances.earnedLeave - earnedUsed
    };

    // Predict when balance will be exhausted
    const avgLeavesPerMonth = parseFloat(pattern.leaveFrequency) || 0.5;
    const avgDaysPerLeave = parseFloat(pattern.averageLeaveDuration) || 2;
    const totalRemaining = remainingBalance.casualLeave + remainingBalance.sickLeave + remainingBalance.earnedLeave;
    
    const monthsUntilExhaustion = avgLeavesPerMonth > 0 
      ? Math.ceil(totalRemaining / (avgLeavesPerMonth * avgDaysPerLeave))
      : 12;

    // Predict next likely leave
    const currentMonth = new Date().getMonth();
    const nextLikelyMonth = pattern.preferredMonths[0] || new Date().toLocaleString('en-US', { month: 'long' });
    
    // AI Recommendations
    const recommendations = [];
    
    if (totalRemaining < 5) {
      recommendations.push({
        type: "warning",
        emoji: "⚠️",
        title: "Low Leave Balance",
        message: `Only ${totalRemaining} days remaining. Plan carefully!`
      });
    }
    
    if (monthsUntilExhaustion < 3 && totalRemaining > 10) {
      recommendations.push({
        type: "success",
        emoji: "✅",
        title: "Good Leave Management",
        message: "Your leave usage is well-paced. Balance will last the year."
      });
    }

    if (remainingBalance.casualLeave > 8) {
      recommendations.push({
        type: "info",
        emoji: "💡",
        title: "Casual Leave Available",
        message: `You have ${remainingBalance.casualLeave} casual leaves. Consider taking short breaks!`
      });
    }

    if (pattern.pattern === "Frequent User") {
      recommendations.push({
        type: "warning",
        emoji: "📊",
        title: "High Usage Pattern",
        message: "You take leaves frequently. Budget remaining days wisely."
      });
    }

    if (pattern.preferredMonths.length > 0) {
      recommendations.push({
        type: "info",
        emoji: "📅",
        title: "Your Leave Pattern",
        message: `You typically take leaves in ${pattern.preferredMonths.join(', ')}`
      });
    }

    // Optimal leave suggestions
    const optimalSuggestions = [];
    const today = new Date();
    const endOfYear = new Date(today.getFullYear(), 11, 31);
    const daysUntilYearEnd = Math.ceil((endOfYear - today) / (1000 * 60 * 60 * 24));
    
    if (totalRemaining > 5 && daysUntilYearEnd < 90) {
      optimalSuggestions.push({
        period: "Next 30 Days",
        suggestion: "Consider taking 2-3 days for a long weekend",
        reason: "Balance your workload before year-end"
      });
    }

    if (totalRemaining >= 10) {
      optimalSuggestions.push({
        period: "Next 60 Days",
        suggestion: `Plan a ${Math.min(5, Math.floor(totalRemaining / 2))} day vacation`,
        reason: "Utilize accumulated leaves for better work-life balance"
      });
    }

    return {
      pattern,
      remainingBalance,
      totalRemaining,
      monthsUntilExhaustion,
      nextLikelyMonth,
      recommendations,
      optimalSuggestions,
      usageRate: `${((pattern.totalDaysTaken / (leaveBalances.casualLeave + leaveBalances.sickLeave + leaveBalances.earnedLeave)) * 100).toFixed(1)}%`
    };
  };

  const handleOpenPrediction = (employeeId) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) {
      alert("Employee not found");
      return;
    }
    setSelectedEmployeeForPrediction(employee);
    setShowPredictionModal(true);
  };

  const getStatusStyle = (status) => {
    const baseStyle = {
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block"
    };
    
    if (status === "Approved") {
      return { ...baseStyle, background: "#d1fae5", color: "#065f46" };
    } else if (status === "Rejected") {
      return { ...baseStyle, background: "#fee2e2", color: "#991b1b" };
    } else if (status === "Pending") {
      return { ...baseStyle, background: "#fef3c7", color: "#92400e" };
    } else {
      return { ...baseStyle, background: "#e5e7eb", color: "#374151" };
    }
  };

  const leaveTypes = ["Casual Leave", "Sick Leave", "Earned Leave", "Maternity Leave", "Paternity Leave", "Unpaid Leave"];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f1f5f9" }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />

        <div style={{ padding: "30px", overflow: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
            <div>
              <h2 style={{ margin: "0 0 8px 0", color: "#1e293b", fontSize: "28px", fontWeight: "700" }}>
                Leave Management
              </h2>
              <p style={{ color: "#64748b", margin: 0 }}>
                Manage employee leave applications and approvals
              </p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button 
                onClick={() => setShowApplyModal(true)}
                style={{
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
                }}
              >
                <span style={{ fontSize: "18px" }}>➕</span>
                Apply Leave
              </button>
              <select
                onChange={(e) => e.target.value && handleOpenPrediction(parseInt(e.target.value))}
                style={{
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
                  appearance: "none"
                }}
              >
                <option value="">🤖 AI Predictions</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id} style={{ background: "white", color: "#334155" }}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "30px" }}>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#fff7ed" }}>📊</div>
              <div>
                <p style={statLabel}>Total Applications</p>
                <h3 style={{ ...statValue, color: "#f59e0b" }}>{totalLeaves}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#fef3c7" }}>⏳</div>
              <div>
                <p style={statLabel}>Pending</p>
                <h3 style={{ ...statValue, color: "#d97706" }}>{pendingCount}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#d1fae5" }}>✓</div>
              <div>
                <p style={statLabel}>Approved</p>
                <h3 style={{ ...statValue, color: "#10b981" }}>{approvedCount}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#fee2e2" }}>✗</div>
              <div>
                <p style={statLabel}>Rejected</p>
                <h3 style={{ ...statValue, color: "#ef4444" }}>{rejectedCount}</h3>
              </div>
            </div>
          </div>

          {/* View Mode Tabs */}
          <div style={{ 
            background: "white", 
            padding: "16px 20px", 
            borderRadius: "12px", 
            marginBottom: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            display: "flex",
            gap: "10px",
            borderBottom: "2px solid #e2e8f0"
          }}>
            <button
              onClick={() => setViewMode("all")}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background: viewMode === "all" ? "#3b82f6" : "#f1f5f9",
                color: viewMode === "all" ? "white" : "#64748b",
                fontWeight: "600",
                fontSize: "14px",
                cursor: "pointer",
                transition: "all 0.3s"
              }}
            >
              📋 All Requests
            </button>
            {currentUser.isManager && (
              <button
                onClick={() => setViewMode("pendingApprovals")}
                style={{
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: viewMode === "pendingApprovals" ? "#3b82f6" : "#f1f5f9",
                  color: viewMode === "pendingApprovals" ? "white" : "#64748b",
                  fontWeight: "600",
                  fontSize: "14px",
                  cursor: "pointer",
                  position: "relative",
                  transition: "all 0.3s"
                }}
              >
                ⏳ Pending Approvals
                {pendingCount > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-8px",
                    right: "-8px",
                    background: "#ef4444",
                    color: "white",
                    borderRadius: "50%",
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "11px",
                    fontWeight: "700"
                  }}>
                    {pendingCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setViewMode("myRequests")}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background: viewMode === "myRequests" ? "#3b82f6" : "#f1f5f9",
                color: viewMode === "myRequests" ? "white" : "#64748b",
                fontWeight: "600",
                fontSize: "14px",
                cursor: "pointer",
                transition: "all 0.3s"
              }}
            >
              👤 My Requests
            </button>
          </div>

          {/* Filters */}
          <div style={{ 
            background: "white", 
            padding: "20px", 
            borderRadius: "12px", 
            marginBottom: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            alignItems: "center"
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px", flex: 1, minWidth: "250px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Search Employee</label>
              <input
                type="text"
                placeholder="Search by employee name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: "10px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px"
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Status Filter</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "10px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Leave Applications Table */}
          <div style={{ background: "white", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  <th style={thStyle}>Employee Name</th>
                  <th style={thStyle}>Leave Type</th>
                  <th style={thStyle}>Start - End Date</th>
                  <th style={thStyle}>Days</th>
                  <th style={thStyle}>Applied Date</th>
                  <th style={thStyle}>Reason</th>
                  <th style={thStyle}>Manager</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.length > 0 ? (
                  filteredApplications.map((leave) => (
                    <tr key={leave.id} style={{ borderBottom: "1px solid #f1f5f9", background: leave.status === "Pending" && currentUser.isManager ? "#fffbeb" : "white" }}>
                      <td style={{ ...tdStyle, fontWeight: "600", color: "#1e293b" }}>
                        <div>
                          {leave.employeeName}
                          {leave.department && <div style={{ fontSize: "11px", color: "#94a3b8" }}>{leave.department}</div>}
                        </div>
                      </td>
                      <td style={tdStyle}>{leave.leaveType}</td>
                      <td style={tdStyle}>
                        <div style={{ fontSize: "13px" }}>
                          <div>{new Date(leave.startDate).toLocaleDateString('en-IN')}</div>
                          <div style={{ color: "#94a3b8" }}>to</div>
                          <div>{new Date(leave.endDate).toLocaleDateString('en-IN')}</div>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          background: "#eff6ff",
                          color: "#1e40af",
                          padding: "6px 12px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "600"
                        }}>
                          {leave.days} {leave.days > 1 ? 'days' : 'day'}
                        </span>
                      </td>
                      <td style={tdStyle}>{leave.appliedDateDisplay || leave.appliedDate}</td>
                      <td style={tdStyle}>
                        <div style={{ maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={leave.reason}>
                          {leave.reason}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ fontSize: "12px" }}>
                          <div style={{ fontWeight: "600", color: "#334155" }}>{leave.managerName}</div>
                          {leave.approvedBy && (
                            <div style={{ color: "#64748b", fontSize: "11px", marginTop: "2px" }}>
                              By: {leave.approvedBy}
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <div>
                          <span style={getStatusStyle(leave.status)}>{leave.status}</span>
                          {leave.approvedDateDisplay && (
                            <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "4px" }}>
                              {leave.approvedDateDisplay}
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          {leave.status === "Pending" && currentUser.isManager && leave.managerId === currentUser.id && (
                            <>
                              <button
                                onClick={() => handleOpenApproval(leave)}
                                style={{
                                  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                                  color: "white",
                                  border: "none",
                                  padding: "8px 14px",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px"
                                }}
                              >
                                📋 Review
                              </button>
                            </>
                          )}
                          {leave.status !== "Pending" && (
                            <button
                              onClick={() => {
                                const history = leave.approvalHistory || [];
                                const historyText = history.length > 0 
                                  ? history.map(h => `${h.action} by ${h.by}\n${new Date(h.date).toLocaleString()}\nComments: ${h.comments || 'None'}`).join('\n\n')
                                  : 'No approval history';
                                alert(`📋 Leave Details\n\nEmployee: ${leave.employeeName}\nStatus: ${leave.status}\nApproved By: ${leave.approvedBy || 'N/A'}\nComments: ${leave.managerComments || 'None'}\n\n--- History ---\n${historyText}`);
                              }}
                              style={{
                                background: "#f1f5f9",
                                color: "#64748b",
                                border: "none",
                                padding: "8px 14px",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "600"
                              }}
                            >
                              ℹ️ Details
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteLeave(leave.id)}
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              padding: "8px 12px",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600"
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ ...tdStyle, textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                      No leave applications found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>


      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div style={modalOverlay} onClick={() => setShowApplyModal(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                Apply for Leave
              </h3>
              <button 
                onClick={() => setShowApplyModal(false)}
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
            <form onSubmit={handleApplyLeave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={labelStyle}>Select Employee *</label>
                <select
                  value={newLeave.employeeId}
                  onChange={(e) => {
                    const emp = employees.find(emp => emp.id === parseInt(e.target.value));
                    setNewLeave({
                      ...newLeave, 
                      employeeId: e.target.value,
                      employeeName: emp ? emp.name : ""
                    });
                  }}
                  required
                  style={inputStyle}
                >
                  <option value="">Choose employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.role || 'Employee'} {emp.department && `(${emp.department})`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Leave Type *</label>
                <select
                  value={newLeave.leaveType}
                  onChange={(e) => setNewLeave({...newLeave, leaveType: e.target.value})}
                  style={inputStyle}
                >
                  {leaveTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Start Date *</label>
                  <input
                    type="date"
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave({...newLeave, startDate: e.target.value})}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>End Date *</label>
                  <input
                    type="date"
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave({...newLeave, endDate: e.target.value})}
                    required
                    min={newLeave.startDate || new Date().toISOString().split('T')[0]}
                    style={inputStyle}
                  />
                </div>
              </div>
              {newLeave.startDate && newLeave.endDate && (
                <div style={{
                  padding: "12px",
                  background: "#eff6ff",
                  borderRadius: "8px",
                  color: "#1e40af",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}>
                  📅 Total Duration: {calculateDays(newLeave.startDate, newLeave.endDate)} day(s)
                </div>
              )}
              <div>
                <label style={labelStyle}>Reason for Leave *</label>
                <textarea
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave({...newLeave, reason: e.target.value})}
                  required
                  placeholder="Provide a detailed reason for your leave request..."
                  style={{
                    ...inputStyle,
                    minHeight: "100px",
                    resize: "vertical",
                    fontFamily: "inherit"
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button type="submit" style={primaryButtonStyle}>
                  📤 Submit Application
                </button>
                <button type="button" onClick={() => setShowApplyModal(false)} style={secondaryButtonStyle}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manager Approval Modal */}
      {showApprovalModal && selectedLeave && (
        <div style={modalOverlay} onClick={() => setShowApprovalModal(false)}>
          <div style={{...modalContent, maxWidth: "600px"}} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                📋 Review Leave Request
              </h3>
              <button 
                onClick={() => setShowApprovalModal(false)}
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

            {/* Leave Details */}
            <div style={{ 
              padding: "20px", 
              background: "#f8fafc", 
              borderRadius: "12px", 
              marginBottom: "20px",
              border: "2px solid #e2e8f0"
            }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "12px" }}>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Employee</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#1e293b", fontWeight: "600" }}>{selectedLeave.employeeName}</p>
                  {selectedLeave.department && (
                    <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#94a3b8" }}>{selectedLeave.department}</p>
                  )}
                </div>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Leave Type</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#1e293b", fontWeight: "600" }}>{selectedLeave.leaveType}</p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Start Date</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#1e293b" }}>{new Date(selectedLeave.startDate).toLocaleDateString('en-IN')}</p>
                </div>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>End Date</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#1e293b" }}>{new Date(selectedLeave.endDate).toLocaleDateString('en-IN')}</p>
                </div>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Duration</p>
                  <p style={{ margin: 0, fontSize: "14px", color: "#3b82f6", fontWeight: "700" }}>{selectedLeave.days} day(s)</p>
                </div>
              </div>

              <div>
                <p style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Reason</p>
                <p style={{ margin: 0, fontSize: "14px", color: "#334155", lineHeight: "1.6", padding: "12px", background: "white", borderRadius: "8px" }}>
                  {selectedLeave.reason}
                </p>
              </div>
            </div>

            {/* Approval Decision */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ ...labelStyle, marginBottom: "12px", display: "block" }}>Decision *</label>
              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  onClick={() => setApprovalAction({...approvalAction, decision: "Approved"})}
                  style={{
                    flex: 1,
                    padding: "14px",
                    borderRadius: "8px",
                    border: approvalAction.decision === "Approved" ? "3px solid #10b981" : "2px solid #e2e8f0",
                    background: approvalAction.decision === "Approved" ? "#d1fae5" : "white",
                    color: approvalAction.decision === "Approved" ? "#065f46" : "#64748b",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    transition: "all 0.3s"
                  }}
                >
                  ✅ Approve
                </button>
                <button
                  onClick={() => setApprovalAction({...approvalAction, decision: "Rejected"})}
                  style={{
                    flex: 1,
                    padding: "14px",
                    borderRadius: "8px",
                    border: approvalAction.decision === "Rejected" ? "3px solid #ef4444" : "2px solid #e2e8f0",
                    background: approvalAction.decision === "Rejected" ? "#fee2e2" : "white",
                    color: approvalAction.decision === "Rejected" ? "#991b1b" : "#64748b",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    transition: "all 0.3s"
                  }}
                >
                  ❌ Reject
                </button>
              </div>
            </div>

            {/* Manager Comments */}
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Manager Comments (Optional)</label>
              <textarea
                value={approvalAction.comments}
                onChange={(e) => setApprovalAction({...approvalAction, comments: e.target.value})}
                placeholder="Add any comments or feedback for the employee..."
                style={{
                  ...inputStyle,
                  minHeight: "80px",
                  resize: "vertical",
                  fontFamily: "inherit"
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button 
                onClick={handleApprovalSubmit}
                disabled={!approvalAction.decision}
                style={{
                  ...primaryButtonStyle,
                  opacity: !approvalAction.decision ? 0.5 : 1,
                  cursor: !approvalAction.decision ? "not-allowed" : "pointer"
                }}
              >
                ✓ Submit Decision
              </button>
              <button onClick={() => setShowApprovalModal(false)} style={secondaryButtonStyle}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Prediction Modal 🤖 */}
      {showPredictionModal && selectedEmployeeForPrediction && (() => {
        const prediction = predictLeaveBalance(selectedEmployeeForPrediction.id);
        return (
          <div style={modalOverlay} onClick={() => setShowPredictionModal(false)}>
            <div style={{...modalContent, maxWidth: "700px"}} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ margin: 0, color: "#1e293b", fontSize: "22px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px" }}>
                  🤖 AI Leave Predictions
                </h3>
                <button 
                  onClick={() => setShowPredictionModal(false)}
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

              {/* Employee Info */}
              <div style={{ 
                padding: "16px 20px", 
                background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", 
                borderRadius: "12px", 
                marginBottom: "20px",
                color: "white"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h4 style={{ margin: "0 0 4px 0", fontSize: "18px", fontWeight: "700" }}>
                      {selectedEmployeeForPrediction.name}
                    </h4>
                    <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>
                      {selectedEmployeeForPrediction.role || 'Employee'} • {selectedEmployeeForPrediction.department || 'Department'}
                    </p>
                  </div>
                  <div style={{ 
                    padding: "8px 16px", 
                    background: "rgba(255,255,255,0.2)", 
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>
                    {prediction.pattern.pattern}
                  </div>
                </div>
              </div>

              {/* Leave Balance Overview */}
              <div style={{ marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 12px 0", color: "#334155", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                  📊 Current Leave Balance
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                  <div style={{ 
                    padding: "12px", 
                    background: "#f0fdf4", 
                    border: "2px solid #bbf7d0", 
                    borderRadius: "8px",
                    textAlign: "center"
                  }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#166534", fontWeight: "600" }}>Casual Leave</p>
                    <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#15803d" }}>
                      {prediction.remainingBalance.casualLeave}
                    </p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "10px", color: "#86efac" }}>of {leaveBalances.casualLeave} days</p>
                  </div>
                  <div style={{ 
                    padding: "12px", 
                    background: "#eff6ff", 
                    border: "2px solid #bfdbfe", 
                    borderRadius: "8px",
                    textAlign: "center"
                  }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#1e40af", fontWeight: "600" }}>Sick Leave</p>
                    <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#1d4ed8" }}>
                      {prediction.remainingBalance.sickLeave}
                    </p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "10px", color: "#93c5fd" }}>of {leaveBalances.sickLeave} days</p>
                  </div>
                  <div style={{ 
                    padding: "12px", 
                    background: "#fef3c7", 
                    border: "2px solid #fde68a", 
                    borderRadius: "8px",
                    textAlign: "center"
                  }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#92400e", fontWeight: "600" }}>Earned Leave</p>
                    <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#b45309" }}>
                      {prediction.remainingBalance.earnedLeave}
                    </p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "10px", color: "#fcd34d" }}>of {leaveBalances.earnedLeave} days</p>
                  </div>
                </div>
              </div>

              {/* AI Insights */}
              <div style={{ marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 12px 0", color: "#334155", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                  🧠 AI Insights
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
                  <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#64748b", fontWeight: "600" }}>Total Days Used</p>
                    <p style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#334155" }}>
                      {prediction.pattern.totalDaysTaken} days
                    </p>
                  </div>
                  <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#64748b", fontWeight: "600" }}>Avg Duration</p>
                    <p style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#334155" }}>
                      {prediction.pattern.averageLeaveDuration} days
                    </p>
                  </div>
                  <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#64748b", fontWeight: "600" }}>Leave Frequency</p>
                    <p style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#334155" }}>
                      {prediction.pattern.leaveFrequency}/month
                    </p>
                  </div>
                  <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    <p style={{ margin: "0 0 4px 0", fontSize: "11px", color: "#64748b", fontWeight: "600" }}>Usage Rate</p>
                    <p style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#334155" }}>
                      {prediction.usageRate}
                    </p>
                  </div>
                </div>
              </div>

              {/* Predictions */}
              <div style={{ marginBottom: "20px" }}>
                <h4 style={{ margin: "0 0 12px 0", color: "#334155", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                  🔮 Predictions
                </h4>
                <div style={{ padding: "16px", background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)", borderRadius: "12px", marginBottom: "12px" }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#78350f", fontWeight: "600" }}>
                    📅 Preferred Leave Months
                  </p>
                  <p style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: "700", color: "#92400e" }}>
                    {prediction.pattern.preferredMonths.length > 0 ? prediction.pattern.preferredMonths.join(', ') : 'No pattern detected yet'}
                  </p>
                  <p style={{ margin: 0, fontSize: "11px", color: "#a16207" }}>
                    Based on historical leave patterns
                  </p>
                </div>
                <div style={{ padding: "16px", background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)", borderRadius: "12px" }}>
                  <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#1e3a8a", fontWeight: "600" }}>
                    ⏱️ Balance Duration
                  </p>
                  <p style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: "700", color: "#1e40af" }}>
                    {prediction.monthsUntilExhaustion >= 12 ? "Will last full year" : `${prediction.monthsUntilExhaustion} months`}
                  </p>
                  <p style={{ margin: 0, fontSize: "11px", color: "#3b82f6" }}>
                    Estimated time until leave balance exhaustion
                  </p>
                </div>
              </div>

              {/* AI Recommendations */}
              {prediction.recommendations.length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                  <h4 style={{ margin: "0 0 12px 0", color: "#334155", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                    💡 AI Recommendations
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {prediction.recommendations.map((rec, idx) => (
                      <div 
                        key={idx}
                        style={{ 
                          padding: "12px 16px", 
                          background: rec.type === "warning" ? "#fef2f2" : rec.type === "success" ? "#f0fdf4" : "#f0f9ff",
                          border: `2px solid ${rec.type === "warning" ? "#fecaca" : rec.type === "success" ? "#bbf7d0" : "#bae6fd"}`,
                          borderRadius: "8px"
                        }}
                      >
                        <p style={{ margin: "0 0 4px 0", fontSize: "13px", fontWeight: "700", color: "#334155", display: "flex", alignItems: "center", gap: "6px" }}>
                          <span>{rec.emoji}</span> {rec.title}
                        </p>
                        <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                          {rec.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optimal Leave Suggestions */}
              {prediction.optimalSuggestions.length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                  <h4 style={{ margin: "0 0 12px 0", color: "#334155", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                    ✨ Optimal Leave Planning
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {prediction.optimalSuggestions.map((sug, idx) => (
                      <div 
                        key={idx}
                        style={{ 
                          padding: "12px 16px", 
                          background: "#faf5ff",
                          border: "2px solid #e9d5ff",
                          borderRadius: "8px"
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                          <p style={{ margin: 0, fontSize: "12px", fontWeight: "700", color: "#7c3aed" }}>
                            {sug.period}
                          </p>
                          <span style={{ fontSize: "16px" }}>🎯</span>
                        </div>
                        <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "600", color: "#334155" }}>
                          {sug.suggestion}
                        </p>
                        <p style={{ margin: 0, fontSize: "11px", color: "#64748b" }}>
                          {sug.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button 
                onClick={() => setShowPredictionModal(false)}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Close Predictions
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse"
};

const thStyle = {
  padding: "16px",
  textAlign: "left",
  color: "#64748b",
  fontSize: "12px",
  fontWeight: "700",
  textTransform: "uppercase",
  letterSpacing: "0.5px"
};

const tdStyle = {
  padding: "16px",
  color: "#64748b",
  fontSize: "14px"
};

const statCard = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  display: "flex",
  alignItems: "center",
  gap: "16px"
};

const statIcon = {
  width: "50px",
  height: "50px",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "24px"
};

const statLabel = {
  margin: 0,
  color: "#64748b",
  fontSize: "14px"
};

const statValue = {
  margin: "4px 0 0 0",
  fontSize: "28px",
  fontWeight: "700"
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
  padding: "12px 16px",
  border: "2px solid #e2e8f0",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box"
};

const primaryButtonStyle = {
  flex: 1,
  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  color: "white",
  border: "none",
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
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
