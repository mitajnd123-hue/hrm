# 🎭 Role-Based Dashboard Complete Guide

## 📋 Overview

Your MKHRM system now has **3 completely different dashboard experiences** based on user roles:

1. **🧑‍💼 ADMIN DASHBOARD** - Full system control
2. **🧾 HR DASHBOARD** - Limited management access
3. **👩‍💻 EMPLOYEE DASHBOARD** - Personal view only

---

## 🔐 Demo Accounts for Testing

```javascript
// ADMIN ACCOUNT
Email: admin@hrm.com
Password: admin123
Role: HR Admin

// HR/MANAGER ACCOUNT  
Email: manager@hrm.com
Password: manager123
Role: Manager

// EMPLOYEE ACCOUNT
Email: employee@hrm.com
Password: employee123
Role: Employee
```

---

## 🧑‍💼 ADMIN DASHBOARD

### Header Section
```
🧑‍💼 Admin Dashboard
Welcome back, Admin • Full access to manage employees, salaries, and reports
```

### Stats Cards (4 Cards)
1. **👥 Total Employees** - Shows count of all employees
2. **💰 Total Salary Paid** - Displays total salaries in lakhs (₹X.XL)
3. **📅 Pending Leaves** - Number of pending leave requests
4. **📊 Attendance Reports** - Total attendance records

### Quick Actions (8 Actions)
```javascript
➕ Add Employee
📊 View Reports
💰 Add Salary
✏️ Edit Salary
🗑️ Delete Salary
📈 View Charts
📅 View Attendance
⚙️ Settings
```

### Admin Capabilities Section
Visual showcase of admin powers:
- ✅ Add/Edit/Delete Employees
- 💰 Manage Salaries
- 📊 View All Reports & Charts
- 📅 Full Attendance Access

### What Admin Can Do:
- ✅ Add new employees
- ✅ Edit employee details
- ✅ Delete employees
- ✅ Add/Edit/Delete salaries
- ✅ Generate salary slips (PDF)
- ✅ View all attendance reports
- ✅ Access analytics dashboard
- ✅ View charts and graphs
- ✅ Manage all departments

### What Admin CANNOT Do:
- ❌ Nothing - Full access to everything!

---

## 🧾 HR DASHBOARD (MANAGER)

### Header Section
```
🧾 HR Dashboard
Welcome back, Manager • Manage attendance, generate salaries, and mark payments
```

### Stats Cards (4 Cards)
1. **👥 Employee List** - Shows total employee count
2. **✅ Attendance Today** - Employees present today
3. **💵 Salary To Generate** - Pending salary generations
4. **✓ Mark Paid** - Number of salaries marked as paid

### Quick Actions (5 Actions)
```javascript
👥 View Employee List
✅ Mark Attendance
💵 Generate Salary
✓ Mark Paid
📊 View Reports
```

### HR Capabilities Section
Visual showcase of HR powers:
- 👥 View Employee List
- ✅ Mark Attendance
- 💵 Generate & Mark Paid
- ❌ No Delete Access

### What HR/Manager Can Do:
- ✅ View employee list
- ✅ Mark attendance for employees
- ✅ Generate salaries
- ✅ Mark salaries as paid
- ✅ View reports (limited)
- ✅ Approve/reject leave requests

### What HR/Manager CANNOT Do:
- ❌ Delete employees
- ❌ Delete salary records
- ❌ Add new employees (restricted)
- ❌ Full analytics access
- ❌ System settings

---

## 👩‍💻 EMPLOYEE DASHBOARD (USER)

### Header Section
```
👩‍💻 Employee Dashboard
Welcome back, John Doe • View your attendance, salary, and download payslips
```

### Stats Cards (4 Cards)
1. **📊 My Attendance** - Attendance percentage (e.g., 95%)
2. **💰 My Salary** - Personal salary (₹XXK)
3. **🏖️ Leave Balance** - Remaining leave days
4. **📄 Payslips** - Number of available payslips

### Quick Actions (4 Actions)
```javascript
📊 My Attendance
💰 My Salary
📄 Download Payslip
🏖️ Apply Leave
```

### Employee Access Section
Visual showcase of employee access:
- 📊 View My Attendance
- 💰 View My Salary
- 📄 Download Payslip
- ❌ No Add/Delete Access

### What Employee Can Do:
- ✅ View their own attendance records
- ✅ View their own salary details
- ✅ Download personal payslips (PDF)
- ✅ Apply for leave
- ✅ Check-in/check-out
- ✅ View personal performance

### What Employee CANNOT Do:
- ❌ See other employees' data
- ❌ Add/edit/delete anything
- ❌ Generate salaries
- ❌ Mark attendance for others
- ❌ Access reports or analytics
- ❌ View system-wide information

---

## 📊 Feature Comparison Table

| Feature | Admin | HR/Manager | Employee |
|---------|-------|------------|----------|
| **View All Employees** | ✅ Full | ✅ View Only | ❌ No |
| **Add Employee** | ✅ Yes | ❌ No | ❌ No |
| **Edit Employee** | ✅ Yes | ⚠️ Limited | ❌ No |
| **Delete Employee** | ✅ Yes | ❌ No | ❌ No |
| **View Attendance** | ✅ All | ✅ All | ⚠️ Own Only |
| **Mark Attendance** | ✅ Yes | ✅ Yes | ❌ No |
| **View Salary** | ✅ All | ✅ All | ⚠️ Own Only |
| **Add Salary** | ✅ Yes | ❌ No | ❌ No |
| **Edit Salary** | ✅ Yes | ❌ No | ❌ No |
| **Delete Salary** | ✅ Yes | ❌ No | ❌ No |
| **Generate Salary** | ✅ Yes | ✅ Yes | ❌ No |
| **Mark Paid** | ✅ Yes | ✅ Yes | ❌ No |
| **Download Payslip** | ✅ All | ✅ All | ⚠️ Own Only |
| **View Reports** | ✅ Full | ⚠️ Limited | ❌ No |
| **View Charts** | ✅ Yes | ❌ No | ❌ No |
| **Analytics Dashboard** | ✅ Yes | ❌ No | ❌ No |
| **Check-In/Out** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Apply Leave** | ✅ Yes | ✅ Yes | ✅ Yes |

**Legend:**
- ✅ Full Access
- ⚠️ Limited/Own Data Only
- ❌ No Access

---

## 🔄 How Role Detection Works

### 1. **Login Process**
```javascript
// When user logs in, their role is saved
localStorage.setItem('loggedInUser', JSON.stringify({
  email: 'admin@hrm.com',
  role: 'HR Admin',  // This determines the dashboard
  name: 'Admin User',
  id: 'admin1',
  department: 'Administration'
}));
```

### 2. **Dashboard Loading**
```javascript
// Dashboard reads the logged-in user
const [currentUser, setCurrentUser] = useState(() => {
  const user = localStorage.getItem('loggedInUser');
  return user ? JSON.parse(user) : { role: 'HR Admin', name: 'Admin' };
});
```

### 3. **Dynamic Stats Calculation**
```javascript
const getRoleBasedStats = () => {
  const role = currentUser.role;
  
  if (role === 'Admin' || role === 'HR Admin') {
    // Return Admin stats
  } else if (role === 'Manager' || role === 'HR') {
    // Return HR stats
  } else {
    // Return Employee stats
  }
};
```

### 4. **Conditional Rendering**
```javascript
// Different header for each role
{(currentUser.role === 'Admin' || currentUser.role === 'HR Admin') && (
  <h2>🧑‍💼 Admin Dashboard</h2>
)}

{(currentUser.role === 'Manager' || currentUser.role === 'HR') && (
  <h2>🧾 HR Dashboard</h2>
)}

{currentUser.role === 'Employee' && (
  <h2>👩‍💻 Employee Dashboard</h2>
)}
```

---

## 🎨 Visual Design Differences

### Admin Dashboard
- **Color Theme:** Purple gradient (`#667eea` to `#764ba2`)
- **Stats Colors:** Blue, Green, Orange, Purple
- **Capabilities Card:** Purple gradient background
- **Icon:** 🧑‍💼

### HR Dashboard  
- **Color Theme:** Purple gradient (same as Admin for header)
- **Stats Colors:** Blue, Green, Orange, Purple
- **Capabilities Card:** Green gradient background (`#10b981`)
- **Icon:** 🧾

### Employee Dashboard
- **Color Theme:** Purple gradient (same header style)
- **Stats Colors:** Blue, Green, Orange, Purple
- **Access Card:** Blue gradient background (`#3b82f6`)
- **Icon:** 👩‍💻

---

## 🧪 Testing Steps

### Test Admin Dashboard

1. **Login as Admin**
   ```
   Email: admin@hrm.com
   Password: admin123
   ```

2. **Verify Admin Features:**
   - Check stats show "Total Salary Paid" and "Attendance Reports"
   - Verify 8 quick actions are visible
   - Confirm "Admin Capabilities" section appears
   - Test Add/Edit/Delete functionality

3. **Navigate Sidebar:**
   - Should see all 7 menu items
   - Analytics, Salary, and Employee pages accessible

### Test HR Dashboard

1. **Logout and Login as HR**
   ```
   Email: manager@hrm.com
   Password: manager123
   ```

2. **Verify HR Features:**
   - Check stats show "Salary To Generate" and "Mark Paid"
   - Verify only 5 quick actions
   - Confirm "HR Capabilities" section with green theme
   - Test that delete options are hidden/disabled

3. **Navigate Sidebar:**
   - Should see 5 menu items (Role Dashboard, Dashboard, Attendance, Leave, Analytics)
   - No Salary or Employee page access

### Test Employee Dashboard

1. **Logout and Login as Employee**
   ```
   Email: employee@hrm.com
   Password: employee123
   ```

2. **Verify Employee Features:**
   - Check stats show "My Attendance %" and "My Salary"
   - Verify only 4 quick actions (all personal)
   - Confirm "Your Access" section with blue theme
   - Verify NO add/edit/delete buttons anywhere

3. **Navigate Sidebar:**
   - Should see only 4 items (My Dashboard, Overview, My Attendance, My Leave)
   - Data shows only personal information

4. **Test Restrictions:**
   - Try to access `/employees` page → Should be blocked
   - Check activities → Should see only own activities
   - Verify payslip download shows only own slips

---

## 🛡️ Security Implementation

### Role-Based Access Control (RBAC)

```javascript
// Activities filtered by role
activities.filter(activity => {
  if (currentUser.role === 'Employee') {
    return activity.userId === currentUser.id;
  }
  return true; // Admin/HR see all
})
```

### Protected Routes
- Sidebar menu filters based on role
- Direct URL access blocked by role check
- API calls (if added) should verify role server-side

### Data Isolation
- **Admin:** Sees all employees, all salaries, all attendance
- **HR:** Sees all employees (view-only), can manage salaries
- **Employee:** Sees ONLY their own data

---

## 📝 Code Implementation Details

### Stats Configuration

**Admin Stats:**
```javascript
[
  { title: "Total Employees", value: "50", icon: "👥" },
  { title: "Total Salary Paid", value: "₹25.5L", icon: "💰" },
  { title: "Pending Leaves", value: "8", icon: "📅" },
  { title: "Attendance Reports", value: "150", icon: "📊" }
]
```

**HR Stats:**
```javascript
[
  { title: "Employee List", value: "50", icon: "👥" },
  { title: "Attendance Today", value: "45", icon: "✅" },
  { title: "Salary To Generate", value: "12", icon: "💵" },
  { title: "Mark Paid", value: "38", icon: "✓" }
]
```

**Employee Stats:**
```javascript
[
  { title: "My Attendance", value: "95%", icon: "📊" },
  { title: "My Salary", value: "₹45K", icon: "💰" },
  { title: "Leave Balance", value: "24", icon: "🏖️" },
  { title: "Payslips", value: "12", icon: "📄" }
]
```

---

## 🚀 Usage Tips

### For Administrators
1. Use the Admin dashboard to get a complete overview
2. Check "Total Salary Paid" to monitor payroll
3. Use quick actions for common tasks
4. View charts to track trends

### For HR Managers
1. Focus on daily operations (attendance, salary generation)
2. Use "Mark Attendance" quick action frequently
3. Generate salaries and mark them as paid
4. View reports for team insights

### For Employees
1. Check your attendance percentage regularly
2. Download payslips at month-end
3. Monitor leave balance before applying
4. Use check-in/check-out for daily attendance

---

## 🔧 Customization Options

### Adding More Roles
To add a new role (e.g., "Supervisor"):

1. **Add demo user in Login.jsx:**
```javascript
{ 
  email: "supervisor@hrm.com", 
  password: "super123", 
  role: "Supervisor" 
}
```

2. **Update Dashboard.jsx getRoleBasedStats():**
```javascript
else if (role === 'Supervisor') {
  return [
    // Custom supervisor stats
  ];
}
```

3. **Update Sidebar.jsx getMenuItems():**
```javascript
if (role === 'Supervisor') {
  return [
    // Custom supervisor menu
  ];
}
```

### Modifying Stats
Edit the `getRoleBasedStats()` function in [Dashboard.jsx](src/pages/Dashboard.jsx):

```javascript
// Change stat calculation
const totalSalaryPaid = salaries.reduce((sum, sal) => 
  sum + (sal.netSalary || 0), 0
);

// Update display value
{ 
  title: "Total Salary Paid", 
  value: `₹${(totalSalaryPaid / 100000).toFixed(1)}L` 
}
```

---

## 🐛 Troubleshooting

### Issue: Wrong dashboard displayed
**Solution:** Clear localStorage and login again
```javascript
localStorage.clear();
// Then login with correct credentials
```

### Issue: Stats not updating
**Solution:** Refresh page or check localStorage data
```javascript
// Check if data exists
console.log(localStorage.getItem('employees'));
console.log(localStorage.getItem('salaries'));
```

### Issue: Quick actions not working
**Solution:** Verify `handleQuickAction()` function handles all action types

### Issue: Employee sees other users' data
**Solution:** Check filter logic in activities and data sections:
```javascript
.filter(activity => {
  if (currentUser.role === 'Employee') {
    return activity.userId === currentUser.id;
  }
  return true;
})
```

---

## 📚 Summary

Your MKHRM system now has:

✅ **3 Distinct Dashboards**
- Admin: Full control with 8 actions
- HR: Limited management with 5 actions  
- Employee: Personal view with 4 actions

✅ **Role-Based Stats**
- Each role sees relevant metrics
- Dynamic calculations based on real data

✅ **Visual Differentiation**
- Unique headers for each role
- Color-coded capability sections
- Role-specific icons

✅ **Security & Privacy**
- Employees see only their data
- Role-based filtering throughout
- Protected navigation

---

## 🎯 Next Steps

1. **Test all 3 dashboards** using demo accounts
2. **Add real employee data** to see accurate stats
3. **Customize quick actions** based on your needs
4. **Implement backend API** for production security
5. **Add role-based permissions** to other pages

---

**Need Help?** 
- Check [LOGIN_SYSTEM_GUIDE.md](LOGIN_SYSTEM_GUIDE.md) for authentication details
- See [CHECK_IN_ROLE_BASED_GUIDE.md](CHECK_IN_ROLE_BASED_GUIDE.md) for role-based features
- Review [ADVANCED_FEATURES_GUIDE.md](ADVANCED_FEATURES_GUIDE.md) for additional features

**Happy Managing! 🎉**
