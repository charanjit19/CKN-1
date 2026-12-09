@echo off
cd /d "%~dp0"
echo Starting RoboFiesta Local Server + Database...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
pause
