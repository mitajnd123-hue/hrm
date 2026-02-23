// Sidebar.jsx
import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";

function Sidebar() {
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'HR Admin', name: 'Admin' };
  });

  // Role-based menu items
  const getMenuItems = () => {
    const role = currentUser.role;

    if (role === 'HR Admin' || role === 'Admin') {
      // 👑 ADMIN - Full control with all features
      return [
        { path: "/dashboard", label: "Dashboard", icon: "📊" },
        { path: "/role-dashboard", label: "Role Dashboard", icon: "🎯" },
        { path: "/employees", label: "Employees", icon: "👥" },
        { path: "/attendance", label: "Attendance", icon: "📋" },
        { path: "/leave", label: "Leave", icon: "🏖️" },
        { path: "/salary", label: "Salary", icon: "💰" },
        { path: "/analytics", label: "Analytics", icon: "📈" },
        { path: "/backend-test", label: "Backend Test", icon: "🔍" },
        { path: "/settings", label: "Settings", icon: "⚙️" }
      ];
    } else if (role === 'Manager' || role === 'HR') {
      // 🧑‍💼 HR/Manager - Management level access
      return [
        { path: "/dashboard", label: "Dashboard", icon: "📊" },
        { path: "/employees", label: "Employees", icon: "👥" },
        { path: "/attendance", label: "Attendance", icon: "📋" },
        { path: "/leave", label: "Leave", icon: "🏖️", subtitle: "Approve/Reject" },
        { path: "/salary", label: "Salary", icon: "💰", subtitle: "Process" },
        { path: "/reports", label: "Reports", icon: "📑" }
      ];
    } else {
      // 👤 EMPLOYEE - Only personal data access
      return [
        { path: "/dashboard", label: "My Dashboard", icon: "🎯" },
        { path: "/attendance", label: "My Attendance", icon: "📋" },
        { path: "/leave", label: "Apply Leave", icon: "📝" },
        { path: "/salary", label: "My Salary Slip", icon: "💵" },
        { path: "/profile", label: "My Profile", icon: "👤" }
      ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div style={sidebarStyle}>
        <div style={logoContainer}>
          <div style={logoIcon}>
            <div style={{ fontSize: "24px", fontWeight: "800" }}>🏢</div>
          </div>
          <div>
            <h2 style={logoText}>Smart HRM</h2>
            <p style={{
              margin: 0,
              fontSize: "10px",
              color: "#64748b",
              fontWeight: "600",
              letterSpacing: "1px",
              textTransform: "uppercase"
            }}>Human Resource</p>
          </div>
        </div>

        {/* User Info & Role Badge */}
      
      
      <nav style={navStyle}>
        {menuItems.map((item) => (
          <NavLink 
            key={item.path}
            to={item.path} 
            style={({ isActive }) => ({
              ...linkStyle,
              background: isActive 
                ? "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)" 
                : "transparent",
              color: isActive ? "#fff" : "#cbd5e1",
              borderLeft: isActive ? "3px solid #3b82f6" : "3px solid transparent",
              fontWeight: isActive ? "600" : "500",
              transform: isActive ? "translateX(2px)" : "translateX(0)",
              boxShadow: isActive 
                ? "0 2px 8px rgba(30, 64, 175, 0.15)" 
                : "none"
            })}
            onMouseEnter={(e) => {
              if (!e.currentTarget.classList.contains('active')) {
                e.currentTarget.style.background = "rgba(59, 130, 246, 0.08)";
                e.currentTarget.style.transform = "translateX(2px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!e.currentTarget.classList.contains('active')) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.transform = "translateX(0)";
              }
            }}
          >
            <span style={iconStyle}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

        <div style={footerStyle}>
          <div style={{
            padding: "10px 12px",
            background: "rgba(30, 64, 175, 0.08)",
            borderRadius: "8px",
            border: "1px solid rgba(59, 130, 246, 0.15)"
          }}>
            <p style={{ 
              margin: 0, 
              fontSize: "11px", 
              color: "#94a3b8", 
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}>
              <span style={{ fontSize: "12px" }}>✨</span>
              Smart HRM v1.0.0
            </p>
            <p style={{ 
              margin: "6px 0 0 0", 
              fontSize: "10px", 
              color: "#64748b",
              fontWeight: "500"
            }}>© 2026 All Rights Reserved</p>
          </div>
        </div>
      </div>
  );
}

const sidebarStyle = {
  width: "260px",
  background: "linear-gradient(180deg, #0f172a 0%, #020617 100%)",
  color: "#fff",
  height: "100vh",
  padding: "0",
  display: "flex",
  flexDirection: "column",
  boxShadow: "2px 0 20px rgba(0, 0, 0, 0.15)",
  borderRight: "1px solid rgba(255, 255, 255, 0.05)",
  position: "relative",
  zIndex: 1000
};

const logoContainer = {
  padding: "28px 24px 22px 24px",
  borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
  display: "flex",
  alignItems: "center",
  gap: "14px",
  background: "linear-gradient(135deg, rgba(30, 64, 175, 0.08) 0%, rgba(59, 130, 246, 0.04) 100%)",
  position: "relative",
  overflow: "hidden"
};

const logoIcon = {
  fontSize: "26px",
  background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
  width: "52px",
  height: "52px",
  borderRadius: "14px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 6px 20px rgba(30, 64, 175, 0.5), inset 0 -3px 8px rgba(0, 0, 0, 0.3), inset 0 2px 4px rgba(255, 255, 255, 0.1)",
  border: "2px solid rgba(59, 130, 246, 0.4)",
  position: "relative",
  overflow: "hidden"
};

const logoText = {
  margin: 0,
  fontSize: "20px",
  fontWeight: "800",
  background: "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
  letterSpacing: "-0.8px",
  textShadow: "0 2px 4px rgba(0, 0, 0, 0.1)"
};

const navStyle = {
  marginTop: "24px",
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  padding: "0 16px",
  flex: 1
};

const linkStyle = {
  color: "#cbd5e1",
  textDecoration: "none",
  padding: "14px 18px",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  gap: "14px",
  fontSize: "14px",
  fontWeight: "500",
  transition: "all 200ms ease-in-out",
  position: "relative",
  marginBottom: "2px"
};

const iconStyle = {
  fontSize: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "24px"
};

const footerStyle = {
  padding: "20px 16px 24px 16px",
  borderTop: "1px solid rgba(255, 255, 255, 0.08)",
  textAlign: "center",
  background: "linear-gradient(180deg, rgba(15, 23, 42, 0.5) 0%, rgba(2, 6, 23, 0.8) 100%)"
};

export default Sidebar;
