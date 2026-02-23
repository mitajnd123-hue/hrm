import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function Attendance() {
  // Get current logged-in user for role-based access
  const [currentUser] = useState(() => {
    const user = localStorage.getItem('loggedInUser');
    return user ? JSON.parse(user) : { role: 'HR Admin', name: 'Admin', id: 'admin1' };
  });

  const [employees, setEmployees] = useState(() => {
    const savedEmployees = localStorage.getItem('employees');
    return savedEmployees ? JSON.parse(savedEmployees) : [];
  });

  const [attendanceRecords, setAttendanceRecords] = useState(() => {
    const savedAttendance = localStorage.getItem('attendanceRecords');
    return savedAttendance ? JSON.parse(savedAttendance) : [];
  });

  // Smart Attendance Settings
  const [officeLocation, setOfficeLocation] = useState({
    latitude: 19.0760, // Mumbai default
    longitude: 72.8777,
    radius: 500 // meters
  });

  const [attendanceSettings, setAttendanceSettings] = useState({
    checkInStart: "08:00",
    checkInEnd: "10:00",
    checkOutStart: "17:00",
    checkOutEnd: "20:00",
    lateThreshold: "09:30", // Late after 9:30 AM
    halfDayThreshold: "12:00", // Half day if check-in after 12 PM
    locationRequired: true
  });

  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [locationChecking, setLocationChecking] = useState(false);

  // Save attendance to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  const [showMarkAttendance, setShowMarkAttendance] = useState(false);
  const [showSelfCheckIn, setShowSelfCheckIn] = useState(false);
  const [showSmartCheckIn, setShowSmartCheckIn] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkAttendance, setBulkAttendance] = useState({});
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  // Get user's current location
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }

      setLocationChecking(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          setCurrentLocation(location);
          setLocationChecking(false);
          resolve(location);
        },
        (error) => {
          setLocationChecking(false);
          let errorMessage = "Unable to get location";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location permission denied";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information unavailable";
              break;
            case error.TIMEOUT:
              errorMessage = "Location request timed out";
              break;
          }
          setLocationError(errorMessage);
          reject(new Error(errorMessage));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  // Check if user is within office radius
  const isWithinOfficeRadius = (userLat, userLon) => {
    const distance = calculateDistance(
      officeLocation.latitude,
      officeLocation.longitude,
      userLat,
      userLon
    );
    return {
      isWithin: distance <= officeLocation.radius,
      distance: Math.round(distance)
    };
  };

  // Determine attendance status based on check-in time
  const determineStatus = (checkInTime) => {
    const [hours, minutes] = checkInTime.split(':').map(Number);
    const checkInMinutes = hours * 60 + minutes;
    
    const [lateHours, lateMinutes] = attendanceSettings.lateThreshold.split(':').map(Number);
    const lateThresholdMinutes = lateHours * 60 + lateMinutes;
    
    const [halfDayHours, halfDayMinutes] = attendanceSettings.halfDayThreshold.split(':').map(Number);
    const halfDayThresholdMinutes = halfDayHours * 60 + halfDayMinutes;
    
    if (checkInMinutes > halfDayThresholdMinutes) {
      return { status: "Half Day", flag: "Late Check-in" };
    } else if (checkInMinutes > lateThresholdMinutes) {
      return { status: "Present", flag: "Late" };
    } else {
      return { status: "Present", flag: "On Time" };
    }
  };

  // Smart Check-in with Location + Time Logic
  const handleSmartCheckIn = async () => {
    if (!selectedEmployee) {
      alert("Please select an employee");
      return;
    }

    try {
      // Get current location
      const location = await getCurrentLocation();
      
      // Check location if required
      if (attendanceSettings.locationRequired) {
        const { isWithin, distance } = isWithinOfficeRadius(location.latitude, location.longitude);
        
        if (!isWithin) {
          alert(`❌ Location Check Failed!\n\nYou are ${distance}m away from office.\nRequired: Within ${officeLocation.radius}m\n\nPlease move closer to office location.`);
          return;
        }
      }

      const emp = employees.find(e => e.id === selectedEmployee);
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date();
      const timeString = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
      const displayTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      
      const existingRecord = attendanceRecords.find(r => 
        r.employeeId === selectedEmployee && r.date === today
      );

      if (existingRecord && existingRecord.checkOut !== "-") {
        alert("✅ Already checked out for today!");
        return;
      }

      if (existingRecord) {
        // Check-out
        const checkOutTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        setAttendanceRecords(attendanceRecords.map(record =>
          record.id === existingRecord.id 
            ? { 
                ...record, 
                checkOut: checkOutTime,
                checkOutLocation: `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`,
                checkOutDistance: attendanceSettings.locationRequired ? 
                  isWithinOfficeRadius(location.latitude, location.longitude).distance : null
              } 
            : record
        ));
        alert(`✅ Check-out Successful!\n\nEmployee: ${emp.name}\nTime: ${checkOutTime}\nLocation: Verified ✓\n\nHave a great day!`);
      } else {
        // Check-in
        const { status, flag } = determineStatus(timeString);
        const { distance } = isWithinOfficeRadius(location.latitude, location.longitude);
        
        const newRecord = {
          id: Date.now(),
          employeeId: selectedEmployee,
          employeeName: emp.name,
          date: today,
          status: status,
          checkIn: displayTime,
          checkOut: "-",
          checkInLocation: `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`,
          checkInDistance: attendanceSettings.locationRequired ? distance : null,
          flag: flag,
          locationVerified: attendanceSettings.locationRequired
        };
        setAttendanceRecords([...attendanceRecords, newRecord]);
        
        const flagEmoji = flag === "On Time" ? "✅" : flag === "Late" ? "⚠️" : "🔴";
        alert(`${flagEmoji} Check-in Successful!\n\nEmployee: ${emp.name}\nTime: ${displayTime}\nStatus: ${flag}\nLocation: Verified ✓\nDistance from office: ${distance}m\n\nWelcome!`);
      }
      
      setShowSmartCheckIn(false);
      setSelectedEmployee(null);
    } catch (error) {
      alert(`❌ Check-in Failed!\n\n${error.message}\n\nPlease enable location services and try again.`);
    }
  };

  // Filter records
  const filteredRecords = attendanceRecords.filter(record => {
    const matchesSearch = record.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "All" || record.status === filterStatus;
    const matchesDate = record.date === selectedDate;
    
    // Employee can only see their own attendance
    if (currentUser.role === 'Employee') {
      return matchesSearch && matchesStatus && matchesDate && record.employeeId === currentUser.id;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate stats for selected date
  const totalPresent = attendanceRecords.filter(r => r.date === selectedDate && r.status === "Present").length;
  const totalAbsent = attendanceRecords.filter(r => r.date === selectedDate && r.status === "Absent").length;
  const totalHalfDay = attendanceRecords.filter(r => r.date === selectedDate && r.status === "Half Day").length;
  const totalOnLeave = attendanceRecords.filter(r => r.date === selectedDate && r.status === "Leave").length;

  const handleMarkAttendance = () => {
    const markedEmployees = Object.keys(bulkAttendance).filter(empId => bulkAttendance[empId]);
    
    if (markedEmployees.length === 0) {
      alert("Please select at least one employee to mark attendance");
      return;
    }

    const newRecords = markedEmployees.map(empId => {
      const emp = employees.find(e => e.id === parseInt(empId));
      const existingRecord = attendanceRecords.find(r => 
        r.employeeId === parseInt(empId) && r.date === selectedDate
      );

      if (existingRecord) {
        return null; // Skip if already marked
      }

      return {
        id: attendanceRecords.length + parseInt(empId) + Math.random(),
        employeeId: parseInt(empId),
        employeeName: emp.name,
        date: selectedDate,
        status: bulkAttendance[empId].status,
        checkIn: bulkAttendance[empId].checkIn || "09:00 AM",
        checkOut: bulkAttendance[empId].checkOut || "06:00 PM"
      };
    }).filter(r => r !== null);

    setAttendanceRecords([...attendanceRecords, ...newRecords]);
    setBulkAttendance({});
    setShowMarkAttendance(false);
    alert(`Attendance marked for ${newRecords.length} employee(s)`);
  };

  const handleUpdateAttendance = (recordId, field, value) => {
    setAttendanceRecords(attendanceRecords.map(record =>
      record.id === recordId ? { ...record, [field]: value } : record
    ));
  };

  const handleDeleteAttendance = (recordId) => {
    if (window.confirm("Are you sure you want to delete this attendance record?")) {
      setAttendanceRecords(attendanceRecords.filter(r => r.id !== recordId));
      alert("Attendance record deleted");
    }
  };

  const handleBulkStatusChange = (empId, status) => {
    setBulkAttendance({
      ...bulkAttendance,
      [empId]: {
        status,
        checkIn: status === "Present" || status === "Half Day" ? "09:00 AM" : "-",
        checkOut: status === "Present" ? "06:00 PM" : status === "Half Day" ? "01:00 PM" : "-"
      }
    });
  };

  const handleSelfCheckIn = (employeeId) => {
    const emp = employees.find(e => e.id === employeeId);
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    const existingRecord = attendanceRecords.find(r => 
      r.employeeId === employeeId && r.date === today
    );

    if (existingRecord) {
      // Check-out
      setAttendanceRecords(attendanceRecords.map(record =>
        record.id === existingRecord.id 
          ? { ...record, checkOut: currentTime } 
          : record
      ));
      alert(`Check-out successful! ${emp.name} - ${currentTime}`);
    } else {
      // Check-in
      const newRecord = {
        id: Date.now(),
        employeeId: employeeId,
        employeeName: emp.name,
        date: today,
        status: "Present",
        checkIn: currentTime,
        checkOut: "-"
      };
      setAttendanceRecords([...attendanceRecords, newRecord]);
      alert(`Check-in successful! Welcome ${emp.name} - ${currentTime}`);
    }
  };

  const getStatusStyle = (status) => {
    const baseStyle = {
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "600",
      display: "inline-block"
    };
    
    if (status === "Present") {
      return { ...baseStyle, background: "#d1fae5", color: "#065f46" };
    } else if (status === "Absent") {
      return { ...baseStyle, background: "#fee2e2", color: "#991b1b" };
    } else if (status === "Half Day") {
      return { ...baseStyle, background: "#fed7aa", color: "#92400e" };
    } else if (status === "Leave") {
      return { ...baseStyle, background: "#dbeafe", color: "#1e40af" };
    } else {
      return { ...baseStyle, background: "#e5e7eb", color: "#374151" };
    }
  };

  const unmarkedEmployees = employees.filter(emp => 
    !attendanceRecords.some(record => 
      record.employeeId === emp.id && record.date === selectedDate
    )
  );

  // Get present employees for selected date
  const presentEmployees = attendanceRecords.filter(r => 
    r.date === selectedDate && (r.status === "Present" || r.status === "Half Day")
  );

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f1f5f9" }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Navbar />

        <div style={{ padding: "30px", overflow: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
            <div>
              <h2 style={{ margin: "0 0 8px 0", color: "#1e293b", fontSize: "28px", fontWeight: "700" }}>
                Attendance Management
              </h2>
              <p style={{ color: "#64748b", margin: 0 }}>
                Track and manage employee attendance records
              </p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button 
                onClick={() => setShowSmartCheckIn(true)}
                style={{
                  background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  border: "none",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)"
                }}
              >
                <span style={{ fontSize: "18px" }}>📍</span>
                Smart Check-In
              </button>
              <button 
                onClick={() => setShowSelfCheckIn(true)}
                style={{
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}
              >
                <span style={{ fontSize: "18px" }}>👤</span>
                Self Check-In/Out
              </button>
              <button 
                onClick={() => setShowMarkAttendance(true)}
                disabled={unmarkedEmployees.length === 0}
                style={{
                  background: unmarkedEmployees.length === 0 ? "#94a3b8" : "#3b82f6",
                  color: "white",
                  border: "none",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  cursor: unmarkedEmployees.length === 0 ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}
              >
                <span style={{ fontSize: "18px" }}>✓</span>
                Manual Mark
              </button>
              <button 
                onClick={() => setShowSettings(true)}
                style={{
                  background: "#64748b",
                  color: "white",
                  border: "none",
                  padding: "12px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                ⚙️
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "30px" }}>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#d1fae5" }}>✓</div>
              <div>
                <p style={statLabel}>Present</p>
                <h3 style={{ ...statValue, color: "#10b981" }}>{totalPresent}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#fee2e2" }}>✗</div>
              <div>
                <p style={statLabel}>Absent</p>
                <h3 style={{ ...statValue, color: "#ef4444" }}>{totalAbsent}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#fed7aa" }}>◐</div>
              <div>
                <p style={statLabel}>Half Day</p>
                <h3 style={{ ...statValue, color: "#f59e0b" }}>{totalHalfDay}</h3>
              </div>
            </div>
            <div style={statCard}>
              <div style={{ ...statIcon, background: "#dbeafe" }}>📅</div>
              <div>
                <p style={statLabel}>On Leave</p>
                <h3 style={{ ...statValue, color: "#3b82f6" }}>{totalOnLeave}</h3>
              </div>
            </div>
          </div>

          {/* Present Employees List */}
          {presentEmployees.length > 0 && (
            <div style={{ 
              background: "white", 
              padding: "20px", 
              borderRadius: "12px", 
              marginBottom: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
                <div style={{ 
                  width: "8px", 
                  height: "8px", 
                  borderRadius: "50%", 
                  background: "#10b981",
                  animation: "pulse 2s ease-in-out infinite"
                }}></div>
                <h3 style={{ margin: 0, color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>
                  Active Employees Today ({presentEmployees.length})
                </h3>
              </div>
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", 
                gap: "12px" 
              }}>
                {presentEmployees.map((record) => (
                  <div 
                    key={record.id}
                    style={{
                      padding: "12px 16px",
                      background: "#f0fdf4",
                      border: "2px solid #bbf7d0",
                      borderRadius: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <div>
                      <p style={{ 
                        margin: 0, 
                        color: "#1e293b", 
                        fontWeight: "600", 
                        fontSize: "14px" 
                      }}>
                        {record.employeeName}
                      </p>
                      <p style={{ 
                        margin: "4px 0 0 0", 
                        color: "#059669", 
                        fontSize: "12px",
                        fontWeight: "600"
                      }}>
                        ✓ {record.status} • {record.checkIn}
                      </p>
                    </div>
                    <div style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: record.status === "Present" ? "#10b981" : "#f59e0b"
                    }}></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filters */}
          <div style={{ 
            background: "white", 
            padding: "20px", 
            borderRadius: "12px", 
            marginBottom: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            alignItems: "center"
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  padding: "10px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px"
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px", flex: 1, minWidth: "250px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Search Employee</label>
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: "10px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px"
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "10px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                <option value="All">All Status</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Leave">Leave</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div style={{ background: "white", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                  <th style={thStyle}>Employee Name</th>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Flag</th>
                  <th style={thStyle}>Check In</th>
                  <th style={thStyle}>Check Out</th>
                  <th style={thStyle}>Location</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => {
                    return (
                      <tr key={record.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ ...tdStyle, fontWeight: "600", color: "#1e293b" }}>{record.employeeName}</td>
                        <td style={tdStyle}>{new Date(record.date).toLocaleDateString('en-IN')}</td>
                        <td style={tdStyle}>
                          <select
                            value={record.status}
                            onChange={(e) => handleUpdateAttendance(record.id, 'status', e.target.value)}
                            style={{
                              ...getStatusStyle(record.status),
                              border: "none",
                              cursor: "pointer"
                            }}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Half Day">Half Day</option>
                            <option value="Leave">Leave</option>
                          </select>
                        </td>
                        <td style={tdStyle}>
                          {record.flag ? (
                            <span style={{
                              padding: "4px 10px",
                              borderRadius: "12px",
                              fontSize: "11px",
                              fontWeight: "600",
                              background: record.flag === "On Time" ? "#d1fae5" : record.flag === "Late" ? "#fed7aa" : "#fee2e2",
                              color: record.flag === "On Time" ? "#065f46" : record.flag === "Late" ? "#92400e" : "#991b1b"
                            }}>
                              {record.flag === "On Time" ? "✓ On Time" : record.flag === "Late" ? "⚠ Late" : "🔴 Very Late"}
                            </span>
                          ) : "-"}
                        </td>
                        <td style={tdStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <input
                              type="text"
                              value={record.checkIn}
                              onChange={(e) => handleUpdateAttendance(record.id, 'checkIn', e.target.value)}
                              style={{
                                border: "1px solid #e2e8f0",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                width: "80px",
                                fontSize: "13px"
                              }}
                            />
                            {record.locationVerified && (
                              <span title={`Location: ${record.checkInLocation}\nDistance: ${record.checkInDistance}m`} style={{ fontSize: "16px", cursor: "help" }}>
                                📍
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <input
                              type="text"
                              value={record.checkOut}
                              onChange={(e) => handleUpdateAttendance(record.id, 'checkOut', e.target.value)}
                              style={{
                                border: "1px solid #e2e8f0",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                width: "80px",
                                fontSize: "13px"
                              }}
                            />
                            {record.checkOutLocation && (
                              <span title={`Location: ${record.checkOutLocation}\nDistance: ${record.checkOutDistance}m`} style={{ fontSize: "16px", cursor: "help" }}>
                                📍
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          {record.checkInDistance !== null && record.checkInDistance !== undefined ? (
                            <span style={{ fontSize: "12px", color: "#64748b" }}>
                              {record.checkInDistance}m
                            </span>
                          ) : "-"}
                        </td>
                        <td style={tdStyle}>
                          <button
                            onClick={() => handleDeleteAttendance(record.id)}
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600"
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" style={{ ...tdStyle, textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                      No attendance records found for {new Date(selectedDate).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Self Check-In Modal */}
      {showSelfCheckIn && (
        <div style={modalOverlay} onClick={() => setShowSelfCheckIn(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                Self Attendance Check-In/Out
              </h3>
              <button 
                onClick={() => setShowSelfCheckIn(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#64748b"
                }}
              >
                ×
              </button>
            </div>
            <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
              Select your name to automatically check-in or check-out
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "400px", overflow: "auto" }}>
              {employees.map((employee) => {
                const today = new Date().toISOString().split('T')[0];
                const todayRecord = attendanceRecords.find(r => 
                  r.employeeId === employee.id && r.date === today
                );
                const hasCheckedIn = todayRecord !== undefined;
                const hasCheckedOut = todayRecord && todayRecord.checkOut !== "-";
                
                return (
                  <button
                    key={employee.id}
                    onClick={() => {
                      handleSelfCheckIn(employee.id);
                      setShowSelfCheckIn(false);
                    }}
                    disabled={hasCheckedOut}
                    style={{
                      padding: "16px",
                      background: hasCheckedOut ? "#f1f5f9" : hasCheckedIn ? "#fef3c7" : "white",
                      border: hasCheckedOut ? "2px solid #e5e7eb" : hasCheckedIn ? "2px solid #fbbf24" : "2px solid #e2e8f0",
                      borderRadius: "8px",
                      cursor: hasCheckedOut ? "not-allowed" : "pointer",
                      textAlign: "left",
                      transition: "all 0.2s"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <p style={{ 
                          margin: 0, 
                          color: hasCheckedOut ? "#94a3b8" : "#1e293b", 
                          fontWeight: "600", 
                          fontSize: "15px" 
                        }}>
                          {employee.name}
                        </p>
                        <p style={{ 
                          margin: "4px 0 0 0", 
                          color: "#64748b", 
                          fontSize: "13px" 
                        }}>
                          {employee.role} - {employee.department}
                        </p>
                        {hasCheckedIn && (
                          <p style={{ 
                            margin: "6px 0 0 0", 
                            color: hasCheckedOut ? "#10b981" : "#f59e0b", 
                            fontSize: "12px",
                            fontWeight: "600"
                          }}>
                            {hasCheckedOut 
                              ? `✓ Completed: ${todayRecord.checkIn} - ${todayRecord.checkOut}`
                              : `⏱ Checked In: ${todayRecord.checkIn}`
                            }
                          </p>
                        )}
                      </div>
                      <div style={{
                        padding: "8px 16px",
                        background: hasCheckedOut ? "#10b981" : hasCheckedIn ? "#f59e0b" : "#3b82f6",
                        color: "white",
                        borderRadius: "6px",
                        fontSize: "13px",
                        fontWeight: "600"
                      }}>
                        {hasCheckedOut ? "Done" : hasCheckedIn ? "Check-Out" : "Check-In"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <button 
              onClick={() => setShowSelfCheckIn(false)}
              style={{
                width: "100%",
                background: "#e5e7eb",
                color: "#374151",
                border: "none",
                padding: "12px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                marginTop: "20px"
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Mark Attendance Modal */}
      {showMarkAttendance && (
        <div style={modalOverlay} onClick={() => setShowMarkAttendance(false)}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                Mark Attendance - {new Date(selectedDate).toLocaleDateString('en-IN')}
              </h3>
              <button 
                onClick={() => setShowMarkAttendance(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#64748b"
                }}
              >
                ×
              </button>
            </div>
            <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>
              {unmarkedEmployees.length} employee(s) pending attendance for today
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "400px", overflow: "auto" }}>
              {unmarkedEmployees.map((employee) => (
                <div 
                  key={employee.id}
                  style={{
                    padding: "12px",
                    background: "#f8fafc",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <div>
                      <p style={{ margin: 0, color: "#1e293b", fontWeight: "600", fontSize: "14px" }}>{employee.name}</p>
                      <p style={{ margin: "2px 0 0 0", color: "#64748b", fontSize: "12px" }}>{employee.role} - {employee.department}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      onClick={() => handleBulkStatusChange(employee.id, "Present")}
                      style={{
                        ...statusButton,
                        background: bulkAttendance[employee.id]?.status === "Present" ? "#10b981" : "#e5e7eb",
                        color: bulkAttendance[employee.id]?.status === "Present" ? "white" : "#374151"
                      }}
                    >
                      Present
                    </button>
                    <button
                      onClick={() => handleBulkStatusChange(employee.id, "Absent")}
                      style={{
                        ...statusButton,
                        background: bulkAttendance[employee.id]?.status === "Absent" ? "#ef4444" : "#e5e7eb",
                        color: bulkAttendance[employee.id]?.status === "Absent" ? "white" : "#374151"
                      }}
                    >
                      Absent
                    </button>
                    <button
                      onClick={() => handleBulkStatusChange(employee.id, "Half Day")}
                      style={{
                        ...statusButton,
                        background: bulkAttendance[employee.id]?.status === "Half Day" ? "#f59e0b" : "#e5e7eb",
                        color: bulkAttendance[employee.id]?.status === "Half Day" ? "white" : "#374151"
                      }}
                    >
                      Half Day
                    </button>
                    <button
                      onClick={() => handleBulkStatusChange(employee.id, "Leave")}
                      style={{
                        ...statusButton,
                        background: bulkAttendance[employee.id]?.status === "Leave" ? "#3b82f6" : "#e5e7eb",
                        color: bulkAttendance[employee.id]?.status === "Leave" ? "white" : "#374151"
                      }}
                    >
                      Leave
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button 
                onClick={handleMarkAttendance}
                style={{
                  flex: 1,
                  background: "#3b82f6",
                  color: "white",
                  border: "none",
                  padding: "12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Save Attendance
              </button>
              <button 
                onClick={() => setShowMarkAttendance(false)}
                style={{
                  flex: 1,
                  background: "#e5e7eb",
                  color: "#374151",
                  border: "none",
                  padding: "12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Check-In Modal */}
      {showSmartCheckIn && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "white",
            padding: "30px",
            borderRadius: "16px",
            width: "90%",
            maxWidth: "500px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
          }}>
            <h3 style={{ margin: "0 0 24px 0", color: "#1e293b", fontSize: "24px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px" }}>
              📍 Smart Check-In
            </h3>

            {/* Location Status */}
            <div style={{
              padding: "16px",
              background: attendanceSettings.locationRequired ? "#f0f9ff" : "#fef3c7",
              borderRadius: "8px",
              marginBottom: "20px",
              border: `2px solid ${attendanceSettings.locationRequired ? "#bae6fd" : "#fcd34d"}`
            }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                {attendanceSettings.locationRequired ? "🟢 Location Tracking: ENABLED" : "🟡 Location Tracking: DISABLED"}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                {attendanceSettings.locationRequired 
                  ? `You must be within ${officeLocation.radius}m of office to check-in`
                  : "Location verification is disabled"}
              </p>
            </div>

            {/* Current Location */}
            {currentLocation && (
              <div style={{
                padding: "12px",
                background: "#f1f5f9",
                borderRadius: "8px",
                marginBottom: "20px",
                fontSize: "12px"
              }}>
                <p style={{ margin: "0 0 4px 0", fontWeight: "600", color: "#334155" }}>Current Location:</p>
                <p style={{ margin: 0, color: "#64748b", fontFamily: "monospace" }}>
                  {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                </p>
                <p style={{ margin: "4px 0 0 0", color: "#64748b" }}>
                  Accuracy: ±{Math.round(currentLocation.accuracy)}m
                </p>
              </div>
            )}

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#334155" }}>
                Select Employee
              </label>
              <select
                value={selectedEmployee || ""}
                onChange={(e) => setSelectedEmployee(parseInt(e.target.value))}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "2px solid #e2e8f0",
                  fontSize: "14px",
                  color: "#334155"
                }}
              >
                <option value="">Choose an employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} - {emp.role || 'Employee'}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Info */}
            <div style={{
              padding: "12px",
              background: "#f8fafc",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "13px",
              color: "#64748b"
            }}>
              <p style={{ margin: "0 0 4px 0" }}>⏰ Check-in Window: {attendanceSettings.checkInStart} - {attendanceSettings.checkInEnd}</p>
              <p style={{ margin: "0 0 4px 0" }}>⏱️ Late Threshold: {attendanceSettings.lateThreshold}</p>
              <p style={{ margin: 0 }}>📉 Half Day Threshold: {attendanceSettings.halfDayThreshold}</p>
            </div>

            {locationError && (
              <div style={{
                padding: "12px",
                background: "#fef2f2",
                border: "2px solid #fecaca",
                borderRadius: "8px",
                marginBottom: "20px",
                color: "#991b1b",
                fontSize: "13px"
              }}>
                ❌ {locationError}
              </div>
            )}

            <div style={{ display: "flex", gap: "12px" }}>
              <button 
                onClick={handleSmartCheckIn}
                disabled={!selectedEmployee || locationChecking}
                style={{
                  flex: 1,
                  background: !selectedEmployee || locationChecking 
                    ? "#cbd5e1" 
                    : "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  border: "none",
                  padding: "14px",
                  borderRadius: "8px",
                  cursor: !selectedEmployee || locationChecking ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px"
                }}
              >
                {locationChecking ? "📍 Getting Location..." : "✓ Check In/Out"}
              </button>
              <button 
                onClick={() => {
                  setShowSmartCheckIn(false);
                  setSelectedEmployee(null);
                  setLocationError(null);
                }}
                style={{
                  flex: 1,
                  background: "#e5e7eb",
                  color: "#374151",
                  border: "none",
                  padding: "14px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "white",
            padding: "30px",
            borderRadius: "16px",
            width: "90%",
            maxWidth: "600px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            maxHeight: "90vh",
            overflow: "auto"
          }}>
            <h3 style={{ margin: "0 0 24px 0", color: "#1e293b", fontSize: "24px", fontWeight: "700" }}>
              ⚙️ Smart Attendance Settings
            </h3>

            {/* Office Location Settings */}
            <div style={{ marginBottom: "24px", padding: "20px", background: "#f8fafc", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 16px 0", color: "#334155", fontSize: "16px", fontWeight: "600" }}>
                📍 Office Location
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={officeLocation.latitude}
                    onChange={(e) => setOfficeLocation({...officeLocation, latitude: parseFloat(e.target.value)})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={officeLocation.longitude}
                    onChange={(e) => setOfficeLocation({...officeLocation, longitude: parseFloat(e.target.value)})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                  Allowed Radius (meters)
                </label>
                <input
                  type="number"
                  value={officeLocation.radius}
                  onChange={(e) => setOfficeLocation({...officeLocation, radius: parseInt(e.target.value)})}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "6px",
                    border: "2px solid #e2e8f0",
                    fontSize: "14px"
                  }}
                />
              </div>
            </div>

            {/* Time Settings */}
            <div style={{ marginBottom: "24px", padding: "20px", background: "#f8fafc", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 16px 0", color: "#334155", fontSize: "16px", fontWeight: "600" }}>
                ⏰ Time Settings
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Check-in Start
                  </label>
                  <input
                    type="time"
                    value={attendanceSettings.checkInStart}
                    onChange={(e) => setAttendanceSettings({...attendanceSettings, checkInStart: e.target.value})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Check-in End
                  </label>
                  <input
                    type="time"
                    value={attendanceSettings.checkInEnd}
                    onChange={(e) => setAttendanceSettings({...attendanceSettings, checkInEnd: e.target.value})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Late Threshold
                  </label>
                  <input
                    type="time"
                    value={attendanceSettings.lateThreshold}
                    onChange={(e) => setAttendanceSettings({...attendanceSettings, lateThreshold: e.target.value})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                    Half Day Threshold
                  </label>
                  <input
                    type="time"
                    value={attendanceSettings.halfDayThreshold}
                    onChange={(e) => setAttendanceSettings({...attendanceSettings, halfDayThreshold: e.target.value})}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: "2px solid #e2e8f0",
                      fontSize: "14px"
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Location Required Toggle */}
            <div style={{ marginBottom: "24px", padding: "16px", background: "#f8fafc", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: "0 0 4px 0", fontWeight: "600", color: "#334155", fontSize: "14px" }}>
                  Require Location Verification
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  Employees must be within office radius to check-in
                </p>
              </div>
              <label style={{ position: "relative", display: "inline-block", width: "52px", height: "28px" }}>
                <input
                  type="checkbox"
                  checked={attendanceSettings.locationRequired}
                  onChange={(e) => setAttendanceSettings({...attendanceSettings, locationRequired: e.target.checked})}
                  style={{ opacity: 0, width: 0, height: 0 }}
                />
                <span style={{
                  position: "absolute",
                  cursor: "pointer",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: attendanceSettings.locationRequired ? "#10b981" : "#cbd5e1",
                  borderRadius: "28px",
                  transition: "0.3s"
                }}>
                  <span style={{
                    position: "absolute",
                    content: "",
                    height: "20px",
                    width: "20px",
                    left: attendanceSettings.locationRequired ? "28px" : "4px",
                    bottom: "4px",
                    background: "white",
                    borderRadius: "50%",
                    transition: "0.3s"
                  }} />
                </span>
              </label>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button 
                onClick={() => {
                  setShowSettings(false);
                  alert("✅ Settings saved successfully!");
                }}
                style={{
                  flex: 1,
                  background: "#10b981",
                  color: "white",
                  border: "none",
                  padding: "14px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Save Settings
              </button>
              <button 
                onClick={() => setShowSettings(false)}
                style={{
                  flex: 1,
                  background: "#e5e7eb",
                  color: "#374151",
                  border: "none",
                  padding: "14px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse"
};

const thStyle = {
  padding: "16px",
  textAlign: "left",
  color: "#64748b",
  fontSize: "12px",
  fontWeight: "700",
  textTransform: "uppercase",
  letterSpacing: "0.5px"
};

const tdStyle = {
  padding: "16px",
  color: "#64748b",
  fontSize: "14px"
};

const statCard = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  display: "flex",
  alignItems: "center",
  gap: "16px"
};

const statIcon = {
  width: "50px",
  height: "50px",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "24px"
};

const statLabel = {
  margin: 0,
  color: "#64748b",
  fontSize: "14px"
};

const statValue = {
  margin: "4px 0 0 0",
  fontSize: "28px",
  fontWeight: "700"
};

const modalOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000
};

const modalContent = {
  background: "white",
  padding: "30px",
  borderRadius: "12px",
  maxWidth: "600px",
  width: "90%",
  maxHeight: "80vh",
  overflow: "auto",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
};

const statusButton = {
  padding: "6px 14px",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: "600",
  transition: "all 0.2s"
};
