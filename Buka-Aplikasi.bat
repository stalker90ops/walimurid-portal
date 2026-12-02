@echo off
title Portal Wali Murid ^& Ruang Konsultasi BK (Port 5880)
cd /d "%~dp0"

echo ==============================================================
echo   PORTAL WALI MURID ^& RUANG KONSULTASI BK SEKOLAH
echo   (Kolaborasi Wali Murid ^& Guru Bimbingan Konseling)
echo ==============================================================
echo.
echo   Memulai server lokal pada port 5880...
echo.

:: Cek runtime node
if exist "bin\node.exe" (
    set "NODE_BIN=bin\node.exe"
) else if exist "..\bin\node.exe" (
    set "NODE_BIN=..\bin\node.exe"
) else (
    set "NODE_BIN=node"
)

:: Buka browser otomatis ke localhost:5880 setelah 2 detik
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5880"

echo [OK] Server aktif di: http://localhost:5880
echo [LAN] Akses Jaringan Lokal / HP: http://192.168.x.x:5880
echo [INFO] Browser akan terbuka otomatis dalam 2 detik.
echo [PENTING] Jangan tutup jendela command prompt ini selama menggunakan aplikasi.
echo.
"%NODE_BIN%" server.js
pause
