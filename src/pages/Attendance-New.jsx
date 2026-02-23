import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useHRM } from "../context/HRMContext";
import { theme } from "../theme/theme";
import {
  ModernCard,
  GlassCard,
  StatsCard,
  ActionButton,
  Badge,
  DataTable,
  Modal,
  InputField
} from "../components/UIComponents";
import {
  formatDate,
  formatTime,
  checkAttendanceStatus,
  calculateWorkingHours,
  getAttendancePercentage,
  searchData
} from "../utils/helpers";

export default function Attendance() {
  // Get data from Context API
  const {
    employees,
    attendance,
    markAttendance,
    getStats,
    currentUser
  } = useHRM();

  const stats = getStats();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [bulkDate, setBulkDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkStatus, setBulkStatus] = useState("Present");

  // Filter attendance records for selected date
  const filteredRecords = attendance.filter(record => {
    const matchesDate = record.date === selectedDate;
    const matchesStatus = filterStatus === "All" || record.status === filterStatus;
    const employee = employees.find(e => e.id === record.employeeId);
    const matchesSearch = employee ? searchData(
      [employee],
      searchQuery,
      ['name', 'role', 'department']
    ).length > 0 : false;
    
    return matchesDate && matchesStatus && matchesSearch;
  });

  // Get employees who haven't marked attendance today
  const employeesWithoutAttendance = employees.filter(emp => {
    const today = new Date().toISOString().split('T')[0];
    return !attendance.some(a => a.employeeId === emp.id && a.date === today);
  });

  // Handle self check-in
  const handleSelfCheckIn = () => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const status = checkAttendanceStatus(time);
    
    markAttendance(currentUser.id, status, time);
    alert(`✅ Check-in successful! Status: ${status}`);
  };

  // Handle manual attendance marking
  const handleMarkAttendance = (employeeId) => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const status = checkAttendanceStatus(time);
    
    markAttendance(employeeId, status, time, selectedDate);
    setShowCheckInModal(false);
    setSelectedEmployee(null);
  };

  // Handle bulk attendance marking
  const handleBulkMark = () => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    
    employees.forEach(emp => {
      // Check if attendance already exists for this date
      const exists = attendance.some(a => 
        a.employeeId === emp.id && a.date === bulkDate
      );
      
      if (!exists) {
        markAttendance(emp.id, bulkStatus, time, bulkDate);
      }
    });
    
    setShowBulkModal(false);
    alert(`✅ Bulk attendance marked for ${employees.length} employees!`);
  };

  // Get attendance status badge variant
  const getStatusBadgeVariant = (status) => {
    if (status === "Present") return "success";
    if (status === "Absent") return "danger";
    if (status === "Half Day") return "warning";
    if (status === "Late") return "warning";
    if (status === "Leave") return "info";
    return "secondary";
  };

  // Table columns for attendance records
  const attendanceColumns = [
    {
      header: 'Employee',
      field: 'employeeId',
      width: '2fr',
      render: (id) => {
        const emp = employees.find(e => e.id === id);
        return emp ? (
          <div>
            <div style={{ 
              fontWeight: theme.typography.fontWeight.semibold,
              color: theme.colors.text.primary 
            }}>
              {emp.name}
            </div>
            <div style={{ 
              fontSize: theme.typography.fontSize.xs,
              color: theme.colors.text.secondary 
            }}>
              {emp.role}
            </div>
          </div>
        ) : 'Unknown';
      }
    },
    {
      header: 'Department',
      field: 'employeeId',
      width: '1.5fr',
      render: (id) => {
        const emp = employees.find(e => e.id === id);
        return emp?.department || '-';
      }
    },
    {
      header: 'Date',
      field: 'date',
      width: '1.2fr',
      render: (value) => formatDate(value)
    },
    {
      header: 'Check-In',
      field: 'checkInTime',
      width: '1fr',
      render: (value) => (
        <span style={{ fontWeight: theme.typography.fontWeight.medium }}>
          {value || '-'}
        </span>
      )
    },
    {
      header: 'Check-Out',
      field: 'checkOutTime',
      width: '1fr',
      render: (value) => (
        <span style={{ fontWeight: theme.typography.fontWeight.medium }}>
          {value || '-'}
        </span>
      )
    },
    {
      header: 'Working Hours',
      field: 'id',
      width: '1.2fr',
      render: (id, row) => {
        if (row.checkInTime && row.checkOutTime) {
          const hours = calculateWorkingHours(row.checkInTime, row.checkOutTime);
          return `${hours} hrs`;
        }
        return '-';
      }
    },
    {
      header: 'Status',
      field: 'status',
      width: '1fr',
      render: (value) => (
        <Badge variant={getStatusBadgeVariant(value)}>
          {value}
        </Badge>
      )
    }
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: theme.colors.background.main }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />

        <div style={{ padding: theme.spacing['3xl'], overflow: "auto" }}>
          {/* Header */}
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
                Attendance Management
              </h2>
              <p style={{ color: theme.colors.text.secondary, margin: 0 }}>
                Track and manage employee attendance
              </p>
            </div>
            <div style={{ display: 'flex', gap: theme.spacing.md }}>
              <ActionButton
                variant="success"
                icon="✅"
                onClick={handleSelfCheckIn}
              >
                Quick Check-In
              </ActionButton>
              {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
                <ActionButton
                  variant="primary"
                  icon="📋"
                  onClick={() => setShowBulkModal(true)}
                >
                  Bulk Mark
                </ActionButton>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: theme.spacing.xl,
            marginBottom: theme.spacing['2xl']
          }}>
            <StatsCard
              title="Present Today"
              value={stats.presentToday.toString()}
              icon="✅"
              color={theme.colors.success.main}
              trend={{ type: 'up', value: `${stats.attendanceRate}%` }}
            />
            <StatsCard
              title="Absent Today"
              value={stats.absentToday.toString()}
              icon="❌"
              color={theme.colors.danger.main}
            />
            <StatsCard
              title="On Leave"
              value={stats.onLeaveToday.toString()}
              icon="🏖️"
              color={theme.colors.info.main}
            />
            <StatsCard
              title="Not Marked"
              value={employeesWithoutAttendance.length.toString()}
              icon="⏳"
              color={theme.colors.warning.main}
            />
          </div>

          {/* Filters */}
          <ModernCard style={{ marginBottom: theme.spacing.xl }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr",
              gap: theme.spacing.md
            }}>
              <input
                type="text"
                placeholder="🔍 Search by employee name, role, or department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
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
              
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: theme.radius.md,
                  fontSize: theme.typography.fontSize.sm,
                  cursor: "pointer"
                }}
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
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="Half Day">Half Day</option>
                <option value="Leave">Leave</option>
              </select>
            </div>
          </ModernCard>

          {/* Attendance Records Table */}
          <DataTable
            columns={attendanceColumns}
            data={filteredRecords}
          />

          {/* Employees Without Attendance Today */}
          {employeesWithoutAttendance.length > 0 && (
            <ModernCard style={{ marginTop: theme.spacing.xl }}>
              <h3 style={{
                margin: 0,
                marginBottom: theme.spacing.lg,
                color: theme.colors.text.primary,
                fontSize: theme.typography.fontSize.xl,
                fontWeight: theme.typography.fontWeight.bold
              }}>
                ⏳ Pending Attendance ({employeesWithoutAttendance.length})
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: theme.spacing.md
              }}>
                {employeesWithoutAttendance.map(emp => (
                  <GlassCard key={emp.id} intensity="light">
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{
                          fontWeight: theme.typography.fontWeight.semibold,
                          color: theme.colors.text.primary,
                          marginBottom: theme.spacing.xs
                        }}>
                          {emp.name}
                        </div>
                        <div style={{
                          fontSize: theme.typography.fontSize.xs,
                          color: theme.colors.text.secondary
                        }}>
                          {emp.role}
                        </div>
                      </div>
                      {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
                        <ActionButton
                          variant="success"
                          size="sm"
                          onClick={() => handleMarkAttendance(emp.id)}
                        >
                          Mark
                        </ActionButton>
                      )}
                    </div>
                  </GlassCard>
                ))}
              </div>
            </ModernCard>
          )}
        </div>
      </div>

      {/* Bulk Mark Modal */}
      <Modal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        title="Bulk Mark Attendance"
        size="md"
      >
        <div>
          <InputField
            label="Date"
            type="date"
            value={bulkDate}
            onChange={(e) => setBulkDate(e.target.value)}
            icon="📅"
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
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              style={{
                width: '100%',
                padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                border: `2px solid ${theme.colors.border}`,
                borderRadius: theme.radius.md,
                fontSize: theme.typography.fontSize.sm,
                cursor: 'pointer'
              }}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Half Day">Half Day</option>
              <option value="Leave">Leave</option>
            </select>
          </div>

          <div style={{
            padding: theme.spacing.lg,
            background: theme.colors.info.light,
            borderRadius: theme.radius.md,
            marginBottom: theme.spacing.xl
          }}>
            <p style={{
              margin: 0,
              fontSize: theme.typography.fontSize.sm,
              color: theme.colors.text.secondary
            }}>
              ℹ️ This will mark attendance for all employees on the selected date. 
              Existing attendance records will not be modified.
            </p>
          </div>

          <div style={{
            display: "flex",
            gap: theme.spacing.md
          }}>
            <ActionButton
              variant="secondary"
              onClick={() => setShowBulkModal(false)}
              fullWidth
            >
              Cancel
            </ActionButton>
            <ActionButton
              variant="primary"
              onClick={handleBulkMark}
              fullWidth
              icon="✅"
            >
              Mark All
            </ActionButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
