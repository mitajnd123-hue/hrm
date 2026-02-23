// 📝 EXAMPLE: How to use the Dynamic HRM System in your pages

import { useHRM } from '../context/HRMContext';
import { theme, roleColors } from '../theme/theme';
import { 
  ModernCard, 
  StatsCard, 
  ActionButton, 
  DataTable, 
  Modal,
  InputField,
  Badge 
} from '../components/UIComponents';
import { 
  formatCurrency, 
  formatDate, 
  getTimeAgo,
  calculateSalary,
  checkAttendanceStatus 
} from '../utils/helpers';
import { useState } from 'react';

function ExamplePage() {
  // ========== GET DATA FROM CONTEXT ==========
  const { 
    employees, 
    attendance, 
    salaries,
    addEmployee, 
    markAttendance,
    generateSalary,
    getStats 
  } = useHRM();

  // ========== LOCAL STATE ==========
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    role: '',
    email: '',
    salary: ''
  });

  // ========== GET STATISTICS ==========
  const stats = getStats();

  // ========== HANDLERS ==========
  const handleAddEmployee = () => {
    addEmployee(newEmployee);
    setShowAddModal(false);
    setNewEmployee({ name: '', role: '', email: '', salary: '' });
  };

  const handleMarkAttendance = (employeeId) => {
    const currentTime = new Date().toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    const status = checkAttendanceStatus(currentTime);
    markAttendance(employeeId, status, currentTime);
  };

  const handleGenerateSalary = (employeeId) => {
    const employee = employees.find(e => e.id === employeeId);
    if (employee) {
      const month = new Date().toLocaleString('en-IN', { month: 'long' });
      const year = new Date().getFullYear();
      generateSalary(employeeId, month, year);
    }
  };

  // ========== TABLE COLUMNS ==========
  const employeeColumns = [
    { 
      header: 'Name', 
      field: 'name', 
      width: '2fr' 
    },
    { 
      header: 'Role', 
      field: 'role', 
      width: '1.5fr' 
    },
    { 
      header: 'Email', 
      field: 'email', 
      width: '2fr' 
    },
    { 
      header: 'Salary', 
      field: 'salary', 
      width: '1fr',
      render: (value) => formatCurrency(value)
    },
    { 
      header: 'Status', 
      field: 'status', 
      width: '1fr',
      render: (value) => (
        <Badge variant={value === 'Active' ? 'success' : 'danger'}>
          {value}
        </Badge>
      )
    }
  ];

  return (
    <div style={{
      padding: theme.spacing['3xl'],
      background: theme.colors.background.main,
      minHeight: '100vh'
    }}>
      {/* ========== HEADER ========== */}
      <div style={{
        marginBottom: theme.spacing['2xl'],
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: theme.typography.fontSize['3xl'],
            fontWeight: theme.typography.fontWeight.bold,
            color: theme.colors.text.primary
          }}>
            Employee Management
          </h1>
          <p style={{
            margin: `${theme.spacing.sm} 0 0 0`,
            color: theme.colors.text.secondary
          }}>
            Manage your team efficiently
          </p>
        </div>
        
        <ActionButton
          variant="primary"
          icon="➕"
          onClick={() => setShowAddModal(true)}
        >
          Add Employee
        </ActionButton>
      </div>

      {/* ========== STATS CARDS ========== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: theme.spacing.xl,
        marginBottom: theme.spacing['2xl']
      }}>
        <StatsCard
          title="Total Employees"
          value={stats.totalEmployees.toString()}
          icon="👥"
          color={theme.colors.primary.main}
          trend={{ type: 'up', value: '+12%' }}
        />
        
        <StatsCard
          title="Present Today"
          value={stats.presentToday.toString()}
          icon="✅"
          color={theme.colors.success.main}
        />
        
        <StatsCard
          title="Pending Leaves"
          value={stats.pendingLeaves.toString()}
          icon="📋"
          color={theme.colors.warning.main}
        />
        
        <StatsCard
          title="Total Salary"
          value={formatCurrency(stats.totalSalaryPaid)}
          icon="💰"
          color={theme.colors.info.main}
        />
      </div>

      {/* ========== DATA TABLE ========== */}
      <DataTable
        columns={employeeColumns}
        data={employees}
        onRowClick={(row) => console.log('Clicked:', row)}
      />

      {/* ========== ADD EMPLOYEE MODAL ========== */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Employee"
        size="md"
      >
        <div>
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
            label="Email"
            type="email"
            value={newEmployee.email}
            onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
            placeholder="email@company.com"
            required
            icon="📧"
          />

          <InputField
            label="Salary"
            type="number"
            value={newEmployee.salary}
            onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
            placeholder="Enter salary amount"
            required
            icon="💰"
          />

          <div style={{
            marginTop: theme.spacing.xl,
            display: 'flex',
            gap: theme.spacing.md
          }}>
            <ActionButton
              variant="secondary"
              onClick={() => setShowAddModal(false)}
              fullWidth
            >
              Cancel
            </ActionButton>
            
            <ActionButton
              variant="primary"
              onClick={handleAddEmployee}
              fullWidth
              icon="✅"
            >
              Add Employee
            </ActionButton>
          </div>
        </div>
      </Modal>

      {/* ========== MODERN CARDS EXAMPLE ========== */}
      <div style={{
        marginTop: theme.spacing['3xl'],
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: theme.spacing.xl
      }}>
        <ModernCard hover>
          <h3 style={{ margin: 0, marginBottom: theme.spacing.md }}>
            Recent Activity
          </h3>
          <p style={{ color: theme.colors.text.secondary }}>
            View all recent employee activities
          </p>
        </ModernCard>

        <ModernCard hover>
          <h3 style={{ margin: 0, marginBottom: theme.spacing.md }}>
            Attendance Report
          </h3>
          <p style={{ color: theme.colors.text.secondary }}>
            Generate monthly attendance reports
          </p>
        </ModernCard>

        <ModernCard hover>
          <h3 style={{ margin: 0, marginBottom: theme.spacing.md }}>
            Salary Processing
          </h3>
          <p style={{ color: theme.colors.text.secondary }}>
            Process salaries for this month
          </p>
        </ModernCard>
      </div>
    </div>
  );
}

export default ExamplePage;

/* ==================== USAGE NOTES ====================

1. CONTEXT DATA:
   - employees: Array of all employees
   - attendance: Array of attendance records
   - leaves: Array of leave applications
   - salaries: Array of salary records
   - activities: Array of activity logs

2. CONTEXT FUNCTIONS:
   - addEmployee(data): Add new employee
   - updateEmployee(id, data): Update employee
   - deleteEmployee(id): Remove employee
   - markAttendance(id, status, time): Mark attendance
   - applyLeave(data): Create leave application
   - generateSalary(id, month, year): Generate salary slip
   - getStats(): Get dashboard statistics
   - getEmployeeStats(id): Get employee-specific stats

3. HELPER FUNCTIONS:
   - formatCurrency(amount): ₹85,000
   - formatDate(date): "15 Jan 2026"
   - getTimeAgo(timestamp): "2 hours ago"
   - calculateSalary(base, options): Salary breakdown
   - checkAttendanceStatus(time): "Late" or "Present"
   - exportToCSV(data, filename): Export to CSV

4. UI COMPONENTS:
   - ModernCard: Standard card with hover
   - GlassCard: Glassmorphism effect
   - StatsCard: Stat display with icon
   - ActionButton: Styled button with variants
   - Badge: Small colored badge
   - DataTable: Data table with sorting
   - Modal: Popup modal
   - InputField: Form input with validation

5. THEME USAGE:
   - theme.colors.primary.main
   - theme.spacing.xl
   - theme.radius.lg
   - theme.shadows.md
   - theme.typography.fontSize.lg
   - roleColors['Admin'].gradient

6. BEST PRACTICES:
   - Always use useHRM() hook for data
   - Use theme constants for styling
   - Use helper functions for formatting
   - Use UI components for consistency
   - Handle loading and error states
   - Add proper validation

=====================================================  */
