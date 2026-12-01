@echo off
rem Davan PC Doctor - full check of this PC (read-only: changes nothing, deletes nothing). Double-click, say Yes to the admin question.
rem Sends the report + a screenshot straight to the PC Doctor server (DB5 lab/diag) and saves a copy next to this file and on the Desktop.
set "PATH=%SystemRoot%\System32\WindowsPowerShell\v1.0;%SystemRoot%\System32;%SystemRoot%;%PATH%"
net session >nul 2>&1 || (powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'" & exit /b)
title PC Doctor check - %COMPUTERNAME%
echo.
echo  PC Doctor check is running on %COMPUTERNAME% (1-2 minutes) - please wait ...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$Here = '%~dp0'; $c = (Get-Content -LiteralPath '%~f0' -Raw) -split ('#PS' + '-START#'), 2; Invoke-Expression $c[1]"
echo.
pause
exit /b
#PS-START#
$R = "$env:ProgramData\DavanPCDoctor"; $o = New-Object System.Collections.Generic.List[string]
function Cut($s, $n) { $s = [string]$s; $s.Substring(0, [math]::Min($n, $s.Length)) }
function A($x) { foreach ($l in @($x)) { $o.Add([string]$l) } }
function Sec($t, [scriptblock]$b) { A ''; A "--- $t"; try { A (& $b | Out-String -Width 200).TrimEnd() } catch { A ('(failed: ' + $_.Exception.Message + ')') }; Write-Host ('  done: ' + $t) -ForegroundColor DarkGray }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
A "=== $env:COMPUTERNAME  $(Get-Date -Format 'dd-MMM-yyyy HH:mm:ss')  user $env:USERNAME  (PCDoctor-Check.bat 1)"
Sec 'Windows' { $os = Get-CimInstance Win32_OperatingSystem; $cs = Get-CimInstance Win32_ComputerSystem
  "$($os.Caption) $($os.Version) build $($os.BuildNumber), booted $($os.LastBootUpTime)"; "$($cs.Manufacturer) $($cs.Model), RAM $([math]::Round($cs.TotalPhysicalMemory/1GB,1)) GB, domain/workgroup $($cs.Domain)"
  "PowerShell $($PSVersionTable.PSVersion)"; Get-ExecutionPolicy -List | ForEach-Object { "policy $($_.Scope): $($_.ExecutionPolicy)" } }
Sec 'Deep Freeze' { $d = Get-Service DFServ -EA 0; if ($d) { "Deep Freeze service: $($d.Status)" } else { 'no Deep Freeze' } }
Sec 'internet (OK / BLOCKED)' {
  foreach ($h in 'davan-lab-default-rtdb.asia-southeast1.firebasedatabase.app', 'davan-release.harshgujjar.workers.dev', 'raw.githubusercontent.com', 'api.github.com', 'github.com', 'oauth2.googleapis.com', 'securetoken.googleapis.com', 'identitytoolkit.googleapis.com', 'www.google.com') {
    $dns = try { (Resolve-DnsName $h -EA Stop | Where-Object { $_.IPAddress } | Select-Object -First 1).IPAddress } catch { 'DNS FAILED' }
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $r = try { Invoke-WebRequest -UseBasicParsing "https://$h" -TimeoutSec 15 | Out-Null; 'OK' } catch { if ($_.Exception.Response) { 'OK' } else { 'BLOCKED (' + $_.Exception.Message + ')' } }
    "{0,-60} {1,-16} {2} ms  {3}" -f $h, $dns, $sw.ElapsedMilliseconds, $r } }
Sec 'network + proxy' { Get-NetIPConfiguration -EA 0 | Where-Object { $_.IPv4DefaultGateway } | ForEach-Object { "$($_.InterfaceAlias): $($_.IPv4Address.IPAddress) gw $($_.IPv4DefaultGateway.NextHop) dns $(($_.DNSServer | Where-Object AddressFamily -eq 2).ServerAddresses -join ',')" }
  (netsh winhttp show proxy) -join ' ' ; $ie = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -EA 0; "user proxy: enabled=$($ie.ProxyEnable) server=$($ie.ProxyServer) pac=$($ie.AutoConfigURL)"
  Get-NetFirewallProfile -EA 0 | ForEach-Object { "firewall $($_.Name): $($_.Enabled)" } }
Sec 'PC Doctor service + boot task' { $s = Get-Service PCDoctorSvc -EA 0; if ($s) { "service: $($s.Status) / $($s.StartType)" } else { 'service: MISSING' }
  $t = Get-ScheduledTask 'Davan PC Doctor' -EA 0; if ($t) { $i = $t | Get-ScheduledTaskInfo; "task: $($t.State), last run $($i.LastRunTime), result 0x{0:X}" -f $i.LastTaskResult } else { 'task: MISSING' } }
Sec 'running PC Doctor programs' { Get-CimInstance Win32_Process -EA 0 | Where-Object { $_.CommandLine -match 'DavanPCDoctor|PCDoctorSvc' } | ForEach-Object { "pid $($_.ProcessId) started $($_.CreationDate): " + (($_.CommandLine -replace '.*DavanPCDoctor\\', '') -replace '"', '') } }
Sec 'files' { foreach ($f in 'loader.ps1', 'bin\agent.ps1', 'bin\common.ps1', 'id.json', 'PCDoctorSvc.exe', 'state\running.json', 'state\now.json', 'state\hb.txt', 'state\cfg.json', 'state\upd.json', 'state\updp.json') { $p = "$R\$f"; if (Test-Path $p) { "{0,-22} {1}  {2} bytes" -f $f, (Get-Item $p).LastWriteTime, (Get-Item $p).Length } else { "{0,-22} MISSING" -f $f } }
  try { $hb = [int64](Get-Content "$R\state\hb.txt" -EA Stop); 'heartbeat: ' + [math]::Round(([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() - $hb) / 60000) + ' min ago' } catch { 'heartbeat: none' }
  'running.json: ' + ((Get-Content "$R\state\running.json" -Raw -EA 0) -replace '\s+', ' '); 'upd.json: ' + ((Get-Content "$R\state\upd.json" -Raw -EA 0) -replace '\s+', ' ')
  $id = try { Get-Content "$R\id.json" -Raw | ConvertFrom-Json } catch { $null }; 'hwid: ' + $(if ($id) { $id.hwid } else { 'none' }) }
Sec 'antivirus' { try { (Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct -EA Stop | ForEach-Object { $_.displayName }) -join ', ' } catch { '?' }
  try { Get-MpThreatDetection -EA Stop | Select-Object -Last 8 | ForEach-Object { "Defender blocked: $($_.InitialDetectionTime) $($_.Resources -join ' ')" } } catch { 'no Defender detections list' }
  try { Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Windows Defender/Operational'; Id = 1116, 1117, 1121, 1122; StartTime = (Get-Date).AddDays(-7) } -MaxEvents 8 -EA Stop | ForEach-Object { $_.TimeCreated.ToString('dd-MMM HH:mm') + ' ' + (Cut (($_.Message -split "`n")[0..6] -join ' ' -replace '\s+', ' ') 250) } } catch { 'no Defender block events' } }
Sec 'Windows errors about PC Doctor (7 days)' { try { Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Service Control Manager'; StartTime = (Get-Date).AddDays(-7) } -EA Stop | Where-Object { $_.Message -match 'PC Doctor|PCDoctorSvc' } | Select-Object -First 10 | ForEach-Object { $_.TimeCreated.ToString('dd-MMM HH:mm') + ' ' + ($_.Message -replace '\s+', ' ') } } catch { 'none' }
  try { Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Id = 1000, 1026; StartTime = (Get-Date).AddDays(-7) } -EA Stop | Where-Object { $_.Message -match 'powershell|PCDoctorSvc' } | Select-Object -First 6 | ForEach-Object { $_.TimeCreated.ToString('dd-MMM HH:mm') + ' ' + (Cut ($_.Message -replace '\s+', ' ') 300) } } catch { 'no crashes' } }
Sec 'agent log (last 60)' { Get-Content "$R\log\agent.log" -Tail 60 -EA Stop }
Sec 'loader log (last 30)' { Get-Content "$R\log\loader.log" -Tail 30 -EA Stop }
Sec 'tray log (last 15)' { Get-Content "$R\log\tray.log" -Tail 15 -EA Stop }
A ''; A '=== end'
$txt = $o -join "`r`n"
# screenshot of the whole screen (smaller JPEG)
$img = ''; try { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $b = [Windows.Forms.SystemInformation]::VirtualScreen
  $bmp = New-Object Drawing.Bitmap $b.Width, $b.Height; $g = [Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size)
  $w = [math]::Min(1280, $b.Width); $hh = [int]($b.Height * $w / $b.Width); $sm = New-Object Drawing.Bitmap $bmp, $w, $hh
  $enc = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }; $ep = New-Object Drawing.Imaging.EncoderParameters 1
  $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 55L; $ms = New-Object IO.MemoryStream; $sm.Save($ms, $enc, $ep)
  $img = [Convert]::ToBase64String($ms.ToArray()); [IO.File]::WriteAllBytes("$env:TEMP\PCDoctor-Check-$env:COMPUTERNAME.jpg", $ms.ToArray()) } catch { $txt += "`r`n(screenshot failed: $($_.Exception.Message))" }
$f = "$env:TEMP\PCDoctor-Check-$env:COMPUTERNAME.txt"; Set-Content $f $txt -Encoding UTF8
Write-Host $txt
foreach ($d in @($Here, "$env:PUBLIC\Desktop")) { try { Copy-Item $f, "$env:TEMP\PCDoctor-Check-$env:COMPUTERNAME.jpg" $d -Force -EA Stop } catch {} }
# send straight to the PC Doctor server (our worker - works where GitHub / Firebase are blocked)
$id = try { Get-Content "$R\id.json" -Raw | ConvertFrom-Json } catch { $null }
$body = @{ name = $env:COMPUTERNAME; hwid = $(if ($id) { $id.hwid } else { '' }); key = $(if ($id) { $id.key } else { '' }); text = $txt; img = $img } | ConvertTo-Json -Compress
Write-Host ''
try { $r = Invoke-RestMethod -Method Post -Uri 'https://davan-release.harshgujjar.workers.dev/lab/diag' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType 'text/plain; charset=utf-8' -TimeoutSec 90
  if ($r.ok) { Write-Host '  SENT to the PC Doctor server - nothing to copy, tell Claude it is done.' -ForegroundColor Green } else { Write-Host ('  Server said: ' + $r.msg) -ForegroundColor Yellow } }
catch { Write-Host ('  Could not send (' + $_.Exception.Message + ') - send the file PCDoctor-Check-' + $env:COMPUTERNAME + '.txt from the share / Desktop.') -ForegroundColor Yellow }
