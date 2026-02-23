# 🚀 React to Next.js Migration Guide

## Step-by-Step Conversion Plan

### Phase 1: Project Setup ✅ DONE

Already completed in current workspace:
- ✅ Dynamic theme system
- ✅ HRM Context API
- ✅ Reusable UI components
- ✅ Helper functions
- ✅ All pages (Employees, Attendance, Leave, Salary)

### Phase 2: Next.js Conversion 🔄 IN PROGRESS

#### 2.1 Install Next.js Dependencies

```bash
cd c:\wamp64\www\React-project\mkhrm
npm install next@latest react@latest react-dom@latest
npm install -D @types/node @types/react @types/react-dom typescript
npm install -D tailwindcss postcss autoprefixer
npm install -D eslint eslint-config-next
```

#### 2.2 Project Structure Changes

**Current (React + Vite):**
```
mkhrm/
├── src/
│   ├── main.jsx          # Entry point
│   ├── App.jsx           # Router setup
│   ├── pages/            # Page components
│   ├── components/       # Reusable components
│   ├── context/          # React Context
│   ├── theme/            # Theme system
│   ├── utils/            # Helper functions
│   └── services/         # API services
├── index.html
├── vite.config.js
└── package.json
```

**Next.js Structure:**
```
mkhrm/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # Root layout (wraps with HRMProvider)
│   │   ├── page.tsx           # Home (redirect to dashboard)
│   │   ├── login/
│   │   │   └── page.tsx       # Login page
│   │   ├── dashboard/
│   │   │   └── page.tsx       # Dashboard
│   │   ├── employees/
│   │   │   └── page.tsx       # Employees page
│   │   ├── attendance/
│   │   │   └── page.tsx       # Attendance page
│   │   ├── leave/
│   │   │   └── page.tsx       # Leave page
│   │   ├── salary/
│   │   │   └── page.tsx       # Salary page
│   │   └── api/               # API routes (proxy to Laravel)
│   │       ├── employees/
│   │       ├── attendance/
│   │       ├── leave/
│   │       └── salary/
│   ├── components/            # Same components with 'use client'
│   │   ├── Sidebar.tsx
│   │   ├── Navbar.tsx
│   │   └── UIComponents.tsx
│   ├── context/               # Same context with 'use client'
│   │   └── HRMContext.tsx
│   ├── lib/                   # Renamed from utils/theme
│   │   ├── theme.ts
│   │   ├── helpers.ts
│   │   └── api.ts             # Laravel API client
│   └── types/                 # TypeScript types
│       └── index.ts
├── public/                    # Static files
├── next.config.js            # Next.js config
├── tailwind.config.js        # Tailwind config
└── package.json              # Updated scripts
```

### Phase 3: File Conversions

#### 3.1 Convert Components (Add 'use client')

**Before (React):**
```jsx
// src/components/Sidebar.jsx
import { useState } from 'react';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  // ... component code
}
```

**After (Next.js):**
```tsx
'use client'  // ← Add this for interactive components

import { useState } from 'react';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  // ... same component code
}
```

#### 3.2 Convert Pages (Remove Router, add metadata)

**Before (React):**
```jsx
// src/pages/Employees.jsx
import { Link } from 'react-router-dom';

export default function Employees() {
  // ... page code
}
```

**After (Next.js):**
```tsx
// src/app/employees/page.tsx
'use client'

import Link from 'next/link';  // ← Use Next.js Link

export default function EmployeesPage() {
  // ... same page code
}
```

#### 3.3 Convert Context (Add 'use client')

**Before (React):**
```jsx
// src/context/HRMContext.jsx
import { createContext, useContext, useState } from 'react';

export const HRMContext = createContext();
export function HRMProvider({ children }) { ... }
export function useHRM() { ... }
```

**After (Next.js):**
```tsx
'use client'  // ← Add this

import { createContext, useContext, useState } from 'react';

export const HRMContext = createContext();
export function HRMProvider({ children }) { ... }
export function useHRM() { ... }
```

#### 3.4 Convert Root Layout

**Before (React):**
```jsx
// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HRMProvider } from './context/HRMContext';

function App() {
  return (
    <HRMProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
        </Routes>
      </BrowserRouter>
    </HRMProvider>
  );
}
```

**After (Next.js):**
```tsx
// src/app/layout.tsx
import { HRMProvider } from '@/context/HRMContext';
import './globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <HRMProvider>
          {children}
        </HRMProvider>
      </body>
    </html>
  );
}
```

### Phase 4: Configuration Files

#### 4.1 next.config.js

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy API requests to Laravel
  async rewrites() {
    return [
      {
        source: '/api/laravel/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ];
  },
  
  env: {
    NEXT_PUBLIC_API_URL: 'http://localhost:8000/api',
  },
};

module.exports = nextConfig;
```

#### 4.2 tailwind.config.js

```js
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Copy colors from theme.js
      colors: {
        primary: { ... },
        secondary: { ... },
      },
    },
  },
};
```

#### 4.3 package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

### Phase 5: API Integration with Laravel

#### 5.1 Create API Client

```typescript
// src/lib/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export async function fetchEmployees() {
  const response = await fetch(`${API_URL}/employees`);
  return response.json();
}

export async function createEmployee(data: any) {
  const response = await fetch(`${API_URL}/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}
```

#### 5.2 Update Context to Use API

**Before (localStorage):**
```jsx
const addEmployee = (data) => {
  const newEmp = { id: Date.now(), ...data };
  setEmployees([...employees, newEmp]);
};
```

**After (API calls):**
```jsx
const addEmployee = async (data) => {
  const newEmp = await createEmployee(data);
  setEmployees([...employees, newEmp]);
};
```

### Phase 6: Laravel Backend Setup

#### 6.1 Create Laravel API Project

```bash
cd c:\wamp64\www
composer create-project laravel/laravel mkhrm-api
cd mkhrm-api
php artisan install:api
```

#### 6.2 Database Migrations

```php
// database/migrations/create_employees_table.php
Schema::create('employees', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->string('phone');
    $table->string('role');
    $table->string('department');
    $table->decimal('salary', 10, 2);
    $table->string('status')->default('Active');
    $table->timestamps();
});
```

#### 6.3 API Routes

```php
// routes/api.php
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\SalaryController;

Route::middleware('auth:sanctum')->group(function () {
    // Employees
    Route::apiResource('employees', EmployeeController::class);
    
    // Attendance
    Route::post('attendance/mark', [AttendanceController::class, 'mark']);
    Route::get('attendance/{date}', [AttendanceController::class, 'getByDate']);
    
    // Leave
    Route::apiResource('leaves', LeaveController::class);
    Route::patch('leaves/{id}/status', [LeaveController::class, 'updateStatus']);
    
    // Salary
    Route::post('salary/generate', [SalaryController::class, 'generate']);
    Route::get('salary/{employee_id}', [SalaryController::class, 'getByEmployee']);
});
```

#### 6.4 Controllers Example

```php
// app/Http/Controllers/EmployeeController.php
class EmployeeController extends Controller
{
    public function index()
    {
        return Employee::all();
    }
    
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:employees',
            'role' => 'required|string',
            'department' => 'required|string',
            'salary' => 'required|numeric',
        ]);
        
        return Employee::create($validated);
    }
    
    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);
        $employee->update($request->all());
        return $employee;
    }
    
    public function destroy($id)
    {
        Employee::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }
}
```

### Phase 7: Migration Checklist

#### Frontend Changes:
- [ ] Install Next.js dependencies
- [ ] Update package.json scripts
- [ ] Create next.config.js
- [ ] Convert all components to .tsx with 'use client'
- [ ] Convert all pages to app/[page]/page.tsx
- [ ] Update imports (react-router-dom → next/link)
- [ ] Update HRMContext with 'use client'
- [ ] Create root layout.tsx
- [ ] Setup Tailwind CSS
- [ ] Create API client (lib/api.ts)
- [ ] Update Context to use API calls
- [ ] Test all pages

#### Backend Changes:
- [ ] Create Laravel project
- [ ] Setup database (MySQL/PostgreSQL)
- [ ] Create migrations (employees, attendance, leaves, salaries)
- [ ] Create models
- [ ] Create controllers
- [ ] Setup API routes
- [ ] Add authentication (Sanctum/JWT)
- [ ] Add CORS configuration
- [ ] Test all endpoints with Postman
- [ ] Deploy Laravel API

#### Integration:
- [ ] Connect Next.js to Laravel API
- [ ] Test employee CRUD
- [ ] Test attendance marking
- [ ] Test leave management
- [ ] Test salary generation
- [ ] Add error handling
- [ ] Add loading states
- [ ] Add validation
- [ ] Test authentication flow

### Phase 8: Benefits of Migration

#### Performance:
✅ Server-side rendering (SSR)
✅ Automatic code splitting
✅ Image optimization
✅ Built-in caching

#### Developer Experience:
✅ File-based routing
✅ TypeScript support
✅ Better error messages
✅ Hot reloading

#### SEO & UX:
✅ Better SEO (SSR)
✅ Faster initial load
✅ Progressive enhancement
✅ Better accessibility

### Phase 9: Commands Reference

```bash
# Development
npm run dev              # Start Next.js dev server (port 3000)
php artisan serve       # Start Laravel API (port 8000)

# Production
npm run build           # Build Next.js
npm start              # Start production server
php artisan optimize    # Optimize Laravel

# Database
php artisan migrate     # Run migrations
php artisan db:seed    # Seed database
php artisan migrate:fresh --seed  # Fresh start

# Testing
npm run lint           # Lint Next.js
php artisan test       # Test Laravel
```

### Phase 10: Deployment

#### Next.js (Vercel - Recommended):
1. Push code to GitHub
2. Connect Vercel to repository
3. Deploy automatically

#### Laravel (DigitalOcean/AWS):
1. Setup server with PHP 8.2+
2. Install Composer dependencies
3. Configure .env
4. Run migrations
5. Setup Nginx/Apache

---

## 🎯 Quick Start

### Option 1: Keep React (Current)
Just continue with current React setup. Already production-ready!

### Option 2: Migrate to Next.js (Recommended for scaling)
Follow Phase 2-7 step by step.

### Option 3: Hybrid Approach
Keep React frontend, only add Laravel backend API.

---

**Need help? Check README.md or contact dev team! 🚀**
