# Davan PC Doctor - fixes.ps1 (ROADMAP-pcdoctor.md 7). Every fix returns @{ ok; txt; undo } and is logged to lab/fixlog/<date>/<hwid>.
# Light fixes run at once (also during lab); heavy ones run at low priority and pause when the PC is busy; restart-needing ones wait for
# shutdown / a free period with nobody logged in / ✅ now; on a Frozen PC a permanent fix goes to the "needs Thawed" queue.
# Never deletes student source code. Never restarts a PC in use.

$PD_FIX = [ordered]@{
  # name            kind      label (Console button / log)               switch in lab/cfg/fix/sw
  'clean_temp'    = @{ k = 'light';   l = 'Clean temp + crash dumps';       sw = 'clean_temp'; del = $true }
  'stop_program'  = @{ k = 'light';   l = 'Stop a program';                 sw = 'stop_hung' }
  'spooler'       = @{ k = 'light';   l = 'Restart print spooler + clear stuck jobs'; sw = 'spooler'; del = $true }
  'net_private'   = @{ k = 'light';   l = 'Network Private + discovery + File & Printer Sharing'; sw = 'net_private'; perm = $true }
  'rpc_print'     = @{ k = 'light';   l = 'Printer RPC settings (0x11b / 0x709 / 0xbcb)'; sw = 'rpc_print'; perm = $true }
  'printer_driver'= @{ k = 'light';   l = 'Install printer driver';         sw = 'printer_driver'; perm = $true }
  'printer_ip'    = @{ k = 'light';   l = 'Add printer by IP';              sw = 'printer_driver'; perm = $true }
  'smb_share'     = @{ k = 'light';   l = 'Shared folder / printer (SMB 24H2) + saved login'; sw = 'smb_share'; perm = $true }
  'startup_off'   = @{ k = 'light';   l = 'Turn off a startup item';        sw = 'startup_off'; perm = $true; del = $true }
  'repair_windows'= @{ k = 'heavy';   l = 'Repair Windows (sfc / DISM)';    sw = 'sfc_dism'; perm = $true }
  'android_clean' = @{ k = 'heavy';   l = 'Android clean';                  sw = 'android_clean'; del = $true }
  'clean'         = @{ k = 'heavy';   l = 'Clean now';                      sw = 'android_clean'; del = $true }
  'winget'        = @{ k = 'heavy';   l = 'Software updates (winget)';      sw = 'winget'; perm = $true }
  'win_update_dl' = @{ k = 'heavy';   l = 'Download Windows updates';       sw = 'win_update_dl' }
  'office_install' = @{ k = 'heavy';  l = 'Install Microsoft Office (Microsoft 365 Apps, activate later)'; sw = $null; perm = $true }
  'check_disk'    = @{ k = 'restart'; l = 'Check disk (chkdsk at restart)'; sw = 'chkdsk'; perm = $true }
  'ram_test'      = @{ k = 'restart'; l = 'RAM test (at restart)';          sw = 'ram_test'; perm = $true }
  'watcher_ready' = @{ k = 'heavy';   l = 'Meesho watcher ready (Firefox + Tampermonkey + My Business watcher)'; sw = $null; perm = $true }
  'ram_unlock'    = @{ k = 'restart'; l = 'Use all installed RAM (remove a memory limit)'; sw = $null; perm = $true }
  'printer_remove' = @{ k = 'light'; l = 'Remove a printer from this PC (args: printer)'; sw = $null; perm = $true; del = $true }
  'printer_driver_set' = @{ k = 'light'; l = 'Use the right driver + A4 paper for a printer (args: printer, driver)'; sw = $null; perm = $true }
  'update_install'= @{ k = 'restart'; l = 'Install Windows updates';        sw = 'update_install'; perm = $true }
  'rename'        = @{ k = 'restart'; l = 'Rename this PC';                 sw = 'rename'; perm = $true }
  'restart'       = @{ k = 'restart'; l = 'Restart';                        sw = $null }
  'rollback_driver'=@{ k = 'restart'; l = 'Roll back driver';               sw = $null; perm = $true; del = $true }
  'uninstall_update'=@{ k = 'restart'; l = 'Uninstall update + block it';   sw = $null; perm = $true; del = $true }
  'crash_reader'  = @{ k = 'heavy';   l = 'Install the crash reader (cdb)'; sw = $null }
  # 1.71 (user, 07-Nov-2026 - 🩺 Fixes): NUTANANEW's ADMIN has no password and Windows refuses a no-password login from another PC -> printers
  # gave 0x709 / 0x40. user = runs in the logged-in user's own Windows session (a saved login belongs to that user): only the tray's ▶ Fix now runs it.
  # 1.89 (user, 02-Dec-2026: B8 started the Windows upgrade at 9:31 am - "I want it to stay on Windows 10, stop that upgrade from PC Doctor"):
  # Windows Update policy = stay on this Windows (10 -> 22H2, the last Windows 10), stops a running upgrade program; deletes nothing; ↩ Undo
  # 1.106 (user, 03-Dec-2026, Nutana1: startup items "A" / "F" = random-named .exe in AppData\Roaming that come back when unticked - "use PC Doctor and
  # take it off, only on this PC first"): stop them, remove every way they start, files to quarantine (renamed, not deleted); ↩ Undo puts all back
  'malware_remove' = @{ k = 'light';  l = 'Remove a suspicious program (stop + startup entries off + file to quarantine)'; sw = $null; del = $true }
  # 1.109 (user, 03-Dec-2026: Nutana1 (Windows 7) could not connect NUTANANEW's printers - "error 0x00000040" when double-clicking a Windows 11 share):
  # a Local Port named \\PC\share + a driver already on this PC (works on Windows 7 + 10 + 11, no Point and Print); the login is saved by save_login
  'printer_localport' = @{ k = 'light'; l = 'Add another PC''s shared printer (local port, driver on this PC)'; sw = $null; perm = $true }
  'upgrade_hold'  = @{ k = 'light';   l = 'Stay on Windows 10 (stop the Windows 11 / big upgrade)'; sw = $null; perm = $true }
  'blank_pw_net'  = @{ k = 'light';   l = 'Let other PCs log in without a password (printer / folder sharing)'; sw = $null; perm = $true }
  'save_login'    = @{ k = 'user';    l = 'Save the login for a sharing PC (this user)'; sw = $null; user = $true }
  # 1.74 (user, 07-Nov-2026: "truly no password"): Windows 11 refuses a GUEST printer install (0x40 / 0x709 - the printer service needs a real login since 2021).
  # So the sharing PC offers its printer DRIVERS in a read-only share, and each other PC adds the printer as a direct port to \\PC\printer (no printer service, no password).
  'driver_share'  = @{ k = 'light';   l = 'Share this PC''s printer drivers with the other PCs (no-password printing)'; sw = $null; perm = $true }
  # 1.131 (user, 18-Dec-2026, NUTANA1): a printer marked Shared while this PC's Server service is off fails to share at every start (event 315, error 2114) -
  # nobody can reach it anyway, so stop sharing it (args: printer). Printing on this PC is not touched. ↩ Undo shares it again.
  # 1.136 (user, 01-Jan-2027, GUJJAR: svchost.exe stays on Defender's skip list, its Remove button is grey): del = true -> only after a tap
  'defender_unskip' = @{ k = 'light'; l = 'Remove an item from Windows Defender''s skip list (args: item)'; sw = $null; perm = $true; del = $true }
  'printer_unshare' = @{ k = 'light'; l = 'Stop sharing a printer that cannot be shared (args: printer)'; sw = $null; perm = $true }
  'printer_guest' = @{ k = 'light';   l = 'Add the shared printers of another PC without a password'; sw = $null; perm = $true }
  # 1.78 (user, 07-Nov-2026, option 1): one normal Windows user "print" on the printer PC; every other PC saves that login once (PC Doctor fills the password in)
  'print_user'    = @{ k = 'light';   l = 'Printer login "print" for the other PCs (shared printers + folder)'; sw = $null; perm = $true }
  # 1.80 (user, 08-Nov-2026: Gujjar laptop, "BT DONGLE10 - Driver error"): Bluetooth fixes. bt_check = read-only; bt_restart removes nothing;
  # bt_reinstall removes the device so Windows installs the driver again -> del = $true: only after the Super Admin taps it.
  'bt_check'      = @{ k = 'light';   l = 'Check Bluetooth (devices + driver error code)'; sw = $null }
  'bt_restart'    = @{ k = 'light';   l = 'Restart Bluetooth (service + dongle off / on)'; sw = $null }
  'bt_reinstall'  = @{ k = 'restart'; l = 'Reinstall the Bluetooth driver (remove device + rescan)'; sw = $null; perm = $true; del = $true }
  # 1.83 (user, 19-Nov-2026: Gujjar laptop froze with a black screen that would not wake; NVIDIA display driver errors nvlddmkm/14 before the 07 Nov freeze): nvidia_check = read-only; nvidia_update installs the NVIDIA display driver
  # that Windows Update offers (signed, no download link to maintain). restart-kind: runs at a free period / shutdown or when the Super Admin taps ✅ now (the screen flickers during the install).
  'nvidia_check'  = @{ k = 'light';   l = 'Check NVIDIA graphics (card + driver version + date)'; sw = $null }
  'nvidia_update' = @{ k = 'restart'; l = 'Update the NVIDIA graphics driver (Windows Update)'; sw = $null; perm = $true }
}
function PD-FixLog([string]$fix, $res, [string]$by, [string]$cid = '') {
  $t = PD-NowMs
  PD-Db PUT ('lab/fixlog/' + (PD-ISTDate $t) + '/' + (PD-Hwid) + '/f' + $t) @{ t = $t; fix = $fix; label = $PD_FIX[$fix].l; ok = [bool]$res.ok; txt = [string]$res.txt; by = $by; cid = $cid; undo = $res.undo } | Out-Null
  $hist = PD-ReadJson (Join-Path $PD.Root 'state\fixhist.json'); if (!$hist) { $hist = @{} } else { $h2 = @{}; $hist.PSObject.Properties | ForEach-Object { $h2[$_.Name] = $_.Value }; $hist = $h2 }
  $hist[$fix] = $t; PD-WriteJson (Join-Path $PD.Root 'state\fixhist.json') $hist
  # 1.71 🩺 Fixes: every fix that ran (auto-fix, Console, Claude, tray) also goes into this PC's fix book with its result, check and ↩ Undo.
  # A fix started FROM the book updates its own entry instead (A-BookRun) - no second line.
  if (!$script:PDBookCur -and !$res.queued) { try { PD-BookNew 'fix' @{ fix = $fix; args = $script:PDFixArgs; title = $PD_FIX[$fix].l; by = $by; st = $(if ($res.ok) { 'done' } else { 'failed' }); need = 'auto'
      res = @{ ok = [bool]$res.ok; txt = [string]$res.txt; t = $t }; chk = (PD-Verify $fix $script:PDFixArgs); undo = $res.undo } | Out-Null } catch { PD-Log ('book: ' + $_.Exception.Message) } }
}
function PD-FixAllowed([string]$fix, [switch]$Auto) {
  $c = PD-Cfg; $f = $c.fix
  if ($Auto) {
    # STRICT RULE (user, 04-Nov-2026): "never delete anything from a PC - especially my laptop - tell me what you want to delete and delete only
    # if I say yes". A fix that deletes or removes anything (del = $true) never runs by itself: it is offered on the Console and runs only
    # after the Super Admin taps it. The Super Admin laptop never runs any fix by itself.
    if ($PD_FIX[$fix].del) { return 'deletes files - waits for the Super Admin''s OK' }
    if (Test-Path (Join-Path $PD.Root 'state\laptop.flag')) { return 'Super Admin laptop - no automatic fixes' }
    if ($f.auto -eq $false) { return 'Auto-fix is switched off' }
    $sw = $PD_FIX[$fix].sw; if ($sw -and $f.sw -and $f.sw.$sw -eq $false) { return "switch '$sw' is off" }
    $hist = PD-ReadJson (Join-Path $PD.Root 'state\fixhist.json')
    if ($hist -and $hist.$fix -and ((PD-NowMs) - [int64]$hist.$fix) -lt ([double]$(if ($f.weekGap) { $f.weekGap } else { 7 }) * 86400000)) { return 'same fix ran less than a week ago' }
  }
  ''
}
function PD-Busy {
  # heavy work pauses when the disk is > heavyBusy % busy or a student program is waiting on the CPU
  $c = PD-Cfg; $lim = if ($c.fix.heavyBusy) { [int]$c.fix.heavyBusy } else { 80 }
  $d = (Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk -Filter "Name='_Total'").PercentDiskTime
  $q = (Get-CimInstance Win32_PerfFormattedData_PerfOS_System).ProcessorQueueLength
  ($d -gt $lim) -or ($q -gt 2 * [Environment]::ProcessorCount)
}
function PD-RunLow([string]$exe, [string]$argList, [int]$maxMin = 120) {
  # low CPU + I/O priority, pauses (suspends) while the PC is busy
  $p = Start-Process -FilePath $exe -ArgumentList $argList -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $PD.Root 'out\run.txt')
  try { $p.PriorityClass = 'Idle' } catch {}
  $t0 = Get-Date
  while (!$p.HasExited -and ((Get-Date) - $t0).TotalMinutes -lt $maxMin) {
    Start-Sleep 20
    if (PD-Busy) { PD-Suspend $p.Id $true; do { Start-Sleep 30 } while ((PD-Busy) -and ((Get-Date) - $t0).TotalMinutes -lt $maxMin); PD-Suspend $p.Id $false }
  }
  if (!$p.HasExited) { try { $p.Kill() } catch {}; return @{ code = -1; out = 'stopped after ' + $maxMin + ' min' } }
  @{ code = $p.ExitCode; out = (Get-Content (Join-Path $PD.Root 'out\run.txt') -Raw -ErrorAction SilentlyContinue) }
}
Add-Type -ErrorAction SilentlyContinue -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public static class PDNt { [DllImport("ntdll.dll")] public static extern int NtSuspendProcess(IntPtr h); [DllImport("ntdll.dll")] public static extern int NtResumeProcess(IntPtr h); }
'@
function PD-Suspend([int]$id, [bool]$on) { try { $p = Get-Process -Id $id; if ($on) { [PDNt]::NtSuspendProcess($p.Handle) | Out-Null } else { [PDNt]::NtResumeProcess($p.Handle) | Out-Null } } catch {} }
function PD-Frozen { (PD-DeepFreeze).state -eq 'frozen' }
function PD-ThawQueue([string]$fix, $fargs, [string]$by) {
  $f = Join-Path $PD.Root 'state\thawq.json'; $q = @(PD-ReadJson $f); $q = @($q | Where-Object { $_ -and $_.fix -ne $fix })
  $q += @{ fix = $fix; args = $fargs; by = $by; t = (PD-NowMs) }; PD-WriteJson $f $q
  # the queue must survive the Frozen restart: kept in DB5 too (lab/pcs/<h>/thawq), the Console shows "Thaw needed: N fixes"
  PD-Db PUT ('lab/pcs/' + (PD-Hwid) + '/thawq') $q | Out-Null
  @{ ok = $true; txt = 'Needs Thawed - queued (' + $q.Count + ' waiting). Set Boot Thawed in Deep Freeze; PC Doctor runs it after the restart.'; queued = $true }
}

function PD-Fix([string]$fix, $a, [string]$by = 'auto', [string]$cid = '') {
  if (!$PD_FIX.Contains($fix)) { return @{ ok = $false; txt = 'unknown fix ' + $fix } }
  $meta = $PD_FIX[$fix]; $script:PDFixArgs = $a   # 1.71: the fix book keeps the arguments too
  if ($meta.del -and $by -eq 'auto') { return @{ ok = $false; txt = 'not run: it deletes files - only after the Super Admin''s OK' } }   # strict rule, 2nd lock
  if ($meta.perm -and $meta.k -ne 'light' -and (PD-Frozen) -and !$a.now) { $r = PD-ThawQueue $fix $a $by; PD-FixLog $fix $r $by $cid; return $r }
  PD-Log "fix $fix by $by"; $script:PDFixCid = $cid   # 1.95: a fix can report live progress to lab/res/<hwid>/<cid>
  $r = try { & ('Fix-' + $fix) $a } catch { @{ ok = $false; txt = 'error: ' + $_.Exception.Message } }
  if ($meta.perm -and $meta.k -eq 'light' -and (PD-Frozen) -and $r.ok) { $r.txt += ' (Frozen PC: lasts until restart - a permanent copy is queued for Thawed)'; PD-ThawQueue $fix $a $by | Out-Null }
  PD-FixLog $fix $r $by $cid
  $r
}

# ---------- light ----------
function Fix-clean_temp($a) {
  $before = (Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'").FreeSpace
  foreach ($p in @("$env:SystemRoot\Temp\*", "$env:SystemRoot\Minidump\*.dmp", "$env:SystemRoot\LiveKernelReports\*.dmp", "$env:ProgramData\Microsoft\Windows\WER\ReportArchive\*", "$env:ProgramData\Microsoft\Windows\WER\ReportQueue\*", "$env:SystemRoot\SoftwareDistribution\DeliveryOptimization\Cache\*")) {
    Get-ChildItem $p -Force -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddHours(-2) } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue }
  foreach ($u in PD-UserDirs) { foreach ($p in "$($u.FullName)\AppData\Local\Temp\*", "$($u.FullName)\AppData\Local\CrashDumps\*") {
    Get-ChildItem $p -Force -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddHours(-2) } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue } }
  $gb = [math]::Round(((Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'").FreeSpace - $before) / 1GB, 2)
  @{ ok = $true; txt = "Freed $gb GB (temp files + crash dumps)" }
}
function Fix-stop_program($a) {
  $n = [string]$a.name; if (!$n) { $hung = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and !$_.Responding } | Select-Object -First 1; if ($hung) { $n = $hung.Name } }
  if (!$n) { return @{ ok = $false; txt = 'No hung program found' } }
  if ($n -match '^(csrss|wininit|winlogon|lsass|services|smss|svchost|explorer|System|dwm|MeshAgent|powershell)$') { return @{ ok = $false; txt = "$n is part of Windows - not stopped" } }
  $ps = @(Get-Process -Name $n -ErrorAction SilentlyContinue); $ps | Stop-Process -Force -ErrorAction SilentlyContinue
  @{ ok = $ps.Count -gt 0; txt = $(if ($ps.Count) { "Stopped $n ($($ps.Count) process" + $(if ($ps.Count -ne 1) { 'es' }) + ')' } else { "$n is not running" }) }
}
function Fix-spooler($a) {
  Stop-Service Spooler -Force -ErrorAction SilentlyContinue
  $n = @(Get-ChildItem "$env:SystemRoot\System32\spool\PRINTERS\*" -ErrorAction SilentlyContinue).Count
  Remove-Item "$env:SystemRoot\System32\spool\PRINTERS\*" -Force -ErrorAction SilentlyContinue
  Start-Service Spooler -ErrorAction SilentlyContinue
  @{ ok = ((Get-Service Spooler).Status -eq 'Running'); txt = "Print spooler restarted, $n stuck job file(s) cleared" }
}
function Fix-net_private($a) {
  $old = @(Get-NetConnectionProfile | ForEach-Object { @{ i = $_.InterfaceIndex; c = [string]$_.NetworkCategory } })
  Get-NetConnectionProfile | Where-Object NetworkCategory -eq 'Public' | Set-NetConnectionProfile -NetworkCategory Private -ErrorAction SilentlyContinue
  Enable-NetFirewallRule -DisplayGroup 'Network Discovery' -ErrorAction SilentlyContinue
  Enable-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -ErrorAction SilentlyContinue
  foreach ($s in 'FDResPub','fdPHost','SSDPSRV','upnphost') { Set-Service $s -StartupType Automatic -ErrorAction SilentlyContinue; Start-Service $s -ErrorAction SilentlyContinue }
  @{ ok = $true; txt = 'Network set to Private; discovery + File and Printer Sharing on'; undo = @{ fix = 'net_profile'; old = $old } }
}
function Fix-rpc_print($a) {
  # 0x11b / 0x709 / 0xbcb (Windows 11 22H2+ / 24H2 printing to a shared printer): both PCs - the sharing PC and the clients
  $k = 'HKLM:\SYSTEM\CurrentControlSet\Control\Print'; $p = 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC'; $pp = 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint'
  $old = @{ a = (Get-ItemProperty $k -ErrorAction SilentlyContinue).RpcAuthnLevelPrivacyEnabled; b = (Get-ItemProperty $p -ErrorAction SilentlyContinue).RpcUseNamedPipeProtocol; c = (Get-ItemProperty $p -ErrorAction SilentlyContinue).RpcProtocols }
  New-Item $p -Force | Out-Null; New-Item $pp -Force | Out-Null
  Set-ItemProperty $k RpcAuthnLevelPrivacyEnabled 0 -Type DWord
  Set-ItemProperty $p RpcUseNamedPipeProtocol 1 -Type DWord; Set-ItemProperty $p RpcProtocols 7 -Type DWord
  Set-ItemProperty $pp RestrictDriverInstallationToAdministrators 0 -Type DWord -ErrorAction SilentlyContinue
  Restart-Service Spooler -Force -ErrorAction SilentlyContinue
  @{ ok = $true; txt = 'Printer RPC settings set (0x11b / 0x709 / 0xbcb fix), spooler restarted'; undo = @{ fix = 'rpc_print'; old = $old } }
}
function Fix-printer_driver($a) {
  # direct driver install: an INF from the Windows driver store / a URL in lab/cfg (args: name, inf or url)
  $n = [string]$a.driver; if (!$n) { return @{ ok = $false; txt = 'Which driver? (args.driver)' } }
  if ($a.url) { $z = Join-Path $PD.Root ('dl\drv_' + [IO.Path]::GetFileName($a.url)); Invoke-WebRequest -UseBasicParsing $a.url -OutFile $z -TimeoutSec 600
    if ($a.sha256 -and (PD-Sha256File $z) -ne $a.sha256) { return @{ ok = $false; txt = 'Driver file refused (SHA-256 does not match)' } }
    $d = $z -replace '\.zip$',''; if ($z -match '\.zip$') { Expand-Archive $z $d -Force }; Get-ChildItem $d -Recurse -Filter *.inf | ForEach-Object { pnputil /add-driver $_.FullName /install | Out-Null } }
  Add-PrinterDriver -Name $n -ErrorAction Stop
  @{ ok = $true; txt = "Printer driver '$n' installed" }
}
function Fix-printer_ip($a) {
  $ip = [string]$a.ip; $n = if ($a.name) { [string]$a.name } else { "Printer $ip" }; $drv = [string]$a.driver
  if (!$ip -or !$drv) { return @{ ok = $false; txt = 'Needs args.ip + args.driver' } }
  $port = "IP_$ip"; if (!(Get-PrinterPort $port -ErrorAction SilentlyContinue)) { Add-PrinterPort -Name $port -PrinterHostAddress $ip }
  if (!(Get-PrinterDriver $drv -ErrorAction SilentlyContinue)) { Add-PrinterDriver -Name $drv -ErrorAction Stop }
  if (!(Get-Printer $n -ErrorAction SilentlyContinue)) { Add-Printer -Name $n -DriverName $drv -PortName $port }
  @{ ok = $true; txt = "Printer '$n' added at $ip"; undo = @{ fix = 'printer_remove'; name = $n } }
}
function Fix-smb_share($a) {
  # 24H2: signing required + guest blocked -> a saved login for the sharing PC (args: host, user, pass) and guest access only when asked
  $old = @{ guest = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters' -ErrorAction SilentlyContinue).AllowInsecureGuestAuth }
  if ($a.host -and $a.user) { cmdkey /add:$($a.host) /user:$($a.user) /pass:$($a.pass) | Out-Null }
  if ($a.guest) { Set-SmbClientConfiguration -EnableInsecureGuestLogons $true -RequireSecuritySignature $false -Force -ErrorAction SilentlyContinue }
  Fix-net_private $a | Out-Null
  @{ ok = $true; txt = 'Sharing set up' + $(if ($a.host) { ' + saved login for ' + $a.host } else { '' }) + $(if ($a.guest) { ' + guest access' } else { '' }); undo = @{ fix = 'smb_share'; old = $old } }
}
# 1.96 (user, 02-Dec-2026: B7 starts in 112 s - "list why, turn things off"): also each user's Run key (HKU\<SID>) and the Startup folders
# (all users + each user; the shortcut is MOVED to a "DavanOff" folder next to it, never deleted). ↩ Undo puts every copy back.
function PD-StartupKeys { @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run') +
  @(Get-ChildItem 'Registry::HKEY_USERS' -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -match '^S-1-5-21-[\d-]+$' } | ForEach-Object { "Registry::HKEY_USERS\$($_.PSChildName)\SOFTWARE\Microsoft\Windows\CurrentVersion\Run" }) }
function PD-StartupDirs { @("$env:ProgramData\Microsoft\Windows\Start Menu\Programs\Startup") + @(PD-UserDirs | ForEach-Object { "$($_.FullName)\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup" }) }
function Fix-startup_off($a) {
  $n = [string]$a.name; if (!$n) { return @{ ok = $false; txt = 'Which startup item? (args.name)' } }
  $done = @()
  foreach ($k in PD-StartupKeys) { $v = (Get-ItemProperty $k -ErrorAction SilentlyContinue).$n
    if ($v) { if (!(Test-Path "$k-DavanOff")) { New-Item "$k-DavanOff" -Force | Out-Null }; Set-ItemProperty "$k-DavanOff" $n $v; Remove-ItemProperty $k $n; $done += $k } }
  foreach ($d in PD-StartupDirs) { foreach ($f in @(Get-ChildItem $d -File -ErrorAction SilentlyContinue | Where-Object { $_.BaseName -eq $n -or $_.Name -eq $n })) {
      $o = Join-Path $d 'DavanOff'; New-Item -ItemType Directory -Force $o | Out-Null; (Get-Item $o -Force).Attributes = 'Directory, Hidden'; Move-Item $f.FullName $o -Force; $done += $f.FullName } }
  @{ ok = [bool]$done.Count; txt = $(if ($done.Count) { "Startup item '$n' turned off (kept a copy for ↩ Undo)" } else { "'$n' not found in the Run keys or Startup folders" }); undo = @{ fix = 'startup_on'; name = $n } }
}
# ---------- heavy (background, low priority, pause when busy) ----------
function Fix-repair_windows($a) {
  $d = PD-RunLow "$env:SystemRoot\System32\Dism.exe" '/Online /Cleanup-Image /RestoreHealth /NoRestart' 180
  $s = PD-RunLow "$env:SystemRoot\System32\sfc.exe" '/scannow' 120
  $o = [string]$s.out
  $txt = if ($o -match 'did not find any integrity') { 'Windows files OK' } elseif ($o -match 'successfully repaired') { 'Damaged Windows files repaired' } elseif ($o -match 'unable to fix') { 'Some files could not be repaired - a Windows reinstall may be needed' } else { 'sfc finished (code ' + $s.code + ')' }
  @{ ok = $s.code -eq 0; txt = "DISM code $($d.code); $txt" }
}
function PD-AndroidPlan {
  # 7: what Android clean would delete + "will free ≈ X GB" (never AndroidStudioProjects source; build folders only)
  $c = PD-Cfg; $items = @()
  foreach ($p in @($c.android.paths)) { $x = [Environment]::ExpandEnvironmentVariables($p)
    foreach ($u in PD-UserDirs) { $y = $x -replace [regex]::Escape($env:USERPROFILE), $u.FullName -replace [regex]::Escape($env:LOCALAPPDATA), "$($u.FullName)\AppData\Local" -replace [regex]::Escape($env:TEMP), "$($u.FullName)\AppData\Local\Temp"
      foreach ($i in @(Get-Item $y -Force -ErrorAction SilentlyContinue)) { $items += $i.FullName } } }
  foreach ($u in PD-UserDirs) {
    # old Android Studio version folders (keep the newest), project build folders, unused SDK system images (no AVD uses them), AVD data (keep keepAvd)
    $as = @(Get-ChildItem "$($u.FullName)\AppData\Local\Google","$($u.FullName)\AppData\Roaming\Google" -Directory -Filter 'AndroidStudio*' -ErrorAction SilentlyContinue | Sort-Object Name -Descending)
    if ($as.Count -gt 1) { $items += @($as | Select-Object -Skip 1 | ForEach-Object FullName) }
    $items += @(Get-ChildItem "$($u.FullName)\AndroidStudioProjects" -Recurse -Directory -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -in 'build','.gradle','.cxx','intermediates' -and $_.FullName -notmatch '\\src\\' } | ForEach-Object FullName)
    $avds = @(Get-ChildItem "$($u.FullName)\.android\avd\*.avd" -Directory -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending)
    # 1.92 (user, 02-Dec-2026, B7 option 2): the PC's own "Emulators to keep" (Console -> PC -> Name, group, notes; sent with the clean as
    # args.keepAvd, else lab/pcs keepAvd from state\pc.json) wins over the lab default; 0 = every emulator goes
    $keep = if ($null -ne $c.android.keepAvd) { [int]$c.android.keepAvd } else { 1 }
    $pcj = PD-ReadJson (Join-Path $PD.Root 'state\pc.json'); if ($pcj -and "$($pcj.keepAvd)" -match '^\d+$') { $keep = [int]$pcj.keepAvd }
    if ($null -ne $script:PDAvdKeep) { $keep = [int]$script:PDAvdKeep }
    foreach ($v in $avds | Select-Object -Skip $keep) { $items += $v.FullName; $ini = $v.FullName -replace '\.avd$','.ini'; if (Test-Path $ini) { $items += $ini } }
    foreach ($v in $avds | Select-Object -First $keep) { $items += @(Get-ChildItem $v.FullName -Filter '*.img' -ErrorAction SilentlyContinue | Where-Object Name -match '^userdata-qemu|^cache' | ForEach-Object FullName) }
    $used = @($avds | Select-Object -First $keep | ForEach-Object { (Get-Content (Join-Path $_.FullName 'config.ini') -ErrorAction SilentlyContinue | Where-Object { $_ -match '^image\.sysdir' }) -replace '.*=\s*','' -replace '/','\' })
    $sdk = "$($u.FullName)\AppData\Local\Android\Sdk\system-images"
    foreach ($img in @(Get-ChildItem $sdk -Directory -ErrorAction SilentlyContinue | ForEach-Object { Get-ChildItem $_.FullName -Directory | ForEach-Object { Get-ChildItem $_.FullName -Directory } })) {
      $rel = $img.FullName.Substring($sdk.Length - 'system-images'.Length); if (!($used | Where-Object { $_ -and $rel -like ($_.TrimEnd('\') + '*') -or $_ -like ($rel + '*') })) { $items += $img.FullName } }
  }
  $items = @($items | Where-Object { $_ -and $_ -notmatch '\\src\\main\\|\.java$|\.kt$|\.xml$' } | Select-Object -Unique)
  $gb = 0; foreach ($i in $items) { $g = PD-DirGB $i; if ($null -eq $g) { try { $g = (Get-Item $i -Force).Length / 1GB } catch { $g = 0 } }; $gb += $g }
  @{ items = $items; gb = [math]::Round($gb, 1) }
}
function Fix-android_clean($a) {
  if (Get-Process -Name 'studio64','studio','qemu-system-x86_64','emulator' -ErrorAction SilentlyContinue) { return @{ ok = $false; txt = 'Android Studio / emulator is open - Android clean waits until it is closed'; later = $true } }
  $before = (Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'").FreeSpace
  $script:PDAvdKeep = $(if ($a -and "$($a.keepAvd)" -match '^\d+$') { [int]$a.keepAvd } else { $null })
  $plan = PD-AndroidPlan; $script:PDAvdKeep = $null
  # 1.95 (user, 02-Dec-2026: "Clean shows a progress bar - it should be live"): every ~4 s the Console gets folders done / GB freed so far
  $n = @($plan.items).Count; $k = 0; $lastP = [datetime]::MinValue; $hw = PD-Hwid
  foreach ($i in $plan.items) { $k++; if (PD-Busy) { Start-Sleep 30 }; Remove-Item $i -Recurse -Force -ErrorAction SilentlyContinue
    if ($script:PDFixCid -and ((Get-Date) - $lastP).TotalSeconds -ge 4) { $lastP = Get-Date
      $fr = [math]::Round(((Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'").FreeSpace - $before) / 1GB, 1)
      PD-Db PATCH ('lab/res/' + $hw + '/' + $script:PDFixCid) @{ st = 'running'; pct = [int](100 * $k / [math]::Max(1, $n)); prog = "$k / $n folders · $fr GB freed so far · " + (Split-Path $i -Leaf); t = (PD-NowMs) } -NoQueue | Out-Null } }
  if ($script:PDFixCid) { PD-Db PATCH ('lab/res/' + $hw + '/' + $script:PDFixCid) @{ st = 'running'; pct = 99; prog = 'Temp files + crash dumps …'; t = (PD-NowMs) } -NoQueue | Out-Null }
  Fix-clean_temp $a | Out-Null
  try { Set-Content (Join-Path $PD.Root 'req\now.flag') '1' } catch {}   # 1.95: fresh drive sizes on the Console right after a clean (was: next day)
  $c = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
  $gb = [math]::Round(($c.FreeSpace - $before) / 1GB, 1); $pct = [math]::Round(100 * $c.FreeSpace / $c.Size)
  @{ ok = $true; txt = "Freed $gb GB (planned ≈ $($plan.gb) GB). C: now $pct% free"; freePct = $pct }
}
function Fix-clean($a) { Fix-android_clean $a }
function Fix-winget($a) {
  $wg = Get-ChildItem "$env:ProgramFiles\WindowsApps\Microsoft.DesktopAppInstaller_*_x64__8wekyb3d8bbwe\winget.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
  if (!$wg) { return @{ ok = $false; txt = 'winget is not on this PC' } }
  $c = PD-Cfg; $keep = @($c.keep)
  $list = & $wg.FullName upgrade --accept-source-agreements --include-unknown 2>$null | Out-String
  $ids = @(); foreach ($l in ($list -split "`n")) { if ($l -match '\s([A-Za-z0-9][\w\.\-]+\.[\w\.\-]+)\s+\S+\s+\S+\s+winget') { $ids += $Matches[1] } }
  $done = @(); $skip = @()
  foreach ($id in $ids) { if ($keep -contains $id) { $skip += $id; continue }
    if (PD-Busy) { Start-Sleep 60 }
    $r = PD-RunLow $wg.FullName "upgrade --id $id --silent --accept-package-agreements --accept-source-agreements --disable-interactivity" 30
    $done += ($id + $(if ($r.code -eq 0) { ' ✅' } else { ' ❌' })) }
  PD-Db PUT ('lab/inv/' + (PD-Hwid) + '/winget') @{ t = (PD-NowMs); done = $done; held = $skip } | Out-Null
  @{ ok = $true; txt = "Updated $($done.Count) program(s)" + $(if ($skip.Count) { "; on hold (keep-version list): " + ($skip -join ', ') } else { '' }) }
}
# 1.130 (user, 12-Dec-2026, NEESHA: "install Office - install only, activate later, Office 365"): Microsoft's own Office Deployment Tool
# (officecdn setup.exe) + a Configuration.xml in C:\Office, silent install of Microsoft 365 Apps (Word, Excel, PowerPoint, Outlook, OneNote,
# Access, Publisher; no Teams / Skype / Groove). No licence key, no activator: the user signs in later with a Microsoft 365 account.
# args: apps (default all of the above), lang (default en-us). Waits up to 90 min; nothing is deleted.
function PD-OfficeC2R { $c = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration' -ErrorAction SilentlyContinue
  if ($c -and $c.ProductReleaseIds) { @{ ids = [string]$c.ProductReleaseIds; ver = [string]$c.VersionToReport } } else { $null } }
function Fix-office_install($a) {
  $had = PD-OfficeC2R; if ($had -and $had.ids -match 'O365') { return @{ ok = $true; txt = "Office is already installed: $($had.ids) $($had.ver)" } }
  $d = 'C:\Office'; if (!(Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
  $exe = Join-Path $d 'setup.exe'
  if (!(Test-Path $exe) -or (Get-Item $exe).Length -lt 1MB) {
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
    try { Invoke-WebRequest -UseBasicParsing 'https://officecdn.microsoft.com/pr/wsus/setup.exe' -OutFile $exe -TimeoutSec 600 }
    catch { return @{ ok = $false; txt = 'Could not download the Office Deployment Tool from officecdn.microsoft.com: ' + $_.Exception.Message } } }
  $sig = Get-AuthenticodeSignature $exe
  if ($sig.Status -ne 'Valid' -or [string]$sig.SignerCertificate.Subject -notmatch 'Microsoft') { return @{ ok = $false; txt = 'setup.exe is not signed by Microsoft (' + $sig.Status + ') - not run' } }
  $lang = $(if ($a.lang) { [string]$a.lang } else { 'en-us' })
  $keep = @('Word', 'Excel', 'PowerPoint', 'Outlook', 'OneNote', 'Access', 'Publisher'); if ($a.apps) { $keep = @($a.apps | ForEach-Object { [string]$_ }) }
  $all = 'Word', 'Excel', 'PowerPoint', 'Outlook', 'OneNote', 'Access', 'Publisher', 'Teams', 'Lync', 'Groove', 'OneDrive', 'Bing'
  $ex = (@($all | Where-Object { $keep -notcontains $_ }) | ForEach-Object { '      <ExcludeApp ID="' + $_ + '" />' }) -join "`r`n"
  $x = @"
<Configuration>
  <Add OfficeClientEdition="64" Channel="Current">
    <Product ID="O365ProPlusRetail">
      <Language ID="$lang" />
$ex
    </Product>
  </Add>
  <Updates Enabled="TRUE" />
  <Display Level="None" AcceptEULA="TRUE" />
  <Property Name="AUTOACTIVATE" Value="0" />
  <Property Name="FORCEAPPSHUTDOWN" Value="FALSE" />
</Configuration>
"@
  [IO.File]::WriteAllText((Join-Path $d 'Configuration.xml'), $x, (New-Object Text.UTF8Encoding $false))
  $p = Start-Process -FilePath $exe -ArgumentList '/configure Configuration.xml' -WorkingDirectory $d -PassThru -WindowStyle Hidden
  try { $p.PriorityClass = 'BelowNormal' } catch {}
  $t0 = Get-Date; while (!$p.HasExited -and ((Get-Date) - $t0).TotalMinutes -lt 90) { Start-Sleep 30 }
  $min = [math]::Round(((Get-Date) - $t0).TotalMinutes)
  if (!$p.HasExited) { return @{ ok = $false; txt = "Office setup still running after $min min (slow internet?) - it goes on by itself; check again later." } }
  $now = PD-OfficeC2R
  if ($now -and $now.ids -match 'O365') { return @{ ok = $true; txt = "Office installed in $min min: $($now.ids) $($now.ver) ($($keep -join ', ')). Not activated: open Word and sign in with a Microsoft 365 account to activate." } }
  $lg = @(Get-ChildItem "$env:SystemRoot\Temp\*.log", "$env:TEMP\*.log" -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -gt $t0 } | Sort-Object LastWriteTime -Descending | Select-Object -First 1)
  $tail = $(if ($lg) { ((Get-Content $lg[0].FullName -Tail 400 -ErrorAction SilentlyContinue) | Where-Object { $_ -match 'error|fail' } | Select-Object -Last 3) -join ' | ' } else { '' })
  @{ ok = $false; txt = "Office setup ended (code $($p.ExitCode)) after $min min but Office is not installed. $tail" }
}
# 01-Jan-2027 (user: "install the watcher and Tampermonkey on the Sony laptop, always up to date, ready when I open it"): Firefox's own policy file
# (distribution\policies.json) makes Firefox add Tampermonkey from Mozilla's site and keep it updated; Tampermonkey's own jsonImport setting takes the
# watcher from our site once (url + hash: lab cfg "watcher" or $PD_WATCH), after that the watcher updates itself on every page. Other policies in the
# file are kept, the old file is kept for Undo. No Firefox: Mozilla's signed installer, silent. Nothing is deleted, no login or setup code is touched.
$PD_WATCH = @{ url = 'https://harshgujjar.github.io/davan-attendance/watch-tm-1.json'; hash = '1:7d39fd681e5da06ae0cdddb36be2e0581aa756ae27803512392094858e5a661f' }
$PD_TM = 'firefox@tampermonkey.net'
function PD-FirefoxDirs {
  $r = @(); foreach ($k in 'HKLM:\SOFTWARE\Mozilla\Mozilla Firefox\*\Main', 'HKLM:\SOFTWARE\WOW6432Node\Mozilla\Mozilla Firefox\*\Main') { foreach ($x in @(Get-ItemProperty $k -ErrorAction SilentlyContinue)) { if ($x.PathToExe) { $r += (Split-Path ([string]$x.PathToExe) -Parent) } } }
  $r += "$env:ProgramFiles\Mozilla Firefox"; if (${env:ProgramFiles(x86)}) { $r += "${env:ProgramFiles(x86)}\Mozilla Firefox" }
  foreach ($u in @(Get-ChildItem "$env:SystemDrive\Users" -Directory -ErrorAction SilentlyContinue)) { $r += (Join-Path $u.FullName 'AppData\Local\Mozilla Firefox') }
  @($r | Where-Object { $_ -and (Test-Path (Join-Path $_ 'firefox.exe')) } | Sort-Object -Unique)
}
function PD-JsonObj($o, [string]$n) { if (!($o.PSObject.Properties.Name -contains $n) -or $null -eq $o.$n) { $o | Add-Member -NotePropertyName $n -NotePropertyValue (New-Object PSObject) -Force }; $o.$n }
function PD-WatchPolicy([string]$txt) {   # the old policies.json text -> the new one
  $j = $(if ($txt -and $txt.Trim()) { $txt | ConvertFrom-Json } else { New-Object PSObject }); $p = PD-JsonObj $j 'policies'; $w = $PD_WATCH; $c = (PD-Cfg).watcher; if ($c -and $c.url -and $c.hash) { $w = @{ url = [string]$c.url; hash = [string]$c.hash } }
  $x = PD-JsonObj $p 'ExtensionSettings'
  $x | Add-Member -NotePropertyName $PD_TM -NotePropertyValue ([pscustomobject]@{ installation_mode = 'force_installed'; install_url = 'https://addons.mozilla.org/firefox/downloads/latest/tampermonkey/latest.xpi' }) -Force
  $e = PD-JsonObj (PD-JsonObj (PD-JsonObj $p '3rdparty') 'Extensions') $PD_TM; $old = @($e.jsonImport | Where-Object { $_ -and [string]$_.url -notlike '*/davan-attendance/watch-tm-*' })
  $new = @($old) + @([pscustomobject]@{ hash = [string]$w.hash; url = [string]$w.url; haltOnError = $false; installAsSystemScripts = $false })
  $e | Add-Member -NotePropertyName 'jsonImport' -NotePropertyValue $new -Force
  $j | ConvertTo-Json -Depth 20
}
function Fix-watcher_ready($a) {
  $fx = @(PD-FirefoxDirs); $inst = ''
  if (!$fx.Count) {
    $exe = Join-Path $PD.Root 'dl\firefox-setup.exe'; New-Item -ItemType Directory -Force (Split-Path $exe -Parent) | Out-Null
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
    try { Invoke-WebRequest -UseBasicParsing 'https://download.mozilla.org/?product=firefox-latest-ssl&os=win64&lang=en-US' -OutFile $exe -TimeoutSec 900 } catch { return @{ ok = $false; txt = 'Firefox is not on this PC and could not be downloaded: ' + $_.Exception.Message } }
    $sig = Get-AuthenticodeSignature $exe; if ($sig.Status -ne 'Valid' -or [string]$sig.SignerCertificate.Subject -notmatch 'Mozilla') { return @{ ok = $false; txt = 'The Firefox installer is not signed by Mozilla (' + $sig.Status + ') - not run' } }
    $p = Start-Process -FilePath $exe -ArgumentList '/S' -PassThru -WindowStyle Hidden; [void]$p.WaitForExit(600000); $fx = @(PD-FirefoxDirs); if (!$fx.Count) { return @{ ok = $false; txt = 'Firefox setup ran but Firefox is not there. Install Firefox by hand, then tap this fix again.' } }; $inst = 'Firefox installed. '
  }
  $old = @(); $bad = @()
  foreach ($d in $fx) {
    try {
      $dd = Join-Path $d 'distribution'; $f = Join-Path $dd 'policies.json'; $had = Test-Path $f; $t = $(if ($had) { [IO.File]::ReadAllText($f) } else { '' }); $n = PD-WatchPolicy $t
      if (!(Test-Path $dd)) { New-Item -ItemType Directory -Force $dd | Out-Null }; [IO.File]::WriteAllText($f, $n, (New-Object Text.UTF8Encoding $false)); $old += @{ f = $f; had = [bool]$had; t = $t }
    } catch { $bad += "$d : $($_.Exception.Message)" }
  }
  $run = [bool](Get-Process firefox -ErrorAction SilentlyContinue)
  @{ ok = ($old.Count -gt 0 -and !$bad.Count); txt = $inst + "Tampermonkey and the My Business watcher are set for $($old.Count) Firefox. " + $(if ($bad.Count) { 'Not done: ' + ($bad -join ' | ') + '. ' } else { '' }) + $(if ($run) { 'Close ALL Firefox windows and open Firefox again' } else { 'Open Firefox' }) + ', wait a minute, open supplier.meesho.com, paste the setup code once (My Business > Settings > Laptop watcher).'
     undo = @{ fix = 'watcher_ready'; old = $old } }
}
function Fix-win_update_dl($a) {
  $s = New-Object -ComObject Microsoft.Update.Session; $q = $s.CreateUpdateSearcher().Search("IsInstalled=0 and Type='Software' and IsHidden=0")
  $c = PD-Cfg; $col = New-Object -ComObject Microsoft.Update.UpdateColl
  foreach ($u in $q.Updates) { if ($c.featureUpgradeHold -ne $false -and ($u.Title -match 'Feature update|version 2\dH\d|Upgrade to Windows')) { continue }; [void]$col.Add($u) }
  if (!$col.Count) { return @{ ok = $true; txt = 'No updates waiting' } }
  $d = $s.CreateUpdateDownloader(); $d.Updates = $col; $d.Priority = 1; $r = $d.Download()
  @{ ok = ($r.ResultCode -eq 2); txt = "Downloaded $($col.Count) update(s) - they install at a restart (Thawed)"; titles = @($col | ForEach-Object Title) }
}
function Fix-crash_reader($a) {
  # Microsoft Debugging Tools (cdb) once; on a Frozen PC kept in ThawSpace
  $t = PD-ThawPath; $dest = if ($t) { "$t\cdb" } else { "$env:ProgramData\DavanPCDoctor\dl\cdb" }
  $x = Join-Path $PD.Root 'dl\winsdksetup.exe'
  Invoke-WebRequest -UseBasicParsing 'https://go.microsoft.com/fwlink/?linkid=2272610' -OutFile $x -TimeoutSec 600
  $r = PD-RunLow $x '/features OptionId.WindowsDesktopDebuggers /quiet /norestart' 30
  $src = "${env:ProgramFiles(x86)}\Windows Kits\10\Debuggers\x64"; if (Test-Path $src) { New-Item -ItemType Directory -Force $dest | Out-Null; Copy-Item "$src\*" $dest -Recurse -Force }
  @{ ok = (Test-Path "$dest\cdb.exe"); txt = 'Crash reader ' + $(if (Test-Path "$dest\cdb.exe") { 'ready' } else { 'not installed (code ' + $r.code + ')' }) }
}
# ---------- restart-needing (at shutdown / free period with nobody logged in / ✅ now) ----------
function PD-InUse { [bool](PD-LoggedOnUser) }
function Fix-check_disk($a) { $o = cmd /c 'echo Y | chkdsk C: /scan /perf' 2>&1 | Out-String; cmd /c 'echo Y | chkdsk C: /f' | Out-Null; fsutil dirty set C: | Out-Null
  @{ ok = $true; txt = 'Online scan: ' + $(if ($o -match 'found no problems') { 'no problems' } else { 'problems found' }) + '. Full check disk runs at the next restart.'; restart = $true } }
function Fix-ram_test($a) { bcdedit /bootsequence '{memdiag}' | Out-Null; @{ ok = ($LASTEXITCODE -eq 0); txt = 'Windows Memory Diagnostic runs at the next restart; the result comes back as an event.'; restart = $true } }
function Fix-printer_driver_set($a) {   # 1.118 (user, 04-Dec-2026, PUC2020: the shared Canon prints low with an empty top - it uses the generic "Canon UFR II B/W Class Driver" while the real driver sits on an offline copy)
  $pn = [string]$a.printer; $dn = [string]$a.driver; $paper = $(if ($a.paper) { [string]$a.paper } else { 'A4' })
  if (!$pn -or !$dn) { return @{ ok = $false; txt = 'Needs args printer and driver (the printer name and the exact driver name).' } }
  $p = Get-Printer -Name $pn -ErrorAction SilentlyContinue
  if (!$p) { return @{ ok = $false; txt = "No printer '$pn' on this PC. Printers here: " + ((@(Get-Printer | ForEach-Object { $_.Name }) -join '; ')) } }
  $d = @(Get-PrinterDriver -Name $dn -ErrorAction SilentlyContinue | Where-Object { $_.PrinterEnvironment -eq 'Windows x64' }) | Select-Object -First 1
  if (!$d) { return @{ ok = $false; txt = "Driver '$dn' is not installed on this PC. Installed: " + ((@(Get-PrinterDriver | ForEach-Object { $_.Name }) -join '; ')) } }
  $old = [string]$p.DriverName; $oldPaper = ''; try { $oldPaper = [string](Get-PrintConfiguration -PrinterName $pn -ErrorAction Stop).PaperSize } catch {}
  if ($old -ne $dn) { try { Set-Printer -Name $pn -DriverName $dn -ErrorAction Stop } catch {
      # 1.119: Windows will not turn a v4 class-driver printer into a v3 one - add a SECOND printer on the same port with the real driver (nothing is deleted)
      $why = $_.Exception.Message; $nn = "$dn (A4)"; if (Get-Printer -Name $nn -ErrorAction SilentlyContinue) { $nn = "$dn (A4) 2" }
      try { Add-Printer -Name $nn -DriverName $dn -PortName ([string]$p.PortName) -ErrorAction Stop; $sh = ''; if ($p.Shared) { $sn = "$dn A4"; Set-Printer -Name $nn -Shared $true -ShareName $sn -ErrorAction Stop; $sh = " shared as '$sn' (SHIVARAJ: add \\$env:COMPUTERNAME\$sn)" }
        $pp = ''; try { Set-PrintConfiguration -PrinterName $nn -PaperSize $paper -ErrorAction Stop; $pp = " Paper $paper." } catch { $pp = " Paper size not changed ($($_.Exception.Message))." }
        return @{ ok = $true; txt = "Windows would not change '$pn' in place ($why). Added a new printer '$nn' with the real driver on port $($p.PortName),$sh.$pp Print the test from '$nn'. The old printer is untouched."; undo = @{ fix = 'printer_driver_set'; added = $nn } }
      } catch { return @{ ok = $false; txt = "Windows refused the driver change ($why) and adding a second printer failed: $($_.Exception.Message)" } } } }
  $pp = ''; try { Set-PrintConfiguration -PrinterName $pn -PaperSize $paper -ErrorAction Stop; $pp = " Paper set to $paper (was $oldPaper)." } catch { $pp = " Paper size not changed ($($_.Exception.Message))." }
  $p2 = Get-Printer -Name $pn -ErrorAction SilentlyContinue; $ok = ($p2 -and $p2.DriverName -eq $dn)
  @{ ok = $ok; txt = "Printer '$pn' uses driver '$($p2.DriverName)' (was '$old'), port $($p2.PortName), shared as '$($p2.ShareName)'.$pp Print one test page (landscape sheet from Excel)."; undo = @{ fix = 'printer_driver_set'; printer = $pn; old = $old; oldPaper = $oldPaper } }
}
function Fix-printer_remove($a) {   # 1.120 (user, 04-Dec-2026, PUC2020: remove the old Canon printer that prints low; the new "(A4)" one prints right)
  $pn = [string]$a.printer; if (!$pn) { return @{ ok = $false; txt = 'Needs arg printer (the exact printer name).' } }
  $p = Get-Printer -Name $pn -ErrorAction SilentlyContinue
  if (!$p) { return @{ ok = $true; txt = "No printer '$pn' here - nothing to remove." } }
  if (@(Get-Printer | Where-Object { $_.Name -ne $pn }).Count -lt 1) { return @{ ok = $false; txt = 'It is the only printer - not removed.' } }
  $jobs = @(Get-PrintJob -PrinterName $pn -ErrorAction SilentlyContinue).Count
  try { Remove-Printer -Name $pn -ErrorAction Stop } catch { return @{ ok = $false; txt = "Windows refused: $($_.Exception.Message)" } }
  @{ ok = !(Get-Printer -Name $pn -ErrorAction SilentlyContinue); txt = "Printer '$pn' removed (driver '$($p.DriverName)', port $($p.PortName), was shared as '$($p.ShareName)'; $jobs job(s) were waiting). Set the new printer as default: right-click it > Set as default printer. Undo adds it back."; undo = @{ fix = 'printer_remove'; printer = $pn; driver = [string]$p.DriverName; port = [string]$p.PortName; share = $(if ($p.Shared) { [string]$p.ShareName } else { '' }) } }
}
function Fix-ram_unlock($a) {   # 1.21 (user, 04-Dec-2026, SHIVARAJ: 8 GB stick but Windows sees 2 GB): find WHY, remove a boot memory limit
  $bc = (& bcdedit /enum '{current}' 2>&1 | Out-String); $old = @{}
  foreach ($n in 'truncatememory', 'removememory') { if ($bc -match ('(?im)^\s*' + $n + '\s+(\S+)')) { $old[$n] = $Matches[1] } }
  $cs = Get-CimInstance Win32_ComputerSystem; $os = Get-CimInstance Win32_OperatingSystem
  $stk = @(Get-CimInstance Win32_PhysicalMemory | ForEach-Object { [math]::Round($_.Capacity / 1GB, 1) }); $inst = ($stk | Measure-Object -Sum).Sum
  $seen = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1); $vg = @(Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name + ' ' + [math]::Round($_.AdapterRAM / 1MB) + ' MB' }) -join '; '
  $info = "installed $inst GB (sticks: $($stk -join ' + ')), Windows sees $seen GB, OS $($os.OSArchitecture), video: $vg."
  if (!$old.Count) { return @{ ok = $false; txt = "No memory limit in Windows boot settings (bcdedit). $info Next: BIOS (Above 4G / iGPU memory size), re-seat the stick or try another slot." } }
  foreach ($n in $old.Keys) { & bcdedit /deletevalue '{current}' $n 2>&1 | Out-Null }
  @{ ok = ($LASTEXITCODE -eq 0); txt = "Memory limit removed ($(($old.Keys | ForEach-Object { $_ + '=' + $old[$_] }) -join ', ')). $info Restart needed - then Windows shows all the RAM."; restart = $true; undo = @{ fix = 'ram_unlock'; old = $old } }
}
function Fix-update_install($a) {
  $s = New-Object -ComObject Microsoft.Update.Session; $q = $s.CreateUpdateSearcher().Search('IsInstalled=0 and IsHidden=0'); $col = New-Object -ComObject Microsoft.Update.UpdateColl
  $c = PD-Cfg; foreach ($u in $q.Updates) { if ($c.featureUpgradeHold -ne $false -and ($u.Title -match 'Feature update|version 2\dH\d|Upgrade to Windows')) { continue }; if ($u.IsDownloaded) { [void]$col.Add($u) } }
  if (!$col.Count) { return @{ ok = $true; txt = 'Nothing downloaded to install' } }
  $i = $s.CreateUpdateInstaller(); $i.Updates = $col; $r = $i.Install()
  @{ ok = ($r.ResultCode -eq 2); txt = "Installed $($col.Count) update(s)" + $(if ($r.RebootRequired) { ' - restart needed' } else { '' }); restart = $r.RebootRequired }
}
function Fix-rename($a) { $n = ([string]$a.name).ToUpper(); if ($n -notmatch '^[A-Z0-9-]{1,15}$') { return @{ ok = $false; txt = 'Bad name' } }
  # 1.95 (user, 02-Dec-2026: "Rename this PC ❌ x85" on B7 - Windows said "the new name is the same as the current name"): already that name = done
  $pend = try { [string](Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\ComputerName\ComputerName' -ErrorAction Stop).ComputerName } catch { $env:COMPUTERNAME }
  if ($n -eq $env:COMPUTERNAME.ToUpper() -and $n -eq $pend.ToUpper()) { try { PD-Db PATCH ('lab/pcs/' + (PD-Hwid)) @{ renameReq = $null } | Out-Null } catch {}; return @{ ok = $true; txt = "Windows name is already $n - nothing to do" } }
  Rename-Computer -NewName $n -Force -ErrorAction Stop; @{ ok = $true; txt = "Windows name -> $n at the next restart"; restart = $true; undo = @{ fix = 'rename'; old = $env:COMPUTERNAME } } }
function Fix-restart($a) {
  if ((PD-InUse) -and !$a.force) { return @{ ok = $false; txt = 'Someone is using this PC - not restarted (it restarts at shutdown / a free period).'; later = $true } }
  shutdown /r /t 60 /c 'Davan PC Doctor: restart in 1 minute' | Out-Null; @{ ok = $true; txt = 'Restarting in 1 minute' }
}
function Fix-rollback_driver($a) {
  # args.inf = oem<N>.inf of the bad driver (from the BSOD / inventory) -> remove it; Windows falls back to the previous / inbox driver
  $inf = [string]$a.inf; if ($inf -notmatch '^oem\d+\.inf$') { return @{ ok = $false; txt = 'Needs args.inf (oemNN.inf)' } }
  $o = pnputil /delete-driver $inf /uninstall /force 2>&1 | Out-String
  @{ ok = ($o -match 'deleted'); txt = "Driver $inf removed - previous driver used after restart"; restart = $true }
}
function Fix-uninstall_update($a) {
  $kb = ([string]$a.kb) -replace '[^0-9]',''; if (!$kb) { return @{ ok = $false; txt = 'Needs args.kb' } }
  $r = PD-RunLow "$env:SystemRoot\System32\wusa.exe" "/uninstall /kb:$kb /quiet /norestart" 30
  # block it: hide the update so Windows does not offer it again
  try { $s = New-Object -ComObject Microsoft.Update.Session; foreach ($u in $s.CreateUpdateSearcher().Search('IsInstalled=0').Updates) { if ($u.KBArticleIDs -contains $kb) { $u.IsHidden = $true } } } catch {}
  @{ ok = ($r.code -in 0, 3010); txt = "KB$kb uninstalled + hidden (code $($r.code))"; restart = $true }
}
$PD_UPG_VALS = 'ProductVersion', 'TargetReleaseVersion', 'TargetReleaseVersionInfo', 'DisableOSUpgrade'
function Fix-malware_remove($a) {
  $files = @($a.files | ForEach-Object { [string]$_ } | Where-Object { $_ -match '^[A-Za-z]:\\' }); if (!$files.Count) { return @{ ok = $false; txt = 'Which files? (args.files)' } }
  $names = @($files | ForEach-Object { [IO.Path]::GetFileName($_) }); $rep = @(); $undo = @{ fix = 'malware_remove'; files = @(); runs = @(); tasks = @() }
  # 1.107 (Nutana1: "not found" - the entries say %APPDATA%\ee....exe, which is a different folder for every account; PC Doctor runs as SYSTEM): the same
  # file name in EVERY user's AppData\Roaming / Local + the service profiles, and startup items by their NAME (args.startup, e.g. "A", "F")
  $roots = @(Get-ChildItem 'C:\Users' -Directory -Force -ErrorAction SilentlyContinue | ForEach-Object { "$($_.FullName)\AppData\Roaming"; "$($_.FullName)\AppData\Local" }) + @("$env:SystemRoot\ServiceProfiles\NetworkService\AppData\Roaming", "$env:SystemRoot\ServiceProfiles\LocalService\AppData\Roaming", "$env:SystemRoot\System32\config\systemprofile\AppData\Roaming")
  foreach ($r in $roots) { foreach ($n in $names) { $c = Join-Path $r $n; if ((Test-Path -LiteralPath $c) -and ($files -notcontains $c)) { $files += $c } } }
  $snames = @($a.startup | ForEach-Object { [string]$_ } | Where-Object { $_ })
  # 1. stop: every process started from one of the files (twice - two of them can restart each other)
  foreach ($round in 1..3) { foreach ($p in @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ExecutablePath -and ($files -contains [string]$_.ExecutablePath -or $names -contains [IO.Path]::GetFileName([string]$_.ExecutablePath)) })) {
      try { Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop; $rep += "stopped $($p.Name) (pid $($p.ProcessId))" } catch { $rep += "could not stop $($p.Name): $($_.Exception.Message)" } }; Start-Sleep -Milliseconds 700 }
  # 2. startup entries: every Run / RunOnce value (machine + each user) that points at one of the files - a copy is kept for Undo
  $keys = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run') +
    @(Get-ChildItem 'Registry::HKEY_USERS' -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -match '^S-1-5-21-[\d-]+$' } | ForEach-Object { "Registry::HKEY_USERS\$($_.PSChildName)\Software\Microsoft\Windows\CurrentVersion\Run"; "Registry::HKEY_USERS\$($_.PSChildName)\Software\Microsoft\Windows\CurrentVersion\RunOnce" })
  foreach ($k in $keys) { $it = Get-ItemProperty $k -ErrorAction SilentlyContinue; if (!$it) { continue }
    foreach ($pp in @($it.PSObject.Properties | Where-Object { $_.Name -notmatch '^PS' })) { $v = [string]$pp.Value
      if (@($names | Where-Object { $v -like "*$_*" }).Count) { Remove-ItemProperty $k -Name $pp.Name -ErrorAction SilentlyContinue; $undo.runs += @{ k = $k; n = $pp.Name; v = $v }; $rep += "startup entry '$($pp.Name)' removed ($k)" } } }
  # Startup folders: shortcuts / copies with those names
  foreach ($d in @(PD-StartupDirs)) { foreach ($f in @(Get-ChildItem $d -File -Force -ErrorAction SilentlyContinue | Where-Object { $names -contains $_.Name -or $snames -contains $_.BaseName })) { $files += $f.FullName; $rep += "startup item '$($f.Name)' found in $d" } }
  if ($snames.Count) { foreach ($k in $keys) { $it = Get-ItemProperty $k -ErrorAction SilentlyContinue; if (!$it) { continue }
      foreach ($pp in @($it.PSObject.Properties | Where-Object { $snames -contains $_.Name })) { Remove-ItemProperty $k -Name $pp.Name -ErrorAction SilentlyContinue; $undo.runs += @{ k = $k; n = $pp.Name; v = [string]$pp.Value }; $rep += "startup entry '$($pp.Name)' removed ($k)" } } }
  # scheduled tasks that start one of the files
  try { $csv = @(schtasks.exe /query /fo csv /v 2>$null | ConvertFrom-Csv -ErrorAction Stop)
    foreach ($t in $csv) { $tr = [string]$t.'Task To Run'; if ($tr -and @($names | Where-Object { $tr -like "*$_*" }).Count -and [string]$t.TaskName -notlike '*Davan*') {
        $xml = (schtasks.exe /query /tn $t.TaskName /xml 2>$null) -join "`n"; schtasks.exe /delete /tn $t.TaskName /f 2>&1 | Out-Null; $undo.tasks += @{ n = [string]$t.TaskName; xml = $xml }; $rep += "scheduled task '$($t.TaskName)' removed" } } } catch {}
  # 3. files to quarantine (renamed .quarantine - cannot run; nothing deleted)
  $q = Join-Path $PD.Root ('quarantine\' + (Get-Date -Format 'yyyyMMdd-HHmmss')); New-Item -ItemType Directory -Force $q | Out-Null; $more = @()
  foreach ($f in @($files | Select-Object -Unique)) { if (!(Test-Path -LiteralPath $f)) { $rep += "not found: $f"; continue }
    $to = Join-Path $q ([IO.Path]::GetFileName($f) + '.quarantine')
    try { Move-Item -LiteralPath $f $to -Force -ErrorAction Stop; $undo.files += @{ from = $f; to = $to }; $rep += "moved to quarantine: $f" }
    catch {   # 1.108 (Nutana1: "Access to the path is denied" even for SYSTEM - the virus locked A.lnk / F.lnk): take ownership, reset the permissions, try again
      takeown.exe /f "$f" /a 2>&1 | Out-Null; icacls.exe "$f" /reset 2>&1 | Out-Null; icacls.exe "$f" /grant '*S-1-5-18:F' '*S-1-5-32-544:F' 2>&1 | Out-Null; attrib.exe -r -s -h "$f" 2>&1 | Out-Null
      if ($f -like '*.lnk') { try { $tg = (New-Object -ComObject WScript.Shell).CreateShortcut($f).TargetPath; if ($tg) { $rep += "$([IO.Path]::GetFileName($f)) points to $tg"; if ((Test-Path -LiteralPath $tg) -and ($files -notcontains $tg)) { $more += $tg } } } catch {} }
      try { Move-Item -LiteralPath $f $to -Force -ErrorAction Stop; $undo.files += @{ from = $f; to = $to }; $rep += "unlocked + moved to quarantine: $f" } catch { $rep += "could not move $f even after unlocking: $($_.Exception.Message)" } } }
  foreach ($f in @($more | Select-Object -Unique)) {   # the real file a locked shortcut started
    foreach ($pr in @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { [string]$_.ExecutablePath -eq $f })) { Stop-Process -Id $pr.ProcessId -Force -ErrorAction SilentlyContinue; $rep += "stopped $($pr.Name)" }
    takeown.exe /f "$f" /a 2>&1 | Out-Null; icacls.exe "$f" /reset 2>&1 | Out-Null; attrib.exe -r -s -h "$f" 2>&1 | Out-Null
    $to = Join-Path $q ([IO.Path]::GetFileName($f) + '.quarantine')
    try { Move-Item -LiteralPath $f $to -Force -ErrorAction Stop; $undo.files += @{ from = $f; to = $to }; $files += $f; $rep += "moved to quarantine: $f" } catch { $rep += "could not move $f : $($_.Exception.Message)" } }
  $left = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ExecutablePath -and $names -contains [IO.Path]::GetFileName([string]$_.ExecutablePath) }).Count
  $gone = @($files | Where-Object { Test-Path -LiteralPath ([string]$_) }).Count -eq 0
  @{ ok = ($gone -and !$left); txt = ($rep -join ' | ') + $(if ($gone -and !$left) { ' => removed. Scan with KVRT as well (it can hide elsewhere).' } else { " => NOT fully removed (files left: $(!$gone), still running: $left)" }); undo = $undo }
}
function Fix-printer_localport($a) {
  $h = ([string]$a.host).ToUpper(); $sh = [string]$a.share; $drv = [string]$a.driver; $nm = if ($a.name) { [string]$a.name } else { "$sh ($h)" }
  if (!$h -or !$sh -or !$drv) { return @{ ok = $false; txt = 'Needs args.host, args.share and args.driver' } }
  if (!@(Get-CimInstance Win32_PrinterDriver -ErrorAction SilentlyContinue | Where-Object { ([string]$_.Name -split ',')[0] -eq $drv }).Count) { return @{ ok = $false; txt = "The driver '$drv' is not on this PC - install it first" } }
  $port = "\\$h\$sh"; $pk = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Ports'
  $had = @((Get-ItemProperty $pk -ErrorAction SilentlyContinue).PSObject.Properties | Where-Object { $_.Name -eq $port }).Count -gt 0
  if (!$had) { New-ItemProperty $pk -Name $port -Value '' -PropertyType String -Force | Out-Null; Restart-Service Spooler -Force -ErrorAction SilentlyContinue; Start-Sleep 4 }
  $esc = $nm.Replace('\', '\\').Replace("'", "\'")
  if (@(Get-CimInstance Win32_Printer -Filter "Name='$esc'" -ErrorAction SilentlyContinue).Count) { return @{ ok = $true; txt = "Printer '$nm' is already there (port $port)" } }
  # 1.110 (Nutana1: "Put: Access denied"): the printer-driver privilege must be switched on in the WMI call itself; else Windows' own printui (existing driver)
  $how = 'WMI'; $err1 = ''
  try { $c = [wmiclass]'Win32_Printer'; $c.psbase.Scope.Options.EnablePrivileges = $true; $p = $c.CreateInstance(); $p.DeviceID = $nm; $p.DriverName = $drv; $p.PortName = $port; $p.Network = $false; $p.Shared = $false; [void]$p.Put() }
  catch { $err1 = $_.Exception.Message; $how = 'printui'
    $pa = '/if /b "' + $nm + '" /r "' + $port + '" /m "' + $drv + '" /f "' + "$env:SystemRoot\inf\ntprint.inf" + '" /u /q'
    Start-Process rundll32.exe -ArgumentList ('printui.dll,PrintUIEntry ' + $pa) -Wait -WindowStyle Hidden -ErrorAction SilentlyContinue; Start-Sleep 3 }
  $ok = @(Get-CimInstance Win32_Printer -Filter "Name='$esc'" -ErrorAction SilentlyContinue).Count -gt 0
  if (!$ok -and $err1) { return @{ ok = $false; txt = "Could not add the printer (WMI: $err1; printui did not add it either)" } }
  @{ ok = $ok; txt = $(if ($ok) { "Printer '$nm' added by $how (port $port, driver $drv). The Windows user needs the saved login for $h (save_login) - then print a test page." } else { "Printer '$nm' did not appear" }); undo = @{ fix = 'printer_localport'; name = $nm; port = $port; newport = !$had } }
}
function Fix-upgrade_hold($a) {
  $k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate'; $k2 = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\OSUpgrade'
  $cur = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' -ErrorAction SilentlyContinue
  $w11 = [int]$cur.CurrentBuildNumber -ge 22000
  $prod = if ($w11) { 'Windows 11' } else { 'Windows 10' }; $info = if ($w11) { [string]$cur.DisplayVersion } else { '22H2' }
  $old = @{}; $o1 = Get-ItemProperty $k -ErrorAction SilentlyContinue; foreach ($n in $PD_UPG_VALS) { $old[$n] = $o1.$n }; $old.AllowOSUpgrade = (Get-ItemProperty $k2 -ErrorAction SilentlyContinue).AllowOSUpgrade
  foreach ($kk in $k, $k2) { if (!(Test-Path $kk)) { New-Item $kk -Force -ErrorAction SilentlyContinue | Out-Null } }   # 1.93: never -Force on a key that exists (keeps its other values)
  Set-ItemProperty $k ProductVersion $prod -Type String; Set-ItemProperty $k TargetReleaseVersion 1 -Type DWord; Set-ItemProperty $k TargetReleaseVersionInfo $info -Type String
  Set-ItemProperty $k DisableOSUpgrade 1 -Type DWord; Set-ItemProperty $k2 AllowOSUpgrade 0 -Type DWord
  # the upgrade programs that are running now are stopped (their downloaded files stay - nothing is deleted)
  $st = @(Get-Process SetupHost, SetupPrep, WindowsUpdateBox, Windows10UpgraderApp -ErrorAction SilentlyContinue) + @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ExecutablePath -like '*\$WINDOWS.~BT\*' } | ForEach-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue })
  $names = @($st | Where-Object { $_ } | ForEach-Object { $_.ProcessName } | Select-Object -Unique); $st | Where-Object { $_ } | Stop-Process -Force -ErrorAction SilentlyContinue
  @{ ok = $true; txt = "Stays on $prod $info - Windows Update will not upgrade it (security updates still come)." + $(if ($names.Count) { ' Stopped the running upgrade: ' + ($names -join ', ') + '.' } else { '' }) + ' ↩ Undo allows the upgrade again.'; undo = @{ fix = 'upgrade_hold'; old = $old } }
}
# 1.71 (user, 07-Nov-2026): Windows never lets another PC log in to an account without a password (LimitBlankPasswordUse = 1). NUTANANEW's
# ADMIN has none and the user wants to keep it that way - this lets the other PCs in (they then use it for printers / folders). ↩ Undo puts it back.
function Fix-blank_pw_net($a) {
  $k = 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa'; $old = (Get-ItemProperty $k -ErrorAction SilentlyContinue).LimitBlankPasswordUse
  Set-ItemProperty $k LimitBlankPasswordUse 0 -Type DWord
  @{ ok = $true; txt = 'Other PCs can now log in to accounts without a password (printer / folder sharing). ↩ Undo puts the protection back.'; undo = @{ fix = 'blank_pw_net'; old = $old } }
}
function Fix-save_login($a) { @{ ok = $false; txt = 'A saved login belongs to the person logged in - press ▶ Fix now in the PC Doctor tray (🩺 Fixes) on this PC.' } }
# ---------- 1.74 no-password printing (user, 07-Nov-2026) ----------
$PD_DRVSHARE = 'PCDoctor-Drivers'
# a "Local Port" named \\PC\printer: Add-PrinterPort first; some Windows builds refuse a UNC name there, then the classic way (Ports key + spooler restart)
function PD-AddLocalPort([string]$port) {
  if (Get-PrinterPort -Name $port -ErrorAction SilentlyContinue) { return 'exists' }
  try { Add-PrinterPort -Name $port -ErrorAction Stop; return 'added' } catch { $e1 = $_.Exception.Message }
  New-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Ports' -Name $port -Value '' -PropertyType String -Force | Out-Null
  Restart-Service Spooler -Force -ErrorAction SilentlyContinue; Start-Sleep 3
  if (Get-PrinterPort -Name $port -ErrorAction SilentlyContinue) { return 'added (Ports key)' }
  throw ('could not add the port ' + $port + ': ' + $e1)
}
function PD-FindPrinterInf([string]$name) {
  foreach ($f in @(Get-ChildItem "$env:windir\INF\oem*.inf" -ErrorAction SilentlyContinue)) { if (Select-String -Path $f.FullName -SimpleMatch -Pattern ('"' + $name + '"') -Quiet -ErrorAction SilentlyContinue) { return $f.Name } }
  ''
}
# ---------- 1.78 option 1: the office printer login (password = Console Settings, encrypted; worker /lab/pcsecret) ----------
function PD-GetPrintPw {
  if ($PD.Test) { return $null }
  try { $r = Invoke-RestMethod -Method Post -Uri ($PD.Worker + '/lab/pcsecret') -Body (PD-Json @{ idToken = (PD-Token) }) -ContentType 'text/plain' -TimeoutSec 30
    if ($r.ok -and $r.has) { return @{ pw = [string]$r.text; at = [int64]$r.at } } } catch { PD-Log ('printer login password not read: ' + $_.Exception.Message) }
  $null
}
function Fix-print_user($a) {
  $nm = if ($a -and $a.user) { [string]$a.user } else { 'print' }
  $sp = if ($a -and $a.pwTest) { @{ pw = [string]$a.pwTest; at = 1 } } else { PD-GetPrintPw }
  if (!$sp -or !$sp.pw) { return @{ ok = $false; txt = 'Set the printer login password first: PC Doctor Console -> Settings -> Printer login. Then press ▶ again.' } }
  $sec = ConvertTo-SecureString $sp.pw -AsPlainText -Force
  $u0 = Get-LocalUser -Name $nm -ErrorAction SilentlyContinue; $new = !$u0
  if ($new) { New-LocalUser -Name $nm -Password $sec -FullName 'Printer login (PC Doctor)' -Description 'PC Doctor: shared printers + folder login' -PasswordNeverExpires -UserMayNotChangePassword -AccountNeverExpires -ErrorAction Stop | Out-Null
    $grp = (Get-LocalGroup -SID 'S-1-5-32-545').Name; Add-LocalGroupMember -Group $grp -Member $nm -ErrorAction SilentlyContinue }
  else { Set-LocalUser -Name $nm -Password $sec -PasswordNeverExpires $true -ErrorAction Stop; Enable-LocalUser -Name $nm -ErrorAction SilentlyContinue }
  $ul = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\SpecialAccounts\UserList'; New-Item $ul -Force | Out-Null; New-ItemProperty $ul -Name $nm -Value 0 -PropertyType DWord -Force | Out-Null
  if (!($a -and $a.pwTest)) { PD-WriteJson (Join-Path $PD.Root 'state\printuser.json') @{ user = $nm; at = $sp.at } }
  @{ ok = $true; txt = "Printer login $env:COMPUTERNAME\$nm " + $(if ($new) { 'made' } else { 'updated' }) + ' (normal user, hidden from the login screen, password from the Console). The other PCs: "Save the login" once.'; undo = @{ fix = 'print_user'; user = $nm; new = $new } }
}
# on the SHARING PC: every shared printer's driver package -> ProgramData\DavanPCDoctor\drivers-share\<printer> + manifest.json, shared read-only as PCDoctor-Drivers
function Fix-driver_share($a) {
  $dir = Join-Path $env:ProgramData 'DavanPCDoctor\drivers-share'; New-Item -ItemType Directory -Force $dir | Out-Null
  $man = @(); $got = @(); $miss = @()
  foreach ($p in @(Get-Printer -ErrorAction SilentlyContinue | Where-Object Shared)) {
    $dv = Get-PrinterDriver -Name $p.DriverName -ErrorAction SilentlyContinue; $fd = ([string]$p.ShareName -replace '[^A-Za-z0-9]', '_'); $dst = Join-Path $dir $fd
    New-Item -ItemType Directory -Force $dst | Out-Null
    if (!@(Get-ChildItem $dst -Recurse -Filter *.inf -ErrorAction SilentlyContinue).Count) {
      $inf = [string]$dv.InfPath
      if ($inf -and (Test-Path $inf)) { Copy-Item -Path (Join-Path (Split-Path $inf) '*') -Destination $dst -Recurse -Force -ErrorAction SilentlyContinue }
      else { $o = PD-FindPrinterInf ([string]$p.DriverName); if ($o) { pnputil /export-driver $o $dst 2>&1 | Out-Null } } }
    $n = @(Get-ChildItem $dst -Recurse -Filter *.inf -ErrorAction SilentlyContinue).Count
    $man += @{ share = [string]$p.ShareName; printer = [string]$p.Name; driver = [string]$p.DriverName; folder = $fd; ok = ($n -gt 0) }
    if ($n) { $got += [string]$p.ShareName } else { $miss += [string]$p.ShareName } }
  PD-WriteJson (Join-Path $dir 'manifest.json') @{ t = (PD-NowMs); host = $env:COMPUTERNAME; printers = $man }
  $new = !(Get-SmbShare -Name $PD_DRVSHARE -ErrorAction SilentlyContinue)
  if ($new) { New-SmbShare -Name $PD_DRVSHARE -Path $dir -ReadAccess 'Everyone' -Description 'Davan PC Doctor - printer drivers for no-password printing (read-only)' -ErrorAction Stop | Out-Null }
  icacls $dir /grant '*S-1-1-0:(OI)(CI)RX' '*S-1-5-32-546:(OI)(CI)RX' /T /Q 2>&1 | Out-Null
  @{ ok = ($got.Count -gt 0); txt = 'Drivers ready for the other PCs: ' + $(if ($got.Count) { $got -join ', ' } else { 'none' }) + $(if ($miss.Count) { ' | no driver package found: ' + ($miss -join ', ') } else { '' }) + ' (share \\' + $env:COMPUTERNAME + '\' + $PD_DRVSHARE + ', read-only)'; undo = $(if ($new) { @{ fix = 'driver_share' } } else { $null }) }
}
# on the OTHER PCs: driver from \\host\PCDoctor-Drivers, then a printer whose port is \\host\<printer share> (args: host, shares = only these, else all)
function PD-PrnWmi([string]$pn) { @(Get-WmiObject Win32_Printer -ErrorAction SilentlyContinue | Where-Object { $_.Name -eq $pn }) | Select-Object -First 1 }
# Where one item is on Defender's skip list: its own settings + the policy settings (an item set by policy has a grey Remove button)
$PD_DEFPOL = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows Defender\Exclusions'
function PD-DefSkip([string]$item) {
  $w = @(); $mp = Get-MpPreference -ErrorAction SilentlyContinue
  foreach ($kd in 'Process', 'Path', 'Extension') { if ($mp -and @($mp.("Exclusion$kd")) -contains $item) { $w += @{ how = 'setting'; kind = $kd } } }
  foreach ($kd in 'Processes', 'Paths', 'Extensions') { $it = Get-Item "$PD_DEFPOL\$kd" -ErrorAction SilentlyContinue; if ($it -and @($it.GetValueNames()) -contains $item) { $w += @{ how = 'policy'; kind = $kd; val = [string]$it.GetValue($item); type = [string]$it.GetValueKind($item) } } }
  $w
}
function Fix-defender_unskip($a) {   # 1.136: only takes the named item off the list; no file is touched
  $item = ([string]$a.item).Trim(); if (!$item) { return @{ ok = $false; txt = 'Which item? (args: item, e.g. svchost.exe)' } }
  $was = @(PD-DefSkip $item); if (!$was.Count) { return @{ ok = $true; txt = "'$item' is not on Defender's skip list - nothing changed" } }
  $er = @()
  foreach ($x in @($was | Where-Object { $_.how -eq 'policy' })) { try { Remove-ItemProperty -LiteralPath "$PD_DEFPOL\$($x.kind)" -Name $item -Force -ErrorAction Stop } catch { $er += $_.Exception.Message } }
  foreach ($kd in 'Process', 'Path', 'Extension') { if (@($was | Where-Object { $_.how -eq 'policy' -or $_.kind -eq $kd }).Count) { $pr = @{ "Exclusion$kd" = $item; ErrorAction = 'Stop' }; try { Remove-MpPreference @pr } catch { if (@($was | Where-Object { $_.how -eq 'setting' -and $_.kind -eq $kd }).Count) { $er += $_.Exception.Message } } } }
  for ($i = 0; $i -lt 6 -and @(PD-DefSkip $item).Count; $i++) { Start-Sleep 3 }
  $now = @(PD-DefSkip $item); $desc = (@($was | ForEach-Object { $_.how + ' ' + $_.kind }) -join ', ')
  @{ ok = !$now.Count; txt = $(if (!$now.Count) { "'$item' is off Defender's skip list (it was there by: $desc). No file was changed." } else { "'$item' is still on the list by: " + (@($now | ForEach-Object { $_.how + ' ' + $_.kind }) -join ', ') + ' (before: ' + $desc + '). ' + ($er -join ' | ') }); undo = @{ fix = 'defender_unskip'; item = $item; was = $was } }
}
function Fix-printer_unshare($a) {   # 1.131 Win7 too: Set-Printer where it exists, else WMI, else printui; the result is read back
  $pn = [string]$a.printer; if (!$pn) { return @{ ok = $false; txt = 'no printer name given (args: printer)' } }
  $p = PD-PrnWmi $pn; if (!$p) { return @{ ok = $false; txt = "Printer '$pn' is not on this PC" } }
  $oldShare = [string]$p.ShareName; if (!$p.Shared) { return @{ ok = $true; txt = "Printer '$pn' is already not shared - nothing changed" } }
  $how = ''
  if (Get-Command Set-Printer -ErrorAction SilentlyContinue) { try { Set-Printer -Name $pn -Shared $false -ErrorAction Stop; $how = 'Set-Printer' } catch {} }
  if (!$how) { try { $p.Shared = $false; $null = $p.Put(); $how = 'WMI' } catch {} }
  if (!(PD-PrnWmi $pn).Shared) { if (!$how) { $how = 'WMI' } } else { & rundll32.exe printui.dll,PrintUIEntry /Xs /n "$pn" attributes -Shared | Out-Null; Start-Sleep 3; $how = 'printui' }
  $ok = !(PD-PrnWmi $pn).Shared
  @{ ok = $ok; txt = $(if ($ok) { "Printer '$pn' is no longer shared ($how). It still prints from this PC; the 'failed to share' error at every start stops." } else { "Windows kept '$pn' shared (Set-Printer, WMI and printui all tried)" }); undo = $(if ($ok) { @{ fix = 'printer_unshare'; printer = $pn; share = $oldShare } } else { $null }) }
}
function Fix-printer_guest($a) {
  $hst = ([string]$a.host).Trim().ToUpper(); if (!$hst) { return @{ ok = $false; txt = 'Which PC shares the printers? (args.host)' } }
  $src = "\\$hst\$PD_DRVSHARE"
  $m0 = $null; $er0 = ''
  try { $m0 = Get-Content "$src\manifest.json" -Raw -Encoding UTF8 -ErrorAction Stop | ConvertFrom-Json } catch { $er0 = $_.Exception.Message }
  if (!$m0) { return @{ ok = $false; txt = "Cannot open $src - run 'Share this PC's printer drivers' on $hst first, and allow guest connections here ($er0)" } }
  $want = @($a.shares | Where-Object { $_ }); $added = @(); $ports = @(); $out = @()
  foreach ($m in @($m0.printers)) {
    if ($want.Count -and [string]$m.share -notin $want) { continue }
    $pn = [string]$m.share + ' (' + $hst + ')'; $port = '\\' + $hst + '\' + [string]$m.share
    try {
      if ($a.forceDriver -or !(Get-PrinterDriver -Name ([string]$m.driver) -ErrorAction SilentlyContinue)) {
        if (!$m.ok) { $out += "$($m.share): $hst has no driver package for it"; continue }
        $loc = Join-Path $PD.Root ('drv\' + $hst + '_' + [string]$m.folder); New-Item -ItemType Directory -Force $loc | Out-Null
        Copy-Item -Path ("$src\" + [string]$m.folder + '\*') -Destination $loc -Recurse -Force -ErrorAction Stop
        foreach ($i in @(Get-ChildItem $loc -Recurse -Filter *.inf)) { pnputil /add-driver $i.FullName /install 2>&1 | Out-Null }
        Add-PrinterDriver -Name ([string]$m.driver) -ErrorAction Stop }
      $null = PD-AddLocalPort $port
      if (!(Get-Printer -Name $pn -ErrorAction SilentlyContinue)) { Add-Printer -Name $pn -DriverName ([string]$m.driver) -PortName $port -ErrorAction Stop; $added += $pn; $ports += $port }
      $out += "$pn ready"
    } catch { $out += "$($m.share): " + $_.Exception.Message }
  }
  $ok = @($out | Where-Object { $_ -match ' ready$' }).Count -gt 0
  @{ ok = $ok; txt = ($out -join ' | ') + $(if ($ok) { ' - print to it like any printer (no password)' } else { '' }); undo = $(if ($added.Count) { @{ fix = 'printer_guest'; names = $added; ports = $ports } } else { $null }) }
}
# ---------- 🩺 Fixes: did the fix really change what it should? (read-only, right after the fix) - $null = cannot be checked by itself ----------
# ---------- 1.80 Bluetooth ----------
function PD-BtDevices { @(Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | Where-Object { $_.FriendlyName -notmatch 'Enumerator|RFCOMM|Device \(|Service|Protocol|LE Generic' -or $_.Status -ne 'OK' }) }
function Fix-bt_check($a) {
  $d = PD-BtDevices; $sv = Get-Service bthserv -ErrorAction SilentlyContinue
  if (!$d.Count) { return @{ ok = $false; txt = 'No Bluetooth device found - dongle not plugged in or not seen by Windows (try another USB port)' } }
  $l = foreach ($x in $d) { $c = (Get-PnpDeviceProperty -InstanceId $x.InstanceId -KeyName 'DEVPKEY_Device_ProblemCode' -ErrorAction SilentlyContinue).Data
    $dv = (Get-PnpDeviceProperty -InstanceId $x.InstanceId -KeyName 'DEVPKEY_Device_DriverProvider' -ErrorAction SilentlyContinue).Data
    "$($x.FriendlyName): $($x.Status), problem code $c, driver by $dv" }
  @{ ok = (@($d | Where-Object { $_.Status -ne 'OK' }).Count -eq 0); txt = (($l -join "`n") + "`nBluetooth Support Service: " + $(if ($sv) { [string]$sv.Status } else { 'missing' })) }
}
function Fix-bt_restart($a) {
  Set-Service bthserv -StartupType Manual -ErrorAction SilentlyContinue; Restart-Service bthserv -Force -ErrorAction SilentlyContinue
  $n = 0; foreach ($x in @(Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | Where-Object { $_.Status -ne 'OK' -and $_.InstanceId -match '^USB' })) {
    try { Disable-PnpDevice -InstanceId $x.InstanceId -Confirm:$false -ErrorAction Stop; Start-Sleep 2; Enable-PnpDevice -InstanceId $x.InstanceId -Confirm:$false -ErrorAction Stop; $n++ } catch {} }
  Start-Sleep 3; $bad = @(PD-BtDevices | Where-Object { $_.Status -ne 'OK' }).Count
  @{ ok = ($bad -eq 0); txt = "Bluetooth service restarted, $n dongle(s) switched off / on, $bad device(s) still in error"; undo = 'Nothing to undo (only a restart)' }
}
function Fix-bt_reinstall($a) {
  $n = 0; $o = ''; foreach ($x in @(Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | Where-Object { $_.Status -ne 'OK' -and $_.InstanceId -match '^USB' })) {
    $o += pnputil /remove-device $x.InstanceId 2>&1 | Out-String; $n++ }
  pnputil /scan-devices 2>&1 | Out-Null; Start-Sleep 5; $bad = @(PD-BtDevices | Where-Object { $_.Status -ne 'OK' }).Count
  @{ ok = ($n -gt 0 -and $bad -eq 0); txt = "$n Bluetooth dongle device(s) removed + rescanned, $bad still in error. If it stays in error the chipset driver is wrong - send the check (hardware id) to Claude"; restart = $true; undo = 'Windows installs the driver again by itself on the rescan' }
}

function PD-NvCards { @(Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'NVIDIA' } | ForEach-Object { @{ name = [string]$_.Name; ver = [string]$_.DriverVersion; date = $(if ($_.DriverDate) { ([datetime]$_.DriverDate).ToString('dd MMM yyyy') } else { '' }); status = [string]$_.Status } }) }
function Fix-nvidia_check($a) {
  $c = @(PD-NvCards); if (!$c.Count) { return @{ ok = $false; txt = 'No NVIDIA graphics card seen by Windows' } }
  $l = foreach ($x in $c) { "$($x.name): driver $($x.ver) ($($x.date)), status $($x.status)" }
  $o = ''; try { $n = @(Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'nvlddmkm'; StartTime = (Get-Date).AddDays(-14) } -ErrorAction Stop).Count; $o = "`nnvlddmkm (NVIDIA driver) errors in 14 days: $n" } catch { $o = "`nnvlddmkm (NVIDIA driver) errors in 14 days: 0" }
  @{ ok = $true; txt = (($l -join "`n") + $o) }
}
function Fix-nvidia_update($a) {
  $before = @(PD-NvCards); if (!$before.Count) { return @{ ok = $false; txt = 'No NVIDIA graphics card seen by Windows - nothing to update' } }
  $b0 = "$($before[0].name) driver $($before[0].ver) ($($before[0].date))"
  try { Checkpoint-Computer -Description 'Davan PC Doctor - before NVIDIA driver update' -RestorePointType MODIFY_SETTINGS -ErrorAction Stop } catch {}   # may be off / done in the last 24 h - the update goes on
  $s = New-Object -ComObject Microsoft.Update.Session; $s.ClientApplicationID = 'Davan PC Doctor'
  $q = $s.CreateUpdateSearcher().Search("IsInstalled=0 and Type='Driver' and IsHidden=0")
  $col = New-Object -ComObject Microsoft.Update.UpdateColl
  foreach ($u in $q.Updates) { if (([string]$u.DriverManufacturer -match 'NVIDIA' -or $u.Title -match '^NVIDIA') -and ([string]$u.DriverClass -eq 'Display' -or $u.Title -match 'Display')) { [void]$col.Add($u) } }
  if (!$col.Count) { return @{ ok = $true; txt = "Windows Update offers no newer NVIDIA display driver. Now: $b0. (NVIDIA's own site can be a little newer - send this to Claude if the freezes continue.)"; undo = 'Nothing changed' } }
  $names = (@($col | ForEach-Object { $_.Title }) -join ' | ')
  $d = $s.CreateUpdateDownloader(); $d.Updates = $col; $dr = $d.Download()
  if ($dr.ResultCode -ne 2) { return @{ ok = $false; txt = "NVIDIA driver download failed (code $($dr.ResultCode)): $names" } }
  $i = $s.CreateUpdateInstaller(); $i.Updates = $col; $r = $i.Install()
  $after = @(PD-NvCards); $a0 = if ($after.Count) { "$($after[0].ver) ($($after[0].date))" } else { 'not read' }
  @{ ok = ($r.ResultCode -eq 2); txt = "Was: $b0. Installed: $names. Now: $a0" + $(if ($r.RebootRequired) { ' - restart needed to finish' } else { '' }); restart = [bool]$r.RebootRequired
     undo = 'Device Manager > Display adapters > NVIDIA > Properties > Driver > Roll Back Driver (Windows keeps the old driver), or System Restore point "Davan PC Doctor - before NVIDIA driver update"' }
}

function PD-Verify([string]$fix, $a) {
  try {
    switch ($fix) {
      'office_install' { $o = PD-OfficeC2R; return @{ ok = [bool]($o -and $o.ids -match 'O365'); txt = $(if ($o) { 'Office: ' + $o.ids + ' ' + $o.ver } else { 'Office (Click-to-Run) is not installed' }); t = (PD-NowMs) } }
      'watcher_ready' { $fx = @(PD-FirefoxDirs); $set = @($fx | Where-Object { try { [IO.File]::ReadAllText((Join-Path $_ 'distribution\policies.json')) -match 'davan-attendance/watch-tm-' } catch { $false } }).Count
                       $tm = @(Get-ChildItem "$env:SystemDrive\Users\*\AppData\Roaming\Mozilla\Firefox\Profiles\*\extensions\firefox@tampermonkey.net.xpi" -ErrorAction SilentlyContinue).Count
                       return @{ ok = ($set -gt 0 -and $set -eq $fx.Count); txt = "Firefox: $($fx.Count), set up: $set. Tampermonkey " + $(if ($tm) { 'is in Firefox' } else { 'comes at the next start of Firefox' }); t = (PD-NowMs) } }
      'spooler'      { $sp = [string](Get-Service Spooler).Status; $n = @(Get-ChildItem "$env:SystemRoot\System32\spool\PRINTERS\*" -ErrorAction SilentlyContinue).Count
                       return @{ ok = ($sp -eq 'Running'); txt = "Print spooler $sp, $n job file(s) waiting"; t = (PD-NowMs) } }
      { $_ -in 'net_private', 'smb_share' } { $pr = @(Get-NetConnectionProfile -ErrorAction SilentlyContinue | ForEach-Object { [string]$_.NetworkCategory }); $fw = @(Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -Direction Inbound -ErrorAction SilentlyContinue | Where-Object { $_.Enabled -eq 'True' -and $_.Profile -match 'Private|Any' }).Count
                       return @{ ok = (($pr -notcontains 'Public') -and $fw -gt 0); txt = 'Network ' + ($pr -join ', ') + ', ' + $fw + ' sharing rules on'; t = (PD-NowMs) } }
      'rpc_print'    { $x = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' -ErrorAction SilentlyContinue).RpcAuthnLevelPrivacyEnabled; $y = (Get-ItemProperty 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC' -ErrorAction SilentlyContinue).RpcUseNamedPipeProtocol
                       return @{ ok = ($x -eq 0 -and $y -eq 1); txt = "RpcAuthnLevelPrivacyEnabled=$x, RpcUseNamedPipeProtocol=$y"; t = (PD-NowMs) } }
      'defender_unskip' { $dn = @(PD-DefSkip ([string]$a.item).Trim()).Count; return @{ ok = ($dn -eq 0); txt = $(if ($dn) { "'$($a.item)' is still on Defender's skip list" } else { "'$($a.item)' is not on Defender's skip list" }); t = (PD-NowMs) } }
      'printer_unshare' { $pn = [string]$a.printer; $p = PD-PrnWmi $pn; return @{ ok = [bool]($p -and !$p.Shared); txt = $(if (!$p) { "Printer '$pn' is not on this PC" } elseif ($p.Shared) { "Printer '$pn' is still shared as '$($p.ShareName)'" } else { "Printer '$pn' is not shared (prints from this PC only)" }); t = (PD-NowMs) } }
      'printer_remove' { $pn = [string]$a.printer; $g = Get-Printer -Name $pn -ErrorAction SilentlyContinue; return @{ ok = !$g; txt = $(if ($g) { "Printer '$pn' is still there" } else { "Printer '$pn' is gone; left: " + ((@(Get-Printer | ForEach-Object { $_.Name }) -join '; ')) }); t = (PD-NowMs) } }
      'printer_driver_set' { $pn = [string]$a.printer; $p = Get-Printer -Name $pn -ErrorAction SilentlyContinue; $pc = $(try { [string](Get-PrintConfiguration -PrinterName $pn -ErrorAction Stop).PaperSize } catch { '?' })
                       return @{ ok = ($p -and $p.DriverName -eq [string]$a.driver); txt = "Driver now: $($p.DriverName), paper $pc, status $($p.PrinterStatus)"; t = (PD-NowMs) } }
      'ram_unlock'   { $cs = Get-CimInstance Win32_ComputerSystem; $inst = (Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum; $seen = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1); $hw = [math]::Round($inst / 1GB, 1)
                       return @{ ok = ($seen -ge ($hw * 0.8)); txt = "Windows sees $seen GB of $hw GB installed"; t = (PD-NowMs) } }
      'upgrade_hold' { $x = Get-ItemProperty 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate' -ErrorAction SilentlyContinue
                       $run = @(Get-Process SetupHost, WindowsUpdateBox -ErrorAction SilentlyContinue).Count
                       return @{ ok = ($x.TargetReleaseVersion -eq 1 -and $x.ProductVersion -and $x.DisableOSUpgrade -eq 1); txt = "Hold: $($x.ProductVersion) $($x.TargetReleaseVersionInfo), DisableOSUpgrade=$($x.DisableOSUpgrade), upgrade programs running: $run"; t = (PD-NowMs) } }
      'blank_pw_net' { $x = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' -ErrorAction SilentlyContinue).LimitBlankPasswordUse
                       return @{ ok = ($x -eq 0); txt = "LimitBlankPasswordUse=$x (0 = other PCs may log in without a password)"; t = (PD-NowMs) } }
      'printer_ip'   { $n = if ($a -and $a.name) { [string]$a.name } elseif ($a -and $a.ip) { 'Printer ' + $a.ip } else { '' }; if (!$n) { return $null }
                       $p = Get-Printer $n -ErrorAction SilentlyContinue; return @{ ok = [bool]$p; txt = $(if ($p) { "Printer '$n' is there ($($p.PrinterStatus))" } else { "Printer '$n' not found" }); t = (PD-NowMs) } }
      'print_user'   { $nm = if ($a -and $a.user) { [string]$a.user } else { 'print' }; $u0 = Get-LocalUser -Name $nm -ErrorAction SilentlyContinue
                       return @{ ok = [bool]($u0 -and $u0.Enabled); txt = $(if ($u0) { "User $nm is there (enabled: $($u0.Enabled), password never expires: $(!$u0.PasswordExpires))" } else { "No user $nm" }); t = (PD-NowMs) } }
      'driver_share' { $sh = Get-SmbShare -Name $PD_DRVSHARE -ErrorAction SilentlyContinue; $mf = PD-ReadJson (Join-Path $env:ProgramData 'DavanPCDoctor\drivers-share\manifest.json')
                       $n = @($mf.printers | Where-Object ok).Count; return @{ ok = ([bool]$sh -and $n -gt 0); txt = $(if ($sh) { "Share $PD_DRVSHARE is on, drivers for $n printer(s)" } else { 'Share not found' }); t = (PD-NowMs) } }
      'printer_guest' { if (!$a -or !$a.host) { return $null }; $hs = ([string]$a.host).ToUpper(); $ps = @(Get-Printer -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*($hs)" })
                       return @{ ok = ($ps.Count -gt 0); txt = $(if ($ps.Count) { 'Printers here: ' + (($ps | ForEach-Object { $_.Name + ' [' + $_.PrinterStatus + ']' }) -join ', ') } else { "No printer of $hs here" }); t = (PD-NowMs) } }
      { $_ -in 'nvidia_check', 'nvidia_update' } { $c = @(PD-NvCards); if (!$c.Count) { return @{ ok = $false; txt = 'No NVIDIA card seen'; t = (PD-NowMs) } }; return @{ ok = ($c[0].status -eq 'OK'); txt = "$($c[0].name): driver $($c[0].ver) ($($c[0].date)), status $($c[0].status)"; t = (PD-NowMs) } }
      { $_ -in 'bt_check', 'bt_restart', 'bt_reinstall' } { $bad = @(PD-BtDevices | Where-Object { $_.Status -ne 'OK' }).Count; return @{ ok = ($bad -eq 0); txt = "Bluetooth devices in error: $bad"; t = (PD-NowMs) } }
      'printer_driver' { if (!$a -or !$a.driver) { return $null }; $d = Get-PrinterDriver -Name ([string]$a.driver) -ErrorAction SilentlyContinue; return @{ ok = [bool]$d; txt = $(if ($d) { 'Driver installed' } else { 'Driver not found' }); t = (PD-NowMs) } }
    }
  } catch { return @{ ok = $false; txt = 'check failed: ' + $_.Exception.Message; t = (PD-NowMs) } }
  $null
}
# ---------- 🩺 Fixes: the same fix as a command (📋 Copy in the tray / Console) - for somebody who prefers the terminal (PowerShell as admin) ----------
$PD_CMD = @{
  'spooler'      = @{ c = 'Stop-Service Spooler -Force; Remove-Item "$env:SystemRoot\System32\spool\PRINTERS\*" -Force; Start-Service Spooler'; u = '' }
  'net_private'  = @{ c = "Get-NetConnectionProfile | Set-NetConnectionProfile -NetworkCategory Private; Enable-NetFirewallRule -DisplayGroup 'Network Discovery','File and Printer Sharing'"; u = 'Get-NetConnectionProfile | Set-NetConnectionProfile -NetworkCategory Public' }
  'rpc_print'    = @{ c = "Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' RpcAuthnLevelPrivacyEnabled 0 -Type DWord; `$p='HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC'; New-Item `$p -Force | Out-Null; Set-ItemProperty `$p RpcUseNamedPipeProtocol 1 -Type DWord; Set-ItemProperty `$p RpcProtocols 7 -Type DWord; Restart-Service Spooler -Force"
                     u = "Remove-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' RpcAuthnLevelPrivacyEnabled; Remove-ItemProperty 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC' RpcUseNamedPipeProtocol,RpcProtocols; Restart-Service Spooler -Force" }
  'printer_remove' = @{ c = 'Remove-Printer -Name "<printer>"'; u = 'Add-Printer -Name "<printer>" -DriverName "<driver>" -PortName "<port>" (+ share)' }
  'printer_driver_set' = @{ c = 'Set-Printer -Name "<printer>" -DriverName "<driver>" ; Set-PrintConfiguration -PrinterName "<printer>" -PaperSize A4'; u = 'Set-Printer -Name "<printer>" -DriverName "<old driver>"' }
  'ram_unlock' = @{ c = 'bcdedit /enum {current} (look for truncatememory / removememory) & bcdedit /deletevalue {current} truncatememory & bcdedit /deletevalue {current} removememory, then restart'; u = 'bcdedit /set {current} truncatememory <old value>' }
  'upgrade_hold' = @{ c = 'reg add "HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate" /v TargetReleaseVersion /t REG_DWORD /d 1 /f & reg add ... /v ProductVersion /d "Windows 10" & /v TargetReleaseVersionInfo /d 22H2 & /v DisableOSUpgrade /d 1'; u = 'reg delete "HKLM\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate" /v TargetReleaseVersion /f (and the other 3 values)' }
  'blank_pw_net' = @{ c = 'reg add "HKLM\SYSTEM\CurrentControlSet\Control\Lsa" /v LimitBlankPasswordUse /t REG_DWORD /d 0 /f'; u = 'reg add "HKLM\SYSTEM\CurrentControlSet\Control\Lsa" /v LimitBlankPasswordUse /t REG_DWORD /d 1 /f' }
  'save_login'   = @{ c = 'cmdkey /add:{host} /user:{user} /pass:THE-PASSWORD   (normal Command Prompt, NOT as admin; leave /pass: empty for no password)'; u = 'cmdkey /delete:{host}' }
  'defender_unskip' = @{ c = 'Remove-MpPreference -ExclusionProcess "<item>" (and its value under HKLM\SOFTWARE\Policies\Microsoft\Windows Defender\Exclusions)'; u = 'Add-MpPreference -ExclusionProcess "<item>"' }
  'printer_unshare' = @{ c = 'Set-Printer -Name "<printer>" -Shared $false'; u = 'Set-Printer -Name "<printer>" -Shared $true -ShareName "<printer>"' }
  'printer_guest' = @{ c = 'Add-PrinterPort -Name "\\{host}\<printer share>"; Add-Printer -Name "<printer share> ({host})" -DriverName "<driver name>" -PortName "\\{host}\<printer share>"   (driver installed first)'; u = 'Remove-Printer -Name "<printer share> ({host})"' }
  'print_user'   = @{ c = 'net user print THE-PASSWORD /add /passwordchg:no /expires:never   (PC Doctor fills the password in from the Console)'; u = 'net user print /delete' }
  'driver_share' = @{ c = '(PC Doctor fix: copies each shared printer''s driver to ProgramData\DavanPCDoctor\drivers-share and shares it read-only as PCDoctor-Drivers)'; u = 'Remove-SmbShare -Name PCDoctor-Drivers -Force' }
  'restart'      = @{ c = 'shutdown /r /t 60'; u = '' }
  'repair_windows' = @{ c = 'DISM /Online /Cleanup-Image /RestoreHealth; sfc /scannow'; u = '' }
  'check_disk'   = @{ c = 'echo Y | chkdsk C: /scan /perf'; u = '' }
  'win_update_dl' = @{ c = 'UsoClient StartScan; UsoClient StartDownload'; u = '' }
  'watcher_ready' = @{ c = '(PC Doctor fix: adds Tampermonkey + the My Business watcher to C:\Program Files\Mozilla Firefox\distribution\policies.json; check at about:policies in Firefox)'; u = 'Put the old policies.json back; then Firefox > Add-ons > Tampermonkey > Remove' }
  'office_install' = @{ c = 'cd /d C:\Office & setup.exe /configure Configuration.xml   (PC Doctor downloads Microsoft''s setup.exe and writes Configuration.xml: Microsoft 365 Apps, en-us, no activation)'; u = 'Settings > Apps > Microsoft 365 > Uninstall' }
  'nvidia_update' = @{ c = 'Settings > Windows Update > Advanced options > Optional updates > Driver updates > tick NVIDIA ... Display > Download & install'; u = 'Device Manager > Display adapters > NVIDIA > Properties > Driver > Roll Back Driver' }
  'nvidia_check' = @{ c = 'Get-CimInstance Win32_VideoController | Where-Object Name -match NVIDIA | Select Name, DriverVersion, DriverDate'; u = '' }
  'winget'       = @{ c = 'winget upgrade --all --silent --accept-package-agreements --accept-source-agreements'; u = '' }
}
function PD-FixCmd([string]$fix, $a) {
  $x = $PD_CMD[$fix]; if (!$x) { return @{ c = '(PC Doctor fix - no single command; press ▶ Fix now)'; u = '' } }
  $c = [string]$x.c; $u = [string]$x.u
  foreach ($k in 'host', 'user', 'name', 'ip', 'driver', 'kb', 'inf') { $v = if ($a -and $null -ne $a.$k) { [string]$a.$k } else { '' }; if ($v) { $c = $c.Replace('{' + $k + '}', $v); $u = $u.Replace('{' + $k + '}', $v) } }
  @{ c = $c; u = $u }
}
# ---------- 🩺 Fixes: this PC's fix book = DB5 lab/book/<hwid>/<id> + state\book.json (the tray reads it, also offline) ----------
# type fix: { fix, args, title, why, by, need: auto | person | user, st: wait | ready | running | done | failed | undo | undone, res, chk, undo, cmd, undoCmd, prob, user: worked | not }
# type prob: { cat, choice, text, photo (Cloudinary link), who, st: open | fixed, fix (the fix it is about), ev (evidence saved) }
$script:BookCache = @{}; $script:PDBookCur = $null
function PD-H($o) { if ($null -eq $o) { return @{} }; if ($o -is [hashtable]) { return $o }; $h2 = @{}; foreach ($pp in $o.PSObject.Properties) { $h2[$pp.Name] = $pp.Value }; $h2 }
function PD-BookLoad { $b = PD-ReadJson (Join-Path $PD.Root 'state\book.json'); $script:BookCache = @{}; if ($b -and $b.items) { foreach ($x in @($b.items)) { if ($x.id) { $script:BookCache[[string]$x.id] = (PD-H $x) } } } }
function PD-BookSave {
  $it = @($script:BookCache.Values | Sort-Object { -[int64]$_.t } | Select-Object -First 80)
  PD-WriteJson (Join-Path $PD.Root 'state\book.json') @{ t = (PD-NowMs); online = [bool]$PD.Online; items = $it }
}
function PD-BookNew([string]$type, [hashtable]$e) {
  $id = 'b' + (PD-NowMs) + (Get-Random -Minimum 10 -Maximum 99); $e.id = $id; $e.type = $type; if (!$e.t) { $e.t = PD-NowMs }
  if ($null -ne $e.args) { $ah = PD-H $e.args; if ($ah.ContainsKey('pass')) { $ah.pass = '***' }; $e.args = $ah }   # passwords never go to DB5
  if ($type -eq 'fix' -and !$e.cmd) { $cx = PD-FixCmd ([string]$e.fix) $e.args; $e.cmd = $cx.c; $e.undoCmd = $cx.u }
  $e.u = PD-NowMs; PD-Db PUT ('lab/book/' + (PD-Hwid) + '/' + $id) $e | Out-Null; $script:BookCache[$id] = $e; PD-BookSave; $id
}
function PD-BookPatch([string]$id, [hashtable]$p) {
  $p.u = PD-NowMs; PD-Db PATCH ('lab/book/' + (PD-Hwid) + '/' + $id) $p | Out-Null
  $e = PD-H $script:BookCache[$id]; foreach ($k in $p.Keys) { $e[$k] = $p[$k] }; $e.id = $id; $script:BookCache[$id] = $e; PD-BookSave
}
PD-BookLoad
# ---------- ↩ Undo for settings ----------
function PD-Undo($u) {
  switch ($u.fix) {
    'net_profile' { foreach ($x in $u.old) { Set-NetConnectionProfile -InterfaceIndex $x.i -NetworkCategory $x.c -ErrorAction SilentlyContinue }; 'network profile put back' }
    'watcher_ready' { foreach ($o in @($u.old)) { $t = $(if ($o.had) { [string]$o.t } else { '{"policies":{}}' }); [IO.File]::WriteAllText([string]$o.f, $t, (New-Object Text.UTF8Encoding $false)) }
                      'Firefox settings put back. Tampermonkey stays until you remove it: Firefox > Add-ons > Tampermonkey > Remove' }
    'rpc_print'   { $k = 'HKLM:\SYSTEM\CurrentControlSet\Control\Print'; $p = 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC'
                    if ($null -eq $u.old.a) { Remove-ItemProperty $k RpcAuthnLevelPrivacyEnabled -ErrorAction SilentlyContinue } else { Set-ItemProperty $k RpcAuthnLevelPrivacyEnabled $u.old.a }
                    if ($null -eq $u.old.b) { Remove-ItemProperty $p RpcUseNamedPipeProtocol -ErrorAction SilentlyContinue } else { Set-ItemProperty $p RpcUseNamedPipeProtocol $u.old.b }
                    if ($null -eq $u.old.c) { Remove-ItemProperty $p RpcProtocols -ErrorAction SilentlyContinue } else { Set-ItemProperty $p RpcProtocols $u.old.c }
                    Restart-Service Spooler -Force; 'printer RPC settings put back' }
    'printer_remove' { Remove-Printer -Name $u.name -ErrorAction SilentlyContinue; "printer $($u.name) removed" }
    'smb_share'   { Set-SmbClientConfiguration -EnableInsecureGuestLogons ([bool]$u.old.guest) -Force -ErrorAction SilentlyContinue; 'sharing settings put back' }
    'startup_on'  { foreach ($k in PD-StartupKeys) { $v = (Get-ItemProperty "$k-DavanOff" -ErrorAction SilentlyContinue).($u.name); if ($v) { Set-ItemProperty $k $u.name $v; Remove-ItemProperty "$k-DavanOff" $u.name -ErrorAction SilentlyContinue } }
      foreach ($d in PD-StartupDirs) { foreach ($f in @(Get-ChildItem (Join-Path $d 'DavanOff') -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.BaseName -eq $u.name -or $_.Name -eq $u.name })) { Move-Item $f.FullName $d -Force } }
      "startup item '$($u.name)' is back" }
    'printer_remove' { Add-Printer -Name ([string]$u.printer) -DriverName ([string]$u.driver) -PortName ([string]$u.port) -ErrorAction Stop; if ($u.share) { Set-Printer -Name ([string]$u.printer) -Shared $true -ShareName ([string]$u.share) -ErrorAction SilentlyContinue }; "printer '$($u.printer)' added back" }
    'printer_driver_set' { if ($u.added) { Remove-Printer -Name ([string]$u.added) -ErrorAction SilentlyContinue; return "added printer '$($u.added)' removed" }; if ($u.old) { Set-Printer -Name ([string]$u.printer) -DriverName ([string]$u.old) -ErrorAction SilentlyContinue }; if ($u.oldPaper) { try { Set-PrintConfiguration -PrinterName ([string]$u.printer) -PaperSize ([string]$u.oldPaper) -ErrorAction Stop } catch {} }; "printer '$($u.printer)' back on driver '$($u.old)'" }
    'ram_unlock'  { foreach ($n in $u.old.Keys) { & bcdedit /set '{current}' $n ([string]$u.old[$n]) 2>&1 | Out-Null }; 'memory limit set again (restart needed)' }
    'rename'      { Rename-Computer -NewName $u.old -Force; "name back to $($u.old) at restart" }
    'upgrade_hold' { $k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\WindowsUpdate'; $k2 = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\OSUpgrade'
      foreach ($n in $PD_UPG_VALS) { $v = $u.old.$n; if ($null -eq $v) { Remove-ItemProperty $k $n -ErrorAction SilentlyContinue } else { Set-ItemProperty $k $n $v } }
      if ($null -eq $u.old.AllowOSUpgrade) { Remove-ItemProperty $k2 AllowOSUpgrade -ErrorAction SilentlyContinue } else { Set-ItemProperty $k2 AllowOSUpgrade $u.old.AllowOSUpgrade -Type DWord }
      'Windows upgrade allowed again (hold removed)' }
    'malware_remove' { foreach ($x in @($u.files)) { if (Test-Path -LiteralPath $x.to) { Move-Item -LiteralPath $x.to $x.from -Force -ErrorAction SilentlyContinue } }
      foreach ($x in @($u.runs)) { Set-ItemProperty $x.k $x.n $x.v -ErrorAction SilentlyContinue }
      foreach ($x in @($u.tasks)) { if ($x.xml) { $tf = Join-Path $env:TEMP 'pd-task.xml'; [IO.File]::WriteAllText($tf, $x.xml); schtasks.exe /create /tn $x.n /xml $tf /f 2>&1 | Out-Null; Remove-Item $tf -Force -ErrorAction SilentlyContinue } }
      'suspicious program put back (files, startup entries, tasks)' }
    'printer_localport' { $esc = ([string]$u.name).Replace('\', '\\').Replace("'", "\'"); foreach ($p in @(Get-WmiObject Win32_Printer -Filter "Name='$esc'" -ErrorAction SilentlyContinue)) { [void]$p.Delete() }
      if ($u.newport) { Remove-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Ports' -Name ([string]$u.port) -ErrorAction SilentlyContinue; Restart-Service Spooler -Force -ErrorAction SilentlyContinue }
      "printer '$($u.name)' removed" }
    'blank_pw_net' { Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' LimitBlankPasswordUse $(if ($null -eq $u.old) { 1 } else { [int]$u.old }) -Type DWord; 'other PCs need a password again (no-password logins blocked)' }
    'print_user'   { if ($u.new) { Remove-LocalUser -Name ([string]$u.user) -ErrorAction SilentlyContinue; Remove-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\SpecialAccounts\UserList' -Name ([string]$u.user) -ErrorAction SilentlyContinue; Remove-Item (Join-Path $PD.Root 'state\printuser.json') -ErrorAction SilentlyContinue; 'printer login ' + $u.user + ' removed' } else { 'the user was there before - left as it was' } }
    'driver_share' { Remove-SmbShare -Name $PD_DRVSHARE -Force -ErrorAction SilentlyContinue; 'driver share PCDoctor-Drivers switched off (the copied driver files stay)' }
    'defender_unskip' { foreach ($x in @($u.was)) { if ($x.how -eq 'policy') { New-Item "$PD_DEFPOL\$($x.kind)" -Force:$(!(Test-Path "$PD_DEFPOL\$($x.kind)")) -ErrorAction SilentlyContinue | Out-Null; New-ItemProperty -LiteralPath "$PD_DEFPOL\$($x.kind)" -Name ([string]$u.item) -Value $x.val -PropertyType ([string]$x.type) -Force | Out-Null } else { $pr = @{ "Exclusion$($x.kind)" = [string]$u.item }; Add-MpPreference @pr -ErrorAction SilentlyContinue } }; "'$($u.item)' is on Defender's skip list again" }
    'printer_unshare' { $p = PD-PrnWmi ([string]$u.printer); if ($p) { $sn = $(if ($u.share) { [string]$u.share } else { [string]$u.printer }); try { $p.Shared = $true; $p.ShareName = $sn; $null = $p.Put() } catch { & rundll32.exe printui.dll,PrintUIEntry /Xs /n ([string]$u.printer) sharename $sn attributes +Shared | Out-Null } }; "printer '$($u.printer)' shared again" }
    'printer_guest' { foreach ($n in @($u.names | Where-Object { $_ })) { Remove-Printer -Name ([string]$n) -ErrorAction SilentlyContinue }; foreach ($pq in @($u.ports | Where-Object { $_ })) { Remove-PrinterPort -Name ([string]$pq) -ErrorAction SilentlyContinue }; 'printers removed: ' + (@($u.names) -join ', ') }
    default       { 'nothing to undo' }
  }
}
