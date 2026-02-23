import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { 
  HiHome, 
  HiUsers, 
  HiClipboardList, 
  HiCalendar, 
  HiCash, 
  HiChartBar,
  HiCog,
  HiLogout,
  HiChevronLeft,
  HiChevronRight,
  HiShieldCheck,
  HiOfficeBuilding,
  HiTrendingUp,
  HiCreditCard,
  HiQuestionMarkCircle,
  HiViewGrid,
  HiUser,
  HiChevronDown,
  HiInbox,
  HiExclamationCircle,
  HiBell,
  HiArchive
} from "react-icons/hi";

export default function DynamicSidebar() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee', name: 'User', photo: '' };
  });
  
  const [collapsed] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({});

  // Listen for localStorage changes and profile updates
  useEffect(() => {
    const handleStorageChange = () => {
      const user = localStorage.getItem('loggedInUser');
      if (user) {
        setCurrentUser(JSON.parse(user));
      }
    };

    // Listen for custom profile update event
    window.addEventListener('profileUpdated', handleStorageChange);
    
    // Also check on mount and when component becomes visible
    handleStorageChange();

    return () => {
      window.removeEventListener('profileUpdated', handleStorageChange);
    };
  }, []);

  // 🎯 DYNAMIC MENU ITEMS BASED ON ROLE
  const getMenuItems = () => {
    const role = currentUser.role;

    // 1️⃣ ADMIN: Full access to everything
    if (role === 'Admin') {
      return [
        { path: "/dashboard", icon: <HiHome />, label: "Home", permission: true },
        { path: "/employees", icon: <HiUsers />, label: "Employees", permission: true },
        { path: "/organization", icon: <HiOfficeBuilding />, label: "Organization", permission: true },
        { path: "/attendance", icon: <HiClipboardList />, label: "Attendance", permission: true },
        { path: "/leave", icon: <HiCalendar />, label: "Leave Management", permission: true },
        { path: "/salary", icon: <HiCash />, label: "Payroll & Salary", permission: true },
        { path: "/analytics", icon: <HiChartBar />, label: "Analytics", permission: true },
        { path: "/expenses", icon: <HiCreditCard />, label: "Expenses & Travel", permission: true },
        { path: "/helpdesk", icon: <HiQuestionMarkCircle />, label: "Helpdesk", permission: true },
        { path: "/apps", icon: <HiViewGrid />, label: "Apps", permission: true },
        { path: "/settings", icon: <HiCog />, label: "System Settings", permission: true },
      ];
    }
    
    // 2️⃣ HR: Employee management, payroll, attendance
    else if (role === 'HR') {
      return [
        { path: "/dashboard", icon: <HiHome />, label: "Home", permission: true },
        { path: "/employees", icon: <HiUsers />, label: "Employees", permission: true },
        { path: "/organization", icon: <HiOfficeBuilding />, label: "Organization", permission: true },
        { path: "/attendance", icon: <HiClipboardList />, label: "Attendance", permission: true },
        { path: "/leave", icon: <HiCalendar />, label: "Leave Approval", permission: true },
        { path: "/salary", icon: <HiCash />, label: "Payroll", permission: true },
        { path: "/analytics", icon: <HiChartBar />, label: "HR Reports", permission: true },
        { path: "/expenses", icon: <HiCreditCard />, label: "Expenses & Travel", permission: true },
        { path: "/helpdesk", icon: <HiQuestionMarkCircle />, label: "Helpdesk", permission: true },
        { path: "/apps", icon: <HiViewGrid />, label: "Apps", permission: true },
      ];
    }
    
    // 3️⃣ EMPLOYEE: View own data only
    else {
      return [
        { path: "/dashboard", icon: <HiHome />, label: "Home", permission: true },
        { path: "/organization", icon: <HiOfficeBuilding />, label: "Org", permission: true },
        { 
          label: "ME", 
          icon: <HiUser />, 
          children: [
            { path: "/attendance", icon: <HiClipboardList />, label: "Attendance" },
            { path: "/leave", icon: <HiCalendar />, label: "Leaves" },
            { path: "/performance", icon: <HiTrendingUp />, label: "Performance" },
            { path: "/expenses", icon: <HiCreditCard />, label: "Expenses & Travel" },
            { path: "/helpdesk", icon: <HiQuestionMarkCircle />, label: "Helpdesk" },
            { path: "/apps", icon: <HiViewGrid />, label: "Apps" },
          ]
        },
        { path: "/salary", icon: <HiCash />, label: "Salary", permission: true },
      ];
    }
  };

  // Get menu items based on role
  const menuItems = getMenuItems();

  // 📬 INBOX SECTION - Available for all roles
  const inboxItems = [
    { path: "/inbox/action", icon: <HiExclamationCircle />, label: "Take Action" },
    { path: "/inbox/notifications", icon: <HiBell />, label: "Notifications" },
    { path: "/inbox/archive", icon: <HiArchive />, label: "Archive" },
  ];

  const handleLogout = () => {
    localStorage.removeItem('isLogin');
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('authToken');
    navigate('/login');
  };

  return (
    <div style={{
      width: collapsed ? "80px" : "280px",
      background: "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)",
      color: "white",
      display: "flex",
      flexDirection: "column",
      transition: "width 0.3s ease",
      position: "relative",
      boxShadow: "4px 0 10px rgba(0,0,0,0.1)"
    }}>
     

      {/* Logo Section */}
      <div style={{
        padding: collapsed ? "20px 10px" : "24px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.1)"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          justifyContent: collapsed ? "center" : "flex-start"
        }}>
          <div style={{
            width: "40px",
            height: "40px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "20px"
          }}>
            🏢
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontWeight: "700", fontSize: "16px" }}>HRM System</div>
              <div style={{ fontSize: "11px", opacity: 0.7 }}>v2.0</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav style={{
        flex: 1,
        padding: collapsed ? "20px 8px" : "20px 12px",
        overflowY: "auto"
      }}>
        {menuItems.map((item, index) => {
          if (item.children) {
            return (
              <div key={index}>
                <button
                  onClick={() => setExpandedMenus(prev => ({ ...prev, [item.label]: !prev[item.label] }))}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: collapsed ? "0" : "14px",
                    padding: collapsed ? "14px 0" : "14px 16px",
                    marginBottom: "8px",
                    borderRadius: "10px",
                    background: "transparent",
                    border: "none",
                    color: "rgba(255,255,255,0.7)",
                    fontSize: "14px",
                    fontWeight: "500",
                    cursor: "pointer",
                    justifyContent: collapsed ? "center" : "flex-start",
                    width: "100%",
                    textAlign: collapsed ? "center" : "left",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                    e.currentTarget.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255,255,255,0.7)";
                  }}
                >
                  <span style={{ fontSize: "20px", display: "flex" }}>{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && (
                    <HiChevronDown 
                      style={{ 
                        fontSize: "16px", 
                        marginLeft: "auto",
                        transform: expandedMenus[item.label] ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: "transform 0.3s ease"
                      }} 
                    />
                  )}
                </button>
                {expandedMenus[item.label] && !collapsed && (
                  <div style={{ marginLeft: "20px" }}>
                    {item.children.map((child, childIndex) => (
                      <NavLink
                        key={childIndex}
                        to={child.path}
                        style={({ isActive }) => ({
                          display: "flex",
                          alignItems: "center",
                          gap: "14px",
                          padding: "10px 16px",
                          marginBottom: "4px",
                          borderRadius: "8px",
                          textDecoration: "none",
                          color: isActive ? "white" : "rgba(255,255,255,0.6)",
                          background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "transparent",
                          fontSize: "13px",
                          fontWeight: isActive ? "600" : "400",
                          transition: "all 0.3s ease",
                          justifyContent: "flex-start"
                        })}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.classList.contains('active')) {
                            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                            e.currentTarget.style.color = "white";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!e.currentTarget.classList.contains('active')) {
                            e.currentTarget.style.background = "transparent";
                            e.currentTarget.style.color = "rgba(255,255,255,0.6)";
                          }
                        }}
                      >
                        <span style={{ fontSize: "18px", display: "flex" }}>{child.icon}</span>
                        <span>{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          } else {
            return (
              <NavLink
                key={index}
                to={item.path}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: collapsed ? "0" : "14px",
                  padding: collapsed ? "14px 0" : "14px 16px",
                  marginBottom: "8px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  color: isActive ? "white" : "rgba(255,255,255,0.7)",
                  background: isActive ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" : "transparent",
                  fontSize: "14px",
                  fontWeight: isActive ? "600" : "500",
                  transition: "all 0.3s ease",
                  justifyContent: collapsed ? "center" : "flex-start",
                  position: "relative"
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                    e.currentTarget.style.color = "white";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255,255,255,0.7)";
                  }
                }}
              >
                <span style={{ fontSize: "20px", display: "flex" }}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          }
        })}
      </nav>

      {/* 📬 Inbox Section */}
      <div style={{
        padding: collapsed ? "16px 8px" : "16px 12px",
        borderTop: "1px solid rgba(255,255,255,0.1)"
      }}>
        {/* Inbox Header - Clickable */}
        <button
          onClick={() => setExpandedMenus(prev => ({ ...prev, 'Inbox': !prev['Inbox'] }))}
          style={{
            display: "flex",
            alignItems: "center",
            gap: collapsed ? "0" : "12px",
            padding: collapsed ? "8px 0" : "8px 8px",
            marginBottom: "8px",
            borderRadius: "8px",
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.7)",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            justifyContent: collapsed ? "center" : "flex-start",
            width: "100%",
            textAlign: collapsed ? "center" : "left",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            transition: "all 0.3s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "rgba(255,255,255,0.7)";
          }}
        >
          <HiInbox style={{ fontSize: "20px" }} />
          {!collapsed && <span>Inbox</span>}
          {!collapsed && (
            <HiChevronDown
              style={{
                fontSize: "16px",
                marginLeft: "auto",
                transform: expandedMenus['Inbox'] ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: "transform 0.3s ease"
              }}
            />
          )}
        </button>

        {/* Inbox Items - Collapsible */}
        {expandedMenus['Inbox'] && !collapsed && (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginLeft: "8px" }}>
            {inboxItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  color: isActive ? "white" : "rgba(255,255,255,0.6)",
                  background: isActive ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" : "transparent",
                  fontSize: "13px",
                  fontWeight: isActive ? "600" : "400",
                  transition: "all 0.3s ease",
                  justifyContent: "flex-start",
                  position: "relative"
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = "rgba(245, 158, 11, 0.1)";
                    e.currentTarget.style.color = "#fbbf24";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255,255,255,0.6)";
                  }
                }}
              >
                <span style={{ fontSize: "18px", display: "flex" }}>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div style={{
        padding: collapsed ? "16px 8px" : "16px 12px",
        borderTop: "1px solid rgba(255,255,255,0.1)"
      }}>
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: collapsed ? "14px 0" : "14px 16px",
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "10px",
            color: "#ef4444",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: collapsed ? "0" : "12px",
            transition: "all 0.3s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#ef4444";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
            e.currentTarget.style.color = "#ef4444";
          }}
        >
          <HiLogout style={{ fontSize: "20px" }} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}
