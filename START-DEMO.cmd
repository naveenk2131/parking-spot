@echo off
cd /d "%~dp0"
echo ParkingSpot demo. Start Docker Desktop before continuing.
where node >nul 2>nul || (echo Install Node.js 24 first. & pause & exit /b 1)
docker info >nul 2>nul || (echo Start Docker Desktop and try again. & pause & exit /b 1)
call npm run demo
pause
