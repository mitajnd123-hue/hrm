import { useNavigate, useLocation } from "react-router-dom";
import { logout } from "../utils/auth";
import { HiUser, HiBell, HiLogout, HiSearch, HiChevronRight, HiCog } from "react-icons/hi";
import { useState, useEffect } from "react";
import { employeesAPI } from "../services/api";
import "./Navbar.css";

export default function Navbar({ userProfile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);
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
    // Get logged in user from localStorage
    const user = JSON.parse(localStorage.getItem('loggedInUser') || localStorage.getItem('user') || '{}');
    setCurrentUser(user);

    // Fetch all employees for search
    const fetchEmployees = async () => {
      try {
        const response = await employeesAPI.getAll();
        if (response.data.success) {
          setAllEmployees(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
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

  // Use userProfile if available, otherwise fallback to currentUser
  const displayName = userProfile?.name || currentUser?.name || currentUser?.username || 'Admin';
  const displayRole = userProfile?.role || currentUser?.role || 'Administrator';
  const displayPhoto = userProfile?.photo || currentUser?.photo || null;

  const handleLogout = () => {
    // Clear all localStorage data
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('isLogin');
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    
    // Navigate to login
    navigate("/login");
  };

  // Handle search
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim() === "") {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    // Filter employees based on search query
    const filtered = allEmployees.filter(emp => 
      emp.name.toLowerCase().includes(query.toLowerCase()) ||
      emp.email.toLowerCase().includes(query.toLowerCase()) ||
      emp.department?.toLowerCase().includes(query.toLowerCase()) ||
      emp.role?.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(filtered);
    setShowResults(true);
  };

  // Handle employee selection
  const handleSelectEmployee = (employee) => {
    setSearchQuery("");
    setShowResults(false);
    // Navigate to employees page or show employee details
    navigate('/employees', { state: { selectedEmployee: employee } });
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
        {/* Company Name */}
        <div style={{
          fontSize: "18px",
          fontWeight: "700",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          letterSpacing: "-0.3px"
        }}>
          🏢 Nuwave Communication Pvt Ltd
        </div>

        {/* Right Side Actions - Top */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Notifications */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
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
            onClick={() => navigate('/settings')}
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
              transition: "all 0.2s ease"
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
            <HiCog size={20} color="#64748b" />
          </button>
        </div>
      </div>

      {/* Bottom Row */}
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
            Home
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

        {/* Right Side - User & Logout */}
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
              {!displayPhoto && (displayName?.[0] || 'A').toUpperCase()}
            </div>
            <div style={{ lineHeight: "1.3" }}>
              <div style={{ 
                fontSize: "13px", 
                fontWeight: "700", 
                color: "#0f172a"
              }}>
                {displayName}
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

      {/* Search Bar - Hidden for now, can enable if needed */}
      <div style={{
        flex: 1,
        maxWidth: "500px",
        margin: "0 32px",
        position: "relative",
        display: "none"
      }}>
        <HiSearch 
          size={20} 
          color="#94a3b8" 
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            zIndex: 2
          }}
        />
        <input
          type="text"
          placeholder="Search employees..."
          value={searchQuery}
          onChange={handleSearch}
          onFocus={() => searchQuery && setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          style={{
            width: "100%",
            padding: "10px 16px 10px 44px",
            border: "2px solid #e2e8f0",
            borderRadius: "10px",
            fontSize: "14px",
            outline: "none",
            transition: "all 0.2s ease",
            background: "#f8fafc"
          }}
          onFocusCapture={(e) => {
            e.target.style.borderColor = "#667eea";
            e.target.style.background = "#ffffff";
            e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)";
          }}
          onBlurCapture={(e) => {
            e.target.style.borderColor = "#e2e8f0";
            e.target.style.background = "#f8fafc";
            e.target.style.boxShadow = "none";
          }}
        />
        
        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "white",
            border: "2px solid #e2e8f0",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)",
            maxHeight: "400px",
            overflowY: "auto",
            zIndex: 1000
          }}>
            {searchResults.map((employee, index) => (
              <div
                key={employee.id}
                onClick={() => handleSelectEmployee(employee)}
                style={{
                  padding: "12px 16px",
                  borderBottom: index < searchResults.length - 1 ? "1px solid #f1f5f9" : "none",
                  cursor: "pointer",
                  transition: "background 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "white";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: employee.photo 
                      ? `url(${employee.photo})`
                      : employee.role === 'Admin'
                        ? "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
                        : employee.role === 'HR'
                          ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                          : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "700",
                    fontSize: "14px"
                  }}>
                    {!employee.photo && employee.name[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
                      {employee.name}
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                      {employee.role} • {employee.department}
                    </div>
                  </div>
                  <div style={{
                    fontSize: "11px",
                    fontWeight: "600",
                    padding: "4px 10px",
                    borderRadius: "8px",
                    background: employee.role === 'Admin'
                      ? "#f5f3ff"
                      : employee.role === 'HR'
                        ? "#f0fdf4"
                        : "#eff6ff",
                    color: employee.role === 'Admin'
                      ? "#8b5cf6"
                      : employee.role === 'HR'
                        ? "#10b981"
                        : "#3b82f6"
                  }}>
                    {employee.email}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* No Results */}
        {showResults && searchQuery && searchResults.length === 0 && (
          <div style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "white",
            border: "2px solid #e2e8f0",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)",
            padding: "20px",
            textAlign: "center",
            color: "#64748b",
            fontSize: "14px",
            zIndex: 1000
          }}>
            No employees found for "{searchQuery}"
          </div>
        )}
      </div>

      {/* Right Side - User Info & Actions */}
      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        gap: "14px" 
      }}>

        {/* User Profile */}
        <div 
          onClick={() => navigate('/profile')}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "8px 16px",
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            cursor: "pointer",
            transition: "all 200ms ease-in-out",
            position: "relative"
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(15, 23, 42, 0.1)";
            e.currentTarget.style.borderColor = "#cbd5e1";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(15, 23, 42, 0.04)";
            e.currentTarget.style.borderColor = "#e2e8f0";
          }}
        >
          <div style={{
            width: "44px",
            height: "44px",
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
            fontSize: "16px",
            boxShadow: "0 3px 10px rgba(30, 64, 175, 0.25)",
            border: displayPhoto ? "2px solid #e2e8f0" : "none",
            position: "relative"
          }}>
            {!displayPhoto && (displayName?.[0] || 'A').toUpperCase()}
          </div>
          <div style={{ lineHeight: "1.4" }}>
            <div style={{ 
              fontSize: "14px", 
              fontWeight: "700", 
              color: "#0f172a",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}>
              {displayName}
            </div>
            <div style={{ 
              fontSize: "12px", 
              color: "#64748b",
              fontWeight: "600"
            }}>
              {displayRole}
              <span style={{
                marginLeft: "6px",
                padding: "2px 6px",
                background: currentUser?.role === 'Admin'
                  ? "#f5f3ff"
                  : currentUser?.role === 'HR'
                    ? "#f0fdf4"
                    : "#eff6ff",
                color: currentUser?.role === 'Admin'
                  ? "#8b5cf6"
                  : currentUser?.role === 'HR'
                    ? "#10b981"
                    : "#3b82f6",
                borderRadius: "6px",
                fontSize: "10px",
                fontWeight: "700"
              }}>●</span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
            color: "#fff",
            border: "none",
            padding: "12px 20px",
            borderRadius: "10px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(220, 38, 38, 0.25)",
            transition: "all 200ms ease-in-out"
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(220, 38, 38, 0.35)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(220, 38, 38, 0.25)";
          }}
        >
          <HiLogout size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
