@echo off
title Литературный дом — Портал
cd /d "C:\Projects\pk\packages\portal"

:: Get local IP
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr /i "IPv4"') do set ip=%%i
set ip=%ip: =%

echo ============================================
echo    Литературный дом
echo    Литературный музей Пермского края
echo ============================================
echo.
echo  Локально:     http://localhost:3000
echo  В сети:       http://%ip%:3000
echo.
echo  Админка:      http://localhost:3000/admin
echo  Книжная полка: http://localhost:3000/club
echo.
echo ============================================
echo.

npx.cmd next start -p 3000
pause
