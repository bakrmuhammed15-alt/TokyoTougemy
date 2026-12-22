@echo off
cd /d "%~dp0"
call npm install || goto e
call npm run dist || goto e
start dist
exit /b
:e
echo Failed. Install Node.js LTS from nodejs.org then retry.
pause
