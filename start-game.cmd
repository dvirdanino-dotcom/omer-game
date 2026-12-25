@echo off
rem Serves the built game (the dist folder) to phones on the home Wi-Fi.
title Omer and the Spark Keepers
cd /d "%~dp0"

netstat -ano | findstr /c:":5184 " | findstr LISTENING >nul
if not errorlevel 1 (
  echo The game server is already running.
  echo Open on the phone:  http://[this computer's address]:5184
  ipconfig | findstr /c:"IPv4"
  pause
  exit /b
)

if not exist "dist\index.html" (
  echo Building the game first...
  call npm run build
)

echo.
echo  On the phone, same Wi-Fi, open the "Network" address shown below.
echo  Keep this window open while Omer plays. Close it to stop.
echo.
call npm run preview
pause
