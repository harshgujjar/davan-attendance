@echo off
rem Davan PC Doctor - UNSTICK + setup (04-Dec-2026, PUC2020: setup said Access denied on bin\agent.ps1 because the stuck old agent held it). Same as PCDoctor-Setup.cmd with a step 0 first. Original header: one installer (ROADMAP-pcdoctor.md 6). Right-click -> Run as administrator, with the PC THAWED (Deep Freeze),
rem about 2 minutes. Asks nothing: the group comes from the PC's name (A5 = Lab 1, PUC2 = PUC office ...). Windows 10 + 11.
title Davan PC Doctor - unstick + setup
net session >nul 2>&1 || (echo. & echo  Please right-click PCDoctor-Fix.cmd and choose "Run as administrator". & echo. & pause & exit /b 1)
echo.
echo  Step 0: stopping the stuck PC Doctor and unlocking its folder (deletes nothing) ...
sc.exe stop PCDoctorSvc >nul 2>&1
schtasks /end /tn "Davan PC Doctor" >nul 2>&1
schtasks /delete /tn "Davan PC Doctor Watchdog" /f >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'DavanPCDoctor' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '*DavanPCDoctor*' } | ForEach-Object { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue }"
if exist "%ProgramData%\DavanPCDoctor" (
  takeown /f "%ProgramData%\DavanPCDoctor" /r /d y >nul 2>&1
  icacls "%ProgramData%\DavanPCDoctor" /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" /t >nul 2>&1
  attrib -r "%ProgramData%\DavanPCDoctor\*.*" /s >nul 2>&1
)
echo  Step 0 done - now the normal setup:
echo.
echo  Davan PC Doctor - setup is starting ...
echo  Getting the newest installer (GitHub, else our own server - at most about 1 minute) - the steps show below.
set "U=https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/pcdoctor/src/install.ps1"
set "PATH=%SystemRoot%\System32\WindowsPowerShell\v1.0;%SystemRoot%\System32;%SystemRoot%;%PATH%"
if not exist "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" (echo. & echo  PowerShell is missing on this PC - repair Windows PowerShell first. & echo. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol='Tls12'; $f=\"$env:TEMP\pd_install.ps1\"; $ok=$false; foreach ($u in @(('%U%?t='+[DateTime]::UtcNow.Ticks), 'https://davan-release.harshgujjar.workers.dev/lab/raw?p=src/install.ps1', 'https://api.github.com/repos/harshgujjar/davan-attendance/contents/pcdoctor/src/install.ps1?ref=main')) { if (!$ok) { Write-Host ('  trying ' + ([uri]$u).Host + ' ...'); try { Invoke-WebRequest -UseBasicParsing $u -Headers @{ 'User-Agent'='DavanPCDoctor'; 'Accept'='application/vnd.github.raw'; 'Cache-Control'='no-cache' } -OutFile $f -TimeoutSec 25; $ok=$true } catch { Write-Host ('  no answer (' + $_.Exception.Message + ')') -ForegroundColor Yellow } } }; if (!$ok) { if (Test-Path '%~dp0src\install.ps1') { Copy-Item '%~dp0src\install.ps1' $f } else { Write-Host 'No internet and no src folder next to this file.'; exit 1 } }; & $f -Here '%~dp0'"
echo.
pause