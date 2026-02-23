import { useNavigate, useLocation } from "react-router-dom";
import { HiBell, HiLogout, HiChevronRight, HiCog, HiMenu } from "react-icons/hi";
import { useState, useEffect } from "react";
import "./Navbar.css";

export default function NavbarImproved() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  // Get breadcrumbs from current route
  const getBreadcrumbs = () => {
    const pathMap = {
      '/dashboard': 'Dashboard',
      '/employees': 'Employees',
      '/attendance': 'Attendance',
      '/leave': 'Leave Management',
      '/salary': 'Payroll & Salary',
      '/analytics': 'Analytics',
      '/organization': 'Organization',
      '/profile': 'My Profile',
      '/inbox/action': 'Take Action',
      '/inbox/notifications': 'Notifications',
      '/inbox/archive': 'Archive'
    };
    return pathMap[location.pathname] || 'Dashboard';
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('loggedInUser') || localStorage.getItem('user') || '{}');
    setCurrentUser(user);
  }, []);

  // Listen for profile updates
  useEffect(() => {
    const handleProfileUpdate = () => {
      const user = JSON.parse(localStorage.getItem('loggedInUser') || localStorage.getItem('user') || '{}');
      setCurrentUser(user);
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    window.addEventListener('storage', handleProfileUpdate);

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      window.removeEventListener('storage', handleProfileUpdate);
    };
  }, []);

  const displayName = currentUser?.name || currentUser?.username || 'User';
  const displayRole = currentUser?.role || 'Employee';
  const displayPhoto = currentUser?.photo || null;

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('isLogin');
   localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    navigate("/login");
  };

  return (
    <div style={{
      height: "80px",
      background: "linear-gradient(to right, #ffffff 0%, #f8fafc 100%)",
      display: "flex",
      flexDirection: "column",
      borderBottom: "1px solid #e2e8f0",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
      position: "sticky",
      top: 0,
      zIndex: 100
    }}>
      {/* Top Row */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 32px 0 32px",
        height: "45px"
      }}>
        {/* Company Name & Logo */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>
          <div style={{
            width: "36px",
            height: "36px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)"
          }}>
            🏢
          </div>
          <div style={{
            fontSize: "18px",
            fontWeight: "700",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.3px"
          }}>
            Nuwave Communication Pvt Ltd
          </div>
        </div>

        {/* Right Side Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Current Date & Time */}
          <div style={{
            padding: "8px 16px",
            background: "white",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            fontSize: "12px",
            color: "#64748b",
            fontWeight: "600"
          }}>
            {new Date().toLocaleDateString('en-IN', { 
              weekday: 'short', 
              day: 'numeric', 
              month: 'short',
              year: 'numeric'
            })}
          </div>

          {/* Notifications */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => navigate('/inbox/notifications')}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                background: "white",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease",
                position: "relative"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#667eea";
                e.currentTarget.style.background = "#f8fafc";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.background = "white";
              }}
            >
              <HiBell size={20} color="#64748b" />
              <span style={{
                position: "absolute",
                top: "6px",
                right: "6px",
                width: "8px",
                height: "8px",
                background: "#ef4444",
                borderRadius: "50%",
                border: "2px solid white"
              }} />
            </button>
          </div>

          {/* Settings */}
          <button
            onClick={() => currentUser?.role === 'Admin' && navigate('/settings')}
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              background: "white",
              cursor: currentUser?.role === 'Admin' ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
              opacity: currentUser?.role === 'Admin' ? 1 : 0.5
            }}
            onMouseEnter={(e) => {
              if (currentUser?.role === 'Admin') {
                e.currentTarget.style.borderColor = "#667eea";
                e.currentTarget.style.background = "#f8fafc";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.background = "white";
            }}
          >
            <HiCog size={20} color="#64748b" />
          </button>
        </div>
      </div>

      {/* Bottom Row - Breadcrumbs & User Profile */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 32px 12px 32px",
        height: "35px"
      }}>
        {/* Breadcrumbs */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "14px"
        }}>
          <span 
            onClick={() => navigate('/dashboard')}
            style={{ 
              color: "#64748b", 
              cursor: "pointer",
              fontWeight: "500",
              transition: "color 0.2s ease"
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#667eea"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#64748b"}
          >
            🏠 Home
          </span>
          {location.pathname !== '/dashboard' && (
            <>
              <HiChevronRight size={14} color="#cbd5e1" />
              <span style={{ 
                color: "#0f172a", 
                fontWeight: "700"
              }}>
                {getBreadcrumbs()}
              </span>
            </>
          )}
        </div>

        {/* User Profile & Logout */}
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "12px" 
        }}>
          {/* User Profile */}
          <div 
            onClick={() => navigate('/profile')}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "6px 12px",
              background: "white",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(102, 126, 234, 0.15)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundImage: displayPhoto 
                ? `url(${displayPhoto})` 
                : currentUser?.role === 'Admin'
                  ? "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
                  : currentUser?.role === 'HR'
                    ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: "700",
              fontSize: "12px",
              border: displayPhoto ? "2px solid #e2e8f0" : "none"
            }}>
              {!displayPhoto && (displayName?.[0] || 'U').toUpperCase()}
            </div>
            <div style={{ lineHeight: "1.3" }}>
              <div style={{ 
                fontSize: "13px", 
                fontWeight: "700", 
                color: "#0f172a",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}>
                {displayName}
                <span style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: currentUser?.role === 'Admin'
                    ? "#8b5cf6"
                    : currentUser?.role === 'HR'
                      ? "#10b981"
                      : "#3b82f6"
                }} />
              </div>
              <div style={{ 
                fontSize: "11px", 
                color: "#64748b",
                fontWeight: "500"
              }}>
                {displayRole}
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button 
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
              color: "#fff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
              boxShadow: "0 2px 8px rgba(220, 38, 38, 0.25)",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(220, 38, 38, 0.35)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(220, 38, 38, 0.25)";
            }}
          >
            <HiLogout size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
