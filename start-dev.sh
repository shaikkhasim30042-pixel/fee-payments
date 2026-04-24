#!/bin/bash

# Frontend-Backend Startup Script for macOS/Linux
# This script starts both the backend and frontend servers

clear

echo "================================================"
echo " Fee Payments System - Frontend & Backend"
echo "================================================"
echo ""
echo "Starting services..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed."
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if Python is installed
if ! command -v python &> /dev/null && ! command -v python3 &> /dev/null; then
    echo "ERROR: Python is not installed."
    echo "Please install Python from https://www.python.org/"
    exit 1
fi

# Use python or python3 depending on what's available
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
else
    PYTHON_CMD="python"
fi

# Start Backend in the background
echo ""
echo "Starting Backend Server on http://127.0.0.1:5000..."
(cd backend && $PYTHON_CMD app.py) &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start Frontend in the foreground
echo "Starting Frontend Server on http://localhost:3000..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================================"
echo "Both servers are starting..."
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://127.0.0.1:5000"
echo "API:      http://127.0.0.1:5000/api"
echo "Health:   http://127.0.0.1:5000/api/health"
echo ""
echo "Press Ctrl+C to stop both services"
echo "================================================"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
