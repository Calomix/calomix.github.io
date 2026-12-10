@echo off
git -C "%~dp0." push origin main
exit /b %errorlevel%
