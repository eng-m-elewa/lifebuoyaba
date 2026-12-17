@echo off
title Lifebuoy ABA - STOP local site
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\local-server.ps1" -Action stop
echo.
echo Press any key to close this window...
pause >nul
