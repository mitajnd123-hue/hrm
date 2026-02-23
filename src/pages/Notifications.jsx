import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Notifications() {
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'Employee', name: 'User' };
  });

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Leave Request Approved",
      message: "Your annual leave request for 3 days has been approved by HR.",
      type: "success",
      time: "2 hours ago",
      read: false
    },
    {
      id: 2,
      title: "New Policy Update",
      message: "Company has updated the remote work policy. Please review the changes.",
      type: "info",
      time: "1 day ago",
      read: false
    },
    {
      id: 3,
      title: "Salary Processed",
      message: "Your monthly salary has been processed and deposited to your account.",
      type: "success",
      time: "3 days ago",
      read: true
    },
    {
      id: 4,
      title: "Meeting Reminder",
      message: "Team standup meeting scheduled for tomorrow at 10:00 AM.",
      type: "warning",
      time: "5 hours ago",
      read: false
    },
    {
      id: 5,
      title: "Document Expiry Alert",
      message: "Your ID document expires in 30 days. Please update it.",
      type: "error",
      time: "1 week ago",
      read: true
    }
  ]);

  const getTypeConfig = (type) => {
    switch (type) {
      case 'success':
        return { icon: '✅', color: '#10b981', bgColor: '#f0fdf4' };
      case 'error':
        return { icon: '❌', color: '#ef4444', bgColor: '#fef2f2' };
      case 'warning':
        return { icon: '⚠️', color: '#f59e0b', bgColor: '#fffbeb' };
      case 'info':
      default:
        return { icon: 'ℹ️', color: '#3b82f6', bgColor: '#eff6ff' };
    }
  };

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
          <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "32px"
            }}>
              <div>
                <h1 style={{
                  fontSize: "28px",
                  fontWeight: "700",
                  color: "#1e293b",
                  marginBottom: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px"
                }}>
                  🔔 Notifications
                  {unreadCount > 0 && (
                    <span style={{
                      background: "#ef4444",
                      color: "white",
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "600"
                    }}>
                      {unreadCount} New
                    </span>
                  )}
                </h1>
                <p style={{ color: "#64748b", fontSize: "16px" }}>
                  Stay updated with important announcements and updates
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  style={{
                    padding: "10px 20px",
                    background: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#2563eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#3b82f6";
                  }}
                >
                  Mark All Read
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {notifications.map((notification) => {
                const config = getTypeConfig(notification.type);
                return (
                  <div
                    key={notification.id}
                    style={{
                      background: "white",
                      padding: "20px",
                      borderRadius: "12px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                      border: "1px solid #e2e8f0",
                      borderLeft: `4px solid ${config.color}`,
                      opacity: notification.read ? 0.7 : 1,
                      position: "relative",
                      transition: "all 0.3s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    }}
                  >
                    {/* Unread Indicator */}
                    {!notification.read && (
                      <div style={{
                        position: "absolute",
                        top: "16px",
                        right: "16px",
                        width: "8px",
                        height: "8px",
                        background: "#ef4444",
                        borderRadius: "50%"
                      }} />
                    )}

                    <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                      {/* Icon */}
                      <div style={{
                        width: "48px",
                        height: "48px",
                        background: config.bgColor,
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                        flexShrink: 0
                      }}>
                        {config.icon}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1 }}>
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: "8px"
                        }}>
                          <h3 style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "#1e293b",
                            margin: 0
                          }}>
                            {notification.title}
                          </h3>
                          <span style={{
                            fontSize: "12px",
                            color: "#64748b"
                          }}>
                            {notification.time}
                          </span>
                        </div>

                        <p style={{
                          color: "#64748b",
                          fontSize: "14px",
                          margin: "0 0 16px 0",
                          lineHeight: "1.5"
                        }}>
                          {notification.message}
                        </p>

                        {/* Action Button */}
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            style={{
                              padding: "6px 16px",
                              background: config.color,
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer",
                              transition: "all 0.3s ease"
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.opacity = "0.8";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.opacity = "1";
                            }}
                          >
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {notifications.length === 0 && (
              <div style={{
                textAlign: "center",
                padding: "80px 20px",
                color: "#64748b"
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔔</div>
                <h3 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "8px" }}>
                  No Notifications
                </h3>
                <p>You'll receive notifications here when there are updates.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}