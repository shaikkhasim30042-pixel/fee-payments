# 🎯 RUN COMMANDS - QUICK REFERENCE

## 🚀 START HERE - Fastest Way to Get Running

### Windows
```bash
start-dev.bat
```
This opens two command windows automatically and starts:
- Backend on http://127.0.0.1:5000
- Frontend on http://localhost:3000

### Mac/Linux
```bash
bash start-dev.sh
```
This starts:
- Backend on http://127.0.0.1:5000
- Frontend on http://localhost:3000

---

## 📋 Installation Commands

### One-Time Setup

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

---

## ▶️ Manual Start Commands (If Not Using Scripts)

### Terminal 1 - Backend
```bash
cd backend
python app.py
```
✅ Backend running at: http://127.0.0.1:5000

### Terminal 2 - Frontend
```bash
npm run dev
```
✅ Frontend running at: http://localhost:3000

---

## ✅ Verify It's Working

```bash
# Run all integration tests
cd backend
python test_integration.py
```

✅ Expected: **8/8 tests passed**

---

## 🌐 Test Individual API Endpoints

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Dashboard KPIs
```bash
curl http://localhost:5000/api/dashboard
```

### Dashboard Alerts
```bash
curl http://localhost:5000/api/dashboard/alerts
```

### Get Reports
```bash
curl http://localhost:5000/api/reports
```

### Get Fee Receipts
```bash
curl http://localhost:5000/api/fee-receipts
```

### Get Bank Statements
```bash
curl http://localhost:5000/api/bank-statements
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Test Anomaly Detection
```bash
curl -X POST http://localhost:5000/api/anomaly/detect \
  -H "Content-Type: application/json" \
  -d '{"collegeId":"COL123","paymentAmount":50000,"studentCount":500,"daysLate":5}'
```

---

## 📊 Access Points

| What | URL | Use For |
|------|-----|---------|
| Frontend App | http://localhost:3000 | Use the application |
| Backend API | http://localhost:5000/api | API calls |
| Health Check | http://localhost:5000/api/health | Verify backend is running |

---

## 🛑 Stop Servers

- **Windows**: Close the command windows
- **Mac/Linux**: Press Ctrl+C in each terminal

---

## 🔨 Production Build

```bash
# Create optimized production build
npm run build

# Test production build locally
npm run preview
```

Output: Files ready for deployment in `dist/` folder

---

## 🧹 Clean & Restart

```bash
# Frontend - Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Backend - Clear Python cache
cd backend
find . -type d -name __pycache__ -exec rm -rf {} +
find . -name "*.pyc" -delete
pip install -r requirements.txt
```

---

## 📁 Files & Locations

### Run Scripts
- Windows: `start-dev.bat`
- Mac/Linux: `start-dev.sh`

### Configuration
- Frontend: `.env.local`
- Backend: `backend/.env`

### Documentation
- Quick Start: `QUICKSTART.md`
- Full Commands: `RUN_COMMANDS.md`
- Test Results: `INTEGRATION_STATUS.md`
- Setup Guide: `SETUP_SUMMARY.md`

### Tests
- Test File: `backend/test_integration.py`
- Run Tests: `python backend/test_integration.py`

---

## 🚨 Troubleshooting Commands

### Port Already in Use (Windows)
```bash
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Or change port in backend/.env
# FLASK_PORT=5001
```

### Port Already in Use (Mac/Linux)
```bash
# Find what's using port 5000
lsof -ti:5000

# Kill it
lsof -ti:5000 | xargs kill -9
```

### Check Backend is Running
```bash
curl http://localhost:5000/api/health
```

### Check Frontend Dependencies
```bash
npm list
```

### Check Backend Dependencies
```bash
pip list
```

### View Environment Variables
```bash
# Frontend
cat .env.local

# Backend
cd backend
cat .env
```

---

## 🔗 API Endpoints Reference

**Dashboard** (5)
- GET /api/dashboard
- GET /api/dashboard/alerts
- GET /api/dashboard/trends  
- GET /api/dashboard/universities
- GET /api/dashboard/payment-status

**Auth** (2)
- POST /api/auth/login
- POST /api/auth/forgot-password

**Reports** (3)
- GET /api/reports
- GET /api/reports/{id}
- POST /api/reports/generate

**Findings** (2)
- GET /api/findings
- GET /api/findings/{type}

**Anomaly** (1)
- POST /api/anomaly/detect

**Fee Receipts** (2)
- GET /api/fee-receipts
- GET /api/fee-receipts/{id}

**Bank Statements** (2)
- GET /api/bank-statements
- GET /api/bank-statements/{id}

**Health** (1)
- GET /api/health

---

## ✨ Quick Copy-Paste Commands

### Fresh Start
```bash
npm install && cd backend && pip install -r requirements.txt && cd ..
```

### Run Everything
```bash
# Windows
start-dev.bat

# Mac/Linux
bash start-dev.sh
```

### Test Everything
```bash
cd backend && python test_integration.py
```

### Build Production
```bash
npm run build && npm run preview
```

---

## 📞 If Something Breaks

1. **Stop everything**: Close all terminal windows
2. **Check ports**: Make sure 3000 and 5000 are free
3. **Reinstall**: 
   ```bash
   npm install && cd backend && pip install -r requirements.txt
   ```
4. **Start fresh**:
   ```bash
   # Windows: start-dev.bat
   # Mac/Linux: bash start-dev.sh
   ```
5. **Test**: `cd backend && python test_integration.py`

---

**Status**: ✅ All systems ready to run  
**Test Coverage**: 100% (8/8 tests passing)  
**Last Updated**: April 15, 2026
