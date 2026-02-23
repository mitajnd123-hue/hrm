import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import { employeesAPI } from "../services/api";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Try to authenticate with backend
      const response = await employeesAPI.getAll();
      
      if (response.data.success) {
        // Find employee by email (in real app, use proper auth endpoint)
        const employees = response.data.data;
        const user = employees.find(emp => emp.email === email);

        if (user) {
          // ✅ Industry Standard Roles (3-Tier System)
          let userRole = "Employee"; // Default role
          
          // 1️⃣ Admin: Full system access
          if (user.role.toLowerCase().includes("admin") || user.role.toLowerCase().includes("ceo") || user.role.toLowerCase().includes("director")) {
            userRole = "Admin";
          }
          // 2️⃣ HR: Employee management, payroll, attendance
          else if (user.role.toLowerCase().includes("hr") || user.role.toLowerCase().includes("human resource")) {
            userRole = "HR";
          }
          // 3️⃣ Employee: View own data only
          else {
            userRole = "Employee";
          }

          // Save user info to localStorage
          localStorage.setItem('isLogin', 'true');
          localStorage.setItem('loggedInUser', JSON.stringify({
            id: user.id,
            email: user.email,
            role: userRole,
            name: user.name,
            department: user.department,
            phone: user.phone,
            salary: user.salary,
            status: user.status
          }));
          
          setSuccess(`✅ Welcome ${user.name}! Redirecting...`);
          
          setTimeout(() => {
            navigate("/dashboard");
          }, 1000);
        } else {
          setError("❌ Employee not found with this email.");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setError("❌ Unable to connect to server. Please check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (userEmail) => {
    setEmail(userEmail);
    setPassword(""); // Password not needed for backend employees
  };

  return (
    <div className="login-page">
      <div className="background-shapes"></div>
      <div className="login-card">
        <h2>HRM Login</h2>
        
        {error && (
          <div style={{
            padding: "12px",
            background: "#fee2e2",
            color: "#dc2626",
            borderRadius: "8px",
            marginBottom: "16px",
            fontSize: "13px",
            border: "1px solid #fecaca",
            textAlign: "left"
          }}>
            {error}
          </div>
        )}
        
        {success && (
          <div style={{
            padding: "12px",
            background: "#d1fae5",
            color: "#065f46",
            borderRadius: "8px",
            marginBottom: "16px",
            fontSize: "13px",
            border: "1px solid #86efac",
            textAlign: "left"
          }}>
            {success}
          </div>
        )}
        
        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <HiOutlineMail className="icon" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>
          <div className="input-group">
            <HiOutlineLockClosed className="icon" />
            <input
              type="password"
              placeholder="Password (optional for demo)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Quick Login with Backend Employees */}
        <div style={{
          marginTop: "20px",
          padding: "16px",
          background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
          borderRadius: "12px",
          border: "2px solid #bae6fd"
        }}>
          <p style={{ 
            margin: "0 0 12px 0", 
            fontSize: "13px", 
            fontWeight: "700", 
            color: "#0c4a6e",
            textAlign: "center"
          }}>
            🔐 Quick Login (Use Backend Employees)
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              type="button"
              onClick={() => handleQuickLogin("jane@example.com")}
              style={{
                padding: "10px",
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
                textAlign: "left"
              }}
            >
              👤 HR Role: jane@example.com (HR Manager)
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("sarah@example.com")}
              style={{
                padding: "10px",
                background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
                textAlign: "left"
              }}
            >
              👤 Employee: sarah@example.com (Marketing Manager)
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin("john@example.com")}
              style={{
                padding: "10px",
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "600",
                textAlign: "left"
              }}
            >
              👤 Employee: john@example.com (Senior Developer)
            </button>
          </div>
          <p style={{
            marginTop: "12px",
            fontSize: "11px",
            color: "#64748b",
            textAlign: "center"
          }}>
            💡 Using real employees from Laravel backend
          </p>
        </div>
      </div>
    </div>
  );
}
