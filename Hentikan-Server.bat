@echo off
title Hentikan Server Portal Wali Murid
echo Menghentikan proses server pada port 5880...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5880" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo Server Portal Wali Murid (Port 5880) telah dinonaktifkan.
timeout /t 2 >nul
