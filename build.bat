@echo off
powershell -ExecutionPolicy Bypass -File "%~dp0build.ps1"
echo.
echo Build complete! You can open index.html now.
timeout /t 2 >nul
