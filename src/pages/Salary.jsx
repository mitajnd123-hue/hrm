import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { employeesAPI } from "../services/api";
import { HiCurrencyRupee, HiUser, HiCreditCard, HiCalendar, HiCheckCircle, HiXCircle } from "react-icons/hi";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function Salary() {
  // Get current logged-in user for role-based access
  const [currentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'HR Admin', name: 'Admin', id: 'admin1' };
  });

  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddSalary, setShowAddSalary] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [bonus, setBonus] = useState("");
  const [deductions, setDeductions] = useState("");
  const [status, setStatus] = useState("Pending");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedSalary, setSelectedSalary] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await employeesAPI.getAll();
      if (response.data.success) {
        setEmployees(response.data.data);
      }
      // For now, salaries from localStorage until backend endpoint is ready
      const savedSalaries = JSON.parse(localStorage.getItem("salaries")) || [];
      setSalaries(savedSalaries);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSalary = (e) => {
    e.preventDefault();

    const employee = employees.find(emp => emp.id === selectedEmployee);
    const newSalary = {
      id: Date.now().toString(),
      employeeId: selectedEmployee,
      employeeName: employee?.name,
      employeeRole: employee?.role,
      amount: parseFloat(amount),
      bonus: parseFloat(bonus) || 0,
      deductions: parseFloat(deductions) || 0,
      netSalary: parseFloat(amount) + (parseFloat(bonus) || 0) - (parseFloat(deductions) || 0),
      month,
      year,
      status,
      date: new Date().toISOString()
    };

    const updatedSalaries = [...salaries, newSalary];
    setSalaries(updatedSalaries);
    localStorage.setItem("salaries", JSON.stringify(updatedSalaries));

    // Reset form
    setSelectedEmployee("");
    setAmount("");
    setMonth("");
    setYear("");
    setBonus("");
    setDeductions("");
    setStatus("Pending");
    setShowAddSalary(false);
  };

  const handlePayment = (salary) => {
    setSelectedSalary(salary);
    setShowPaymentModal(true);
  };

  const confirmPayment = (paymentStatus) => {
    const updatedSalaries = salaries.map(sal =>
      sal.id === selectedSalary.id ? { ...sal, status: paymentStatus, paidDate: new Date().toISOString() } : sal
    );
    setSalaries(updatedSalaries);
    localStorage.setItem("salaries", JSON.stringify(updatedSalaries));
    setShowPaymentModal(false);
    setSelectedSalary(null);
  };

  const handleDeleteSalary = (id) => {
    if (confirm("Are you sure you want to delete this salary record?")) {
      const updatedSalaries = salaries.filter(sal => sal.id !== id);
      setSalaries(updatedSalaries);
      localStorage.setItem("salaries", JSON.stringify(updatedSalaries));
    }
  };

  // 📄 Smart Salary Slip Generator (PDF)
  const generateSalarySlip = (salary) => {
    const doc = new jsPDF();
    const employee = employees.find(emp => emp.id === salary.employeeId);
    
    // Company Header with gradient background
    doc.setFillColor(139, 92, 246); // Purple
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text("MKHRM SOLUTIONS", 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text("Employee Management System", 105, 28, { align: 'center' });
    doc.text("📧 contact@mkhrm.com | 📞 +91-9876543210", 105, 35, { align: 'center' });
    
    // Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text("SALARY SLIP", 105, 55, { align: 'center' });
    
    // Salary Period Box
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, 65, 180, 15, 3, 3, 'F');
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`Pay Period: ${salary.month} ${salary.year}`, 105, 74, { align: 'center' });
    
    // Employee Details Section
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text("EMPLOYEE INFORMATION", 15, 92);
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(15, 95, 195, 95);
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(30, 41, 59);
    
    const employeeInfo = [
      ['Employee Name:', salary.employeeName || 'N/A'],
      ['Employee ID:', employee?.employeeId || employee?.id || 'N/A'],
      ['Designation:', salary.employeeRole || 'N/A'],
      ['Department:', employee?.department || 'N/A'],
      ['Join Date:', employee?.joiningDate || 'N/A'],
      ['Payment Date:', new Date(salary.paidDate || salary.date).toLocaleDateString()],
    ];
    
    let yPos = 103;
    employeeInfo.forEach(([label, value]) => {
      doc.setFont(undefined, 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text(label, 20, yPos);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(value, 70, yPos);
      yPos += 8;
    });
    
    // Earnings Section
    yPos += 10;
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text("EARNINGS", 15, yPos);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(15, yPos + 3, 195, yPos + 3);
    
    // Earnings Table
    const earningsData = [
      ['Basic Salary', `₹${salary.amount.toLocaleString()}`],
      ['Bonus / Incentive', `₹${salary.bonus.toLocaleString()}`],
      ['House Rent Allowance (HRA)', `₹${(salary.amount * 0.2).toLocaleString()}`],
      ['Travel Allowance', `₹${(salary.amount * 0.05).toLocaleString()}`],
    ];
    
    doc.autoTable({
      startY: yPos + 8,
      head: [['Description', 'Amount']],
      body: earningsData,
      theme: 'plain',
      headStyles: {
        fillColor: [239, 246, 255],
        textColor: [30, 58, 138],
        fontStyle: 'bold',
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [30, 41, 59]
      },
      columnStyles: {
        0: { cellWidth: 130 },
        1: { cellWidth: 50, halign: 'right', fontStyle: 'bold' }
      },
      margin: { left: 15, right: 15 }
    });
    
    // Deductions Section
    let deductionsY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text("DEDUCTIONS", 15, deductionsY);
    
    doc.line(15, deductionsY + 3, 195, deductionsY + 3);
    
    const deductionsData = [
      ['Income Tax (TDS)', `₹${Math.round(salary.amount * 0.1).toLocaleString()}`],
      ['Provident Fund (PF)', `₹${Math.round(salary.amount * 0.12).toLocaleString()}`],
      ['Professional Tax', `₹200`],
      ['Other Deductions', `₹${salary.deductions.toLocaleString()}`],
    ];
    
    doc.autoTable({
      startY: deductionsY + 8,
      head: [['Description', 'Amount']],
      body: deductionsData,
      theme: 'plain',
      headStyles: {
        fillColor: [254, 242, 242],
        textColor: [127, 29, 29],
        fontStyle: 'bold',
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [30, 41, 59]
      },
      columnStyles: {
        0: { cellWidth: 130 },
        1: { cellWidth: 50, halign: 'right', fontStyle: 'bold', textColor: [239, 68, 68] }
      },
      margin: { left: 15, right: 15 }
    });
    
    // Summary Box
    const summaryY = doc.lastAutoTable.finalY + 10;
    
    // Gross Salary
    const grossSalary = salary.amount + salary.bonus + (salary.amount * 0.25);
    const totalDeductions = Math.round(salary.amount * 0.1) + Math.round(salary.amount * 0.12) + 200 + salary.deductions;
    
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(15, summaryY, 180, 30, 3, 3, 'F');
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(21, 128, 61);
    doc.text("Gross Salary:", 20, summaryY + 10);
    doc.text(`₹${grossSalary.toLocaleString()}`, 175, summaryY + 10, { align: 'right' });
    
    doc.setTextColor(185, 28, 28);
    doc.text("Total Deductions:", 20, summaryY + 18);
    doc.text(`-₹${totalDeductions.toLocaleString()}`, 175, summaryY + 18, { align: 'right' });
    
    doc.setDrawColor(34, 197, 94);
    doc.setLineWidth(0.8);
    doc.line(20, summaryY + 21, 190, summaryY + 21);
    
    doc.setFontSize(14);
    doc.setTextColor(22, 101, 52);
    doc.text("Net Payable:", 20, summaryY + 28);
    doc.text(`₹${salary.netSalary.toLocaleString()}`, 175, summaryY + 28, { align: 'right' });
    
    // Footer
    const footerY = summaryY + 42;
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.setFont(undefined, 'italic');
    doc.text("This is a computer-generated salary slip and does not require a signature.", 105, footerY, { align: 'center' });
    doc.text("For any queries, please contact HR Department at hr@mkhrm.com", 105, footerY + 5, { align: 'center' });
    
    // Watermark
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(50);
    doc.setFont(undefined, 'bold');
    doc.text("PAID", 105, 160, { align: 'center', angle: 45 });
    
    // Save PDF
    doc.save(`Salary_Slip_${salary.employeeName}_${salary.month}_${salary.year}.pdf`);
  };

  const filteredSalaries = salaries.filter(sal => {
    const monthMatch = !filterMonth || sal.month === filterMonth;
    const yearMatch = sal.year === filterYear;
    const statusMatch = filterStatus === "All" || sal.status === filterStatus;
    
    // Employee can only see their own salary
    if (currentUser.role === 'Employee') {
      return monthMatch && yearMatch && statusMatch && sal.employeeId === currentUser.id;
    }
    
    return monthMatch && yearMatch && statusMatch;
  });

  const totalPaid = filteredSalaries.filter(s => s.status === "Paid").reduce((sum, s) => sum + s.netSalary, 0);
  const totalPending = filteredSalaries.filter(s => s.status === "Pending").reduce((sum, s) => sum + s.netSalary, 0);
  const totalAmount = filteredSalaries.reduce((sum, s) => sum + s.netSalary, 0);

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "20px", overflowY: "auto", background: "#f1f5f9" }}>
          
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div>
              <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "700", color: "#1e293b" }}>
                💰 {currentUser.role === 'Employee' ? 'Salary' : 'Salary Management'}
              </h1>
              <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "14px" }}>
                {currentUser.role === 'Employee' 
                  ? 'View your salary details and download payslips' 
                  : (currentUser.role === 'Manager' || currentUser.role === 'HR')
                    ? 'Generate salaries and mark payments'
                    : 'Manage employee salaries and payments'}
              </p>
            </div>
            {/* Only Admin can add salary */}
            {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
              <button
                onClick={() => setShowAddSalary(true)}
                style={{
                  padding: "12px 24px",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                  transition: "all 0.3s"
                }}
              >
                + Add Salary
              </button>
            )}
          </div>

          {/* Stats Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "24px" }}>
            <div style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", color: "white" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>Total Paid</p>
                  <h2 style={{ margin: "8px 0 0 0", fontSize: "28px", fontWeight: "700" }}>₹{totalPaid.toLocaleString()}</h2>
                </div>
                <HiCheckCircle size={40} style={{ opacity: 0.8 }} />
              </div>
            </div>

            <div style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", color: "white" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>Total Pending</p>
                  <h2 style={{ margin: "8px 0 0 0", fontSize: "28px", fontWeight: "700" }}>₹{totalPending.toLocaleString()}</h2>
                </div>
                <HiXCircle size={40} style={{ opacity: 0.8 }} />
              </div>
            </div>

            <div style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", color: "white" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>Total Amount</p>
                  <h2 style={{ margin: "8px 0 0 0", fontSize: "28px", fontWeight: "700" }}>₹{totalAmount.toLocaleString()}</h2>
                </div>
                <HiCurrencyRupee size={40} style={{ opacity: 0.8 }} />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div style={{ background: "white", padding: "20px", borderRadius: "12px", marginBottom: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ flex: "1", minWidth: "200px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Month</label>
                <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                  <option value="">All Months</option>
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div style={{ flex: "1", minWidth: "200px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Year</label>
                <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div style={{ flex: "1", minWidth: "200px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Status</label>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          {/* Salary Table */}
          <div style={{ background: "white", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)", color: "white" }}>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600" }}>Employee</th>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600" }}>Role</th>
                  <th style={{ padding: "16px", textAlign: "left", fontSize: "13px", fontWeight: "600" }}>Month/Year</th>
                  <th style={{ padding: "16px", textAlign: "right", fontSize: "13px", fontWeight: "600" }}>Basic</th>
                  <th style={{ padding: "16px", textAlign: "right", fontSize: "13px", fontWeight: "600" }}>Bonus</th>
                  <th style={{ padding: "16px", textAlign: "right", fontSize: "13px", fontWeight: "600" }}>Deduction</th>
                  <th style={{ padding: "16px", textAlign: "right", fontSize: "13px", fontWeight: "600" }}>Net Salary</th>
                  <th style={{ padding: "16px", textAlign: "center", fontSize: "13px", fontWeight: "600" }}>Status</th>
                  <th style={{ padding: "16px", textAlign: "center", fontSize: "13px", fontWeight: "600" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalaries.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>
                      No salary records found
                    </td>
                  </tr>
                ) : (
                  filteredSalaries.map((sal, index) => (
                    <tr key={sal.id} style={{ borderBottom: "1px solid #f1f5f9", background: index % 2 === 0 ? "#ffffff" : "#f8fafc" }}>
                      <td style={{ padding: "14px", fontSize: "14px", color: "#1e293b", fontWeight: "600" }}>{sal.employeeName}</td>
                      <td style={{ padding: "14px", fontSize: "13px", color: "#64748b" }}>{sal.employeeRole}</td>
                      <td style={{ padding: "14px", fontSize: "13px", color: "#64748b" }}>{sal.month} {sal.year}</td>
                      <td style={{ padding: "14px", fontSize: "14px", color: "#1e293b", textAlign: "right" }}>₹{sal.amount.toLocaleString()}</td>
                      <td style={{ padding: "14px", fontSize: "14px", color: "#10b981", textAlign: "right" }}>+₹{sal.bonus.toLocaleString()}</td>
                      <td style={{ padding: "14px", fontSize: "14px", color: "#ef4444", textAlign: "right" }}>-₹{sal.deductions.toLocaleString()}</td>
                      <td style={{ padding: "14px", fontSize: "15px", color: "#1e293b", fontWeight: "700", textAlign: "right" }}>₹{sal.netSalary.toLocaleString()}</td>
                      <td style={{ padding: "14px", textAlign: "center" }}>
                        <span style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: sal.status === "Paid" ? "#d1fae5" : "#fef3c7",
                          color: sal.status === "Paid" ? "#065f46" : "#92400e"
                        }}>
                          {sal.status}
                        </span>
                      </td>
                      <td style={{ padding: "14px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          <button
                            onClick={() => generateSalarySlip(sal)}
                            style={{
                              padding: "8px 16px",
                              background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600",
                              display: "flex",
                              alignItems: "center",
                              gap: "4px"
                            }}
                          >
                            📄 PDF
                          </button>
                          {/* HR and Admin can mark as paid */}
                          {sal.status === "Pending" && (currentUser.role === 'Admin' || currentUser.role === 'HR Admin' || currentUser.role === 'Manager' || currentUser.role === 'HR') && (
                            <button
                              onClick={() => handlePayment(sal)}
                              style={{
                                padding: "8px 16px",
                                background: "#10b981",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "600"
                              }}
                            >
                              Pay
                            </button>
                          )}
                          {/* Only Admin can delete */}
                          {(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
                            <button
                              onClick={() => handleDeleteSalary(sal.id)}
                              style={{
                                padding: "8px 16px",
                                background: "#ef4444",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "12px",
                                fontWeight: "600"
                              }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>

      {/* Add Salary Modal */}
      {showAddSalary && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowAddSalary(false)}>
          <div style={{ background: "white", borderRadius: "16px", padding: "30px", width: "500px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: "0 0 20px 0", fontSize: "22px", fontWeight: "700", color: "#1e293b" }}>💰 Add Salary</h2>
            <form onSubmit={handleAddSalary}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Employee *</label>
                <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} required style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                  <option value="">Select Employee</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} - {emp.role}</option>)}
                </select>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Month *</label>
                  <select value={month} onChange={(e) => setMonth(e.target.value)} required style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                    <option value="">Select Month</option>
                    {months.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Year *</label>
                  <select value={year} onChange={(e) => setYear(e.target.value)} required style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                    <option value="">Select Year</option>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Basic Salary *</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }} placeholder="50000" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Bonus</label>
                  <input type="number" value={bonus} onChange={(e) => setBonus(e.target.value)} style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }} placeholder="5000" />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Deductions</label>
                  <input type="number" value={deductions} onChange={(e) => setDeductions(e.target.value)} style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }} placeholder="2000" />
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#475569" }}>Status *</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} required style={{ width: "100%", padding: "10px", border: "2px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" }}>
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button type="submit" style={{ flex: 1, padding: "12px", background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Add Salary</button>
                <button type="button" onClick={() => setShowAddSalary(false)} style={{ flex: 1, padding: "12px", background: "#e2e8f0", color: "#475569", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedSalary && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowPaymentModal(false)}>
          <div style={{ background: "white", borderRadius: "16px", padding: "30px", width: "400px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: "0 0 16px 0", fontSize: "20px", fontWeight: "700", color: "#1e293b" }}>💳 Confirm Payment</h2>
            <div style={{ padding: "16px", background: "#f8fafc", borderRadius: "8px", marginBottom: "20px" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#64748b" }}>Employee: <strong>{selectedSalary.employeeName}</strong></p>
              <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#64748b" }}>Period: <strong>{selectedSalary.month} {selectedSalary.year}</strong></p>
              <p style={{ margin: 0, fontSize: "18px", color: "#1e293b", fontWeight: "700" }}>Amount: ₹{selectedSalary.netSalary.toLocaleString()}</p>
            </div>
            <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>Are you sure you want to mark this salary as paid?</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => confirmPayment("Paid")} style={{ flex: 1, padding: "12px", background: "#10b981", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Confirm Payment</button>
              <button onClick={() => setShowPaymentModal(false)} style={{ flex: 1, padding: "12px", background: "#e2e8f0", color: "#475569", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
