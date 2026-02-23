# 🔗 Frontend-Backend Connection Guide

Complete guide to connect your React frontend with Node.js backend.

---

## 📋 Prerequisites

**Backend Running:**
```bash
cd c:\wamp64\www\React-project\mkhrm-backend
npm install
npm run dev
```
✅ Server should be running on: `http://localhost:5000`

---

## Step 1️⃣: Install Axios in Frontend

```bash
cd c:\wamp64\www\React-project\mkhrm
npm install axios
```

---

## Step 2️⃣: Create API Service Layer

Create file: `src/services/api.js`

This file will handle all API calls to backend.

---

## Step 3️⃣: Update Environment (Optional)

Create `.env` file in frontend root:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Step 4️⃣: Test Backend Connection

Before integrating, test backend is working:

**Open browser:**
```
http://localhost:5000
```

You should see:
```json
{
  "success": true,
  "message": "🚀 Smart HRM API Server is running!",
  "version": "1.0.0"
}
```

---

## Step 5️⃣: Register First User

**Using Browser Console or Postman:**

```javascript
// Open browser console (F12) on any page
fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    email: 'admin@hrm.com',
    password: 'admin123',
    role: 'admin'
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

**Save the token** returned in response!

---

## Step 6️⃣: Update Login Page

Now your login will authenticate against database instead of localStorage.

---

## Step 7️⃣: Update Components One by One

**Order of Migration:**
1. Authentication (Login) ✅
2. Employees page
3. Attendance page
4. Leave page
5. Dashboard (last, as it uses all others)

---

## 🧪 Testing Workflow

**Test Each Feature:**

1. **Register/Login:**
   - Login with: admin@hrm.com / admin123
   - Token should be saved

2. **Employees:**
   - Create new employee
   - Check MongoDB database
   - Verify data persists after refresh

3. **Attendance:**
   - Mark attendance for employee
   - Test self check-in
   - Test auto unpaid leave marking

4. **Leave:**
   - Apply leave
   - Approve/Reject
   - Check balance updates

5. **Dashboard:**
   - All stats should load from database
   - Real-time updates working

---

## 🔄 Migration Strategy

**Option A: Complete Migration (Recommended)**
- Replace all localStorage with API calls
- Data stored in database
- Multi-user support

**Option B: Hybrid Approach**
- Keep localStorage for now
- Add API calls gradually
- Migrate one feature at a time

**Option C: Parallel Systems**
- Run both localStorage and API
- Sync data between them
- Gradual transition

---

## 🐛 Common Issues & Solutions

### Issue 1: CORS Error
**Error:** `Access-Control-Allow-Origin`

**Solution:** Backend already has CORS enabled. If still error:
```javascript
// In server.js, update CORS:
app.use(cors({
  origin: 'http://localhost:5173', // Your React dev server
  credentials: true
}));
```

### Issue 2: Token Not Working
**Error:** `401 Unauthorized`

**Solution:** Check token is being sent:
```javascript
// In api.js, verify:
headers: {
  'Authorization': `Bearer ${token}`
}
```

### Issue 3: MongoDB Connection Failed
**Error:** `MongoServerError: connect ECONNREFUSED`

**Solutions:**
- Start MongoDB: `net start MongoDB`
- Or use MongoDB Atlas (cloud)
- Check MONGODB_URI in .env

### Issue 4: Port Already in Use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill that process
taskkill /PID <process_id> /F
```

---

## 📊 Data Migration from localStorage

If you have existing data in localStorage, migrate it:

**Option 1: Manual Entry**
- Add employees one by one through UI
- Data will save to database

**Option 2: Bulk Import Script**
- Create migration script
- Read localStorage data
- Send to API endpoints

**Option 3: Database Seeding**
- Create seed data file
- Run seeding script on backend

---

## 🚀 Deployment (Production)

### Backend Deployment:

**Using Render.com (Free):**
1. Push code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect GitHub repo
5. Set environment variables
6. Deploy

**Using Railway.app (Free):**
1. Go to https://railway.app
2. New Project → Deploy from GitHub
3. Add MongoDB plugin
4. Set environment variables
5. Deploy

### Database Hosting:

**MongoDB Atlas (Free 512MB):**
1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster
3. Create database user
4. Get connection string
5. Update MONGODB_URI in backend

### Frontend Deployment:

**Using Vercel (Free):**
```bash
cd mkhrm
npm run build
npx vercel
```

**Using Netlify (Free):**
```bash
npm run build
# Drag and drop 'dist' folder to netlify.com
```

**Update API URL:**
```env
# In frontend .env
VITE_API_URL=https://your-backend-url.render.com/api
```

---

## 📈 Performance Tips

1. **API Caching:**
   - Cache employee list
   - Refresh on CRUD operations

2. **Loading States:**
   - Show loading spinners
   - Better UX during API calls

3. **Error Handling:**
   - User-friendly error messages
   - Retry mechanisms

4. **Optimistic Updates:**
   - Update UI immediately
   - Sync with backend in background

---

## 🔐 Security Checklist

- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens expire after 30 days
- ✅ HTTPS in production
- ✅ Environment variables for secrets
- ✅ Input validation on backend
- ✅ Rate limiting (add in production)
- ✅ SQL injection prevention (Mongoose handles)

---

## 📞 Need Help?

I can help you with:
1. ✅ Creating the API service file
2. ✅ Updating specific components
3. ✅ Testing and debugging
4. ✅ Data migration from localStorage
5. ✅ Deployment to production

Let me know what you need next! 🚀
