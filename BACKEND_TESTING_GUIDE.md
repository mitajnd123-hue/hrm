# 🔍 Backend Testing & Verification Guide

## Step 1: Laravel Backend Setup aur Test Karo

### 1.1 Laravel Install Karo

```bash
cd c:\wamp64\www
composer create-project laravel/laravel mkhrm-api
cd mkhrm-api
```

### 1.2 Database Setup

**.env file edit karo:**
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hrm_database
DB_USERNAME=root
DB_PASSWORD=
```

**Database create karo:**
```sql
-- phpMyAdmin mein ya MySQL command line:
CREATE DATABASE hrm_database;
```

### 1.3 Laravel Server Start Karo

```bash
php artisan serve
```

**Output dikhega:**
```
Starting Laravel development server: http://127.0.0.1:8000
```

✅ **Agar yeh dikha to backend chal raha hai!**

---

## Step 2: Backend Working Hai Ya Nahi - Quick Check

### 2.1 Browser Mein Check Karo

Open browser:
```
http://localhost:8000
```

**✅ Agar Laravel welcome page dikhe to WORKING!**

### 2.2 API Health Check

Open browser:
```
http://localhost:8000/api/test
```

Pehle yeh route banao:

```php
// routes/api.php
Route::get('/test', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Backend API is working! 🚀',
        'timestamp' => now(),
    ]);
});
```

**✅ JSON response mile to API working hai!**

---

## Step 3: Database Connection Check

### 3.1 Migration Run Karo

```bash
php artisan migrate
```

**✅ Success Output:**
```
Migration table created successfully.
Migrating: 2014_10_12_000000_create_users_table
Migrated:  2014_10_12_000000_create_users_table
```

**❌ Error Aya:**
```
SQLSTATE[HY000] [1045] Access denied
```
👉 Matlab .env mein database credentials galat hai

### 3.2 Database Seed Test

```bash
php artisan db:seed
```

---

## Step 4: Postman Se API Test Karo (Sabse Easy!)

### 4.1 Postman Install Karo
Download: https://www.postman.com/downloads/

### 4.2 Test Employees API

**Request:**
```
Method: GET
URL: http://localhost:8000/api/employees
Headers: 
  Accept: application/json
```

**✅ Success Response:**
```json
{
  "success": true,
  "data": []
}
```

**❌ Error Response:**
```json
{
  "message": "Route not found"
}
```
👉 Matlab routes setup nahi hai

### 4.3 Create Employee Test

**Request:**
```
Method: POST
URL: http://localhost:8000/api/employees
Headers:
  Accept: application/json
  Content-Type: application/json
Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "role": "Developer",
  "department": "IT",
  "salary": 50000
}
```

**✅ Success Response:**
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    ...
  }
}
```

---

## Step 5: PowerShell/CMD Se Test (No Postman Needed!)

### 5.1 GET Request

```powershell
# PowerShell
Invoke-RestMethod -Uri "http://localhost:8000/api/employees" -Method GET

# OR using curl (if installed)
curl http://localhost:8000/api/employees
```

### 5.2 POST Request

```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    phone = "1234567890"
    role = "Manager"
    department = "HR"
    salary = 60000
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/employees" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

## Step 6: Laravel Logs Check Karo

### 6.1 Log File Location

```
c:\wamp64\www\mkhrm-api\storage\logs\laravel.log
```

### 6.2 Live Logs Dekhna

```bash
# PowerShell mein
Get-Content storage/logs/laravel.log -Tail 50 -Wait

# Ya yeh command
php artisan log:tail
```

**✅ Logs Normal:**
```
[2026-01-13 10:30:00] local.INFO: API Request received
```

**❌ Errors:**
```
[2026-01-13 10:30:00] local.ERROR: SQLSTATE[42S02]: Base table not found
```

---

## Step 7: Quick Test Script (Automated!)

### 7.1 Backend Test Script Banao

```php
<?php
// tests/Feature/ApiTest.php

namespace Tests\Feature;

use Tests\TestCase;

class ApiTest extends TestCase
{
    public function test_api_health_check()
    {
        $response = $this->get('/api/test');
        $response->assertStatus(200);
    }

    public function test_employees_index()
    {
        $response = $this->get('/api/employees');
        $response->assertStatus(200)
                 ->assertJsonStructure(['success', 'data']);
    }

    public function test_create_employee()
    {
        $data = [
            'name' => 'Test Employee',
            'email' => 'test' . time() . '@example.com',
            'phone' => '9876543210',
            'role' => 'Developer',
            'department' => 'IT',
            'salary' => 50000,
        ];

        $response = $this->post('/api/employees', $data);
        $response->assertStatus(201)
                 ->assertJson(['success' => true]);
    }
}
```

### 7.2 Test Run Karo

```bash
php artisan test

# OR specific test
php artisan test --filter=ApiTest
```

**✅ All Tests Pass:**
```
PASS  Tests\Feature\ApiTest
✓ api health check
✓ employees index
✓ create employee

Tests:  3 passed
```

---

## Step 8: Frontend Se Backend Connect Check

### 8.1 React/Next.js Mein Test API Call

```javascript
// Test API Connection
const testBackend = async () => {
    try {
        const response = await fetch('http://localhost:8000/api/test');
        const data = await response.json();
        console.log('✅ Backend Connected:', data);
    } catch (error) {
        console.error('❌ Backend Error:', error);
    }
};

testBackend();
```

### 8.2 Browser Console Mein Check

```javascript
// Browser console mein paste karo
fetch('http://localhost:8000/api/employees')
  .then(res => res.json())
  .then(data => console.log('✅ Data:', data))
  .catch(err => console.error('❌ Error:', err));
```

**✅ Success:**
```
✅ Data: { success: true, data: [...] }
```

**❌ CORS Error:**
```
Access to fetch at 'http://localhost:8000/api/employees' from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

👉 **Fix:** CORS setup karo (guide already hai)

---

## Step 9: Common Issues & Solutions

### Issue 1: "Connection Refused"
```
❌ Error: Failed to connect to localhost:8000
```

**Solution:**
```bash
# Laravel server running hai ya nahi check karo
php artisan serve
```

### Issue 2: "Route Not Found"
```
❌ Error: 404 Not Found
```

**Solution:**
```bash
# Routes list dekhlo
php artisan route:list

# Ya routes/api.php check karo
```

### Issue 3: "Database Connection Error"
```
❌ SQLSTATE[HY000] [2002] Connection refused
```

**Solution:**
1. WAMP/XAMPP start karo
2. MySQL service running hai check karo
3. .env file mein credentials check karo

### Issue 4: "CORS Error"
```
❌ CORS policy: No 'Access-Control-Allow-Origin' header
```

**Solution:**
```bash
# CORS middleware install karo
composer require fruitcake/laravel-cors

# config/cors.php update karo
'allowed_origins' => ['http://localhost:3000'],
```

---

## Step 10: Full System Check Checklist

### ✅ Backend Checklist

- [ ] Laravel server running (`php artisan serve`)
- [ ] Database connected (`.env` correct)
- [ ] Migrations run (`php artisan migrate`)
- [ ] Routes defined (`php artisan route:list`)
- [ ] CORS configured (for frontend)
- [ ] API returning JSON responses
- [ ] No errors in `storage/logs/laravel.log`

### ✅ Frontend → Backend Connection Checklist

- [ ] Frontend running (`npm run dev`)
- [ ] API URL correct (`http://localhost:8000/api`)
- [ ] CORS headers present
- [ ] Fetch/Axios working
- [ ] Data displaying in UI

---

## Quick Commands Reference

```bash
# Start Laravel
php artisan serve

# Check routes
php artisan route:list

# Check database connection
php artisan migrate:status

# Clear cache (if issues)
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# View logs
php artisan log:tail

# Run tests
php artisan test

# Database fresh start
php artisan migrate:fresh --seed
```

---

## Visual Indicators - Backend Working Hai Ya Nahi

### ✅ Backend Working (Green Signals)

1. **Terminal Output:**
   ```
   [Mon Jan 13 10:30:00 2026] PHP 8.2.0 Development Server (http://127.0.0.1:8000) started
   ```

2. **Browser:**
   ```
   http://localhost:8000 → Laravel welcome page
   ```

3. **API Response:**
   ```json
   { "success": true, "data": [...] }
   ```

4. **Database:**
   ```
   Tables created: employees, attendance, leaves, salaries
   ```

### ❌ Backend NOT Working (Red Flags)

1. **Terminal:**
   ```
   ❌ Fatal error: Composer autoload not found
   ```

2. **Browser:**
   ```
   ❌ This site can't be reached
   ```

3. **API:**
   ```
   ❌ 500 Internal Server Error
   ```

4. **Database:**
   ```
   ❌ SQLSTATE[HY000]: General error
   ```

---

## Pro Tips 💡

1. **Always Check Logs First**
   ```bash
   tail -f storage/logs/laravel.log
   ```

2. **Use Laravel Debugbar (Development)**
   ```bash
   composer require barryvdh/laravel-debugbar --dev
   ```

3. **API Testing Tools**
   - Postman (GUI)
   - Insomnia (Lightweight)
   - curl (Command line)
   - Browser DevTools (Quick test)

4. **Database GUI Tools**
   - phpMyAdmin (comes with WAMP)
   - TablePlus
   - MySQL Workbench

---

## Summary

Backend working hai ya nahi - **3 Quick Checks:**

1. **Server Running?**
   ```bash
   php artisan serve
   # ✅ localhost:8000 accessible
   ```

2. **Database Connected?**
   ```bash
   php artisan migrate
   # ✅ Migrations successful
   ```

3. **API Responding?**
   ```bash
   curl http://localhost:8000/api/test
   # ✅ JSON response
   ```

**Sab green = Backend Ready! 🚀**

---

**Need more help? Backend ke liye koi specific issue hai to batao!** 😊
