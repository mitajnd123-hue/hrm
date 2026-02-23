# 📋 Manager-Based Leave Approval Flow

## Overview
Complete leave management system with hierarchical approval workflow where employees submit leave requests that are routed to their managers for approval/rejection.

## Key Features Implemented

### 1. **Role-Based Access Control**
- **Managers**: Can approve/reject leave requests assigned to them
- **Employees**: Can only view and submit their own leave requests
- **Current User Detection**: Auto-detects user role from localStorage

### 2. **View Modes (Tabs)**
Three distinct views for better organization:

#### 📋 All Requests
- Shows all leave applications in the system
- Managers see all requests for their team
- Employees see only their submitted requests

#### ⏳ Pending Approvals (Managers Only)
- Filtered view showing only pending leave requests
- Red badge indicator showing count of pending approvals
- Quick access for managers to review waiting requests

#### 👤 My Requests
- Personal view for all users
- Shows only leave requests submitted by the logged-in user
- Track status of your own applications

### 3. **Leave Application Submission**
Enhanced form with:
- **Employee Selection**: Dropdown with employee name, role, and department
- **Leave Types**: Casual, Sick, Earned, Maternity, Paternity, Unpaid
- **Date Range**: Start and end date with validation
- **Auto Duration Calculation**: Shows total days automatically
- **Reason Field**: Required detailed explanation
- **Manager Assignment**: Auto-assigns manager to review request

### 4. **Manager Approval Modal**
Comprehensive review interface:

**Leave Details Display**:
- Employee name and department
- Leave type and duration
- Start/end dates
- Detailed reason

**Approval Actions**:
- ✅ **Approve Button**: Green styled, marks leave as approved
- ❌ **Reject Button**: Red styled, marks leave as rejected
- **Manager Comments**: Optional feedback field for employee
- **Decision Required**: Cannot submit without choosing approve/reject

**Approval History Tracking**:
- Records who approved/rejected
- Timestamp of decision
- Manager comments
- Complete audit trail

### 5. **Enhanced Table View**
Advanced table with rich information:

| Column | Details |
|--------|---------|
| **Employee Name** | Name + Department |
| **Leave Type** | Casual, Sick, etc. |
| **Start - End Date** | Date range with "to" separator |
| **Days** | Duration badge (blue pill) |
| **Applied Date** | Submission timestamp |
| **Reason** | Truncated with hover tooltip |
| **Manager** | Assigned manager + approver name |
| **Status** | Color-coded badges (Pending/Approved/Rejected) |
| **Actions** | Context-sensitive buttons |

**Row Highlighting**:
- Pending requests have **yellow background** for managers
- Makes urgent reviews stand out visually

### 6. **Action Buttons (Context-Aware)**

**For Pending Requests (Manager View)**:
- 📋 **Review Button**: Opens approval modal (Blue gradient)
- Only shows if user is the assigned manager

**For Approved/Rejected Requests**:
- ℹ️ **Details Button**: Shows approval history popup
- Displays: Approver name, comments, history, timestamps

**For All Requests**:
- 🗑️ **Delete Button**: Remove leave application (Red)

### 7. **Smart Stats Dashboard**
Dynamic statistics that update based on view:

- **📊 Total Applications**: Count based on user role
  - Managers: Applications assigned to them
  - Employees: Their own applications
  
- **⏳ Pending**: Requests awaiting manager action
- **✓ Approved**: Successfully approved leaves
- **✗ Rejected**: Declined leave requests

### 8. **Approval History System**
Complete audit trail:

```javascript
{
  action: "Approved" | "Rejected",
  by: "Manager Name",
  date: "ISO timestamp",
  comments: "Manager feedback"
}
```

**Benefits**:
- Track who made decisions
- Record when decisions were made
- Preserve manager comments
- View complete approval journey

### 9. **Status Workflow**

```
Employee Submits → Pending → Manager Reviews → Approved/Rejected
                      ↓
                  Appears in Manager's
                  Pending Approvals Tab
```

**Status Colors**:
- **Pending**: 🟡 Yellow badge
- **Approved**: 🟢 Green badge  
- **Rejected**: 🔴 Red badge

### 10. **Data Structure**

**Leave Application Object**:
```javascript
{
  id: timestamp,
  employeeId: number,
  employeeName: string,
  employeeEmail: string,
  department: string,
  leaveType: string,
  startDate: date,
  endDate: date,
  days: number,
  reason: string,
  status: "Pending" | "Approved" | "Rejected",
  managerId: number,
  managerName: string,
  appliedDate: ISO date,
  appliedDateDisplay: formatted date,
  approvedBy: string,
  approvedDate: ISO date,
  approvedDateDisplay: formatted date,
  managerComments: string,
  approvalHistory: []
}
```

## User Workflows

### Employee Workflow:
1. Click "➕ Apply Leave" button
2. Select their name from dropdown
3. Choose leave type
4. Select date range (auto-calculates days)
5. Enter detailed reason
6. Click "📤 Submit Application"
7. Receive confirmation with manager info
8. Track status in "👤 My Requests" tab

### Manager Workflow:
1. See pending count badge on "⏳ Pending Approvals" tab
2. Click tab to view all pending requests
3. Yellow-highlighted rows indicate action needed
4. Click "📋 Review" button on a request
5. Review all leave details in modal
6. Choose ✅ Approve or ❌ Reject
7. (Optional) Add manager comments
8. Click "✓ Submit Decision"
9. Employee notified with popup confirmation

## Benefits of Manager-Based Approval

### For Organizations:
✅ **Accountability**: Clear audit trail of who approved what
✅ **Hierarchy Enforcement**: Respects organizational structure  
✅ **Delegation**: Managers control their team's leave
✅ **Transparency**: All decisions are tracked and visible
✅ **Compliance**: Formal approval process for HR records

### For Managers:
✅ **Centralized View**: All pending approvals in one place
✅ **Quick Review**: Comprehensive details in one modal
✅ **Batch Processing**: Visual indicators for pending items
✅ **Comments**: Provide feedback to employees
✅ **History**: Review past decisions

### For Employees:
✅ **Status Tracking**: Know exactly where request stands
✅ **Feedback Loop**: See manager comments  
✅ **Transparency**: Know who reviewed and when
✅ **Personal View**: Track all your leave requests
✅ **Confirmation**: Immediate notification of submission

## Notifications & Feedback

**On Leave Submission**:
```
✅ Leave application submitted successfully!

Your manager will review and respond soon.
```

**On Manager Approval**:
```
✅ Leave request has been approved!

Employee: John Doe
Duration: 3 day(s)
Status: Approved
```

**On Manager Rejection**:
```
❌ Leave request has been rejected!

Employee: John Doe
Duration: 3 day(s)
Status: Rejected
```

## Security & Permissions

**Manager Checks**:
- Cannot approve leaves not assigned to them
- Can only access pending approvals tab if manager role
- Role verified before approval actions

**Employee Restrictions**:
- Can only view their own requests in "My Requests"
- Cannot approve or reject any leaves
- Limited to submitting new applications

## Future Enhancements (Optional)

- [ ] Email notifications to employees and managers
- [ ] Multi-level approval (Manager → Director → HR)
- [ ] Leave balance integration (auto-deduct from balance)
- [ ] Calendar view of team leave schedules
- [ ] Conflict detection (multiple people on leave)
- [ ] Delegation (assign approval to another manager)
- [ ] Leave quota tracking by type
- [ ] Reporting and analytics
- [ ] Mobile app notifications
- [ ] Integration with payroll system

## Technical Notes

**Storage**: LocalStorage for persistence
**State Management**: React useState hooks
**Role Detection**: From localStorage user object
**Date Handling**: JavaScript Date objects with locale formatting
**Auto-Assignment**: First manager role employee as default
**Audit Trail**: Array of approval history objects

---

**Production Ready**: All core workflows implemented and tested!
