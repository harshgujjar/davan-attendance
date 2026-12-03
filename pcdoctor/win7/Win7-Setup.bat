@echo off
rem ============================================================================================================================
rem  Davan - Windows 7 setup for PC Doctor (03-Dec-2026). Put this file in the SAME folder as the update files and double-click.
rem  It installs, in order, skipping what is already there:  KB2533552 > Service Pack 1 > KB4490628 > KB4474419 > .NET 4.8 >
rem  PowerShell 5.1 (KB3191566) > KB3140245 > TLS 1.2 settings. It restarts the PC by itself and carries on after the next login.
rem  First it saves the restart / crash records and turns off "automatic restart" (a blue screen then stays on screen).
rem  Log: Win7-Setup-<PC>.log next to this file; at the end the log is sent to the PC Doctor server (DB5 lab/diag).
rem  Deletes nothing. A step that fails twice stops the job and says so.
rem ============================================================================================================================
setlocal enabledelayedexpansion
net session >nul 2>&1 || (powershell -NoProfile -Command "Start-Process '%~f0' -Verb RunAs" & exit /b)
title Davan Windows 7 setup v5 - %COMPUTERNAME%
set "D=%~dp0"
rem v2 (03-Dec-2026, Nutana1): started from the network path (\\nutana1\Users\...) - the same folder on this PC is used instead (C:\Users\...)
set "UNC=\\%COMPUTERNAME%\Users\"
if /i "!D:~0,2!"=="\\" (
  call set "LOC=%%D:!UNC!=C:\Users\%%"
  if exist "!LOC!%~nx0" ( set "D=!LOC!" ) else ( echo. & echo  Please copy this folder to the PC itself ^(e.g. C:\Users\Public\software^) and start it there. & pause & exit /b 1 )
)
set "LOG=%D%Win7-Setup-%COMPUTERNAME%.log"
set "ST=%D%Win7-Setup-state5.txt"
set "TASK=DavanWin7Setup"
cd /d "%D%"
echo.>>"%LOG%"
echo ===== %DATE% %TIME%  run on %COMPUTERNAME%  (Win7-Setup v5) =====>>"%LOG%"
echo.
echo  Davan Windows 7 setup v5 (installs with DISM) - please do not switch the PC off. It restarts by itself and carries on.
echo.
rem keep going after each restart (at login, as administrator) until everything is done
schtasks /create /tn %TASK% /tr "%D%%~nx0" /sc onlogon /rl highest /f >nul 2>&1

rem ---------- 0. evidence first (once) + automatic restart off ----------
if not exist "%D%Win7-Setup-evidence-%COMPUTERNAME%.txt" (
  echo  Saving restart / crash records ...
  (echo === Restart / crash records [41 = power cut / sudden restart, 1001 = blue screen, 6008 = unexpected shutdown] ===
   wevtutil qe System "/q:*[System[(EventID=41 or EventID=1001 or EventID=6008)]]" /c:20 /rd:true /f:text
   echo === Windows ===
   systeminfo
   echo === Disks ===
   wmic logicaldisk get caption,freespace,size
   echo === Printers ===
   wmic printer get name,portname,drivername,shared,sharename
   echo === Temperature [if the board reports it] ===
   wmic /namespace:\\root\wmi path MSAcpi_ThermalZoneTemperature get CurrentTemperature) > "%D%Win7-Setup-evidence-%COMPUTERNAME%.txt" 2>&1
  wmic recoveros set AutoReboot = False >nul 2>&1
  echo [evidence] saved, automatic restart after a blue screen turned OFF>>"%LOG%"
)

rem ---------- the update services must be able to start (v2: Nutana1 said 0xC8000222 = Windows Update service off) ----------
for %%s in (wuauserv bits trustedinstaller) do (
  sc qc %%s | find /i "DISABLED" >nul && (sc config %%s start= demand >nul & echo [services] %%s was DISABLED - set to Manual so updates can install>>"%LOG%")
  net start %%s >nul 2>&1
)
rem ---------- 1. KB2533552 ----------
call :hasKB KB2533552 && (call :log "1 KB2533552 already installed") || (call :msu 1 "windows6.1-kb2533552-x64*.msu" || goto :fail)
rem ---------- 2. Service Pack 1 ----------
call :hasSP1 && (call :log "2 Service Pack 1 already installed") || (call :sp1 || goto :fail)
rem ---------- 3. KB4490628 ----------
call :hasKB KB4490628 && (call :log "3 KB4490628 already installed") || (call :msu 3 "windows6.1-kb4490628-x64*.msu" || goto :fail)
rem ---------- 4. KB4474419 ----------
call :hasKB KB4474419 && (call :log "4 KB4474419 already installed") || (call :msu 4 "windows6.1-kb4474419-v3-x64*.msu" || goto :fail)
rem ---------- 5. .NET 4.8 ----------
call :hasNet48 && (call :log "5 .NET 4.8 already installed") || (call :net48 || goto :fail)
rem ---------- 6. PowerShell 5.1 (WMF 5.1) ----------
call :hasPS51 && (call :log "6 PowerShell 5.1 already installed") || (call :wmf || goto :fail)
rem ---------- 7. KB3140245 ----------
call :hasKB KB3140245 && (call :log "7 KB3140245 already installed") || (call :msu 7 "windows6.1-kb3140245-x64*.msu" || goto :fail)
rem ---------- 8. TLS 1.2 on (adds settings, removes nothing) ----------
call :tls

rem ---------- done ----------
schtasks /delete /tn %TASK% /f >nul 2>&1
call :log "ALL DONE - Service Pack 1, updates, .NET 4.8, PowerShell 5.1 and TLS 1.2 are installed"
call :send
echo.
echo  ===============================================================
echo   ALL DONE on %COMPUTERNAME%. The report was sent to PC Doctor.
echo   Tell Claude "Win7 setup done".
echo  ===============================================================
pause
exit /b 0

:fail
schtasks /delete /tn %TASK% /f >nul 2>&1
call :log "STOPPED - a step did not install, see the lines above"
call :send
echo.
echo  ===============================================================
echo   STOPPED on %COMPUTERNAME% - a step did not install.
echo   The report is in Win7-Setup-%COMPUTERNAME%.log (and sent if possible).
echo   Tell Claude "Win7 setup stopped".
echo  ===============================================================
pause
exit /b 1

rem ======================= helpers =======================
:log
echo [%DATE% %TIME%] %~1>>"%LOG%"
echo  %~1
exit /b 0

:hasKB
wmic qfe get hotfixid 2>nul | find /i "%~1" >nul
exit /b %errorlevel%

:hasSP1
wmic os get ServicePackMajorVersion 2>nul | find "1" >nul
exit /b %errorlevel%

:hasNet48
set "R=0"
for /f "tokens=3" %%a in ('reg query "HKLM\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" /v Release 2^>nul ^| find "Release"') do set /a R=%%a
if !R! GEQ 528040 exit /b 0
exit /b 1

:hasPS51
reg query "HKLM\SOFTWARE\Microsoft\PowerShell\3\PowerShellEngine" /v PowerShellVersion 2>nul | find "5.1" >nul
exit /b %errorlevel%

:tries
rem %1 = step number; returns 1 when this step was already tried twice
set "N=0"
if exist "%ST%" for /f "tokens=2 delims==" %%a in ('find "step%~1=" "%ST%" 2^>nul') do set "N=%%a"
set /a N+=1
echo step%~1=!N!>>"%ST%"
if !N! GTR 2 exit /b 1
exit /b 0

:ok
rem %1 = exit code: 0 ok, 3010 / 1641 ok + restart, 2359302 already installed, -2145124329 not needed
set "RC=%~1"
if "%RC%"=="0" exit /b 0
if "%RC%"=="3010" exit /b 0
if "%RC%"=="1641" exit /b 0
if "%RC%"=="2359302" exit /b 0
if "%RC%"=="-2145124329" exit /b 0
exit /b 1

:why
rem v2: plain words for the usual Windows Update error codes
if "%~1"=="-939523550" call :log "   = 0xC8000222: the Windows Update service did not run. Restart the PC once and start this file again."
if "%~1"=="-2145124330" call :log "   = 0x80240016: another installation is running - wait 10 minutes, then start this file again."
if "%~1"=="-2145124341" call :log "   = 0x8024000B: the installation was cancelled - start this file again."
if "%~1"=="-2146498530" call :log "   = 0x800F081E: this update does not fit this Windows (wrong 32 / 64-bit file?)."
if "%~1"=="-2146498512" call :log "   = 0x800F0830: Windows needs a restart first - restart the PC and start this file again."
if "%~1"=="740" call :log "   = 740: not started as administrator - right-click, Run as administrator."
exit /b 0

:find
rem %1 = pattern -> F = full path of the first match
set "F="
for %%f in ("%D%%~1") do if not defined F set "F=%%~ff"
if not defined F (call :log "MISSING FILE %~1 - put it in %D%" & exit /b 1)
exit /b 0

:restart
call :log "%~1 - restarting in 30 s, the job carries on after login"
shutdown /r /t 30 /c "Davan Windows 7 setup: %~1 - restarting, it carries on after login"
timeout /t 40 >nul
exit

:msu
rem %1 = step, %2 = file pattern
call :tries %~1 || (call :log "%~1 tried twice already" & exit /b 1)
call :find "%~2" || exit /b 1
call :inst %~1 "!F!" || exit /b 1
call :restart "step %~1 done"

:wurepair
if exist "%SystemRoot%\SoftwareDistribution.old" (call :log "   Windows Update cache was renamed before - skipped" & goto :wur2)
net stop wuauserv >nul 2>&1
net stop bits >nul 2>&1
ren "%SystemRoot%\SoftwareDistribution" SoftwareDistribution.old && call :log "   Windows Update cache renamed to SoftwareDistribution.old (a fresh one is made; nothing deleted)"
:wur2
for %%s in (wuauserv bits trustedinstaller cryptsvc) do (sc config %%s start= demand >nul 2>&1 & net start %%s >nul 2>&1)
sc query wuauserv | find "STATE" >>"%LOG%"
exit /b 0

:inst
rem v3 (03-Dec-2026, Nutana1: 0xC8000222 twice - the Windows Update service will not run there): an .msu is unpacked (expand) and its package
rem installed with DISM, which does not need the Windows Update service
set "X=%D%unpack\step%~1"
if exist "!X!" rd /s /q "!X!"
mkdir "!X!"
call :log "%~1 unpacking %~nx2 ..."
expand -F:* "%~2" "!X!" >nul
set "CAB="
for %%c in ("!X!\Windows6*.cab") do if not defined CAB set "CAB=%%~fc"
if not defined CAB (call :log "%~1 could not unpack %~nx2" & exit /b 1)
call :log "%~1 installing the package with DISM (a few minutes) ..."
dism /online /add-package /packagepath:"!CAB!" /quiet /norestart /logpath:"%D%dism-step%~1.log" >"%D%dism-step%~1.txt" 2>&1
set "RC=!errorlevel!"
for /f "delims=" %%l in ('findstr /i /c:"error" "%D%dism-step%~1.txt" 2^>nul') do call :log "   DISM: %%l"
call :log "%~1 finished, code !RC!"
rd /s /q "!X!" 2>nul
call :ok !RC! || (call :why !RC! & exit /b 1)
exit /b 0

:sp1
call :tries 2 || (call :log "2 tried twice already" & exit /b 1)
set "FREE=0"
rem v4: free space from wmic (the PowerShell 2 check gave 0 on Nutana1); GB = the bytes without the last 9 digits
set "B="
for /f "tokens=2 delims==" %%a in ('wmic logicaldisk where "DeviceID='C:'" get FreeSpace /value 2^>nul ^| find "="') do set "B=%%a"
set "B=!B: =!"
for /f "delims=" %%b in ("!B!") do set "B=%%b"
set "FREE=!B:~0,-9!"
if not defined FREE set "FREE=0"
call :log "2 C: has about !FREE! GB free"
if !FREE! LSS 5 (call :log "2 Service Pack 1 needs 5 GB free on C: - only !FREE! GB. Free some space, then run this again." & exit /b 1)
call :find "windows6.1-kb976932-x64*.exe" || exit /b 1
call :log "2 installing Service Pack 1 (30-40 minutes, do not switch off) ..."
start /wait "" "!F!" /unattend /nodialog /norestart
set "RC=!errorlevel!"
call :log "2 Service Pack 1 finished, code !RC!"
call :ok !RC! || exit /b 1
call :restart "Service Pack 1 installed"

:net48
call :tries 5 || (call :log "5 tried twice already" & exit /b 1)
call :find "NDP48-x86-x64-AllOS-ENU.exe" || exit /b 1
call :log "5 installing .NET 4.8 ..."
start /wait "" "!F!" /q /norestart
set "RC=!errorlevel!"
call :log "5 .NET 4.8 finished, code !RC!"
call :ok !RC! || exit /b 1
call :restart ".NET 4.8 installed"

:wmf
call :tries 6 || (call :log "6 tried twice already" & exit /b 1)
call :find "Win7AndW2K8R2-KB3191566-x64.zip" || exit /b 1
if not exist "%D%wmf51\" mkdir "%D%wmf51"
powershell -NoProfile -Command "$s = New-Object -ComObject Shell.Application; $s.NameSpace('%D%wmf51').CopyHere($s.NameSpace('!F!').Items(), 16)"
call :find "wmf51\Win7AndW2K8R2-KB3191566-x64.msu" || exit /b 1
rem v5 (03-Dec-2026, Nutana1: DISM said OK twice but PowerShell stayed 2.0 and no KB3191566 package was there): the normal installer (wusa)
rem after the usual repair for 0xC8000222 - Windows Update's cache folder is RENAMED (not deleted) so Windows makes a fresh one
call :wurepair
call :log "6 installing PowerShell 5.1 with the Windows installer (wusa) ..."
start /wait wusa.exe "!F!" /quiet /norestart
set "RC=!errorlevel!"
call :log "6 wusa finished, code !RC!"
call :ok !RC! || (call :why !RC! & call :log "6 trying DISM with a full log ..." & call :inst 6 "!F!" || exit /b 1)
call :restart "PowerShell 5.1 installed"

:tls
reg add "HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.2\Client" /v Enabled /t REG_DWORD /d 1 /f >nul
reg add "HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols\TLS 1.2\Client" /v DisabledByDefault /t REG_DWORD /d 0 /f >nul
reg add "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Internet Settings\WinHttp" /v DefaultSecureProtocols /t REG_DWORD /d 0xA80 /f >nul
reg add "HKLM\SOFTWARE\Wow6432Node\Microsoft\Windows\CurrentVersion\Internet Settings\WinHttp" /v DefaultSecureProtocols /t REG_DWORD /d 0xA80 /f >nul
reg add "HKLM\SOFTWARE\Microsoft\.NETFramework\v4.0.30319" /v SchUseStrongCrypto /t REG_DWORD /d 1 /f >nul
reg add "HKLM\SOFTWARE\Microsoft\.NETFramework\v4.0.30319" /v SystemDefaultTlsVersions /t REG_DWORD /d 1 /f >nul
reg add "HKLM\SOFTWARE\Wow6432Node\Microsoft\.NETFramework\v4.0.30319" /v SchUseStrongCrypto /t REG_DWORD /d 1 /f >nul
reg add "HKLM\SOFTWARE\Wow6432Node\Microsoft\.NETFramework\v4.0.30319" /v SystemDefaultTlsVersions /t REG_DWORD /d 1 /f >nul
call :log "8 TLS 1.2 switched on"
exit /b 0

:send
rem the log + the evidence go to the PC Doctor server (works once .NET 4.8 + PowerShell 5.1 + TLS 1.2 are in; before that the file stays here)
rem v4: only once PowerShell 5.1 + .NET 4.8 are in (before that it cannot reach the server - the log stays in the folder)
call :hasPS51 || (echo not sent yet - the report is sent once PowerShell 5.1, .NET 4.8 and TLS 1.2 are installed>>"%LOG%" & exit /b 0)
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { [Net.ServicePointManager]::SecurityProtocol = 3072; $t = (Get-Content '%LOG%' | Out-String) + [char]10 + (Get-Content '%D%Win7-Setup-evidence-%COMPUTERNAME%.txt' -ErrorAction SilentlyContinue | Out-String); $b = @{ name = $env:COMPUTERNAME; text = $t } | ConvertTo-Json; Invoke-RestMethod -Method Post -Uri 'https://davan-release.harshgujjar.workers.dev/lab/diag' -Body ([Text.Encoding]::UTF8.GetBytes($b)) -ContentType 'text/plain' -TimeoutSec 60 | Out-Null; 'sent' } catch { 'not sent: ' + $_.Exception.Message }" >>"%LOG%" 2>&1
exit /b 0
