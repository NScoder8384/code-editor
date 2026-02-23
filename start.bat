@echo off
REM Quick Start Script for Browser-Based IDE

echo.
echo ============================================
echo  Browser-Based IDE - Quick Start
echo ============================================
echo.

REM Check if node is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Install from https://nodejs.org/
    exit /b 1
)

echo ✅ Node.js found
echo.

REM Install dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Backend installation failed!
    exit /b 1
)
cd ..

echo 📦 Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Frontend installation failed!
    exit /b 1
)
cd ..

echo.
echo ============================================
echo ✅ Installation Complete!
echo ============================================
echo.
echo TO RUN THE PROJECT:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   npm start
echo.
echo Terminal 2 (Frontend):
echo   cd frontend
echo   npm start
echo.
echo Frontend will open at: http://localhost:3000
echo Backend API at: http://localhost:5000
echo.
echo ============================================
