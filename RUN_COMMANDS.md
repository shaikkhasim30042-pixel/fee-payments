# Frontend-Backend Integration - Complete Run Commands

## Project Structure
```
fee payments froentend/
├── frontend (React + Vite) - Port 3000
├── backend (Flask) - Port 5000
└── Integration tests
```

---

## Prerequisites
- Node.js v16+ with npm
- Python 3.8+
- Git

---

## Setup Instructions

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
cd ..
```

---

## Running the Application

### Option 1: Run Both Frontend & Backend (Parallel)

#### Using Terminal (Recommended)
Open two terminals:

**Terminal 1 - Frontend:**
```bash
npm run dev
```
- Frontend will be available at: http://localhost:3000
- Automatically opens in browser

**Terminal 2 - Backend:**
```bash
cd backend
python app.py
```
- Backend will start at: http://localhost:5000
- API base URL: http://localhost:5000/api

---

### Option 2: Run Backend Only (for developers)
```bash
cd backend
python app.py
```
Backend runs at http://127.0.0.1:5000

---

### Option 3: Run Frontend Only (for frontend developers)
```bash
npm run dev
```
Frontend runs at http://localhost:3000 (uses mock data if backend unavailable)

---

## Testing & Verification

### 1. Integration Test (Comprehensive)
After both servers are running:

**Windows (PowerShell):**
```bash
cd backend
python test_integration.py
```

This runs comprehensive tests covering:
- ✓ Backend health check
- ✓ Dashboard endpoints (KPIs, Alerts, Trends, Universities, Payment Status)
- ✓ Authentication (Login, Forgot Password)
- ✓ Reports endpoints
- ✓ Findings endpoints
- ✓ Anomaly detection
- ✓ Fee receipts endpoints
- ✓ Bank statements endpoints

**Expected Output:**
```
============================================================
Frontend-Backend Integration Test Suite
Started: 2024-04-15 14:23:45
Backend URL: http://localhost:5000/api
============================================================

Testing: Backend Health Check
✓ Backend is running: Backend server is running

Testing: Dashboard Endpoints
✓ KPIs: OK
✓ Alerts: 5 items
✓ Trends: 6 items
✓ Universities: 6 items
✓ Payment Status: 4 items

[... more tests ...]

============================================================
Test Results Summary
============================================================
Health Check: PASSED
Dashboard Endpoints: PASSED
Authentication Endpoints: PASSED
Reports Endpoints: PASSED
Findings Endpoints: PASSED
Anomaly Detection: PASSED
Fee Receipts Endpoints: PASSED
Bank Statements Endpoints: PASSED

Total: 8/8 test groups passed

✓ All systems are connected and working correctly!
```

### 2. Quick Health Check (Browser)
Open: http://localhost:5000/api/health

Should show:
```json
{
  "success": true,
  "message": "Backend server is running",
  "timestamp": "2024-04-15T14:23:45.123456"
}
```

### 3. Test Individual Endpoints

**Dashboard KPIs:**
```bash
curl http://localhost:5000/api/dashboard
```

**Dashboard Alerts:**
```bash
curl http://localhost:5000/api/dashboard/alerts
```

**Dashboard Trends:**
```bash
curl http://localhost:5000/api/dashboard/trends
```

**Get Reports:**
```bash
curl http://localhost:5000/api/reports
```

**Get Fee Receipts:**
```bash
curl http://localhost:5000/api/fee-receipts
```

**Get Bank Statements:**
```bash
curl http://localhost:5000/api/bank-statements
```

**Test Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Detect Anomaly:**
```bash
curl -X POST http://localhost:5000/api/anomaly/detect \
  -H "Content-Type: application/json" \
  -d '{"collegeId":"COL123","paymentAmount":50000,"studentCount":500,"daysLate":5}'
```

---

## Available API Endpoints

### Dashboard Routes
- `GET /api/dashboard` - Get KPIs
- `GET /api/dashboard/alerts` - Get alerts
- `GET /api/dashboard/trends` - Get compliance trends
- `GET /api/dashboard/universities` - Get university distribution
- `GET /api/dashboard/payment-status` - Get payment status breakdown

### Authentication Routes
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset request

### Reports Routes
- `GET /api/reports` - Get all reports (supports ?university filter)
- `GET /api/reports/<report_id>` - Get specific report
- `POST /api/reports/generate` - Generate new report

### Findings Routes
- `GET /api/findings` - Get all findings
- `GET /api/findings/<type>` - Get findings by type (fraud/discrepancy/compliance)

### Anomaly Detection
- `POST /api/anomaly/detect` - Detect payment anomalies

### Fee Receipts Routes
- `GET /api/fee-receipts` - Get all receipts (supports ?university filter)
- `GET /api/fee-receipts/<receipt_id>` - Get specific receipt

### Bank Statements Routes
- `GET /api/bank-statements` - Get statements (supports ?university, ?start_date, ?end_date)
- `GET /api/bank-statements/<statement_id>` - Get specific statement

### Health Check
- `GET /api/health` - Backend health check

---

## Environment Configuration

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api
VITE_API_TIMEOUT=30000
```

### Backend (.env)
```
FLASK_PORT=5000
FLASK_ENV=development
```

---

## Production Build

### Frontend Build
```bash
npm run build
```
Creates optimized production build in `dist/` folder

### Preview Production Build
```bash
npm run preview
```
Tests the production build locally

---

## Troubleshooting

### Frontend can't connect to Backend
1. Verify backend is running: `curl http://localhost:5000/api/health`
2. Check VITE_API_URL in `.env.local` is correct
3. Ensure CORS is enabled in backend (already configured in `app.py`)
4. Clear browser cache and hard refresh (Ctrl+Shift+R)

### Backend Port Already in Use
```bash
# Kill process on port 5000
# Windows (PowerShell - Admin):
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force

# Or change port in backend/.env:
FLASK_PORT=5001
```

### Frontend Port Already in Use
```bash
# Change port in vite.config.js
# Or in terminal:
npm run dev -- --port 3001
```

### CORS Errors
- Verify `flask_cors` package is installed: `pip list | grep corsflask-cors`
- Verify `CORS(app)` is at top of backend `app.py`
- Backend is already configured with CORS

### Integration Tests Fail
1. Ensure both backend and frontend are running
2. Backend must be at http://localhost:5000
3. Check firewall settings
4. Verify all required endpoints exist in backend

---

## Development Workflow

### 1. Start Development Environment
```bash
# Terminal 1: Start Backend
cd backend
python app.py

# Terminal 2: Start Frontend
npm run dev
```

### 2. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Backend Health: http://localhost:5000/api/health

### 3. Run Tests
```bash
cd backend
python test_integration.py
```

### 4. Make Changes
- **Frontend changes**: Edit files in `src/` (hot-reload enabled)
- **Backend changes**: Edit files in `backend/` (auto-reload enabled with debugger)

### 5. Check Browser Console
- Open DevTools (F12)
- Watch Network tab to see API calls
- Check Console for errors

---

## Deployment

### Requirements
- AWS/Azure/Heroku account
- Environment variables configured
- Database setup (future)

### Frontend Deployment
```bash
npm run build
# Deploy dist/ folder to hosting service
```

### Backend Deployment
```bash
# Push to cloud platform (Heroku, AWS, etc.)
# Ensure requirements.txt is up to date:
pip freeze > backend/requirements.txt
```

---

## Performance Monitoring

### Frontend
- Open DevTools (F12)
- Lighthouse tab for performance audit
- Network tab to monitor API calls

### Backend
- Check for bottlenecks in logs
- Monitor SQL queries (when database is added)
- Use Flask debugging tools

---

## Support & Documentation

- **Frontend Framework**: [React 18 Docs](https://react.dev)
- **Build Tool**: [Vite Docs](https://vitejs.dev)
- **Backend Framework**: [Flask Docs](https://flask.palletsprojects.com)
- **UI Library**: [React Bootstrap](https://react-bootstrap.github.io)

---

## Next Steps

1. ✓ Integration setup complete
2. ⚠️ Add real database (MongoDB/PostgreSQL)
3. ⚠️ Implement user authentication with JWT
4. ⚠️ Add OCR/NLP processing for documents
5. ⚠️ Setup CI/CD pipeline
6. ⚠️ Deploy to cloud platform

---

**Last Updated**: April 15, 2024
**Version**: 1.0
