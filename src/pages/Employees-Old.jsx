import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useHRM } from "../context/HRMContext";
import { theme } from "../theme/theme";
import { 
  ModernCard, 
  StatsCard,
  ActionButton, 
  Badge, 
  DataTable, 
  Modal,
  InputField 
} from "../components/UIComponents";
import { formatDate, searchData } from "../utils/helpers";

export default function Employees() {
  // Get data from Context API
  const { 
    employees, 
    addEmployee, 
    updateEmployee, 
    deleteEmployee, 
    attendance,
    getStats,
    currentUser 
  } = useHRM();

  const stats = getStats();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    role: "",
    department: "",
    email: "",
    phone: "",
    salary: "",
    status: "Active"
  });

  // Filter employees using helper function
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = searchData(
      [emp], 
      searchQuery, 
      ['name', 'role', 'department', 'email']
    ).length > 0;
    const matchesStatus = filterStatus === "All" || emp.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAddEmployee = (e) => {
    e.preventDefault();
    addEmployee(newEmployee);
    setShowAddModal(false);
    setNewEmployee({
      name: "",
      role: "",
      department: "",
      email: "",
      phone: "",
      salary: "",
      status: "Active"
    });
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };

  const handleUpdateEmployee = (e) => {
    e.preventDefault();
    updateEmployee(selectedEmployee.id, selectedEmployee);
    setShowEditModal(false);
    setSelectedEmployee(null);
  };

  const handleDeleteEmployee = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      deleteEmployee(id);
    }
  };

  const getTodayAttendance = (employeeId) => {
    const today = new Date().toISOString().split('T')[0];
    const record = attendance.find(r => 
      r.employeeId === employeeId && r.date === today
    );
    return record ? record.status : "Not Marked";
  };

  const getAttendanceBadgeVariant = (status) => {
    if (status === "Present") return "success";
    if (status === "Absent") return "danger";
    if (status === "Half Day") return "warning";
    if (status === "Leave") return "info";
    return "secondary";
  };

  // Table columns configuration
  const employeeColumns = [
    { 
      header: 'ID', 
      field: 'id', 
      width: '80px' 
    },
    { 
      header: 'Name', 
      field: 'name', 
      width: '2fr',
      render: (value) => (
        <strong style={{ color: theme.colors.text.primary }}>{value}</strong>
      )
    },
    { 
      header: 'Role', 
      field: 'role', 
      width: '1.5fr' 
    },
    { 
      header: 'Department', 
      field: 'department', 
      width: '1.5fr' 
    },
    { 
      header: 'Email', 
      field: 'email', 
      width: '2fr' 
    },
    { 
      header: 'Phone', 
      field: 'phone', 
      width: '1.3fr' 
    },
    { 
      header: 'Status', 
      field: 'status', 
      width: '1fr',
      render: (value) => (
        <Badge variant={value === 'Active' ? 'success' : value === 'On Leave' ? 'warning' : 'secondary'}>
          {value}
        </Badge>
      )
    },
    { 
      header: "Today's Attendance", 
      field: 'id',
      width: '1.5fr',
      render: (id) => {
        const status = getTodayAttendance(id);
        return (
          <Badge variant={getAttendanceBadgeVariant(status)} size="sm">
            {status}
          </Badge>
        );
      }
    },
    { 
      header: 'Actions', 
      field: 'id',
      width: '150px',
      render: (id, row) => (
        <div style={{ display: "flex", gap: theme.spacing.sm }}>
          {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') ? (
            <>
              <ActionButton
                variant="primary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditEmployee(row);
                }}
              >
                Edit
              </ActionButton>
              <ActionButton
                variant="danger"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteEmployee(id);
                }}
              >
                Delete
              </ActionButton>
            </>
          ) : (
            <span style={{ 
              fontSize: theme.typography.fontSize.xs, 
              color: theme.colors.text.secondary, 
              fontStyle: 'italic' 
            }}>
              View Only
            </span>
          )}
        </div>
      )
    }
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: theme.colors.background.main }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />

        <div style={{ padding: theme.spacing['3xl'], overflow: "auto" }}>
          {/* Header with Stats */}
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center", 
            marginBottom: theme.spacing['2xl'] 
          }}>
            <div>
              <h2 style={{ 
                margin: 0, 
                marginBottom: theme.spacing.sm,
                color: theme.colors.text.primary, 
                fontSize: theme.typography.fontSize['3xl'], 
                fontWeight: theme.typography.fontWeight.bold 
              }}>
                Employees Management
              </h2>
              <p style={{ color: theme.colors.text.secondary, margin: 0 }}>
                Total: {employees.length} | Showing: {filteredEmployees.length} | Active: {stats.activeEmployees}
              </p>
            </div>
            {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
              <ActionButton
                variant="primary"
                icon="➕"
                onClick={() => setShowAddModal(true)}
              >
                Add Employee
              </ActionButton>
            )}
          </div>

          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: theme.spacing.xl,
            marginBottom: theme.spacing['2xl']
          }}>
            <StatsCard
              title="Total Employees"
              value={employees.length.toString()}
              icon="👥"
              color={theme.colors.primary.main}
            />
            <StatsCard
              title="Active Today"
              value={stats.presentToday.toString()}
              icon="✅"
              color={theme.colors.success.main}
              trend={{ type: 'up', value: `${stats.attendanceRate}%` }}
            />
            <StatsCard
              title="On Leave"
              value={stats.onLeaveToday.toString()}
              icon="🏖️"
              color={theme.colors.warning.main}
            />
            <StatsCard
              title="Active Status"
              value={stats.activeEmployees.toString()}
              icon="🎯"
              color={theme.colors.info.main}
            />
          </div>

          {/* Filters */}
          <ModernCard style={{ marginBottom: theme.spacing.xl }}>
            <div style={{ 
              display: "flex",
              gap: theme.spacing.md,
              flexWrap: "wrap"
            }}>
              <input
                type="text"
                placeholder="🔍 Search by name, role, or department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: "250px",
                  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: theme.radius.md,
                  fontSize: theme.typography.fontSize.sm,
                  transition: theme.animation.normal,
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = theme.colors.primary.main}
                onBlur={(e) => e.target.style.borderColor = theme.colors.border}
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: theme.radius.md,
                  fontSize: theme.typography.fontSize.sm,
                  cursor: "pointer",
                  background: 'white'
                }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </ModernCard>

          {/* Data Table */}
          <DataTable
            columns={employeeColumns}
            data={filteredEmployees}
          />
        </div>
      </div>

      {/* Add Employee Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Employee"
        size="md"
      >
        <form onSubmit={handleAddEmployee}>
          <InputField
            label="Full Name"
            type="text"
            value={newEmployee.name}
            onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
            placeholder="Enter full name"
            required
            icon="👤"
          />
          
          <InputField
            label="Role"
            type="text"
            value={newEmployee.role}
            onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
            placeholder="e.g. Senior Developer"
            required
            icon="💼"
          />
          
          <InputField
            label="Department"
            type="text"
            value={newEmployee.department}
            onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
            placeholder="e.g. IT Department"
            required
            icon="🏢"
          />
          
          <InputField
            label="Email"
            type="email"
            value={newEmployee.email}
            onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
            placeholder="email@company.com"
            required
            icon="📧"
          />
          
          <InputField
            label="Phone"
            type="tel"
            value={newEmployee.phone}
            onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
            placeholder="+91 XXXXX XXXXX"
            required
            icon="📱"
          />
          
          <InputField
            label="Salary"
            type="number"
            value={newEmployee.salary}
            onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
            placeholder="Enter monthly salary"
            required
            icon="💰"
          />

          <div style={{ marginBottom: theme.spacing.lg }}>
            <label style={{ 
              display: 'block',
              marginBottom: theme.spacing.sm,
              color: theme.colors.text.primary,
              fontSize: theme.typography.fontSize.sm,
              fontWeight: theme.typography.fontWeight.medium
            }}>
              Status
            </label>
            <select
              value={newEmployee.status}
              onChange={(e) => setNewEmployee({...newEmployee, status: e.target.value})}
              style={{
                width: '100%',
                padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                border: `2px solid ${theme.colors.border}`,
                borderRadius: theme.radius.md,
                fontSize: theme.typography.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div style={{ 
            display: "flex", 
            gap: theme.spacing.md, 
            marginTop: theme.spacing.xl 
          }}>
            <ActionButton
              variant="secondary"
              onClick={() => setShowAddModal(false)}
              fullWidth
              type="button"
            >
              Cancel
            </ActionButton>
            <ActionButton
              variant="primary"
              type="submit"
              fullWidth
              icon="✅"
            >
              Add Employee
            </ActionButton>
          </div>
        </form>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={showEditModal && selectedEmployee}
        onClose={() => setShowEditModal(false)}
        title="Edit Employee"
        size="md"
      >
        {selectedEmployee && (
          <form onSubmit={handleUpdateEmployee}>
            <InputField
              label="Full Name"
              type="text"
              value={selectedEmployee.name}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, name: e.target.value})}
              placeholder="Enter full name"
              required
              icon="👤"
            />
            
            <InputField
              label="Role"
              type="text"
              value={selectedEmployee.role}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, role: e.target.value})}
              placeholder="e.g. Senior Developer"
              required
              icon="💼"
            />
            
            <InputField
              label="Department"
              type="text"
              value={selectedEmployee.department}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, department: e.target.value})}
              placeholder="e.g. IT Department"
              required
              icon="🏢"
            />
            
            <InputField
              label="Email"
              type="email"
              value={selectedEmployee.email}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, email: e.target.value})}
              placeholder="email@company.com"
              required
              icon="📧"
            />
            
            <InputField
              label="Phone"
              type="tel"
              value={selectedEmployee.phone}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, phone: e.target.value})}
              placeholder="+91 XXXXX XXXXX"
              required
              icon="📱"
            />
            
            <InputField
              label="Salary"
              type="number"
              value={selectedEmployee.salary || ""}
              onChange={(e) => setSelectedEmployee({...selectedEmployee, salary: e.target.value})}
              placeholder="Enter monthly salary"
              required
              icon="💰"
            />

            <div style={{ marginBottom: theme.spacing.lg }}>
              <label style={{ 
                display: 'block',
                marginBottom: theme.spacing.sm,
                color: theme.colors.text.primary,
                fontSize: theme.typography.fontSize.sm,
                fontWeight: theme.typography.fontWeight.medium
              }}>
                Status
              </label>
              <select
                value={selectedEmployee.status}
                onChange={(e) => setSelectedEmployee({...selectedEmployee, status: e.target.value})}
                style={{
                  width: '100%',
                  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: theme.radius.md,
                  fontSize: theme.typography.fontSize.sm,
                  cursor: 'pointer'
                }}
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div style={{ 
              display: "flex", 
              gap: theme.spacing.md, 
              marginTop: theme.spacing.xl 
            }}>
              <ActionButton
                variant="secondary"
                onClick={() => setShowEditModal(false)}
                fullWidth
                type="button"
              >
                Cancel
              </ActionButton>
              <ActionButton
                variant="primary"
                type="submit"
                fullWidth
                icon="✅"
              >
                Update Employee
              </ActionButton>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
