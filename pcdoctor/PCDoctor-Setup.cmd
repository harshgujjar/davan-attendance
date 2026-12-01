@echo off
rem Davan PC Doctor - one installer (ROADMAP-pcdoctor.md 6). Right-click -> Run as administrator, with the PC THAWED (Deep Freeze),
rem about 2 minutes. Asks nothing: the group comes from the PC's name (A5 = Lab 1, PUC2 = PUC office ...). Windows 10 + 11.
title Davan PC Doctor - setup
net session >nul 2>&1 || (echo. & echo  Please right-click PCDoctor-Setup.cmd and choose "Run as administrator". & echo. & pause & exit /b 1)
echo.
echo  Davan PC Doctor - setup is starting ...
echo  Getting the newest installer (GitHub, else our own server - at most about 1 minute) - the steps show below.
set "U=https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/pcdoctor/src/install.ps1"
set "PATH=%SystemRoot%\System32\WindowsPowerShell\v1.0;%SystemRoot%\System32;%SystemRoot%;%PATH%"
if not exist "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" (echo. & echo  PowerShell is missing on this PC - repair Windows PowerShell first. & echo. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol='Tls12'; $f=\"$env:TEMP\pd_install.ps1\"; $ok=$false; foreach ($u in @(('%U%?t='+[DateTime]::UtcNow.Ticks), 'https://davan-release.harshgujjar.workers.dev/lab/raw?p=src/install.ps1', 'https://api.github.com/repos/harshgujjar/davan-attendance/contents/pcdoctor/src/install.ps1?ref=main')) { if (!$ok) { Write-Host ('  trying ' + ([uri]$u).Host + ' ...'); try { Invoke-WebRequest -UseBasicParsing $u -Headers @{ 'User-Agent'='DavanPCDoctor'; 'Accept'='application/vnd.github.raw'; 'Cache-Control'='no-cache' } -OutFile $f -TimeoutSec 25; $ok=$true } catch { Write-Host ('  no answer (' + $_.Exception.Message + ')') -ForegroundColor Yellow } } }; if (!$ok) { if (Test-Path '%~dp0src\install.ps1') { Copy-Item '%~dp0src\install.ps1' $f } else { Write-Host 'No internet and no src folder next to this file.'; exit 1 } }; & $f -Here '%~dp0'"
echo.
pause