import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { employeesAPI, attendanceAPI } from "../services/api";
import { HiCheckCircle, HiXCircle, HiCalendar } from "react-icons/hi";

export default function Attendance() {
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee' };
  });

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [empRes, attRes] = await Promise.all([
        employeesAPI.getAll(),
        attendanceAPI.getAll()
      ]);

      if (empRes.data.success) {
        setEmployees(empRes.data.data);
      }

      if (attRes.data.success) {
        setAttendance(attRes.data.data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (employeeId, status) => {
    try {
      const response = await attendanceAPI.mark({
        employee_id: employeeId,
        date: selectedDate,
        status: status,
        check_in: status === 'Present' ? new Date().toLocaleTimeString('en-GB', { hour12: false }) : null,
        check_out: null
      });

      if (response.data.success) {
        alert(`✅ Attendance marked as ${status}`);
        fetchData();
        setShowMarkModal(false);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Failed to mark attendance');
    }
  };

  const getTodayAttendance = (empId) => {
    return attendance.find(att => 
      att.employee_id === empId && att.date === selectedDate
    );
  };

  const stats = {
    present: attendance.filter(a => a.date === selectedDate && a.status === 'Present').length,
    absent: attendance.filter(a => a.date === selectedDate && a.status === 'Absent').length,
    leave: attendance.filter(a => a.date === selectedDate && a.status === 'Leave').length
  };

  // Permission check (3-Tier Industry Standard)
  // 1️⃣ Admin: Can mark attendance + corrections
  // 2️⃣ HR: Can mark attendance for all employees
  // 3️⃣ Employee: View only (cannot mark attendance)
  const canMarkAttendance = currentUser.role === 'Admin' || currentUser.role === 'HR';

  // 🔥 AUTO UNPAID LEAVE SYSTEM
  const handleAutoUnpaidLeave = async () => {
    if (!canMarkAttendance) {
      alert('⛔ Only Admin/HR can run auto unpaid leave process');
      return;
    }

    if (window.confirm(`Run Auto Unpaid Leave process for ${selectedDate}?\n\nThis will:\n1. Check all employees\n2. Mark absent if no attendance\n3. Check for leave requests\n4. Auto-mark as UNPAID LEAVE if no leave request exists`)) {
      try {
        setLoading(true);
        const response = await attendanceAPI.autoMarkUnpaidLeave(selectedDate);
        
        if (response.data.success) {
          const data = response.data.data;
          alert(`✅ Auto Unpaid Leave Process Complete!\n\n📊 Results:\n- Total Employees: ${data.total_employees}\n- Already Marked: ${data.already_marked}\n- Approved Leaves: ${data.approved_leaves}\n- 🚨 Unpaid Leave Marked: ${data.unpaid_leave_marked}\n\nSalary deductions will be calculated in payroll.`);
          fetchData();
        }
      } catch (error) {
        console.error('Error:', error);
        alert('❌ Failed to run auto unpaid leave process');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div>
              <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
                Attendance Management
              </h1>
              <p style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
                Track and manage employee attendance
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              {canMarkAttendance && (
                <button
                  onClick={handleAutoUnpaidLeave}
                  style={{
                    padding: "12px 20px",
                    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                    color: "white",
                    border: "none",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)"
                  }}
                >
                  🚨 Auto Unpaid Leave
                </button>
              )}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  padding: "10px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  outline: "none"
                }}
              />
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginBottom: "24px"
          }}>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>Present</div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#10b981" }}>{stats.present}</div>
            </div>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>Absent</div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#ef4444" }}>{stats.absent}</div>
            </div>
            <div style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "8px" }}>On Leave</div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "#f59e0b" }}>{stats.leave}</div>
            </div>
          </div>

          {/* Attendance Table */}
          <div style={{
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            overflow: "hidden"
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Employee</th>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Department</th>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Status</th>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Check In</th>
                  {canMarkAttendance && (
                    <th style={{ padding: "16px", textAlign: "center", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, index) => {
                  const todayAtt = getTodayAttendance(emp.id);
                  return (
                    <tr key={emp.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                      <td style={{ padding: "16px" }}>
                        <div style={{ fontWeight: "600", color: "#1e293b" }}>{emp.name}</div>
                        <div style={{ fontSize: "12px", color: "#94a3b8" }}>{emp.email}</div>
                      </td>
                      <td style={{ padding: "16px", color: "#475569" }}>{emp.department}</td>
                      <td style={{ padding: "16px" }}>
                        {todayAtt ? (
                          <span style={{
                            padding: "6px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background: todayAtt.status === 'Present' ? "#d1fae5" : "#fee2e2",
                            color: todayAtt.status === 'Present' ? "#065f46" : "#991b1b"
                          }}>
                            {todayAtt.status}
                          </span>
                        ) : (
                          <span style={{ color: "#94a3b8", fontSize: "13px" }}>Not marked</span>
                        )}
                      </td>
                      <td style={{ padding: "16px", color: "#475569" }}>
                        {todayAtt?.check_in || '-'}
                      </td>
                      {canMarkAttendance && (
                        <td style={{ padding: "16px", textAlign: "center" }}>
                          {!todayAtt && (
                            <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                              <button
                                onClick={() => markAttendance(emp.id, 'Present')}
                                style={{
                                  padding: "6px 12px",
                                  background: "#10b981",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  fontSize: "12px"
                                }}
                              >
                                <HiCheckCircle style={{ display: "inline", marginRight: "4px" }} />
                                Present
                              </button>
                              <button
                                onClick={() => markAttendance(emp.id, 'Absent')}
                                style={{
                                  padding: "6px 12px",
                                  background: "#ef4444",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  fontSize: "12px"
                                }}
                              >
                                <HiXCircle style={{ display: "inline", marginRight: "4px" }} />
                                Absent
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
