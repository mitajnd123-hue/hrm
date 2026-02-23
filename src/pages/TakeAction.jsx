import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function TakeAction() {
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee', name: 'User' };
  });

  const pendingActions = [
    {
      id: 1,
      title: "Approve Leave Request",
      description: "John Doe has requested 3 days annual leave",
      priority: "High",
      dueDate: "2024-01-15",
      type: "Leave"
    },
    {
      id: 2,
      title: "Review Expense Report",
      description: "Sarah Wilson submitted travel expenses for $450",
      priority: "Medium",
      dueDate: "2024-01-16",
      type: "Expense"
    },
    {
      id: 3,
      title: "Process Salary Adjustment",
      description: "Mike Johnson promotion requires salary update",
      priority: "High",
      dueDate: "2024-01-14",
      type: "Salary"
    }
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ marginBottom: "32px" }}>
              <h1 style={{
                fontSize: "28px",
                fontWeight: "700",
                color: "#1e293b",
                marginBottom: "8px",
                display: "flex",
                alignItems: "center",
                gap: "12px"
              }}>
                ⚡ Take Action
                <span style={{
                  background: "#ef4444",
                  color: "white",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600"
                }}>
                  {pendingActions.length} Pending
                </span>
              </h1>
              <p style={{ color: "#64748b", fontSize: "16px" }}>
                Items requiring your immediate attention and approval
              </p>
            </div>

            {/* Action Items Grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              gap: "24px"
            }}>
              {pendingActions.map((action) => (
                <div
                  key={action.id}
                  style={{
                    background: "white",
                    padding: "24px",
                    borderRadius: "12px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                    border: "1px solid #e2e8f0",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                  }}
                >
                  {/* Priority Badge */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "16px"
                  }}>
                    <span style={{
                      background: getPriorityColor(action.priority),
                      color: "white",
                      padding: "4px 12px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "600"
                    }}>
                      {action.priority} Priority
                    </span>
                    <span style={{
                      fontSize: "12px",
                      color: "#64748b"
                    }}>
                      Due: {new Date(action.dueDate).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "#1e293b",
                    marginBottom: "8px"
                  }}>
                    {action.title}
                  </h3>
                  <p style={{
                    color: "#64748b",
                    fontSize: "14px",
                    marginBottom: "20px",
                    lineHeight: "1.5"
                  }}>
                    {action.description}
                  </p>

                  {/* Type Badge */}
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    background: "#f1f5f9",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#475569",
                    marginBottom: "16px"
                  }}>
                    📋 {action.type}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      style={{
                        flex: 1,
                        padding: "10px 16px",
                        background: "#10b981",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.3s ease"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#059669";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#10b981";
                      }}
                    >
                      ✅ Approve
                    </button>
                    <button
                      style={{
                        flex: 1,
                        padding: "10px 16px",
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "14px",
                        fontWeight: "600",
                        cursor: "pointer",
                        transition: "all 0.3s ease"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#dc2626";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#ef4444";
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {pendingActions.length === 0 && (
              <div style={{
                textAlign: "center",
                padding: "80px 20px",
                color: "#64748b"
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>✅</div>
                <h3 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "8px" }}>
                  All Caught Up!
                </h3>
                <p>No pending actions require your attention.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}