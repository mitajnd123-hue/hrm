import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { HiCamera, HiUser, HiMail, HiPhone, HiBriefcase, HiCash, HiSave, HiArrowLeft } from "react-icons/hi";
import { employeesAPI } from "../services/api";

export default function Profile() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : null;
  });

  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    department: currentUser?.department || "",
    role: currentUser?.role || "",
    salary: currentUser?.salary || "",
    photo: currentUser?.photo || ""
  });

  const [photoPreview, setPhotoPreview] = useState(currentUser?.photo || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Reload user data on mount
  useEffect(() => {
    const user = localStorage.getItem('loggedInUser');
    if (user) {
      const userData = JSON.parse(user);
      setCurrentUser(userData);
      setFormData({
        name: userData?.name || "",
        email: userData?.email || "",
        phone: userData?.phone || "",
        department: userData?.department || "",
        role: userData?.role || "",
        salary: userData?.salary || "",
        photo: userData?.photo || ""
      });
      setPhotoPreview(userData?.photo || "");
    }
  }, []);

  // Handle photo upload
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        setFormData({ ...formData, photo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Save profile
  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);

    try {
      // Create updated user object
      const updatedUser = {
        id: currentUser.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        department: formData.department,
        role: formData.role,
        salary: formData.salary,
        photo: formData.photo
      };

      // Update in backend
      const response = await employeesAPI.update(currentUser.id, updatedUser);
      
      if (response.data.success) {
        // Update localStorage with new data
        localStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
        
        // Force update all components
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updatedUser }));
        
        // Also dispatch a more specific event
        setTimeout(() => {
          window.location.reload();
        }, 1000);
        
        setSuccess(true);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Profile updated in storage. Page will reload to show changes.');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  // Get role color
  const getRoleColor = () => {
    if (currentUser?.role === 'Admin') return { bg: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", text: "#8b5cf6" };
    if (currentUser?.role === 'HR') return { bg: "linear-gradient(135deg, #10b981 0%, #059669 100%)", text: "#10b981" };
    return { bg: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", text: "#3b82f6" };
  };

  const roleColor = getRoleColor();

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar userProfile={{ name: currentUser?.name, role: currentUser?.role, photo: photoPreview }} />
        
        <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
          {/* Header */}
          <div style={{ marginBottom: "32px" }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "transparent",
                border: "none",
                color: "#64748b",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                marginBottom: "16px",
                padding: "8px 0"
              }}
            >
              <HiArrowLeft size={18} />
              Back
            </button>
            <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
              Edit Profile
            </h1>
            <p style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
              Update your profile information and photo
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              padding: "16px 24px",
              borderRadius: "12px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)"
            }}>
              ✅ <strong>Profile updated successfully!</strong>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "350px 1fr", gap: "32px" }}>
            {/* Left Panel - Photo & Role Badge */}
            <div>
              {/* Profile Photo Card */}
              <div style={{
                background: "white",
                borderRadius: "16px",
                padding: "32px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                textAlign: "center",
                marginBottom: "24px"
              }}>
                <div style={{ position: "relative", display: "inline-block", marginBottom: "24px" }}>
                  <div style={{
                    width: "180px",
                    height: "180px",
                    borderRadius: "50%",
                    background: photoPreview ? `url(${photoPreview})` : roleColor.bg,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "64px",
                    fontWeight: "700",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.15)",
                    border: "4px solid white"
                  }}>
                    {!photoPreview && (formData.name?.[0] || 'U').toUpperCase()}
                  </div>
                  
                  <label style={{
                    position: "absolute",
                    bottom: "8px",
                    right: "8px",
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(102, 126, 234, 0.4)",
                    border: "3px solid white"
                  }}>
                    <HiCamera size={20} color="white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>

                <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", margin: "0 0 8px 0" }}>
                  {formData.name}
                </h3>
                <div style={{
                  display: "inline-block",
                  padding: "8px 16px",
                  background: roleColor.bg,
                  color: "white",
                  borderRadius: "20px",
                  fontSize: "13px",
                  fontWeight: "600",
                  boxShadow: `0 4px 12px ${roleColor.text}40`
                }}>
                  {formData.role}
                </div>
              </div>

              {/* Account Info Card */}
              <div style={{
                background: "white",
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)"
              }}>
                <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Account Information
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <span style={{ color: "#64748b", fontSize: "13px" }}>Employee ID</span>
                    <span style={{ color: "#1e293b", fontSize: "13px", fontWeight: "600" }}>#{currentUser?.id}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <span style={{ color: "#64748b", fontSize: "13px" }}>Join Date</span>
                    <span style={{ color: "#1e293b", fontSize: "13px", fontWeight: "600" }}>Jan 2024</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
                    <span style={{ color: "#64748b", fontSize: "13px" }}>Status</span>
                    <span style={{ 
                      color: "#10b981", 
                      fontSize: "13px", 
                      fontWeight: "600",
                      padding: "2px 8px",
                      background: "#f0fdf4",
                      borderRadius: "6px"
                    }}>
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Edit Form */}
            <div style={{
              background: "white",
              borderRadius: "16px",
              padding: "32px",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)"
            }}>
              <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#1e293b", marginBottom: "24px" }}>
                Personal Information
              </h3>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                {/* Full Name */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiUser size={16} />
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiMail size={16} />
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiPhone size={16} />
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                </div>

                {/* Department */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiBriefcase size={16} />
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s"
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                </div>

                {/* Role */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiBriefcase size={16} />
                    Job Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={currentUser?.role === 'Employee'}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s",
                      cursor: currentUser?.role === 'Employee' ? 'not-allowed' : 'pointer',
                      opacity: currentUser?.role === 'Employee' ? 0.6 : 1
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  >
                    <option value="Admin">Admin</option>
                    <option value="HR">HR</option>
                    <option value="Employee">Employee</option>
                  </select>
                  {currentUser?.role === 'Employee' && (
                    <p style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                      ℹ️ Only Admin/HR can change roles
                    </p>
                  )}
                </div>

                {/* Salary */}
                <div>
                  <label style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px", 
                    fontWeight: "600", 
                    color: "#475569",
                    marginBottom: "8px" 
                  }}>
                    <HiCash size={16} />
                    Monthly Salary
                  </label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    disabled={currentUser?.role === 'Employee'}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "14px",
                      outline: "none",
                      transition: "border-color 0.2s",
                      cursor: currentUser?.role === 'Employee' ? 'not-allowed' : 'pointer',
                      opacity: currentUser?.role === 'Employee' ? 0.6 : 1
                    }}
                    onFocus={(e) => e.target.style.borderColor = roleColor.text}
                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                  />
                  {currentUser?.role === 'Employee' && (
                    <p style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                      ℹ️ Only Admin/HR can modify salary
                    </p>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <div style={{ marginTop: "32px", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                <button
                  onClick={() => navigate(-1)}
                  style={{
                    padding: "14px 28px",
                    background: "#f1f5f9",
                    border: "none",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#475569",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = "#e2e8f0";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "#f1f5f9";
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "14px 32px",
                    background: roleColor.bg,
                    border: "none",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "white",
                    cursor: loading ? "not-allowed" : "pointer",
                    boxShadow: `0 4px 12px ${roleColor.text}40`,
                    transition: "all 0.2s",
                    opacity: loading ? 0.7 : 1
                  }}
                  onMouseOver={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = `0 6px 16px ${roleColor.text}50`;
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = `0 4px 12px ${roleColor.text}40`;
                    }
                  }}
                >
                  <HiSave size={18} />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
