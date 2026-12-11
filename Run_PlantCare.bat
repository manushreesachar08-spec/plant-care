@echo off
title PlantCare AI - Launcher
set "PATH=C:\Users\MANUSHREE S\AppData\Local\Programs\nodejs;C:\Users\MANUSHREE S\AppData\Local\Programs\Python\Python312;C:\Users\MANUSHREE S\AppData\Local\Programs\Python\Python312\Scripts;%PATH%"

echo ========================================================
echo   Starting PlantCare AI...
echo   Intelligent Plant Disease Screening System
echo ========================================================
echo.

echo 1. Starting Backend API (FastAPI + MobileNetV2)...
start "PlantCare AI - Backend" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo 2. Starting Frontend Web App (Vite + React)...
start "PlantCare AI - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Waiting for servers to initialize...
timeout /t 4 /nobreak >nul

echo 3. Opening browser at http://localhost:5173 ...
start "" http://localhost:5173

echo.
echo ========================================================
echo   PlantCare AI is up and running!
echo   - Web App:  http://localhost:5173
echo   - Backend:  http://localhost:8000
echo   - API Docs: http://localhost:8000/docs
echo.
echo   Keep the Backend and Frontend windows open while using.
echo   To stop PlantCare AI, simply close those windows.
echo ========================================================
echo.
pause
