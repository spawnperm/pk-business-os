@echo off
cd /d "C:\Projects\pk\packages\portal"
echo [1/3] Сборка...
call npx.cmd next build >nul 2>&1
echo [2/3] Копирование в Docker...
docker cp .next pk-portal:/app/ 2>nul
docker cp src pk-portal:/app/ 2>nul
docker cp public pk-portal:/app/ 2>nul
docker cp package.json pk-portal:/app/ 2>nul
echo [3/3] Перезапуск...
docker restart pk-portal >nul
echo.
echo  Готово! http://192.168.0.128:3000
echo.
