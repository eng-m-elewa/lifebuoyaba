@echo off
title Lifebuoy ABA - START local site
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\local-server.ps1" -Action start
echo.
echo Press any key to close this window...
pause >nul
