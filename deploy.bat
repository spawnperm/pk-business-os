@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo    PK Business OS — Quick Deploy
echo ============================================
echo.
echo  Режимы развёртывания:
echo  1 - Локальный Docker (docker compose up)
echo  2 - VPS с Docker (GitHub Actions)
echo  3 - Render.com (cloud)
echo.

choice /c 123 /m "Выберите режим"
if errorlevel 3 goto render
if errorlevel 2 goto vps
if errorlevel 1 goto docker

:docker
call docker compose up -d --build
echo.
echo  Портал: http://localhost:3000
echo  API:    http://localhost:4000
goto end

:vps
echo.
echo  Для VPS развёртывания:
echo  1. Настройте secrets в GitHub:
echo     - SERVER_HOST, SERVER_USER, SSH_PRIVATE_KEY
echo  2. Запустите setup.sh на сервере:
echo     curl -sL https://raw.githubusercontent.com/YOUR_ORG/pk/master/infra/deploy/setup.sh ^| bash
echo  3. Установите домен и SSL
echo  4. Пушьте в master — GitHub Actions развернёт автоматически
goto end

:render
echo.
echo  Для Render.com развёртывания:
echo  1. Создайте PostgreSQL на dashboard.render.com
echo  2. Импортируйте render.yaml
echo  3. Настройте env-переменные
echo  4. Render соберёт и запустит автоматически
goto end

:end
echo.
pause
