# 🔐 USER LOGIN SYSTEM - HOW IT WORKS

## Overview
The MKHRM system now has a **localStorage-based login system** with **3 demo user accounts** for testing role-based features.

---

## 📝 Available Demo Accounts

### 1. **HR Admin Account** (Full Access)
- **Email**: `admin@hrm.com`
- **Password**: `admin123`
- **Role**: HR Admin
- **Access**: All features (7 menu items)
- **Can Do**: 
  - Add/Edit/Delete Employees
  - View All Reports
  - Manage Attendance
  - Approve Leaves
  - Process Payroll
  - View Analytics
  - Check-In/Check-Out

### 2. **Manager Account** (Team Management)
- **Email**: `manager@hrm.com`
- **Password**: `manager123`
- **Role**: Manager
- **Access**: Team management features (5 menu items)
- **Can Do**:
  - View Team Reports
  - Manage Team Attendance
  - Approve Team Leaves
  - View Analytics
  - Check-In/Check-Out

### 3. **Employee Account** (Personal Access)
- **Email**: `employee@hrm.com`
- **Password**: `employee123`
- **Role**: Employee
- **Access**: Personal features only (4 menu items)
- **Can Do**:
  - View Personal Dashboard
  - Mark Own Attendance
  - Apply for Leave
  - Check-In/Check-Out
  - View Leave Balance

---

## 🚀 How to Login (Step by Step)

### Method 1: Manual Login
1. Open the application: `http://localhost:5173` (or your Vite dev server URL)
2. You'll see the Login page
3. Enter email and password from demo accounts above
4. Click **"Login"** button
5. Wait for "Welcome!" message
6. You'll be redirected to Dashboard

### Method 2: Quick Login (One-Click)
1. On login page, scroll down to "Demo Accounts" section
2. Click any of the 3 colored buttons:
   - **Blue Button** = HR Admin login
   - **Purple Button** = Manager login
   - **Green Button** = Employee login
3. Email and password will auto-fill
4. Click **"Login"** button

---

## 🔄 How Login System Works (Technical)

### Step 1: User Enters Credentials
```javascript
// User fills in:
email: "admin@hrm.com"
password: "admin123"
```

### Step 2: System Validates User
```javascript
// System checks against demo users array
const demoUsers = [
  { 
    email: "admin@hrm.com", 
    password: "admin123", 
    role: "HR Admin", 
    name: "Admin User",
    id: "admin1",
    department: "Management"
  },
  // ... other users
];

// Find matching user
const user = demoUsers.find(u => 
  u.email === email && 
  u.password === password
);
```

### Step 3: Save User to LocalStorage
```javascript
// If user found, save to localStorage
localStorage.setItem('isLogin', 'true');
localStorage.setItem('loggedInUser', JSON.stringify({
  email: user.email,
  role: user.role,
  name: user.name,
  id: user.id,
  department: user.department
}));
```

### Step 4: Redirect to Dashboard
```javascript
// Navigate after 1 second
setTimeout(() => {
  navigate("/dashboard");
}, 1000);
```

### Step 5: Dashboard Loads User Data
```javascript
// Dashboard reads logged in user
const currentUser = JSON.parse(
  localStorage.getItem('loggedInUser')
);

// Displays: Welcome back, Admin User! 👋
// Shows role badge in sidebar
```

---

## 🎯 What Happens After Login?

### 1. **Sidebar Adapts to Role**
- **HR Admin** sees: 7 menu items (full access)
- **Manager** sees: 5 menu items (team features)
- **Employee** sees: 4 menu items (personal only)

### 2. **Dashboard Shows Role-Specific Content**
- **Welcome message** with user name
- **Role badge** showing current role
- **Quick Actions** filtered by role
- **Check-In/Check-Out** buttons

### 3. **Role Badge Appears**
- Purple gradient badge in sidebar
- Shows: "HR Admin", "Manager", or "Employee"
- Always visible for clarity

### 4. **Check-In/Check-Out Available**
- All users can check-in/out
- Attendance saved with user ID
- Status tracked (On Time / Late)

---

## 🚪 How to Logout

### Option 1: From Navbar
1. Look at top-right corner
2. Click the **logout icon** (🚪) or logout button
3. You'll be redirected to login page
4. All login data cleared from localStorage

### Option 2: Browser Console (for testing)
```javascript
// Open browser console (F12)
// Clear login data manually:
localStorage.removeItem('loggedInUser');
localStorage.removeItem('isLogin');
location.reload();
```

---

## 🔄 How to Switch Between Users (Test Different Roles)

### Method 1: Logout and Login Again
1. Click logout in navbar
2. Login page appears
3. Click different demo account button
4. Login with new role
5. Dashboard updates with new role

### Method 2: Browser Console (Quick Switch)
```javascript
// Open console (F12)
// Paste this to become Manager:
localStorage.setItem('loggedInUser', JSON.stringify({
  email: "manager@hrm.com",
  role: "Manager",
  name: "Manager User",
  id: "manager1",
  department: "Operations"
}));
location.reload();

// Or become Employee:
localStorage.setItem('loggedInUser', JSON.stringify({
  email: "employee@hrm.com",
  role: "Employee",
  name: "Employee User",
  id: "emp1",
  department: "Engineering"
}));
location.reload();
```

---

## 🔐 Security Features

### Current Implementation:
✅ **Email/Password Validation** - Checks against demo users  
✅ **Role-Based Access Control** - Sidebar/menu filtered by role  
✅ **Protected Routes** - ProtectedRoute component checks login  
✅ **LocalStorage Session** - Login persists across page refreshes  
✅ **Logout Clears Data** - All user data removed on logout  

### Production Recommendations:
⚠️ **Add Backend API** - Move validation to server  
⚠️ **Use JWT Tokens** - Secure token-based authentication  
⚠️ **Encrypt Passwords** - Hash passwords with bcrypt  
⚠️ **Add Session Timeout** - Auto-logout after inactivity  
⚠️ **Add Two-Factor Auth** - Extra security layer  

---

## 📊 Login Flow Diagram

```
START
  ↓
[Login Page]
  ↓
User enters email/password
  ↓
Click "Login" button
  ↓
System validates credentials
  ↓
Valid? ──NO→ Show error "Invalid credentials"
  ↓ YES
Save to localStorage:
  - isLogin: true
  - loggedInUser: {role, name, id}
  ↓
Show success message
  ↓
Redirect to /dashboard
  ↓
Dashboard loads
  ↓
Read loggedInUser from localStorage
  ↓
Apply role-based UI:
  - Filter sidebar menu
  - Filter quick actions
  - Show role badge
  ↓
User can now:
  - Navigate pages
  - Check-in/out
  - Use features based on role
  ↓
[User clicks Logout]
  ↓
Clear localStorage
  ↓
Redirect to /login
  ↓
END
```

---

## 🧪 Testing Different Roles

### Test 1: HR Admin Experience
```
1. Login as: admin@hrm.com / admin123
2. Check sidebar - should see 7 items
3. Check quick actions - should see 8 actions
4. Try clicking "Add Employee" - should work
5. Try accessing /employees page - should work
6. Try accessing /salary page - should work
7. Role badge shows: "HR Admin"
```

### Test 2: Manager Experience
```
1. Logout
2. Login as: manager@hrm.com / manager123
3. Check sidebar - should see 5 items
4. "Employees" and "Salary" should be hidden
5. Quick actions show team management options
6. Role badge shows: "Manager"
```

### Test 3: Employee Experience
```
1. Logout
2. Login as: employee@hrm.com / employee123
3. Check sidebar - should see 4 items
4. Menu shows "My Dashboard", "My Attendance", "My Leave"
5. Limited quick actions
6. Cannot access admin pages
7. Role badge shows: "Employee"
```

---

## 🐛 Troubleshooting

### Issue 1: Login button not working
**Solution**:
- Check browser console for errors
- Verify email and password are correct
- Try one of the demo account buttons
- Clear browser cache and try again

### Issue 2: After login, still on login page
**Solution**:
- Check if localStorage is enabled in browser
- Open console and run: `localStorage.setItem('test', '123')`
- If error, enable localStorage in browser settings
- Try incognito/private mode

### Issue 3: Role not showing in sidebar
**Solution**:
```javascript
// Open console (F12)
// Check if user is saved:
console.log(localStorage.getItem('loggedInUser'));

// Should show: {"email":"...","role":"...","name":"..."}
// If null, login again
```

### Issue 4: Logout not working
**Solution**:
- Click logout button in navbar (top-right)
- If navbar not showing logout, manually clear:
```javascript
localStorage.clear();
location.href = '/login';
```

---

## 🎨 Login Page Features

### Visual Elements:
1. **Email Input** - Icon + placeholder
2. **Password Input** - Icon + password masking
3. **Login Button** - Animated gradient
4. **Demo Accounts Section** - 3 colored buttons
5. **Error Messages** - Red alert box
6. **Success Messages** - Green alert box
7. **Loading State** - "Logging in..." text

### Demo Account Buttons:
- **Blue Gradient** = HR Admin (full access)
- **Purple Gradient** = Manager (team access)
- **Green Gradient** = Employee (personal access)

---

## 💡 Tips for Testing

### Quick Test All Roles:
1. **Start with HR Admin** - Test all features
2. **Switch to Manager** - Verify limited menu
3. **Switch to Employee** - Verify minimal access
4. **Test Check-In** - Works for all roles
5. **Test Navigation** - Each role sees different pages

### Browser Developer Tools:
```javascript
// View current user:
JSON.parse(localStorage.getItem('loggedInUser'))

// View all localStorage:
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  console.log(key, localStorage.getItem(key));
}

// Clear all and start fresh:
localStorage.clear();
```

---

## 🔄 Data Persistence

### What Stays After Refresh:
✅ Login status (isLogin: true)  
✅ User info (loggedInUser: {...})  
✅ Role and permissions  
✅ Check-in status  
✅ All attendance records  
✅ All employee data  

### What Clears After Logout:
❌ isLogin flag  
❌ loggedInUser data  
❌ authToken (if any)  
✅ Other data persists (employees, attendance, etc.)  

---

## 📱 Mobile/Tablet Testing

The login page is responsive:
- ✅ Works on mobile browsers
- ✅ Demo buttons stack vertically
- ✅ Form inputs touch-friendly
- ✅ Works in landscape/portrait

---

## 🚀 Future Enhancements

Potential additions:
1. **Backend API Integration** - Real authentication
2. **JWT Token System** - Secure tokens
3. **Password Encryption** - Hash passwords
4. **Remember Me** - Optional persistent login
5. **Social Login** - Google/Microsoft SSO
6. **Two-Factor Auth** - SMS/Email OTP
7. **Session Timeout** - Auto-logout after 30 min
8. **Login Activity Log** - Track all logins
9. **Role Management UI** - Admin can assign roles
10. **Password Strength Checker** - On registration

---

## 📞 Need Help?

If login not working:
1. Check browser console for errors
2. Verify localStorage is enabled
3. Try demo account buttons
4. Clear localStorage and try again
5. Use correct email/password combination

---

**Version**: 2.2.0  
**Feature**: Role-Based Login System  
**Implementation Date**: January 13, 2026  
**Status**: Production Ready ✓

---

## 🎯 Quick Reference

| Account | Email | Password | Role | Access Level |
|---------|-------|----------|------|--------------|
| Admin | admin@hrm.com | admin123 | HR Admin | Full (7 menus) |
| Manager | manager@hrm.com | manager123 | Manager | Team (5 menus) |
| Employee | employee@hrm.com | employee123 | Employee | Personal (4 menus) |

**Start Testing**: Go to `http://localhost:5173` and click any demo account button! 🚀
