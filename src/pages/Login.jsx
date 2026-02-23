import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineMail, HiOutlineLockClosed, HiShieldCheck } from "react-icons/hi";
import { employeesAPI } from "../services/api";

export default function LoginProfessional() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let employees = [];
      
      // 🔄 Try backend first, fallback to local data
      try {
        const response = await employeesAPI.getAll();
        if (response.data.success) {
          employees = response.data.data;
        }
      } catch (apiError) {
        console.log('Backend not available, using local data');
        // Fallback to local storage or default employees
        const localEmployees = localStorage.getItem('employees');
        if (localEmployees) {
          employees = JSON.parse(localEmployees);
        } else {
          // Default employees if nothing in localStorage
          employees = [
            {
              id: 1,
              name: "Rajesh Kumar",
              role: "Senior Developer",
              department: "Engineering",
              email: "rajesh@company.com",
              phone: "+91 98765 43210",
              salary: 85000,
              status: "Active"
            },
            {
              id: 2,
              name: "Priya Sharma",
              role: "HR Manager",
              department: "Human Resources",
              email: "priya@company.com",
              phone: "+91 98765 43211",
              salary: 75000,
              status: "Active"
            },
            {
              id: 3,
              name: "Admin User",
              role: "CEO",
              department: "Management",
              email: "admin@company.com",
              phone: "+91 98765 43212",
              salary: 150000,
              status: "Active"
            }
          ];
        }
      }

      let user = employees.find(emp => emp.email === email);

      // ✅ If user not found, create a default employee entry
      if (!user) {
        user = {
          id: Date.now(),
          name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
          role: "Employee",
          department: "General",
          email: email,
          phone: "+91 00000 00000",
          salary: 50000,
          status: "Active"
        };
      }

      // ✅ 3-Tier Role Detection
      let userRole = "Employee";
      
      if (user.role.toLowerCase().includes("admin") || user.role.toLowerCase().includes("ceo")) {
        userRole = "Admin";
      } else if (user.role.toLowerCase().includes("hr")) {
        userRole = "HR";
      }

      // Save to localStorage
      localStorage.setItem('isLogin', 'true');
      localStorage.setItem('authToken', 'demo-token-' + Date.now());
      localStorage.setItem('loggedInUser', JSON.stringify({
        id: user.id,
        email: user.email,
        role: userRole,
        name: user.name,
        department: user.department,
        phone: user.phone,
        salary: user.salary
      }));
      
      // 🎯 Role-Based Redirect
      setTimeout(() => {
        if (userRole === "Admin") {
          navigate("/dashboard?role=admin");
        } else if (userRole === "HR") {
          navigate("/dashboard?role=hr");
        } else {
          navigate("/dashboard?role=employee");
        }
      }, 800);
    } catch (error) {
      console.error('Login error:', error);
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (role) => {
    if (role === "Admin") {
      setEmail("admin@company.com");
    } else if (role === "HR") {
      setEmail("priya@company.com");
    } else if (role === "Employee") {
      setEmail("rajesh@company.com");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      {/* Left Side - Branding */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "60px",
        color: "white"
      }}>
        <div style={{ maxWidth: "500px" }}>
          <div style={{
            width: "80px",
            height: "80px",
            background: "rgba(255,255,255,0.2)",
            borderRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
            marginBottom: "30px",
            backdropFilter: "blur(10px)"
          }}>
            🏢
          </div>
          
          <h1 style={{
            fontSize: "48px",
            fontWeight: "700",
            marginBottom: "20px",
            lineHeight: "1.2"
          }}>
            Modern HRM System
          </h1>
          
          <p style={{
            fontSize: "18px",
            opacity: 0.95,
            lineHeight: "1.6",
            marginBottom: "40px"
          }}>
            Complete employee management solution with role-based access control,
            auto unpaid leave system, and real-time analytics.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "40px",
                height: "40px",
                background: "rgba(255,255,255,0.2)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>✅</div>
              <div>
                <div style={{ fontWeight: "600", fontSize: "16px" }}>Auto Unpaid Leave</div>
                <div style={{ fontSize: "14px", opacity: 0.9 }}>Automatic salary deduction for absences</div>
              </div>
            </div>
            
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "40px",
                height: "40px",
                background: "rgba(255,255,255,0.2)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>🔐</div>
              <div>
                <div style={{ fontWeight: "600", fontSize: "16px" }}>Role-Based Access</div>
                <div style={{ fontSize: "14px", opacity: 0.9 }}>Admin, HR, and Employee roles</div>
              </div>
            </div>
            
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "40px",
                height: "40px",
                background: "rgba(255,255,255,0.2)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>📊</div>
              <div>
                <div style={{ fontWeight: "600", fontSize: "16px" }}>Real-Time Analytics</div>
                <div style={{ fontSize: "14px", opacity: 0.9 }}>Track performance & attendance</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div style={{
        width: "500px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px"
      }}>
        <div style={{
          width: "100%",
          maxWidth: "420px",
          background: "white",
          borderRadius: "24px",
          padding: "48px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
        }}>
          {/* Logo */}
          <div style={{
            width: "60px",
            height: "60px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "28px",
            marginBottom: "24px"
          }}>
            🔐
          </div>

          <h2 style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "#1e293b",
            marginBottom: "8px"
          }}>
            Welcome Back
          </h2>
          
          <p style={{
            color: "#64748b",
            fontSize: "14px",
            marginBottom: "32px"
          }}>
            Sign in to access your dashboard
          </p>

          {error && (
            <div style={{
              padding: "14px",
              background: "#fee2e2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              color: "#dc2626",
              fontSize: "13px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <span>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "20px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#334155",
                marginBottom: "8px"
              }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <HiOutlineMail style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "20px",
                  color: "#94a3b8"
                }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 48px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    fontSize: "15px",
                    outline: "none",
                    transition: "all 0.3s ease",
                    boxSizing: "border-box"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#667eea"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
              </div>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block",
                fontSize: "14px",
                fontWeight: "600",
                color: "#334155",
                marginBottom: "8px"
              }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <HiOutlineLockClosed style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "20px",
                  color: "#94a3b8"
                }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "14px 14px 14px 48px",
                    border: "2px solid #e2e8f0",
                    borderRadius: "12px",
                    fontSize: "15px",
                    outline: "none",
                    transition: "all 0.3s ease",
                    boxSizing: "border-box"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#667eea"}
                  onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px",
                background: loading ? "#94a3b8" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                border: "none",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.3s ease",
                boxShadow: loading ? "none" : "0 4px 14px rgba(102, 126, 234, 0.4)"
              }}
              onMouseEnter={(e) => !loading && (e.target.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Quick Login */}
          <div style={{ marginTop: "32px" }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px"
            }}>
              <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
              <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>
                Quick Login
              </span>
              <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
            </div>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button
                onClick={() => quickLogin("Admin")}
                style={{
                  flex: "1 1 calc(33.333% - 8px)",
                  padding: "12px",
                  background: "#f1f5f9",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#475569",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#fce7f3";
                  e.target.style.borderColor = "#ec4899";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#f1f5f9";
                  e.target.style.borderColor = "#e2e8f0";
                }}
              >
                👑 Admin
              </button>
              <button
                onClick={() => quickLogin("HR")}
                style={{
                  flex: "1 1 calc(33.333% - 8px)",
                  padding: "12px",
                  background: "#f1f5f9",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#475569",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#e0f2fe";
                  e.target.style.borderColor = "#3b82f6";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#f1f5f9";
                  e.target.style.borderColor = "#e2e8f0";
                }}
              >
                👔 HR
              </button>
              <button
                onClick={() => quickLogin("Employee")}
                style={{
                  flex: "1 1 calc(33.333% - 8px)",
                  padding: "12px",
                  background: "#f1f5f9",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#475569",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#d1fae5";
                  e.target.style.borderColor = "#10b981";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#f1f5f9";
                  e.target.style.borderColor = "#e2e8f0";
                }}
              >
                👤 Employee
              </button>
            </div>
          </div>

          {/* Footer */}
          <p style={{
            marginTop: "32px",
            textAlign: "center",
            fontSize: "12px",
            color: "#94a3b8"
          }}>
            Powered by Modern HRM System © 2026
          </p>
        </div>
      </div>
    </div>
  );
}
