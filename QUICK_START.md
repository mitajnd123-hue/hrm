# 🚀 Quick Start Guide - HRM System

## ✅ Step 1: Backend Setup

### Terminal 1 (Backend):
```bash
cd c:\wamp64\www\React-project\mkhrm-backend
npm install
npm run dev
```

✅ Backend running on: `http://localhost:5000`

---

## ✅ Step 2: Create Admin User

### Option A - Using Node Script (Easiest):
```bash
# Terminal 1 me backend chal raha ho to new terminal kholo
cd c:\wamp64\www\React-project\mkhrm-backend
node test-register.js
```

### Option B - Using Postman:
1. Open Postman
2. POST request to: `http://localhost:5000/api/auth/register`
3. Body (raw JSON):
```json
{
  "username": "admin",
  "email": "admin@hrm.com",
  "password": "admin123",
  "role": "admin"
}
```

---

## ✅ Step 3: Frontend Setup

### Terminal 2 (Frontend):
```bash
cd c:\wamp64\www\React-project\mkhrm
npm install axios
npm run dev
```

✅ Frontend running on: `http://localhost:5173`

---

## ✅ Step 4: Login

1. Open browser: `http://localhost:5173`
2. Login with:
   - **Email:** admin@hrm.com
   - **Password:** admin123

---

## 🎉 Done! System is ready!

### Now you can:
- ✅ Add employees (will save to MongoDB)
- ✅ Mark attendance
- ✅ Apply leaves
- ✅ View reports
- ✅ Auto unpaid leave system will work

---

## ⚠️ Common Problems:

### Problem 1: "Backend not running" error
**Solution:** 
```bash
cd mkhrm-backend
npm run dev
```

### Problem 2: MongoDB error
**Solution:** Start MongoDB service:
```bash
net start MongoDB
```

### Problem 3: User already exists
**Solution:** Seedha login karo with:
- Email: admin@hrm.com
- Password: admin123

---

## 📊 MongoDB Check (Optional)

Check if data is saving:
```bash
mongosh
use smart_hrm
db.employees.find()
db.attendances.find()
```

---

## 🔄 Reset Everything

Agar sab kuch fresh start karna ho:
```bash
mongosh
use smart_hrm
db.dropDatabase()
```
Then re-register admin user.

---

Need help? Just ask! 😊
