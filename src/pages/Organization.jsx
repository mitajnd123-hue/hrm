import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import OrgChart from "../components/OrgChart";
import { employeesAPI } from "../services/api";
import { HiSearch, HiMail, HiPhone, HiBriefcase } from "react-icons/hi";

export default function Organization() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee' };
  });

  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("directory"); // "directory", "tree", or "policies"
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("All");

  // Check role-based access
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
    setCurrentUser(user);
  }, [navigate]);

  // Fetch employees
  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeesAPI.getAll();
      if (response.data.success) {
        setEmployees(response.data.data);
        setFilteredEmployees(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Failed to load employees. Check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Filter employees
  useEffect(() => {
    let result = employees;

    if (searchQuery) {
      result = result.filter(emp =>
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.position?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterDepartment !== "All") {
      result = result.filter(emp => emp.department === filterDepartment);
    }

    setFilteredEmployees(result);
  }, [searchQuery, filterDepartment, employees]);

  const departments = ["All", ...new Set(employees.map(emp => emp.department))];

  const getRoleColor = (role) => {
    if (role === 'Admin' || role === 'CEO' || role === 'President') return '#8b5cf6';
    if (role === 'HR' || role === 'HR Director') return '#10b981';
    if (role === 'VP' || role === 'Director') return '#3b82f6';
    if (role === 'Manager') return '#f59e0b';
    if (role === 'Team Lead') return '#a855f7';
    return '#64748b';
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        
        <div style={{ padding: "32px" }}>
          {/* Header */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px"
          }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
                <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                  Organization
                </h1>
                <span style={{
                  padding: "4px 12px",
                  background: currentUser.role === 'Admin' 
                    ? "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)" 
                    : currentUser.role === 'HR'
                    ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  color: "white",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: "700",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)"
                }}>
                  {currentUser.role === 'Admin' ? '👑 Admin' : currentUser.role === 'HR' ? '👥 HR' : '👤 Employee'}
                </span>
              </div>
              <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
                View employee directory and organizational structure
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div style={{
            display: "flex",
            gap: "8px",
            marginBottom: "24px",
            borderBottom: "2px solid #e2e8f0",
            paddingBottom: "0"
          }}>
            <button
              onClick={() => setActiveTab("directory")}
              style={{
                padding: "12px 24px",
                background: activeTab === "directory" ? "white" : "transparent",
                color: activeTab === "directory" ? "#667eea" : "#64748b",
                border: "none",
                borderBottom: activeTab === "directory" ? "3px solid #667eea" : "3px solid transparent",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: "600",
                transition: "all 0.2s ease",
                marginBottom: "-2px"
              }}
            >
              📁 Employee Directory
            </button>
            <button
              onClick={() => setActiveTab("tree")}
              style={{
                padding: "12px 24px",
                background: activeTab === "tree" ? "white" : "transparent",
                color: activeTab === "tree" ? "#667eea" : "#64748b",
                border: "none",
                borderBottom: activeTab === "tree" ? "3px solid #667eea" : "3px solid transparent",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: "600",
                transition: "all 0.2s ease",
                marginBottom: "-2px"
              }}
            >
              🌳 Organization Tree
            </button>
            <button
              onClick={() => setActiveTab("policies")}
              style={{
                padding: "12px 24px",
                background: activeTab === "policies" ? "white" : "transparent",
                color: activeTab === "policies" ? "#667eea" : "#64748b",
                border: "none",
                borderBottom: activeTab === "policies" ? "3px solid #667eea" : "3px solid transparent",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: "600",
                transition: "all 0.2s ease",
                marginBottom: "-2px"
              }}
            >
              📄 Policies & Documents
            </button>
          </div>

          {/* Employee Directory Tab */}
          {activeTab === "directory" && (
            <div>
              {/* Filters */}
              <div style={{
                background: "white",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "24px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                border: "1px solid #e2e8f0"
              }}>
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr",
                  gap: "16px"
                }}>
                  {/* Search */}
                  <div style={{ position: "relative" }}>
                    <HiSearch style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#94a3b8",
                      fontSize: "20px"
                    }} />
                    <input
                      type="text"
                      placeholder="Search employees by name, role, position..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px 10px 10px 40px",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "14px",
                        outline: "none"
                      }}
                    />
                  </div>

                  {/* Department Filter */}
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    style={{
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none",
                      cursor: "pointer"
                    }}
                  >
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Employee Cards Grid */}
              {loading ? (
                <div style={{
                  padding: "60px",
                  textAlign: "center",
                  color: "#64748b",
                  background: "white",
                  borderRadius: "12px"
                }}>
                  Loading employees...
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div style={{
                  padding: "60px",
                  textAlign: "center",
                  color: "#64748b",
                  background: "white",
                  borderRadius: "12px"
                }}>
                  No employees found
                </div>
              ) : (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                  gap: "20px"
                }}>
                  {filteredEmployees.map((employee) => (
                    <div
                      key={employee.id}
                      style={{
                        background: "white",
                        padding: "20px",
                        borderRadius: "12px",
                        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                        border: "2px solid #e2e8f0",
                        transition: "all 0.2s ease"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                        e.currentTarget.style.borderColor = getRoleColor(employee.role);
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                        e.currentTarget.style.borderColor = "#e2e8f0";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "start", gap: "16px" }}>
                        {/* Profile Photo */}
                        <div
                          style={{
                            width: "64px",
                            height: "64px",
                            borderRadius: "50%",
                            background: employee.photo
                              ? `url(${employee.photo})`
                              : `linear-gradient(135deg, ${getRoleColor(employee.role)} 0%, ${getRoleColor(employee.role)}dd 100%)`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontSize: "24px",
                            fontWeight: "700",
                            border: `3px solid ${getRoleColor(employee.role)}`,
                            flexShrink: 0,
                            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                          }}
                        >
                          {!employee.photo && (employee.name?.[0]?.toUpperCase() || '?')}
                        </div>

                        {/* Employee Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{
                            fontSize: "18px",
                            fontWeight: "700",
                            color: "#0f172a",
                            margin: 0,
                            marginBottom: "4px"
                          }}>
                            {employee.name}
                          </h3>
                          
                          <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            marginBottom: "8px"
                          }}>
                            <span
                              style={{
                                padding: "4px 10px",
                                background: getRoleColor(employee.role) + "20",
                                color: getRoleColor(employee.role),
                                borderRadius: "6px",
                                fontSize: "12px",
                                fontWeight: "700",
                                border: `1px solid ${getRoleColor(employee.role)}40`
                              }}
                            >
                              {employee.role}
                            </span>
                            {employee.hierarchy_level && (
                              <span style={{
                                fontSize: "11px",
                                color: "#64748b",
                                fontWeight: "600"
                              }}>
                                L{employee.hierarchy_level}
                              </span>
                            )}
                          </div>

                          {employee.position && (
                            <div style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              marginBottom: "8px"
                            }}>
                              <HiBriefcase size={14} color="#64748b" />
                              <span style={{
                                fontSize: "13px",
                                color: "#475569",
                                fontWeight: "500"
                              }}>
                                {employee.position}
                              </span>
                            </div>
                          )}

                          <div style={{
                            padding: "4px 8px",
                            background: "#f1f5f9",
                            borderRadius: "6px",
                            fontSize: "12px",
                            color: "#475569",
                            fontWeight: "600",
                            marginBottom: "12px",
                            display: "inline-block"
                          }}>
                            📂 {employee.department}
                          </div>

                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <HiMail size={14} color="#64748b" />
                              <span style={{ fontSize: "12px", color: "#64748b" }}>
                                {employee.email}
                              </span>
                            </div>
                            {employee.phone && (
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <HiPhone size={14} color="#64748b" />
                                <span style={{ fontSize: "12px", color: "#64748b" }}>
                                  {employee.phone}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Manager Info */}
                          {employee.manager_id && (
                            <div style={{
                              marginTop: "12px",
                              padding: "8px",
                              background: "#f8fafc",
                              borderRadius: "6px",
                              borderLeft: "3px solid #667eea"
                            }}>
                              <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "2px" }}>
                                Reports to:
                              </div>
                              <div style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>
                                {employees.find(e => e.id === employee.manager_id)?.name || 'Unknown'}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

          {/* Policies & Documents Tab */}
          {activeTab === "policies" && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
              gap: "20px"
            }}>
              {/* Leave Policy */}
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                border: "2px solid #e2e8f0",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                e.currentTarget.style.borderColor = "#10b981";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}>
                <div style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px"
                }}>
                  🏖️
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                  Leave Policy
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "16px" }}>
                  Guidelines for annual leave, sick leave, casual leave, and leave application procedures.
                </p>
                <ul style={{ fontSize: "13px", color: "#475569", lineHeight: "1.8", paddingLeft: "20px", marginBottom: "16px" }}>
                  <li>Annual Leave: 20 days per year</li>
                  <li>Sick Leave: 10 days per year</li>
                  <li>Casual Leave: 7 days per year</li>
                  <li>Maternity Leave: 180 days</li>
                  <li>Paternity Leave: 15 days</li>
                </ul>
                <button style={{
                  width: "100%",
                  padding: "10px",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  View Full Policy
                </button>
              </div>

              {/* Employee Referral Policy */}
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                border: "2px solid #e2e8f0",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                e.currentTarget.style.borderColor = "#3b82f6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}>
                <div style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px"
                }}>
                  🤝
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                  Employee Referral Policy
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "16px" }}>
                  Refer talented professionals and earn rewards for successful hires.
                </p>
                <ul style={{ fontSize: "13px", color: "#475569", lineHeight: "1.8", paddingLeft: "20px", marginBottom: "16px" }}>
                  <li>Referral Bonus: ₹25,000 - ₹50,000</li>
                  <li>Payable after 90 days confirmation</li>
                  <li>All positions eligible</li>
                  <li>Multiple referrals allowed</li>
                  <li>Internal referral portal available</li>
                </ul>
                <button style={{
                  width: "100%",
                  padding: "10px",
                  background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  View Full Policy
                </button>
              </div>

              {/* Increment Policy */}
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                border: "2px solid #e2e8f0",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                e.currentTarget.style.borderColor = "#f59e0b";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}>
                <div style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px"
                }}>
                  📈
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                  Increment Policy
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "16px" }}>
                  Annual salary review and increment guidelines based on performance.
                </p>
                <ul style={{ fontSize: "13px", color: "#475569", lineHeight: "1.8", paddingLeft: "20px", marginBottom: "16px" }}>
                  <li>Annual Appraisal: April every year</li>
                  <li>Performance-based: 8% - 25%</li>
                  <li>Promotion Increment: 15% - 40%</li>
                  <li>Mid-year reviews for adjustments</li>
                  <li>Market parity considerations</li>
                </ul>
                <button style={{
                  width: "100%",
                  padding: "10px",
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  View Full Policy
                </button>
              </div>

              {/* Time & Attendance Policy */}
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                border: "2px solid #e2e8f0",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                e.currentTarget.style.borderColor = "#8b5cf6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}>
                <div style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px"
                }}>
                  ⏰
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                  Time & Attendance Policy
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "16px" }}>
                  Working hours, attendance tracking, and punctuality guidelines.
                </p>
                <ul style={{ fontSize: "13px", color: "#475569", lineHeight: "1.8", paddingLeft: "20px", marginBottom: "16px" }}>
                  <li>Working Hours: 9:30 AM - 6:30 PM</li>
                  <li>Grace Period: 15 minutes</li>
                  <li>Biometric/Digital attendance mandatory</li>
                  <li>Late marks: 3 late = 1 day deduction</li>
                  <li>Flexible timing for senior roles</li>
                </ul>
                <button style={{
                  width: "100%",
                  padding: "10px",
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  View Full Policy
                </button>
              </div>

              {/* Workplace Policy */}
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                border: "2px solid #e2e8f0",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
                e.currentTarget.style.borderColor = "#ef4444";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.08)";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}>
                <div style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px"
                }}>
                  🏢
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                  Workplace Policy
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginBottom: "16px" }}>
                  Code of conduct, dress code, and workplace behavior guidelines.
                </p>
                <ul style={{ fontSize: "13px", color: "#475569", lineHeight: "1.8", paddingLeft: "20px", marginBottom: "16px" }}>
                  <li>Dress Code: Business casual</li>
                  <li>Zero tolerance for harassment</li>
                  <li>Confidentiality & data security</li>
                  <li>Social media guidelines</li>
                  <li>Alcohol & substance-free workplace</li>
                </ul>
                <button style={{
                  width: "100%",
                  padding: "10px",
                  background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  View Full Policy
                </button>
              </div>
            </div>
          )}
                </div>
              )}
            </div>
          )}

          {/* Organization Tree Tab */}
          {activeTab === "tree" && (
            <div style={{
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #e2e8f0",
              overflow: "hidden"
            }}>
              <OrgChart employees={employees} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
