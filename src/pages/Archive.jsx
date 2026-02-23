import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Archive() {
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee', name: 'User' };
  });

  const [archivedItems, setArchivedItems] = useState([
    {
      id: 1,
      title: "Completed Project Review",
      description: "Q4 2023 project deliverables have been reviewed and approved",
      type: "Project",
      archivedDate: "2024-01-10",
      status: "Completed"
    },
    {
      id: 2,
      title: "Old Leave Request",
      description: "Annual leave request from December 2023",
      type: "Leave",
      archivedDate: "2024-01-08",
      status: "Approved"
    },
    {
      id: 3,
      title: "Processed Expense Report",
      description: "Business trip expenses for November conference",
      type: "Expense",
      archivedDate: "2024-01-05",
      status: "Reimbursed"
    },
    {
      id: 4,
      title: "Salary Adjustment Completed",
      description: "Performance bonus processed for Q4 2023",
      type: "Salary",
      archivedDate: "2024-01-03",
      status: "Processed"
    },
    {
      id: 5,
      title: "Training Certificate",
      description: "Completed advanced Excel training course",
      type: "Training",
      archivedDate: "2024-01-01",
      status: "Certified"
    }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");

  const filteredItems = archivedItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "All" || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type) => {
    switch (type) {
      case 'Project': return '#3b82f6';
      case 'Leave': return '#10b981';
      case 'Expense': return '#f59e0b';
      case 'Salary': return '#8b5cf6';
      case 'Training': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
      case 'Approved':
      case 'Reimbursed':
      case 'Processed':
      case 'Certified':
        return '#10b981';
      case 'Pending':
        return '#f59e0b';
      case 'Rejected':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const uniqueTypes = ["All", ...new Set(archivedItems.map(item => item.type))];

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
                📦 Archive
                <span style={{
                  background: "#64748b",
                  color: "white",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600"
                }}>
                  {archivedItems.length} Items
                </span>
              </h1>
              <p style={{ color: "#64748b", fontSize: "16px" }}>
                Archived items and completed records for reference
              </p>
            </div>

            {/* Search and Filter */}
            <div style={{
              display: "flex",
              gap: "16px",
              marginBottom: "24px",
              flexWrap: "wrap"
            }}>
              {/* Search */}
              <div style={{ flex: 1, minWidth: "300px" }}>
                <input
                  type="text"
                  placeholder="Search archived items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    background: "white",
                    outline: "none",
                    transition: "border-color 0.3s ease"
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#d1d5db";
                  }}
                />
              </div>

              {/* Filter */}
              <div style={{ minWidth: "150px" }}>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    background: "white",
                    outline: "none",
                    cursor: "pointer"
                  }}
                >
                  {uniqueTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Archive Items Grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
              gap: "20px"
            }}>
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: "white",
                    padding: "20px",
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
                  {/* Header */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "12px"
                  }}>
                    <span style={{
                      background: getTypeColor(item.type),
                      color: "white",
                      padding: "4px 10px",
                      borderRadius: "12px",
                      fontSize: "11px",
                      fontWeight: "600"
                    }}>
                      {item.type}
                    </span>
                    <span style={{
                      fontSize: "12px",
                      color: "#64748b"
                    }}>
                      Archived: {new Date(item.archivedDate).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 style={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#1e293b",
                    marginBottom: "8px",
                    lineHeight: "1.3"
                  }}>
                    {item.title}
                  </h3>
                  <p style={{
                    color: "#64748b",
                    fontSize: "14px",
                    marginBottom: "16px",
                    lineHeight: "1.4"
                  }}>
                    {item.description}
                  </p>

                  {/* Status */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                  }}>
                    <span style={{
                      background: getStatusColor(item.status),
                      color: "white",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      fontSize: "12px",
                      fontWeight: "600"
                    }}>
                      {item.status}
                    </span>

                    <button
                      style={{
                        padding: "6px 12px",
                        background: "transparent",
                        border: "1px solid #d1d5db",
                        borderRadius: "6px",
                        color: "#6b7280",
                        fontSize: "12px",
                        fontWeight: "500",
                        cursor: "pointer",
                        transition: "all 0.3s ease"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#f9fafb";
                        e.currentTarget.style.borderColor = "#9ca3af";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.borderColor = "#d1d5db";
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {filteredItems.length === 0 && (
              <div style={{
                textAlign: "center",
                padding: "80px 20px",
                color: "#64748b"
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
                <h3 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "8px" }}>
                  {searchTerm || filterType !== "All" ? "No Results Found" : "Archive is Empty"}
                </h3>
                <p>
                  {searchTerm || filterType !== "All"
                    ? "Try adjusting your search or filter criteria."
                    : "Completed items will appear here for reference."
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}