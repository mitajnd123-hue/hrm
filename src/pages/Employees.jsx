import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import OrgChart from "../components/OrgChart";
import { employeesAPI } from "../services/api";
import { HiPlus, HiPencil, HiTrash, HiSearch, HiMail, HiPhone, HiViewGrid, HiViewList } from "react-icons/hi";

export default function Employees() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee' };
  });

  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [viewMode, setViewMode] = useState("list"); // "list" or "org"
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    salary: "",
    status: "Active",
    manager_id: "",
    position: "",
    hierarchy_level: "1"
  });

  // Fetch employees from backend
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

    // Search filter
    if (searchQuery) {
      result = result.filter(emp =>
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Department filter
    if (filterDepartment !== "All") {
      result = result.filter(emp => emp.department === filterDepartment);
    }

    // Status filter
    if (filterStatus !== "All") {
      result = result.filter(emp => emp.status === filterStatus);
    }

    setFilteredEmployees(result);
  }, [searchQuery, filterDepartment, filterStatus, employees]);

  // Get unique departments
  const departments = ["All", ...new Set(employees.map(emp => emp.department))];

  // Handle form changes
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Add employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const response = await employeesAPI.create(formData);
      if (response.data.success) {
        alert('✅ Employee added successfully!');
        setShowAddModal(false);
        setFormData({
          name: "",
          email: "",
          phone: "",
          role: "",
          department: "",
          salary: "",
          status: "Active"
        });
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error adding employee:', error);
      alert('❌ Failed to add employee: ' + (error.response?.data?.message || error.message));
    }
  };

  // Edit employee
  const handleEditEmployee = async (e) => {
    e.preventDefault();
    try {
      const response = await employeesAPI.update(selectedEmployee.id, formData);
      if (response.data.success) {
        alert('✅ Employee updated successfully!');
        setShowEditModal(false);
        setSelectedEmployee(null);
        fetchEmployees();
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      alert('❌ Failed to update employee');
    }
  };

  // Delete employee
  const handleDeleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        const response = await employeesAPI.delete(id);
        if (response.data.success) {
          alert('✅ Employee deleted successfully!');
          fetchEmployees();
        }
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('❌ Failed to delete employee');
      }
    }
  };

  // Open edit modal
  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      department: employee.department,
      salary: employee.salary,
      status: employee.status
    });
    setShowEditModal(true);
  };

  // Check permissions (3-Tier Industry Standard)
  // 1️⃣ Admin: Full access - can add/edit/delete employees
  // 2️⃣ HR: Can manage employees (add/edit/delete)
  // 3️⃣ Employee: View only (cannot edit)
  const canEdit = currentUser.role === 'Admin' || currentUser.role === 'HR';

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
          {/* Header */}
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            marginBottom: "24px"
          }}>
            <div>
              <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                Employees
              </h1>
              <p style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
                Manage your team members
              </p>
            </div>
            {canEdit && (
              <button
                onClick={() => setShowAddModal(true)}
                style={{
                  padding: "12px 24px",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)"
                }}
              >
                <HiPlus /> Add Employee
              </button>
            )}
          </div>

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
              gridTemplateColumns: "2fr 1fr 1fr",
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
                  placeholder="Search employees..."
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

              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "10px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  outline: "none",
                  cursor: "pointer"
                }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Org Chart View */}
          {viewMode === "org" ? (
            <OrgChart employees={employees} />
          ) : (
            /* Employees Table */
            <div style={{
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #e2e8f0",
              overflow: "hidden"
            }}>
              {loading ? (
              <div style={{ 
                padding: "60px", 
                textAlign: "center", 
                color: "#64748b" 
              }}>
                Loading employees...
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div style={{ 
                padding: "60px", 
                textAlign: "center", 
                color: "#64748b" 
              }}>
                No employees found
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>ID</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Name</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Role</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Department</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Contact</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Salary</th>
                    <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Status</th>
                    {canEdit && (
                      <th style={{ padding: "16px", textAlign: "center", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee, index) => (
                    <tr 
                      key={employee.id}
                      style={{ 
                        borderBottom: "1px solid #e2e8f0",
                        background: index % 2 === 0 ? "white" : "#fafafa"
                      }}
                    >
                      <td style={{ padding: "16px", fontSize: "14px", color: "#475569" }}>
                        #{employee.id}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <div style={{ fontWeight: "600", color: "#1e293b", fontSize: "14px" }}>
                          {employee.name}
                        </div>
                        <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>
                          <HiMail style={{ display: "inline", marginRight: "4px" }} />
                          {employee.email}
                        </div>
                      </td>
                      <td style={{ padding: "16px", fontSize: "14px", color: "#475569" }}>
                        {employee.role}
                      </td>
                      <td style={{ padding: "16px", fontSize: "14px", color: "#475569" }}>
                        {employee.department}
                      </td>
                      <td style={{ padding: "16px", fontSize: "13px", color: "#64748b" }}>
                        <HiPhone style={{ display: "inline", marginRight: "4px" }} />
                        {employee.phone}
                      </td>
                      <td style={{ padding: "16px", fontSize: "14px", fontWeight: "600", color: "#10b981" }}>
                        ₹{parseFloat(employee.salary).toLocaleString()}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: employee.status === "Active" ? "#d1fae5" : "#fee2e2",
                          color: employee.status === "Active" ? "#065f46" : "#991b1b"
                        }}>
                          {employee.status}
                        </span>
                      </td>
                      {canEdit && (
                        <td style={{ padding: "16px", textAlign: "center" }}>
                          <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                            <button
                              onClick={() => openEditModal(employee)}
                              style={{
                                padding: "8px 12px",
                                background: "#3b82f6",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px"
                              }}
                            >
                              <HiPencil /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEmployee(employee.id)}
                              style={{
                                padding: "8px 12px",
                                background: "#ef4444",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px"
                              }}
                            >
                              <HiTrash /> Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          )}

          {/* Stats */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginTop: "24px"
          }}>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #e2e8f0"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>
                Total Employees
              </div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#3b82f6" }}>
                {employees.length}
              </div>
            </div>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #e2e8f0"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>
                Active Employees
              </div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#10b981" }}>
                {employees.filter(e => e.status === "Active").length}
              </div>
            </div>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              border: "1px solid #e2e8f0"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>
                Departments
              </div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#8b5cf6" }}>
                {departments.length - 1}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || showEditModal) && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "32px",
            width: "90%",
            maxWidth: "600px",
            maxHeight: "90vh",
            overflowY: "auto"
          }}>
            <h2 style={{ 
              fontSize: "24px", 
              fontWeight: "700", 
              color: "#1e293b",
              marginBottom: "24px"
            }}>
              {showAddModal ? "Add New Employee" : "Edit Employee"}
            </h2>

            <form onSubmit={showAddModal ? handleAddEmployee : handleEditEmployee}>
              <div style={{ display: "grid", gap: "16px" }}>
                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Role *
                  </label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Department *
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Salary *
                  </label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Position
                  </label>
                  <input
                    type="text"
                    name="position"
                    placeholder="e.g., Senior Developer, Team Lead"
                    value={formData.position}
                    onChange={handleInputChange}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Reports To (Manager)
                  </label>
                  <select
                    name="manager_id"
                    value={formData.manager_id}
                    onChange={handleInputChange}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  >
                    <option value="">No Manager (Top Level)</option>
                    {employees
                      .filter(emp => emp.id !== selectedEmployee?.id)
                      .map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} - {emp.role}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "14px", fontWeight: "500", color: "#475569", display: "block", marginBottom: "8px" }}>
                    Hierarchy Level
                  </label>
                  <select
                    name="hierarchy_level"
                    value={formData.hierarchy_level}
                    onChange={handleInputChange}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  >
                    <option value="1">Level 1 - CEO/President</option>
                    <option value="2">Level 2 - VP/Director</option>
                    <option value="3">Level 3 - Manager</option>
                    <option value="4">Level 4 - Team Lead</option>
                    <option value="5">Level 5 - Senior</option>
                    <option value="6">Level 6 - Staff</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600"
                  }}
                >
                  {showAddModal ? "Add Employee" : "Update Employee"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    setSelectedEmployee(null);
                    setFormData({
                      name: "",
                      email: "",
                      phone: "",
                      role: "",
                      department: "",
                      salary: "",
                      status: "Active"
                    });
                  }}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "#e2e8f0",
                    color: "#475569",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600"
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
  );
}
