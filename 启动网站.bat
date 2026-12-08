@echo off
setlocal
cd /d "%~dp0"
set PORT=8081
set URL=http://localhost:%PORT%/
title TelePulse - %URL%
echo.
echo   TelePulse  -  telerehabilitation site
echo   Opening %URL%  (close this window to stop the site)
echo.
where python >nul 2>nul
if %errorlevel%==0 (
  start "" /min cmd /c "timeout /t 2 /nobreak >nul & start "" %URL%"
  python -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)
where py >nul 2>nul
if %errorlevel%==0 (
  start "" /min cmd /c "timeout /t 2 /nobreak >nul & start "" %URL%"
  py -m http.server %PORT% --bind 127.0.0.1
  goto :eof
)
where npx >nul 2>nul
if %errorlevel%==0 (
  start "" /min cmd /c "timeout /t 4 /nobreak >nul & start "" %URL%"
  npx --yes http-server -p %PORT% -a 127.0.0.1 -c-1
  goto :eof
)
echo   Python 3 or Node.js is required: https://www.python.org/downloads/
pause
