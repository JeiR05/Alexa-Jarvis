@echo off
cd /d "%~dp0"

:: Inicia el túnel de ngrok con tu dominio estático permanente en segundo plano
start "JARVIS-NGROK" .\ngrok.exe http --url=uranological-handloomed-christi.ngrok-free.dev 3000

:: Espera 3 segundos
timeout /t 3 /nobreak >nul

:: Inicia el servidor Node.js
start "JARVIS-NODE" node server.js
