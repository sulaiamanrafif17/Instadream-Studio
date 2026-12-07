@echo off
title Instadream Studio - Local Server (Port 8790)
cd /d "%~dp0"
echo ========================================================
echo   Instadream Studio - Local Server (Port 8790)
echo ========================================================
if exist "%~dp0project-save.json" (
  echo [OK] Data perubahan Anda ditemukan: project-save.json
  echo      Foto profil, thumbnail, poster ^& teks akan otomatis dimuat!
) else (
  echo [INFO] Mode bersih: project-save.json tidak ditemukan ^(pakai default^).
)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Local-Server.ps1" -OpenBrowser
