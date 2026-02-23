import { useNavigate, useLocation } from "react-router-dom";
import { HiBell, HiLogout, HiChevronRight, HiCog, HiMenu } from "react-icons/hi";
import { useState, useEffect } from "react";
import "./Navbar.css";

export default function Navbar({ userProfile }) {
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

  const displayName = userProfile?.name || currentUser?.name || currentUser?.username || 'User';
  const displayRole = userProfile?.role || currentUser?.role || 'Employee';
  const displayPhoto = userProfile?.photo || currentUser?.photo || null;

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('isLogin');
   localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    navigate("/login");
  };

  return (
    <div className="modern-navbar" style={{
      minHeight: "72px",
      background: "#ffffff",
      borderBottom: "1px solid #e2e8f0",
      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      display: "flex",
      flexDirection: "column"
    }}>
      {/* Main Header Row */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 32px",
        gap: "20px"
      }}>
        {/* Left: Company Branding */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          minWidth: "fit-content"
        }}>
          <div style={{
            width: "44px",
            height: "44px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            boxShadow: "0 4px 14px 0 rgba(102, 126, 234, 0.35)"
          }}>
            🏢
          </div>
          <div>
            <div style={{
              fontSize: "16px",
              fontWeight: "700",
              color: "#1e293b",
              lineHeight: "1.2"
            }}>
              Nuwave Communication
            </div>
            <div style={{
              fontSize: "11px",
              color: "#64748b",
              fontWeight: "500"
            }}>
              Human Resource Management
            </div>
          </div>
        </div>

        {/* Center: Breadcrumbs (Desktop) */}
        <div style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "14px",
          paddingLeft: "32px"
        }}>
          <span 
            onClick={() => navigate('/dashboard')}
            style={{ 
              color: "#64748b", 
              cursor: "pointer",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "8px",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f8fafc";
              e.currentTarget.style.color = "#667eea";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#64748b";
            }}
          >
            🏠 Home
          </span>
          {location.pathname !== '/dashboard' && (
            <>
              <HiChevronRight size={16} color="#cbd5e1" />
              <span style={{ 
                color: "#0f172a", 
                fontWeight: "700",
                padding: "6px 12px",
                background: "#f8fafc",
                borderRadius: "8px"
              }}>
                {getBreadcrumbs()}
              </span>
            </>
          )}
        </div>

        {/* Right: User Actions */}
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "12px",
          minWidth: "fit-content"
        }}>
          {/* Date Display */}
          <div style={{
            padding: "8px 14px",
            background: "#f8fafc",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            fontSize: "12px",
            color: "#475569",
            fontWeight: "600",
            whiteSpace: "nowrap"
          }}>
            📅 {new Date().toLocaleDateString('en-IN', { 
              day: 'numeric', 
              month: 'short'
            })}
          </div>

          {/* Notifications */}
          <button
            onClick={() => navigate('/inbox/notifications')}
            title="Notifications"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              background: "#ffffff",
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
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.background = "#ffffff";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <HiBell size={20} color="#64748b" />
            <span style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              width: "8px",
              height: "8px",
              background: "#ef4444",
              borderRadius: "50%",
              border: "2px solid white",
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite"
            }} />
          </button>

          {/* Settings (Admin Only) */}
          {currentUser?.role === 'Admin' && (
            <button
              onClick={() => navigate('/settings')}
              title="Settings"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#667eea";
                e.currentTarget.style.background = "#f8fafc";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e2e8f0";
                e.currentTarget.style.background = "#ffffff";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <HiCog size={20} color="#64748b" />
            </button>
          )}

          {/* User Profile Card */}
          <div 
            onClick={() => navigate('/profile')}
            title="View Profile"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "6px 12px 6px 6px",
              background: "#ffffff",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              cursor: "pointer",
              transition: "all 0.2s ease",
              minWidth: "fit-content"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(102, 126, 234, 0.15)";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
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
              fontSize: "14px",
              border: displayPhoto ? "2px solid #e2e8f0" : "none",
              position: "relative"
            }}>
              {!displayPhoto && (displayName?.[0] || 'U').toUpperCase()}
              <span style={{
                position: "absolute",
                bottom: "-2px",
                right: "-2px",
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: "#10b981",
                border: "2px solid white"
              }} />
            </div>
            <div style={{ lineHeight: "1.3" }}>
              <div style={{ 
                fontSize: "13px", 
                fontWeight: "700", 
                color: "#0f172a",
                whiteSpace: "nowrap"
              }}>
                {displayName}
              </div>
              <div style={{ 
                fontSize: "11px", 
                color: "#64748b",
                fontWeight: "500",
                whiteSpace: "nowrap"
              }}>
                {displayRole}
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button 
            onClick={handleLogout}
            title="Logout"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
              color: "#ffffff",
              border: "none",
              padding: "10px 16px",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
              boxShadow: "0 2px 8px rgba(220, 38, 38, 0.3)",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(220, 38, 38, 0.4)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(220, 38, 38, 0.3)";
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
