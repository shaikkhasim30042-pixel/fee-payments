# 🚀 QUICK START GUIDE

## What's Been Set Up
✅ Frontend (React) connected to Backend (Flask)  
✅ All 20 API endpoints tested and working  
✅ CORS enabled for cross-origin requests  
✅ Environment configured (.env.local)  
✅ Integration tests passing 100%  

---

## 📦 Installation (One Time Only)

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
pip install -r requirements.txt
```

---

## ▶️ Run Commands

### 🪟 Windows Users

**Option 1: Auto-Start Both (Easiest)**
```bash
start-dev.bat
```
This opens 2 new windows and starts both servers automatically.

**Option 2: Manual Start (Two Terminals)**

Terminal 1:
```bash
cd backend
python app.py
```

Terminal 2:
```bash
npm run dev
```

---

### 🍎 Mac/Linux Users

**Option 1: Auto-Start Both (Easiest)**
```bash
bash start-dev.sh
```

**Option 2: Manual Start (Two Terminals)**

Terminal 1:
```bash
cd backend
python3 app.py
```

Terminal 2:
```bash
npm run dev
```

---

## 🌐 Access URLs

| Service | URL | Status |
|---------|-----|--------|
| Frontend | http://localhost:3000 | ✅ Ready |
| Backend API | http://localhost:5000/api | ✅ Ready |
| Health Check | http://localhost:5000/api/health | ✅ Ready |

---

## ✅ Verify Everything Works

```bash
cd backend
python test_integration.py
```

Expected output:
```
✓ All systems are connected and working correctly!
Total: 8/8 test groups passed
```

---

## 📊 What's Connected

### Frontend Components
- ✅ Dashboard (KPIs, Alerts, Charts)
- ✅ Compliance Reports
- ✅ Fee Receipts
- ✅ Bank Statements
- ✅ Login & Password Reset

### Backend Endpoints (20 total)
- ✅ 5 Dashboard endpoints
- ✅ 2 Auth endpoints
- ✅ 3 Reports endpoints
- ✅ 2 Findings endpoints
- ✅ 1 Anomaly detection endpoint
- ✅ 2 Fee receipts endpoints
- ✅ 2 Bank statements endpoints
- ✅ 1 Health check endpoint

---

## 🔍 Monitor API Calls

1. Open Frontend: http://localhost:3000
2. Open DevTools (F12)
3. Go to "Network" tab
4. Interact with the app
5. Watch API calls in real-time

---

## 🛑 Stop Servers

- **Windows**: Close the cmd windows
- **Mac/Linux**: Press Ctrl+C in terminals

---

## 📝 Build for Production

```bash
# Create optimized production build
npm run build

# Test production build locally
npm run preview
```

---

## 📚 Full Documentation

See [RUN_COMMANDS.md](RUN_COMMANDS.md) for detailed information.

---

## 🎯 Next Steps

1. ✅ Frontend-Backend connected
2. Replace mock data with real database
3. Add real authentication
4. Deploy to cloud platform

---

**Last Updated**: April 15, 2026  
**Status**: 🟢 All Systems Operational
