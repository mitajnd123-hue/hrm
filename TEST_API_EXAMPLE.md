# 🔥 Backend-Frontend Integration Guide

## ✅ Setup Complete!

### **Servers Running:**
- **Backend:** http://localhost:8000
- **Frontend:** http://localhost:5174

---

## 📡 Backend API Endpoints

### **1. Test Endpoint**
```bash
curl http://localhost:8000/api/test
```

### **2. Employees API**
```bash
# Get all employees
curl http://localhost:8000/api/employees

# Create new employee
curl -X POST http://localhost:8000/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "Developer",
    "department": "IT",
    "salary": 50000,
    "status": "Active"
  }'
```

### **3. Attendance API**
```bash
# Get all attendance
curl http://localhost:8000/api/attendance

# Mark attendance
curl -X POST http://localhost:8000/api/attendance/mark \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": 1,
    "date": "2026-01-13",
    "status": "Present",
    "check_in": "09:00:00"
  }'
```

---

## ⚡ Frontend Integration (React)

### **File: src/services/api.js** (Already configured ✅)

```javascript
// Base URL set to: http://localhost:8000/api
```

### **Example Usage in Components:**

#### **1. Fetch Employees**
```jsx
import { useEffect, useState } from 'react';
import { employeesAPI } from '../services/api';

function EmployeesList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeesAPI.getAll();
      if (response.data.success) {
        setEmployees(response.data.data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {employees.map(emp => (
            <li key={emp.id}>{emp.name} - {emp.role}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

#### **2. Add New Employee**
```jsx
import { employeesAPI } from '../services/api';

async function addEmployee() {
  try {
    const response = await employeesAPI.create({
      name: "Jane Smith",
      email: "jane@example.com",
      phone: "9876543210",
      role: "Manager",
      department: "HR",
      salary: 60000,
      status: "Active"
    });

    if (response.data.success) {
      alert('Employee added successfully!');
      // Refresh employee list
    }
  } catch (error) {
    console.error('Error adding employee:', error);
    alert('Failed to add employee');
  }
}
```

#### **3. Mark Attendance**
```jsx
import { attendanceAPI } from '../services/api';

async function markAttendance(employeeId) {
  try {
    const response = await attendanceAPI.mark({
      employee_id: employeeId,
      date: new Date().toISOString().split('T')[0],
      status: 'Present',
      check_in: new Date().toLocaleTimeString('en-GB'),
    });

    if (response.data.success) {
      alert('Attendance marked!');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## 🔄 Complete Flow Example

### **Step 1: Backend Laravel Controller**
```php
// app/Http/Controllers/Api/EmployeeController.php
public function index() {
    $employees = Employee::all();
    return response()->json([
        'success' => true,
        'data' => $employees
    ]);
}
```

### **Step 2: API Route**
```php
// routes/api.php
Route::get('employees', [EmployeeController::class, 'index']);
```

### **Step 3: Frontend Service**
```javascript
// src/services/api.js
export const employeesAPI = {
  getAll: () => api.get('/employees')
};
```

### **Step 4: React Component**
```jsx
// src/pages/Employees.jsx
const response = await employeesAPI.getAll();
setEmployees(response.data.data);
```

---

## 🧪 Testing Checklist

### **Backend Testing:**
1. ✅ `php artisan serve` running on port 8000
2. ✅ Test endpoint: http://localhost:8000/api/test
3. ✅ Database connected (check `.env`)
4. ✅ Migrations run successfully
5. ✅ CORS enabled for frontend

### **Frontend Testing:**
1. ✅ `npm run dev` running on port 5174
2. ✅ API base URL: http://localhost:8000/api
3. ✅ Axios configured with interceptors
4. ✅ Can fetch data from backend

---

## 🐛 Common Issues & Solutions

### **Issue 1: CORS Error**
```bash
# Backend already configured with:
'allowed_origins' => ['*']
```

### **Issue 2: Connection Refused**
```bash
# Make sure both servers are running:
php artisan serve  # Terminal 1
npm run dev        # Terminal 2
```

### **Issue 3: Database Connection**
Check `.env` file:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hrm_database
DB_USERNAME=root
DB_PASSWORD=
```

---

## 📋 Quick Commands

### **Backend:**
```bash
cd c:\wamp64\www\React-project\mkhrm-api
php artisan serve
```

### **Frontend:**
```bash
cd c:\wamp64\www\React-project\mkhrm
npm run dev
```

### **Database:**
```bash
php artisan migrate:fresh     # Reset & run migrations
php artisan migrate:fresh --seed  # With sample data
```

---

## 🎯 Next Steps

1. **Open Browser:** http://localhost:5174
2. **Test Backend:** http://localhost:8000/api/test
3. **Check Employees Page:** Should now fetch from real backend
4. **Add Test Data:** Use backend to add employees
5. **See in Frontend:** Data appears automatically

---

## 💡 Pro Tips

1. **Keep both terminals open** (backend & frontend)
2. **Use browser DevTools** → Network tab to see API calls
3. **Check Laravel logs** in `storage/logs/laravel.log`
4. **Use BackendTester page** in frontend for testing APIs
5. **Database changes?** Run `php artisan migrate:fresh`

---

## 🚀 You're All Set!

Backend aur Frontend successfully connected hain! Ab tum:
- Employees add/edit/delete kar sakte ho
- Attendance mark kar sakte ho
- Leave applications manage kar sakte ho
- Salary records maintain kar sakte ho

**Everything is working! Happy coding! 🎉**
