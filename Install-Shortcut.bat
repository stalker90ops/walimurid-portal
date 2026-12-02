@echo off
title Pasang Shortcut Portal Wali Murid ke Desktop
cd /d "%~dp0"

echo Membuat shortcut "Portal Wali Murid & BK" di Desktop...

set "TARGET_DIR=%~dp0"
set "VBS_PATH=%TARGET_DIR%Buka-di-Background.vbs"
set "DESKTOP_DIR=%USERPROFILE%\Desktop"
set "SHORTCUT_PATH=%DESKTOP_DIR%\Portal Wali Murid & BK.lnk"

powershell -NoProfile -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%SHORTCUT_PATH%'); $s.TargetPath = 'wscript.exe'; $s.Arguments = '\"%VBS_PATH%\"'; $s.WorkingDirectory = '%TARGET_DIR%'; $s.Description = 'Portal Wali Murid & Ruang Konsultasi BK'; $s.Save()"

if exist "%SHORTCUT_PATH%" (
    echo [SUKSES] Shortcut berhasil dipasang di Desktop!
    echo Anda kini dapat membuka Portal Wali Murid langsung dari Desktop.
) else (
    echo [GAGAL] Tidak dapat membuat shortcut. Anda dapat menjalankan Buka-Aplikasi.bat secara manual.
)

pause
