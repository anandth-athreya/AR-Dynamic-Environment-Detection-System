@echo off
title AR Vision Startup Script
echo ==========================================
echo Starting AR Vision Project...
echo ==========================================

echo [1/2] Launching Python Backend (Port 8765)...
start "AR Vision - Backend" cmd /k "cd backend && title Backend && python main.py"

echo [2/2] Launching React Frontend (Port 5173)...
start "AR Vision - Frontend" cmd /k "cd frontend && title Frontend && npm run dev"

echo.
echo Both servers are starting up in separate windows!
echo Once Vite is ready, open your browser to: http://localhost:5173/
echo.
pause
