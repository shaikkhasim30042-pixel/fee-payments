# University Affiliation & Fee Compliance Backend

## Setup

### Prerequisites
- Python 3.8+
- pip

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD)**:
     ```cmd
     venv\Scripts\activate.bat
     ```
   - **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python app.py
```

The server will run on `http://localhost:5000`

## API Endpoints

### Dashboard
- `GET /api/dashboard` - Get KPIs
- `GET /api/dashboard/alerts` - Get alerts
- `GET /api/dashboard/trends` - Get compliance trends
- `GET /api/dashboard/universities` - Get university distribution
- `GET /api/dashboard/payment-status` - Get payment status

### Reports
- `GET /api/reports` - Get all reports
- `GET /api/reports/<id>` - Get specific report
- `POST /api/reports/generate` - Generate new report

### Findings
- `GET /api/findings` - Get findings
- `GET /api/findings/<type>` - Get findings by type

### Auth
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Forgot password

### Health
- `GET /api/health` - Health check

## Environment Variables
- `FLASK_PORT` - Server port (default: 5000)
- `FLASK_ENV` - Environment (development/production)
