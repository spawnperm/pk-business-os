@echo off
title Литературный дом — Полный запуск
cd /d "C:\Projects\pk"

:: Start backend via Docker
echo [1/2] Запуск бэкенда (PostgreSQL + Core API)...
docker compose up -d postgres core-api 2>nul

:: Wait for backend
echo Ждём бэкенд...
:wait
timeout /t 2 /nobreak >nul
curl -s http://localhost:4000/api/v1/health >nul 2>&1
if errorlevel 1 goto wait

echo [2/2] Запуск портала...
start "Portal" cmd /c "C:\Projects\pk\start-portal.bat"

echo.
echo ============================================
echo    Литературный дом — ЗАПУЩЕН
echo ============================================
echo    Бэкенд:  http://localhost:4000
echo    Портал:  http://localhost:3000
echo ============================================
echo.
