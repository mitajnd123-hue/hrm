# 🗄️ Database Implementation Guide for Smart HRM System

## 📋 Overview
This guide explains how to migrate your Smart HRM system from **localStorage** to a **real database** with backend API.

---

## 🏗️ Architecture

```
Frontend (React)  ←→  Backend API (Node.js/Express)  ←→  Database (MongoDB/MySQL)
```

---

## 1️⃣ Backend Setup

### **Option A: Node.js + Express + MongoDB**

#### Step 1: Create Backend Folder
```bash
cd c:\wamp64\www\React-project
mkdir mkhrm-backend
cd mkhrm-backend
npm init -y
```

#### Step 2: Install Dependencies
```bash
npm install express mongoose cors dotenv bcryptjs jsonwebtoken
npm install -D nodemon
```

#### Step 3: Create Server Structure
```
mkhrm-backend/
├── server.js
├── .env
├── config/
│   └── db.js
├── models/
│   ├── Employee.js
│   ├── Attendance.js
│   ├── Leave.js
│   ├── LeaveBalance.js
│   └── Review.js
├── routes/
│   ├── employees.js
│   ├── attendance.js
│   ├── leave.js
│   └── auth.js
├── controllers/
│   ├── employeeController.js
│   ├── attendanceController.js
│   ├── leaveController.js
│   └── authController.js
└── middleware/
    └── auth.js
```

---

## 2️⃣ Database Models

### **Employee Model** (models/Employee.js)
```javascript
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  dateOfBirth: { type: Date },
  joiningDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'On Leave', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
```

### **Attendance Model** (models/Attendance.js)
```javascript
const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true },
  date: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['Present', 'Absent', 'Half Day', 'Leave', 'Unpaid Leave'],
    required: true 
  },
  checkIn: { type: String },
  checkOut: { type: String }
}, { timestamps: true });

// Compound index for faster queries
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
```

### **Leave Application Model** (models/Leave.js)
```javascript
const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true },
  leaveType: { 
    type: String, 
    enum: ['Casual', 'Sick', 'Earned', 'Maternity', 'Paternity', 'Unpaid'],
    required: true 
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  days: { type: Number, required: true },
  reason: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending' 
  },
  appliedDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
```

### **Leave Balance Model** (models/LeaveBalance.js)
```javascript
const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, unique: true },
  paidLeaves: { type: Number, default: 18 },
  unpaidLeaves: { type: Number, default: 12 },
  usedPaid: { type: Number, default: 0 },
  usedUnpaid: { type: Number, default: 0 },
  year: { type: Number, default: () => new Date().getFullYear() }
}, { timestamps: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);
```

### **Review Model** (models/Review.js)
```javascript
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true },
  employeeRole: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  feedback: { type: String, required: true },
  reviewDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
```

---

## 3️⃣ API Endpoints

### **Authentication Routes** (routes/auth.js)
```javascript
const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/authController');

router.post('/login', login);
router.post('/register', register);

module.exports = router;
```

### **Employee Routes** (routes/employees.js)
```javascript
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
} = require('../controllers/employeeController');

router.get('/', auth, getAllEmployees);
router.get('/:id', auth, getEmployeeById);
router.post('/', auth, createEmployee);
router.put('/:id', auth, updateEmployee);
router.delete('/:id', auth, deleteEmployee);

module.exports = router;
```

### **Attendance Routes** (routes/attendance.js)
```javascript
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAttendanceByDate,
  markAttendance,
  selfCheckIn,
  autoMarkUnpaidLeaves
} = require('../controllers/attendanceController');

router.get('/:date', auth, getAttendanceByDate);
router.post('/', auth, markAttendance);
router.post('/self-checkin', auth, selfCheckIn);
router.post('/auto-mark-unpaid', auth, autoMarkUnpaidLeaves); // For automatic system

module.exports = router;
```

### **Leave Routes** (routes/leave.js)
```javascript
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAllLeaves,
  applyLeave,
  updateLeaveStatus,
  deleteLeave,
  getLeaveBalance
} = require('../controllers/leaveController');

router.get('/', auth, getAllLeaves);
router.post('/', auth, applyLeave);
router.put('/:id/status', auth, updateLeaveStatus);
router.delete('/:id', auth, deleteLeave);
router.get('/balance/:employeeId', auth, getLeaveBalance);

module.exports = router;
```

---

## 4️⃣ Auto Unpaid Leave Controller

### **attendanceController.js**
```javascript
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const Leave = require('../models/Leave');
const LeaveBalance = require('../models/LeaveBalance');

// India Holidays 2026
const indiaHolidays2026 = [
  "2026-01-26", "2026-03-14", "2026-04-02", "2026-04-06", 
  "2026-04-10", "2026-04-21", "2026-05-01", "2026-08-15", 
  "2026-08-26", "2026-10-02", "2026-10-19", "2026-11-08", 
  "2026-11-09", "2026-11-25", "2026-12-25"
];

exports.autoMarkUnpaidLeaves = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if today is holiday
    if (indiaHolidays2026.includes(today)) {
      return res.json({ message: 'Today is a public holiday', markedCount: 0 });
    }
    
    // Check if weekend
    const dayOfWeek = new Date(today).getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return res.json({ message: 'Today is weekend', markedCount: 0 });
    }
    
    // Get all active employees
    const employees = await Employee.find({ status: 'Active' });
    
    let markedCount = 0;
    const markedEmployees = [];
    
    for (const emp of employees) {
      // Check if attendance exists
      const attendance = await Attendance.findOne({
        employeeId: emp._id,
        date: new Date(today)
      });
      
      if (attendance) continue; // Already marked
      
      // Check for approved leave
      const approvedLeave = await Leave.findOne({
        employeeId: emp._id,
        status: 'Approved',
        startDate: { $lte: new Date(today) },
        endDate: { $gte: new Date(today) }
      });
      
      if (approvedLeave) continue; // Has approved leave
      
      // Check unpaid leave balance
      const balance = await LeaveBalance.findOne({ employeeId: emp._id });
      
      if (!balance || (balance.unpaidLeaves - balance.usedUnpaid) <= 0) {
        continue; // No balance left
      }
      
      // Mark unpaid leave
      await Attendance.create({
        employeeId: emp._id,
        employeeName: emp.name,
        date: new Date(today),
        status: 'Unpaid Leave',
        checkIn: '-',
        checkOut: '-'
      });
      
      // Update balance
      balance.usedUnpaid += 1;
      await balance.save();
      
      markedEmployees.push(emp.name);
      markedCount++;
    }
    
    res.json({
      success: true,
      markedCount,
      markedEmployees,
      message: `${markedCount} employee(s) marked as unpaid leave`
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

---

## 5️⃣ Frontend Integration

### **Create API Service** (src/services/api.js)
```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => localStorage.getItem('authToken');

// Axios instance with auth
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Employees API
export const employeesAPI = {
  getAll: () => api.get('/employees'),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`)
};

// Attendance API
export const attendanceAPI = {
  getByDate: (date) => api.get(`/attendance/${date}`),
  mark: (data) => api.post('/attendance', data),
  selfCheckIn: (employeeId) => api.post('/attendance/self-checkin', { employeeId }),
  autoMarkUnpaid: () => api.post('/attendance/auto-mark-unpaid')
};

// Leave API
export const leaveAPI = {
  getAll: () => api.get('/leave'),
  apply: (data) => api.post('/leave', data),
  updateStatus: (id, status) => api.put(`/leave/${id}/status`, { status }),
  delete: (id) => api.delete(`/leave/${id}`),
  getBalance: (employeeId) => api.get(`/leave/balance/${employeeId}`)
};

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data)
};

export default api;
```

### **Update Dashboard.jsx** (Example)
```javascript
import { useEffect, useState } from 'react';
import { employeesAPI, attendanceAPI } from '../services/api';

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await employeesAPI.getAll();
        setEmployees(response.data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEmployees();
  }, []);

  // Auto check for unpaid leaves
  useEffect(() => {
    const autoCheck = async () => {
      const lastCheck = localStorage.getItem('lastUnpaidLeaveCheck');
      const today = new Date().toISOString().split('T')[0];
      
      if (lastCheck !== today) {
        try {
          const response = await attendanceAPI.autoMarkUnpaid();
          if (response.data.markedCount > 0) {
            console.log(`Auto marked ${response.data.markedCount} unpaid leaves`);
          }
          localStorage.setItem('lastUnpaidLeaveCheck', today);
        } catch (error) {
          console.error('Auto unpaid leave check failed:', error);
        }
      }
    };
    
    setTimeout(autoCheck, 2000); // Run after 2 seconds
  }, []);

  // Rest of your component...
}
```

---

## 6️⃣ Migration Steps

### **Step 1: Setup Backend**
```bash
# Navigate to backend folder
cd mkhrm-backend

# Install dependencies
npm install

# Start MongoDB (if using local)
mongod

# Run backend server
npm run dev
```

### **Step 2: Create .env file**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-hrm
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

### **Step 3: Migrate Data**
Create a migration script to move localStorage data to database:

```javascript
// scripts/migrateData.js
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const LeaveBalance = require('../models/LeaveBalance');

async function migrateFromLocalStorage() {
  // Get data from localStorage (copy from browser console)
  const employees = JSON.parse(localStorage.getItem('employees') || '[]');
  const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
  const leaveApplications = JSON.parse(localStorage.getItem('leaveApplications') || '[]');
  const leaveBalances = JSON.parse(localStorage.getItem('leaveBalances') || '{}');
  
  // Insert employees
  for (const emp of employees) {
    await Employee.create({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      role: emp.role,
      department: emp.department,
      dateOfBirth: emp.dateOfBirth,
      joiningDate: emp.joiningDate,
      status: emp.status
    });
  }
  
  // Insert attendance records
  // Insert leave applications
  // Insert leave balances
  
  console.log('Migration complete!');
}
```

### **Step 4: Update Frontend**
Replace all localStorage calls with API calls:
- `localStorage.getItem('employees')` → `employeesAPI.getAll()`
- `localStorage.setItem('employees', ...)` → `employeesAPI.create(data)`

---

## 7️⃣ Deployment

### **Backend Deployment (Render/Railway)**
1. Push code to GitHub
2. Connect to Render/Railway
3. Set environment variables
4. Deploy

### **Database Hosting**
- **MongoDB**: Use MongoDB Atlas (free tier)
- **MySQL**: Use PlanetScale or Railway

### **Frontend Deployment (Vercel/Netlify)**
1. Update API_BASE_URL to production URL
2. Build React app: `npm run build`
3. Deploy to Vercel/Netlify

---

## 8️⃣ Benefits of Database

✅ **Persistent Data** - No data loss on browser clear  
✅ **Multi-user Support** - Multiple users can access same data  
✅ **Better Performance** - Indexed queries are faster  
✅ **Security** - JWT authentication, encrypted passwords  
✅ **Scalability** - Can handle thousands of records  
✅ **Backup & Recovery** - Database backups available  
✅ **Real-time Sync** - All users see same data instantly  

---

## 📞 Need Help?

If you need help setting up the backend, I can:
1. Create complete backend code files
2. Help with database configuration
3. Assist with API integration
4. Guide through deployment

Let me know what you need! 🚀
