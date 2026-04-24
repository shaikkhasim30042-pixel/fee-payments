@echo off
REM Frontend-Backend Startup Script for Windows
REM This script starts both the backend and frontend servers

cls
echo.
echo ================================================
echo  Fee Payments System - Frontend & Backend
echo ================================================
echo.
echo Starting services...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed.
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

REM Check React Frontend port availability
netstat -ano | findstr :3000 >nul
if errorlevel 0 (
    echo Checking port 3000 (React Frontend)...
)

REM Start Backend in one window
echo.
echo Starting Backend Server on http://127.0.0.1:5000...
start "Backend Server" cmd /k "cd backend && python app.py"
timeout /t 3 /nobreak

REM Start Frontend in another window
echo Starting Frontend Server on http://localhost:3000...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ================================================
echo Both servers are starting...
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://127.0.0.1:5000
echo API:      http://127.0.0.1:5000/api
echo Health:   http://127.0.0.1:5000/api/health
echo.
echo Close either window to stop that service.
echo ================================================
echo.
pause
