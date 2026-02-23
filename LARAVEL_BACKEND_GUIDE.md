# 🔥 Laravel Backend API - Complete Setup Guide

## Architecture Overview

```
Next.js Frontend (Port 3000)
        ↓ HTTP/JSON
Laravel API (Port 8000)
        ↓ Eloquent ORM
MySQL/PostgreSQL Database
```

---

## Phase 1: Laravel Project Setup

### 1.1 Create Laravel Project

```bash
cd c:\wamp64\www
composer create-project laravel/laravel mkhrm-api
cd mkhrm-api
```

### 1.2 Install Required Packages

```bash
# API Authentication
composer require laravel/sanctum

# CORS Support
composer require fruitcake/laravel-cors

# Optional: For better API responses
composer require spatie/laravel-query-builder
```

### 1.3 Database Configuration

**.env file:**
```env
APP_NAME="HRM API"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hrm_database
DB_USERNAME=root
DB_PASSWORD=

# For PostgreSQL
# DB_CONNECTION=pgsql
# DB_PORT=5432
```

### 1.4 Create Database

```sql
-- MySQL
CREATE DATABASE hrm_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- PostgreSQL
CREATE DATABASE hrm_database;
```

---

## Phase 2: Database Migrations

### 2.1 Employees Table

```bash
php artisan make:migration create_employees_table
```

```php
// database/migrations/xxxx_create_employees_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 20);
            $table->string('role');
            $table->string('department');
            $table->decimal('salary', 10, 2);
            $table->enum('status', ['Active', 'On Leave', 'Inactive'])->default('Active');
            $table->string('password');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
```

### 2.2 Attendance Table

```bash
php artisan make:migration create_attendance_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->time('check_in_time')->nullable();
            $table->time('check_out_time')->nullable();
            $table->enum('status', ['Present', 'Absent', 'Late', 'Half Day', 'Leave'])->default('Present');
            $table->string('notes')->nullable();
            $table->timestamps();
            
            $table->unique(['employee_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
    }
};
```

### 2.3 Leaves Table

```bash
php artisan make:migration create_leaves_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leaves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Unpaid Leave']);
            $table->date('start_date');
            $table->date('end_date');
            $table->integer('days_count');
            $table->text('reason');
            $table->enum('status', ['Pending', 'Approved', 'Rejected'])->default('Pending');
            $table->foreignId('approved_by')->nullable()->constrained('employees');
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leaves');
    }
};
```

### 2.4 Salaries Table

```bash
php artisan make:migration create_salaries_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained()->onDelete('cascade');
            $table->string('month'); // January 2026
            $table->integer('year');
            $table->decimal('basic_salary', 10, 2);
            $table->decimal('allowances', 10, 2)->default(0);
            $table->decimal('deductions', 10, 2)->default(0);
            $table->decimal('bonus', 10, 2)->default(0);
            $table->decimal('net_salary', 10, 2);
            $table->integer('working_days');
            $table->integer('present_days');
            $table->enum('status', ['Generated', 'Paid'])->default('Generated');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            
            $table->unique(['employee_id', 'month', 'year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salaries');
    }
};
```

### 2.5 Run Migrations

```bash
php artisan migrate
```

---

## Phase 3: Models

### 3.1 Employee Model

```bash
php artisan make:model Employee
```

```php
<?php
// app/Models/Employee.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'role',
        'department',
        'salary',
        'status',
        'password',
    ];

    protected $hidden = [
        'password',
    ];

    protected $casts = [
        'salary' => 'decimal:2',
    ];

    // Relationships
    public function attendance()
    {
        return $this->hasMany(Attendance::class);
    }

    public function leaves()
    {
        return $this->hasMany(Leave::class);
    }

    public function salaries()
    {
        return $this->hasMany(Salary::class);
    }
}
```

### 3.2 Attendance Model

```php
<?php
// app/Models/Attendance.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory;

    protected $table = 'attendance';

    protected $fillable = [
        'employee_id',
        'date',
        'check_in_time',
        'check_out_time',
        'status',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'check_in_time' => 'datetime:H:i',
        'check_out_time' => 'datetime:H:i',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}
```

### 3.3 Leave Model

```php
<?php
// app/Models/Leave.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Leave extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'type',
        'start_date',
        'end_date',
        'days_count',
        'reason',
        'status',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'approved_at' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function approver()
    {
        return $this->belongsTo(Employee::class, 'approved_by');
    }
}
```

### 3.4 Salary Model

```php
<?php
// app/Models/Salary.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Salary extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'month',
        'year',
        'basic_salary',
        'allowances',
        'deductions',
        'bonus',
        'net_salary',
        'working_days',
        'present_days',
        'status',
        'paid_at',
    ];

    protected $casts = [
        'basic_salary' => 'decimal:2',
        'allowances' => 'decimal:2',
        'deductions' => 'decimal:2',
        'bonus' => 'decimal:2',
        'net_salary' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}
```

---

## Phase 4: Controllers

### 4.1 Employee Controller

```bash
php artisan make:controller Api/EmployeeController --api
```

```php
<?php
// app/Http/Controllers/Api/EmployeeController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class EmployeeController extends Controller
{
    // GET /api/employees
    public function index()
    {
        $employees = Employee::with(['attendance', 'leaves'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $employees,
        ]);
    }

    // POST /api/employees
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:employees',
            'phone' => 'required|string|max:20',
            'role' => 'required|string',
            'department' => 'required|string',
            'salary' => 'required|numeric|min:0',
            'status' => 'in:Active,On Leave,Inactive',
        ]);

        $validated['password'] = Hash::make('password123'); // Default password

        $employee = Employee::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Employee created successfully',
            'data' => $employee,
        ], 201);
    }

    // GET /api/employees/{id}
    public function show($id)
    {
        $employee = Employee::with(['attendance', 'leaves', 'salaries'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $employee,
        ]);
    }

    // PUT /api/employees/{id}
    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'email' => 'email|unique:employees,email,' . $id,
            'phone' => 'string|max:20',
            'role' => 'string',
            'department' => 'string',
            'salary' => 'numeric|min:0',
            'status' => 'in:Active,On Leave,Inactive',
        ]);

        $employee->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Employee updated successfully',
            'data' => $employee,
        ]);
    }

    // DELETE /api/employees/{id}
    public function destroy($id)
    {
        $employee = Employee::findOrFail($id);
        $employee->delete();

        return response()->json([
            'success' => true,
            'message' => 'Employee deleted successfully',
        ]);
    }

    // GET /api/employees/stats
    public function stats()
    {
        $stats = [
            'total_employees' => Employee::count(),
            'active_employees' => Employee::where('status', 'Active')->count(),
            'on_leave' => Employee::where('status', 'On Leave')->count(),
            'inactive' => Employee::where('status', 'Inactive')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
```

### 4.2 Attendance Controller

```bash
php artisan make:controller Api/AttendanceController
```

```php
<?php
// app/Http/Controllers/Api/AttendanceController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AttendanceController extends Controller
{
    // POST /api/attendance/mark
    public function mark(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'date' => 'required|date',
            'check_in_time' => 'required',
            'status' => 'required|in:Present,Absent,Late,Half Day,Leave',
        ]);

        $attendance = Attendance::updateOrCreate(
            [
                'employee_id' => $validated['employee_id'],
                'date' => $validated['date'],
            ],
            [
                'check_in_time' => $validated['check_in_time'],
                'status' => $validated['status'],
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Attendance marked successfully',
            'data' => $attendance,
        ]);
    }

    // GET /api/attendance/{date}
    public function getByDate($date)
    {
        $attendance = Attendance::with('employee')
            ->whereDate('date', $date)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $attendance,
        ]);
    }

    // GET /api/attendance/employee/{employee_id}
    public function getByEmployee($employee_id)
    {
        $attendance = Attendance::where('employee_id', $employee_id)
            ->orderBy('date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $attendance,
        ]);
    }
}
```

### 4.3 Leave Controller

```bash
php artisan make:controller Api/LeaveController --api
```

```php
<?php
// app/Http/Controllers/Api/LeaveController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Leave;
use Illuminate\Http\Request;
use Carbon\Carbon;

class LeaveController extends Controller
{
    public function index()
    {
        $leaves = Leave::with('employee', 'approver')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $leaves,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'type' => 'required|in:Sick Leave,Casual Leave,Paid Leave,Unpaid Leave',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'required|string',
        ]);

        // Calculate days count
        $start = Carbon::parse($validated['start_date']);
        $end = Carbon::parse($validated['end_date']);
        $validated['days_count'] = $start->diffInDays($end) + 1;

        $leave = Leave::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Leave application submitted',
            'data' => $leave,
        ], 201);
    }

    // PATCH /api/leaves/{id}/status
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:Approved,Rejected',
            'approved_by' => 'required|exists:employees,id',
        ]);

        $leave = Leave::findOrFail($id);
        $leave->update([
            'status' => $validated['status'],
            'approved_by' => $validated['approved_by'],
            'approved_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Leave {$validated['status']}",
            'data' => $leave,
        ]);
    }
}
```

### 4.4 Salary Controller

```bash
php artisan make:controller Api/SalaryController
```

```php
<?php
// app/Http/Controllers/Api/SalaryController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salary;
use App\Models\Employee;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Carbon\Carbon;

class SalaryController extends Controller
{
    // POST /api/salary/generate
    public function generate(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'month' => 'required|string',
            'year' => 'required|integer',
        ]);

        $employee = Employee::findOrFail($validated['employee_id']);

        // Calculate present days
        $presentDays = Attendance::where('employee_id', $employee->id)
            ->whereYear('date', $validated['year'])
            ->whereMonth('date', Carbon::parse($validated['month'])->month)
            ->whereIn('status', ['Present', 'Late'])
            ->count();

        $workingDays = 26; // Assume 26 working days per month
        
        // Calculate net salary
        $basicSalary = $employee->salary;
        $allowances = $basicSalary * 0.1; // 10% allowances
        $deductions = ($workingDays - $presentDays) * ($basicSalary / $workingDays);
        $netSalary = $basicSalary + $allowances - $deductions;

        $salary = Salary::updateOrCreate(
            [
                'employee_id' => $employee->id,
                'month' => $validated['month'],
                'year' => $validated['year'],
            ],
            [
                'basic_salary' => $basicSalary,
                'allowances' => $allowances,
                'deductions' => $deductions,
                'bonus' => 0,
                'net_salary' => $netSalary,
                'working_days' => $workingDays,
                'present_days' => $presentDays,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Salary generated successfully',
            'data' => $salary,
        ]);
    }

    // GET /api/salary/employee/{employee_id}
    public function getByEmployee($employee_id)
    {
        $salaries = Salary::where('employee_id', $employee_id)
            ->orderBy('year', 'desc')
            ->orderBy('month', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $salaries,
        ]);
    }

    // PATCH /api/salary/{id}/mark-paid
    public function markPaid($id)
    {
        $salary = Salary::findOrFail($id);
        $salary->update([
            'status' => 'Paid',
            'paid_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Salary marked as paid',
            'data' => $salary,
        ]);
    }
}
```

---

## Phase 5: API Routes

```php
<?php
// routes/api.php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\LeaveController;
use App\Http\Controllers\Api\SalaryController;

// Public routes (if any)
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    
    // Employees
    Route::apiResource('employees', EmployeeController::class);
    Route::get('employees/stats', [EmployeeController::class, 'stats']);
    
    // Attendance
    Route::post('attendance/mark', [AttendanceController::class, 'mark']);
    Route::get('attendance/date/{date}', [AttendanceController::class, 'getByDate']);
    Route::get('attendance/employee/{employee_id}', [AttendanceController::class, 'getByEmployee']);
    
    // Leaves
    Route::apiResource('leaves', LeaveController::class);
    Route::patch('leaves/{id}/status', [LeaveController::class, 'updateStatus']);
    
    // Salary
    Route::post('salary/generate', [SalaryController::class, 'generate']);
    Route::get('salary/employee/{employee_id}', [SalaryController::class, 'getByEmployee']);
    Route::patch('salary/{id}/mark-paid', [SalaryController::class, 'markPaid']);
});
```

---

## Phase 6: CORS Configuration

```php
<?php
// config/cors.php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => ['http://localhost:3000'], // Next.js URL

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,
];
```

---

## Phase 7: Testing Commands

```bash
# Start Laravel server
php artisan serve

# Test endpoints with curl
curl http://localhost:8000/api/employees

# Or use Postman/Insomnia
GET     http://localhost:8000/api/employees
POST    http://localhost:8000/api/employees
PUT     http://localhost:8000/api/employees/1
DELETE  http://localhost:8000/api/employees/1
```

---

## Complete! Backend API Ready! 🚀

Now connect it to your Next.js frontend using the API client we created!
