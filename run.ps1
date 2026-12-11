# PlantCare AI - PowerShell Launcher
$env:PATH = "C:\Users\MANUSHREE S\AppData\Local\Programs\nodejs;C:\Users\MANUSHREE S\AppData\Local\Programs\Python\Python312;C:\Users\MANUSHREE S\AppData\Local\Programs\Python\Python312\Scripts;" + $env:PATH

Write-Host "========================================================" -ForegroundColor Green
Write-Host "  Starting PlantCare AI..." -ForegroundColor Green
Write-Host "  Intelligent Plant Disease Screening System" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green
Write-Host ""

$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Start Backend in new window
Write-Host "1. Starting Backend API (FastAPI + MobileNetV2)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$baseDir\backend'; python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

# 2. Start Frontend in new window
Write-Host "2. Starting Frontend Web App (Vite + React)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PATH = 'C:\Users\MANUSHREE S\AppData\Local\Programs\nodejs;' + `$env:PATH; cd '$baseDir\frontend'; npm run dev"

# 3. Wait and open browser
Write-Host "Waiting for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 4

Write-Host "3. Opening browser at http://localhost:5173 ..." -ForegroundColor Green
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  PlantCare AI is up and running!" -ForegroundColor Green
Write-Host "  - Web App:  http://localhost:5173" -ForegroundColor White
Write-Host "  - Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  - API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Green
