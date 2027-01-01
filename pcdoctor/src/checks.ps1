# Davan PC Doctor - checks.ps1: minute sample, Windows event watch, daily inventory, deep checks, BSOD, startup, verdict (rules in lab/cfg).
# Everything reads Windows' own data; nothing here changes the PC.

# ---------- minute sample (6: CPU, RAM, disk busy, latency, queue, hard faults, top 5, temperature, network) ----------
$script:NetPrev = $null
function PD-Sample {
  $os = Get-CimInstance Win32_OperatingSystem
  $cpu = (Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime
  $mem = Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
  $dk = Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk -Filter "Name='_Total'"
  $procs = @(Get-CimInstance Win32_PerfFormattedData_PerfProc_Process | Where-Object { $_.Name -notin '_Total','Idle' })
  # 1.104 (Windows 7, Nutana1: the WMI performance classes answered nothing - CPU 0 %, no "RAM used by"): the processor's own load + the plain
  # process list (private memory per program; no per-program CPU there)
  if ($null -eq $cpu) { $cpu = [int](Get-CimInstance Win32_Processor -ErrorAction SilentlyContinue | Measure-Object LoadPercentage -Average).Average }
  if (!$procs.Count) { $procs = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Id -ne 0 } | ForEach-Object { [pscustomobject]@{ Name = $_.ProcessName; PercentProcessorTime = 0; WorkingSetPrivate = [int64]$_.PrivateMemorySize64; IODataBytesPersec = 0 } }) }
  $ncpu = [Environment]::ProcessorCount
  $top = @()
  $top += $procs | Sort-Object PercentProcessorTime -Descending | Select-Object -First 5 | ForEach-Object { @{ n = ($_.Name -replace '#\d+$',''); c = [math]::Round($_.PercentProcessorTime / $ncpu, 1); m = [math]::Round($_.WorkingSetPrivate / 1MB); io = [math]::Round($_.IODataBytesPersec / 1KB) } }
  # 05-Nov-2026 (user: "why is 1DAVAN on 95% RAM"): RAM per PROGRAM (all its copies added: Firefox / Chrome run many) - not per copy
  $ramTop = $procs | Group-Object { $_.Name -replace '#\d+$','' } | ForEach-Object { @{ n = $_.Name; m = [math]::Round(($_.Group | Measure-Object WorkingSetPrivate -Sum).Sum / 1MB); k = $_.Count } } |
    Sort-Object { $_.m } -Descending | Select-Object -First 5
  $ioTop = $procs | Sort-Object IODataBytesPersec -Descending | Select-Object -First 5 | Where-Object { $_.IODataBytesPersec -gt 0 } | ForEach-Object { @{ n = ($_.Name -replace '#\d+$',''); io = [math]::Round($_.IODataBytesPersec / 1KB) } }
  $c = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
  $net = Get-CimInstance Win32_PerfFormattedData_Tcpip_NetworkInterface | Measure-Object -Property BytesTotalPersec -Sum
  $freq = $null; try { $freq = (Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter "Name='_Total'").PercentofMaximumFrequency } catch {}
  @{
    t = (PD-NowMs); cpu = [int]$cpu
    ram = [int](100 - 100 * $os.FreePhysicalMemory / $os.TotalVisibleMemorySize)
    busy = [int][math]::Min(100, $dk.PercentDiskTime); lat = [int]($dk.AvgDisksecPerRead * 1000); q = [math]::Round($dk.CurrentDiskQueueLength, 1)
    hf = [int]$mem.PageReadsPersec; cfree = [math]::Round(100 * $c.FreeSpace / $c.Size, 1); cfreeGB = [math]::Round($c.FreeSpace / 1GB, 1)
    top = $top; ramTop = @($ramTop); ioTop = @($ioTop); net = [int]($net.Sum / 1KB); freq = $freq; temp = (PD-Temp)
    user = (PD-LoggedOnUser)
  }
}
function PD-LoggedOnUser { try { $u = (Get-CimInstance Win32_ComputerSystem).UserName; if ($u) { ($u -split '\\')[-1] } else { '' } } catch { '' } }

# temperature: LibreHardwareMonitor (downloaded once, kept in ThawSpace or re-downloaded), else ACPI thermal zone
$script:Lhm = $null
# 1.57 (user, 05-Nov-2026: "build CPU temperature, fan and 12 V in" - option 1 approved): the old reader (LibreHardwareMonitor 0.9.4) used the WinRing0 driver, which
# Windows Defender blocks ("R0powershell ... contains a virus or potentially unwanted software") - so no PC showed a temperature. Now: PawnIO (signed by namazso.eu, the
# driver the newest LibreHardwareMonitor uses; tested on the Windows runner: silent install OK, Defender 0 detections) + LibreHardwareMonitor 0.9.6 (.NET Framework edition).
# Both addresses are data (lab/cfg pawnUrl / lhmUrl). A Frozen PC installs PawnIO only while Thawed (it would be lost at the restart). Tried again every 6 hours.
function PD-PawnIO {
  $k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\PawnIO'
  if ((Get-ItemProperty $k -ErrorAction SilentlyContinue).DisplayVersion) { return $true }
  if ($PD.Test) { return $false }
  if ((PD-DeepFreeze).state -eq 'frozen') { $script:PawnNote = 'Frozen - the temperature driver installs while Thawed'; return $false }
  $c = PD-Cfg; $u = if ($c -and $c.pawnUrl) { [string]$c.pawnUrl } else { 'https://github.com/namazso/PawnIO.Setup/releases/download/2.2.0/PawnIO_setup.exe' }
  $f = Join-Path $PD.Root 'dl\PawnIO_setup.exe'
  try { New-Item -ItemType Directory -Force (Join-Path $PD.Root 'dl') | Out-Null
    if (!(Test-Path $f)) { Invoke-WebRequest -UseBasicParsing $u -OutFile $f -TimeoutSec 180 }
    $sg = Get-AuthenticodeSignature $f
    if ($sg.Status -ne 'Valid' -or [string]$sg.SignerCertificate.Subject -notmatch 'CN=namazso\.eu') { $script:PawnNote = 'driver refused: signature ' + $sg.Status; PD-Log ('PawnIO refused: ' + $sg.Status + ' ' + $sg.SignerCertificate.Subject); return $false }
    $p = Start-Process $f -ArgumentList '-install -silent' -PassThru -WindowStyle Hidden
    if (!$p.WaitForExit(120000)) { try { $p.Kill() } catch {}; $script:PawnNote = 'driver install timed out'; return $false }
    $ok = [bool](Get-ItemProperty $k -ErrorAction SilentlyContinue).DisplayVersion; PD-Log ('PawnIO install exit ' + $p.ExitCode + ', installed ' + $ok)
    if ($ok) { PD-Event 'install' 'T' 'Temperature driver PawnIO (signed) installed - CPU temperature, fans and 12 V are read from now on' | Out-Null } else { $bn = [Environment]::OSVersion.Version.Build; $script:PawnNote = $(if ($p.ExitCode -eq 50 -or $bn -lt 17763) { 'this Windows (build ' + $bn + ') is too old for the temperature driver - update Windows 10 to 22H2' } else { 'driver install failed (exit ' + $p.ExitCode + ')' }) }   # 1.69 (user, 05-Nov-2026: GUJJARHOME "driver install failed" = exit 50, not supported, Windows 10 build 10240)
    return $ok } catch { $script:PawnNote = 'driver download failed: ' + $_.Exception.Message; PD-Log ('PawnIO: ' + $_.Exception.Message); return $false }
}
function PD-Temp {
  if ($script:Lhm -eq $false -and $script:LhmAt -and ((Get-Date) - $script:LhmAt).TotalHours -ge 6) { $script:Lhm = $null }
  try {
    if ($null -eq $script:Lhm) { $script:Lhm = $false; $script:LhmAt = Get-Date
      if (!(PD-PawnIO)) { throw 'no PawnIO' }
      $dir = Join-Path $PD.Root 'dl\lhm096'; $dll = Join-Path $dir 'LibreHardwareMonitorLib.dll'
      if (!(Test-Path $dll)) {
        $c = PD-Cfg; $u = if ($c -and $c.lhmUrl) { [string]$c.lhmUrl } else { 'https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases/download/v0.9.6/LibreHardwareMonitor.zip' }
        $z = Join-Path $PD.Root 'dl\lhm096.zip'; Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile $z -TimeoutSec 180
        New-Item -ItemType Directory -Force $dir | Out-Null; Expand-Archive $z $dir -Force
        $in = Get-ChildItem $dir -Recurse -Filter LibreHardwareMonitorLib.dll | Select-Object -First 1; if ($in -and $in.DirectoryName -ne $dir) { Copy-Item "$($in.DirectoryName)\*" $dir -Recurse -Force } }
      Add-Type -Path $dll
      $comp = New-Object LibreHardwareMonitor.Hardware.Computer; $comp.IsCpuEnabled = $true; $comp.IsMotherboardEnabled = $true; $comp.IsStorageEnabled = $true; $comp.Open()
      $script:Lhm = $comp; $script:PawnNote = ''
    }
    if ($script:Lhm) {
      $r = @{ cpu = $null; disk = $null; fans = @(); volt = @(); v12 = $null }
      foreach ($h in $script:Lhm.Hardware) { $h.Update(); foreach ($sh in $h.SubHardware) { $sh.Update() }
        foreach ($s in @($h.Sensors) + @($h.SubHardware | ForEach-Object { $_.Sensors })) {
          if ($null -eq $s.Value) { continue }
          if ($s.SensorType -eq 'Temperature' -and $h.HardwareType -eq 'Cpu' -and ($s.Name -match 'Package|Tctl|Core Max|Average')) { $r.cpu = [math]::Max([double]$r.cpu, [math]::Round($s.Value)) }
          elseif ($s.SensorType -eq 'Temperature' -and $h.HardwareType -eq 'Storage') { $r.disk = [math]::Max([double]$r.disk, [math]::Round($s.Value)) }
          elseif ($s.SensorType -eq 'Fan') { $r.fans += [int]$s.Value }
          elseif ($s.SensorType -eq 'Voltage' -and $s.Name -match '12V|5V|3\.3V|Vcore|CPU') { $r.volt += ($s.Name + ' ' + [math]::Round($s.Value, 2)) }
          if ($s.SensorType -eq 'Voltage' -and $s.Name -match '12' -and $s.Value -gt 9 -and $s.Value -lt 15) { $r.v12 = [math]::Round($s.Value, 2) }
        } }
      return $r
    }
  } catch { $script:Lhm = $false; $em = [string]$_.Exception.Message; if ($_.Exception.InnerException) { $em += ' ' + $_.Exception.InnerException.Message }
    # 1.59: say WHY in the tray (GUJJARHOME: Windows 10 build 10240 has .NET 4.6 - the reader needs 4.7.2: "Could not load type 'System.ValueTuple'")
    if (!$script:PawnNote -or $em -notmatch 'no PawnIO') { $script:PawnNote = $(if ($em -match 'ValueTuple|System\.Runtime') { 'needs a newer Windows (.NET 4.7.2) - update Windows 10' } elseif ($em -match 'no PawnIO') { [string]$script:PawnNote } else { 'reader error: ' + $em.Substring(0, [math]::Min(80, $em.Length)) }) } }
  try { $z = Get-CimInstance -Namespace root/wmi MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object -First 1; return @{ cpu = [math]::Round($z.CurrentTemperature / 10 - 273.15) } } catch {}
  $null
}

# ---------- Windows events (6: deepest checks) - watched every minute, uploaded as they happen ----------
$PD_EVENTS = @(
  @{ L = 'System'; P = 'Microsoft-Windows-Kernel-Power'; I = 41; k = 'kp41'; icon = '⚡'; txt = 'Switched off without shutting down (Kernel-Power 41)' },
  @{ L = 'System'; P = 'EventLog'; I = 6008; k = 'unexpected'; icon = '⚡'; txt = 'Previous shutdown was unexpected' },
  @{ L = 'System'; P = 'Microsoft-Windows-WER-SystemErrorReporting'; I = 1001; k = 'bsod'; icon = '💙'; txt = 'Blue screen (BugCheck)' },
  @{ L = 'System'; P = 'Microsoft-Windows-WHEA-Logger'; I = 17,18,19,47; k = 'whea'; icon = '🧠'; txt = 'Hardware error (WHEA)' },
  @{ L = 'System'; P = 'disk'; I = 7,51,153; k = 'disk'; icon = '💾'; txt = 'Disk error' },
  @{ L = 'System'; P = 'Ntfs','Microsoft-Windows-Ntfs'; I = 55; k = 'ntfs'; icon = '💾'; txt = 'NTFS file system damaged' },
  @{ L = 'System'; P = 'storport','stornvme','iaStorA','iaStorAC'; I = 129,153; k = 'storport'; icon = '💾'; txt = 'Storage driver reset' },
  @{ L = 'System'; P = 'Service Control Manager'; I = 7000,7001,7009,7011,7022,7023,7024,7026,7031,7034,7043; k = 'scm'; icon = '⚙️'; txt = 'Service failed' },
  @{ L = 'System'; P = 'Microsoft-Windows-GroupPolicy'; I = 1129; k = 'gp'; icon = '🌐'; txt = 'Group Policy: no network to the server' },
  @{ L = 'Application'; P = 'Microsoft-Windows-User Profiles Service','Microsoft-Windows-User Profile Service'; I = 1511,1515; k = 'profile'; icon = '👤'; txt = 'Temporary user profile' },
  @{ L = 'System'; P = 'Microsoft-Windows-Resource-Exhaustion-Detector'; I = 2004; k = 'lowmem'; icon = '🧠'; txt = 'Windows ran out of memory' },
  @{ L = 'Application'; P = 'Application Hang'; I = 1002; k = 'hang'; icon = '⏳'; txt = 'Program hung' },
  @{ L = 'Application'; P = 'Application Error'; I = 1000; k = 'apperr'; icon = '💥'; txt = 'Program crashed' },
  @{ L = 'Application'; P = '.NET Runtime'; I = 1026; k = 'dotnet'; icon = '💥'; txt = '.NET program crashed' },
  @{ L = 'System'; P = 'Display'; I = 4101; k = 'display'; icon = '🖥️'; txt = 'Display driver stopped and recovered' },
  @{ L = 'System'; P = 'Microsoft-Windows-Kernel-Processor-Power'; I = 37; k = 'throttle'; icon = '🌡️'; txt = 'CPU slowed down by the firmware (heat / power)' },
  @{ L = 'System'; P = 'Microsoft-Windows-WindowsUpdateClient'; I = 20; k = 'updfail'; icon = '🔄'; txt = 'Windows update failed' },
  @{ L = 'System'; P = 'Microsoft-Windows-WindowsUpdateClient'; I = 19,43,44; k = 'upd'; icon = '🔄'; txt = 'Windows update' },
  @{ L = 'Application'; P = 'MsiInstaller'; I = 11707,11724,1033,1034; k = 'install'; icon = '📦'; txt = 'Program installed / removed' },
  @{ L = 'System'; P = 'Tcpip'; I = 4199; k = 'ipconflict'; icon = '🌐'; txt = 'IP address conflict' },
  @{ L = 'System'; P = 'Microsoft-Windows-Kernel-General'; I = 1; k = 'clock'; icon = '🕐'; txt = 'Clock changed' },
  @{ L = 'Application'; P = 'Microsoft-Windows-Wininit','Wininit'; I = 1001; k = 'chkdsk'; icon = '💽'; txt = 'Check disk result' },
  @{ L = 'System'; P = 'Microsoft-Windows-MemoryDiagnostics-Results'; I = 1101,1201,1102,1202; k = 'mdiag'; icon = '🧠'; txt = 'Memory test result' },
  @{ L = 'Microsoft-Windows-PrintService/Admin'; P = $null; I = $null; k = 'print'; icon = '🖨️'; txt = 'Printer error' },
  @{ L = 'Microsoft-Windows-SmbClient/Connectivity'; P = $null; I = 30803,30804,30805,30806,30807,30808,30809,30810,30811,30812,30813,30814; k = 'smb'; icon = '📁'; txt = 'Shared folder / printer connection problem' },
  @{ L = 'Microsoft-Windows-Diagnostics-Performance/Operational'; P = $null; I = 100,101,102,103,104,105,106,107,108,109,110,200,201,202,203; k = 'perf'; icon = '🐢'; txt = 'Slow startup / shutdown' }
)
# 1.86 (user, 01-Dec-2026: NUTANANEW was called "RAM error" for ONE corrected "PCI Express Root Port" error): a WHEA event is a RAM error only
# when the part is memory (or id 47 = corrected memory error). mem = memory, fatal = not corrected (id 18), bus = corrected, other part (PCIe ...)
# 1.91: a service-start failure of another program (leftover Office licence service, Oracle, updaters ...) or a harmless boot driver ("dam") is not
# damaged Windows. The name list is data: lab/cfg scmOther (regex words), else this default.
function PD-ScmOther([string]$Msg) {
  # 1.131 (18-Dec-2026, NUTANA1 Win7 "Windows damaged" from 4506x "WMI Performance Adapter terminated" - PC Doctor's own performance reads, harmless;
  # Win7's "failed to load: cdrom" boot driver too): these always count as other, also when the Console's list (lab/cfg scmOther) is set
  $base = @('WMI Performance Adapter', 'wmiApSrv', 'failed to load:\s+cdrom\s*$')
  $c = PD-Cfg; $w = $base + $(if ($c -and $c.scmOther) { @($c.scmOther) } else { @('Office Software Protection', 'osppsvc', 'ClickToRun', 'Oracle', 'MySQL', 'SQL Server', 'MSSQL', 'Edge Update', 'edgeupdate', 'Google Update', 'gupdate', 'Adobe', 'TeamViewer', 'AnyDesk', 'Mesh Agent', 'VMware', 'VirtualBox', 'Intel\(R\)', 'Realtek', 'NVIDIA', 'AMD ', 'driver\(s\) did not load') })
  foreach ($x in $w) { if ($Msg -match $x) { return $true } }; $false
}
function PD-WheaKind([int]$Id, [string]$Msg) {
  $comp = ''; if ($Msg -match 'Component:\s*([^\r\n]+)') { $comp = $Matches[1].Trim() }
  if ($Id -eq 47 -or $comp -match 'Memory') { return @{ k = 'mem'; comp = $comp; txt = 'Memory error (WHEA)' + $(if ($comp) { ' - ' + $comp } else { '' }) } }
  if ($Id -eq 18 -or $Msg -match 'fatal hardware error') { return @{ k = 'fatal'; comp = $comp; txt = 'Hardware error, not corrected (WHEA)' + $(if ($comp) { ' - ' + $comp } else { '' }) } }
  @{ k = 'bus'; comp = $comp; txt = 'Corrected hardware error' + $(if ($comp) { ' - ' + $comp } else { '' }) + ' (not RAM)' }
}
function PD-ReadEvents([datetime]$Since, [int]$Max = 60) {
  $out = @()
  foreach ($d in $PD_EVENTS) {
    $f = @{ LogName = $d.L; StartTime = $Since }
    if ($d.P) { $f.ProviderName = $d.P }; if ($d.I) { $f.Id = $d.I }
    # 1.4: "The parameter is incorrect" (an EventLogException) is not stopped by -ErrorAction - read each source on its own; with 2
    # provider names try them one by one; a source that still fails is logged and skipped, the others go on
    $evs = @(); try { $evs = @(Get-WinEvent -FilterHashtable $f -MaxEvents $Max -ErrorAction Stop) } catch {
      if ($_.Exception.Message -notmatch 'No events were found') {
        if (@($d.P).Count -gt 1) { foreach ($p1 in @($d.P)) { $f.ProviderName = $p1; try { $evs += @(Get-WinEvent -FilterHashtable $f -MaxEvents $Max -ErrorAction Stop) } catch {} } }
        else { try { PD-Log ('events ' + $d.L + ' ' + $d.k + ': ' + $_.Exception.Message) } catch {} } } }
    if ($d.L -like '*PrintService/Admin') { $evs = @($evs | Where-Object { $_.Level -le 3 }) }
    foreach ($e in $evs) {
      $msg = ''; try { $msg = ($e.Message -split "`n")[0..2] -join ' ' } catch {}
      $x = @{ t = [int64](([datetimeoffset]$e.TimeCreated).ToUnixTimeMilliseconds()); k = $d.k; icon = $d.icon; txt = $d.txt; id = $e.Id; src = $e.ProviderName; msg = $msg.Substring(0, [math]::Min(300, $msg.Length)) }
      if ($d.k -eq 'kp41') { try { $x.code = '0x{0:X}' -f [int64]$e.Properties[0].Value; $x.nobsod = ([int64]$e.Properties[0].Value -eq 0) } catch {} }
      if ($d.k -eq 'bsod') { if ($msg -match '0x([0-9a-fA-F]+)') { $x.code = '0x' + ([Convert]::ToInt64($Matches[1], 16)).ToString('X') } }
      if ($d.k -in 'hang','apperr') { try { $x.prog = [string]$e.Properties[0].Value } catch {} }
      if ($d.k -eq 'perf' -and $e.Id -eq 100) { try { $x.bootMs = [int64]$e.Properties[5].Value; $x.txt = 'Startup took ' + [math]::Round($x.bootMs / 1000) + ' s' } catch {} }
      if ($d.k -eq 'perf' -and $e.Id -in 101,102,103,106,109) { try { $x.prog = [string]$e.Properties[2].Value; $x.ms = [int64]$e.Properties[5].Value } catch {} }
      if ($d.k -eq 'whea') { $wk = PD-WheaKind $e.Id ([string]$e.Message); $x.wk = $wk.k; $x.comp = $wk.comp; $x.txt = $wk.txt }
      if ($d.k -eq 'throttle') { try { $x.pct = [int]$e.Properties[2].Value } catch {} }
      if ($d.k -eq 'clock') { try { $old = [datetime]$e.Properties[1].Value; $new = [datetime]$e.Properties[0].Value; $x.jump = [int]($new - $old).TotalMinutes } catch {} }
      $out += $x
    }
  }
  $out | Sort-Object { $_.t }
}

# ---------- SMART (full) - storage reliability counters + raw attributes where Windows gives them ----------
function PD-Smart {
  # 1.4 (04-Nov-2026, first real PC): a plugged-in pendrive came first as "the disk" - USB / SD / virtual disks are left out, and the
  # Windows (system) disk is always first, so a pendrive never looks like a "disk replaced"
  $out = @(); $sysN = ''
  try { $sysN = [string](Get-Partition -DriveLetter ($env:SystemDrive.TrimEnd(':')) -ErrorAction Stop).DiskNumber } catch {}
  $skip = @('USB', 'SD', 'MMC', 'Virtual', 'File Backed Virtual')
  foreach ($pd in @(Get-PhysicalDisk -ErrorAction SilentlyContinue | Where-Object { $skip -notcontains [string]$_.BusType } |
                    Sort-Object { if ([string]$_.DeviceId -eq $sysN) { 0 } else { 1 } }, { [int]$_.DeviceId })) {
    $rc = $pd | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue
    $o = @{ model = $pd.FriendlyName; serial = ([string]$pd.SerialNumber).Trim(); media = [string]$pd.MediaType; bus = [string]$pd.BusType; sizeGB = [math]::Round($pd.Size / 1GB);
            health = [string]$pd.HealthStatus; op = [string]($pd.OperationalStatus -join ',');
            hours = $rc.PowerOnHours; temp = $rc.Temperature; tempMax = $rc.TemperatureMax; wear = $rc.Wear; readErr = $rc.ReadErrorsTotal; writeErr = $rc.WriteErrorsTotal;
            readLatMax = $rc.ReadLatencyMax; starts = $rc.StartStopCycleCount; realloc = $null; pending = $null; uncorr = $null; crc = $null; predict = $false;
            n = [string]$pd.DeviceId; sys = ([string]$pd.DeviceId -eq $sysN) }
    $out += $o
  }
  # 1.104 (Windows 7: no Get-PhysicalDisk): the disks from Win32_DiskDrive (no USB / card readers), the Windows disk first
  if (!$out.Count) { foreach ($dd in @(Get-CimInstance Win32_DiskDrive -ErrorAction SilentlyContinue | Where-Object { [string]$_.InterfaceType -ne 'USB' -and [string]$_.MediaType -like 'Fixed*' } | Sort-Object { if ([string]$_.Index -eq $sysN -or (!$sysN -and $_.Index -eq 0)) { 0 } else { 1 } }, Index)) {
      $out += @{ model = ([string]$dd.Model).Trim(); serial = ([string]$dd.SerialNumber).Trim(); media = $(if ($dd.Model -match 'SSD|Solid') { 'SSD' } else { '' }); bus = [string]$dd.InterfaceType; sizeGB = [math]::Round([double]$dd.Size / 1GB)
        health = $(if ([string]$dd.Status -eq 'OK') { 'Healthy' } else { [string]$dd.Status }); op = [string]$dd.Status; hours = $null; temp = $null; tempMax = $null; wear = $null; readErr = $null; writeErr = $null
        readLatMax = $null; starts = $null; realloc = $null; pending = $null; uncorr = $null; crc = $null; predict = $false; n = [string]$dd.Index; sys = ([string]$dd.Index -eq $sysN -or (!$sysN -and $dd.Index -eq 0)) } } }
  # raw ATA attributes (5 reallocated, 197 pending, 198 uncorrectable, 199 CRC) + predicted failure
  try {
    $fail = @(Get-CimInstance -Namespace root/wmi MSStorageDriver_FailurePredictStatus -ErrorAction Stop)
    $data = @(Get-CimInstance -Namespace root/wmi MSStorageDriver_FailurePredictData -ErrorAction Stop)
    $ddAll = @(Get-CimInstance Win32_DiskDrive -ErrorAction SilentlyContinue)
    for ($i = 0; $i -lt $data.Count; $i++) {
      $b = $data[$i].VendorSpecific; $a = @{}
      for ($j = 2; $j -lt $b.Length - 11; $j += 12) { if ($b[$j]) { $a[[int]$b[$j]] = [int64]$b[$j + 5] + 256 * [int64]$b[$j + 6] + 65536 * [int64]$b[$j + 7] } }
      # match the raw SMART row to its disk by the device path (InstanceName = PNPDeviceID + _0), not by position
      $pn = ([string]$data[$i].InstanceName) -replace '_\d+$', ''; $dd = @($ddAll | Where-Object { [string]$_.PNPDeviceID -eq $pn }) | Select-Object -First 1
      $o = if ($dd) { $out | Where-Object { $_.n -eq [string]$dd.Index } | Select-Object -First 1 } elseif ($out.Count -eq 1 -and $data.Count -eq 1) { $out[0] } else { $null }
      if ($o) { $o.realloc = $a[5]; $o.pending = $a[197]; $o.uncorr = $a[198]; $o.crc = $a[199]; if (!$o.hours) { $o.hours = $a[9] }
        $f = @($fail | Where-Object { [string]$_.InstanceName -eq [string]$data[$i].InstanceName }) | Select-Object -First 1; if ($f) { $o.predict = [bool]$f.PredictFailure } }
    }
  } catch {}
  $out
}

# ---------- daily inventory (6) ----------
function PD-Inventory {
  $cs = Get-CimInstance Win32_ComputerSystem; $os = Get-CimInstance Win32_OperatingSystem; $bios = Get-CimInstance Win32_BIOS; $bb = Get-CimInstance Win32_BaseBoard
  $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
  $ram = @(Get-CimInstance Win32_PhysicalMemory | ForEach-Object { @{ gb = [math]::Round($_.Capacity / 1GB); mhz = $_.ConfiguredClockSpeed; maker = ([string]$_.Manufacturer).Trim(); part = ([string]$_.PartNumber).Trim(); serial = ([string]$_.SerialNumber).Trim(); slot = $_.DeviceLocator } })
  $mis = (@($ram | ForEach-Object { "$($_.gb)/$($_.mhz)" } | Select-Object -Unique)).Count -gt 1
  $sb = $null; try { $sb = Confirm-SecureBootUEFI -ErrorAction Stop } catch {}
  $tpm = $null; try { $t = Get-Tpm -ErrorAction Stop; $tpm = @{ present = $t.TpmPresent; ready = $t.TpmReady } } catch {}
  $cv = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
  $drv = @(Get-CimInstance Win32_PnPSignedDriver | Where-Object { $_.DeviceName -and $_.DriverProviderName -ne 'Microsoft' } | ForEach-Object { @{ dev = $_.DeviceName; ver = $_.DriverVersion; date = ([string]$_.DriverDate).Substring(0, [math]::Min(8, ([string]$_.DriverDate).Length)); by = $_.DriverProviderName; signed = $_.IsSigned; inf = $_.InfName } } | Select-Object -First 150)
  $sw = @()
  foreach ($k in 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*') {
    $sw += @(Get-ItemProperty $k -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -and !$_.SystemComponent } | ForEach-Object { @{ n = $_.DisplayName; v = [string]$_.DisplayVersion; d = [string]$_.InstallDate; by = [string]$_.Publisher } })
  }
  $start = @(Get-CimInstance Win32_StartupCommand | ForEach-Object { @{ n = $_.Name; cmd = ([string]$_.Command).Substring(0, [math]::Min(160, ([string]$_.Command).Length)); where = $_.Location } })
  $svcBad = @(Get-CimInstance Win32_Service -Filter "StartMode='Auto' AND State<>'Running'" | Where-Object { $_.Name -notmatch 'gupdate|edgeupdate|sppsvc|RemoteRegistry|MapsBroker|wuauserv|TrustedInstaller|BITS|Wbio|GoogleUpdater|DoSvc|UsoSvc|WaaSMedic|sedsvc' } | ForEach-Object { $_.DisplayName })
  $tasks = @(Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object { $_.TaskPath -notlike '\Microsoft\*' -and $_.State -ne 'Disabled' } | ForEach-Object { $_.TaskPath + $_.TaskName } | Select-Object -First 60)
  $def = $null; try { $m = Get-MpComputerStatus -ErrorAction Stop; $def = @{ on = $m.AntivirusEnabled; rt = $m.RealTimeProtectionEnabled; sig = $m.AntivirusSignatureLastUpdated.ToString('s'); quick = ([string]$m.QuickScanEndTime); full = ([string]$m.FullScanEndTime); threats = @(Get-MpThreatDetection -ErrorAction SilentlyContinue).Count } } catch {}
  $prn = @(Get-Printer -ErrorAction SilentlyContinue | ForEach-Object { $p = $_; $port = Get-PrinterPort -Name $p.PortName -ErrorAction SilentlyContinue
    @{ n = $p.Name; drv = $p.DriverName; port = $p.PortName; ip = [string]$port.PrinterHostAddress; type = $(if ($p.Type -eq 'Connection') { 'shared from ' + $p.ComputerName } elseif ($p.PortName -match '^USB') { 'USB' } elseif ($port.PrinterHostAddress) { 'network' } else { [string]$p.PortName }); shared = $p.Shared; share = $p.ShareName; st = [string]$p.PrinterStatus; def = $false; jobs = @(Get-PrintJob -PrinterName $p.Name -ErrorAction SilentlyContinue).Count } })
  try { $dp = (Get-CimInstance Win32_Printer -Filter 'Default=True' | Select-Object -First 1).Name; foreach ($p in $prn) { if ($p.n -eq $dp) { $p.def = $true } } } catch {}
  $net = @(Get-NetAdapter -Physical -ErrorAction SilentlyContinue | Where-Object Status -eq 'Up' | ForEach-Object { $ip = Get-NetIPConfiguration -InterfaceIndex $_.ifIndex -ErrorAction SilentlyContinue
    @{ n = $_.Name; desc = $_.InterfaceDescription; speed = [string]$_.LinkSpeed; mac = $_.MacAddress; ip = [string]($ip.IPv4Address.IPAddress | Select-Object -First 1); gw = [string]($ip.IPv4DefaultGateway.NextHop | Select-Object -First 1); dns = @($ip.DNSServer.ServerAddresses | Where-Object { $_ -match '\.' }); prof = [string](Get-NetConnectionProfile -InterfaceIndex $_.ifIndex -ErrorAction SilentlyContinue).NetworkCategory } })
  $vols = @(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object { @{ d = $_.DeviceID; label = $_.VolumeName; gb = [math]::Round($_.Size / 1GB); freeGB = [math]::Round($_.FreeSpace / 1GB, 1); fs = $_.FileSystem } })
  $df = PD-DeepFreeze
  $bat = $null
  if ((Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue)) { try { $x = "$env:TEMP\pd_bat.xml"; powercfg /batteryreport /xml /output $x | Out-Null; [xml]$b = Get-Content $x; $bt = $b.BatteryReport.Batteries.Battery | Select-Object -First 1
      $bat = @{ design = [int]$bt.DesignCapacity; full = [int]$bt.FullChargeCapacity; health = [math]::Round(100 * [int]$bt.FullChargeCapacity / [math]::Max(1, [int]$bt.DesignCapacity)); cycles = [int]$bt.CycleCount }; Remove-Item $x -Force } catch {} }
  @{
    t = (PD-NowMs); name = $env:COMPUTERNAME; model = ($cs.Manufacturer + ' ' + $cs.Model).Trim(); user = (PD-LoggedOnUser); domain = $cs.Domain
    cpu = @{ n = ([string]$cpu.Name).Trim(); cores = $cpu.NumberOfCores; threads = $cpu.NumberOfLogicalProcessors; mhz = $cpu.MaxClockSpeed }
    ramGB = [math]::Round($cs.TotalPhysicalMemory / 1GB); ram = $ram; ramMismatch = $mis; ramSlots = (Get-CimInstance Win32_PhysicalMemoryArray | Measure-Object -Property MemoryDevices -Sum).Sum
    disks = @(PD-Smart); vols = $vols
    board = @{ maker = $bb.Manufacturer; model = $bb.Product }; bios = @{ ver = $bios.SMBIOSBIOSVersion; date = ([string]$bios.ReleaseDate); maker = $bios.Manufacturer }
    secureBoot = $sb; tpm = $tpm
    win = @{ name = $cv.ProductName -replace 'Windows 10','Windows 1x'; disp = $cv.DisplayVersion; build = ([string]$cv.CurrentBuild + '.' + [string]$cv.UBR); inst = [string]$cv.InstallDate; edition = $cv.EditionID; boot = $os.LastBootUpTime.ToString('s') }
    drivers = $drv; unsigned = @($drv | Where-Object { !$_.signed } | ForEach-Object { $_.dev }); software = @($sw | Sort-Object { $_.n } -Unique | Select-Object -First 400)
    startup = $start; svcStopped = $svcBad; tasks = $tasks; defender = $def; printers = $prn; net = $net
    df = $df; drives = (PD-DriveMap); spy = [bool](Get-Service -Name '*ClassroomSpy*','CSAgent*' -ErrorAction SilentlyContinue); battery = $bat
    mesh = (PD-MeshNode)
  }
}
# 1.47 (user, 05-Nov-2026: B1 "MeshCentral agent already installed" but no remote id): the agent's registry key is named after its service
# ("Mesh Agent", older "MeshAgent2", 32-bit WOW6432Node) - look in every key under Open Source for NodeId
function PD-MeshNode {
  foreach ($root in 'HKLM:\SOFTWARE\Open Source', 'HKLM:\SOFTWARE\WOW6432Node\Open Source') {
    foreach ($k in @(Get-ChildItem $root -ErrorAction SilentlyContinue)) {
      try { $v = (Get-ItemProperty $k.PSPath -ErrorAction Stop).NodeId; if ($v) { return ([string]$v).Trim() } } catch {} } }
  ''
}
# where Windows, Android Studio, SDK, emulators, Gradle and student projects are, and how big (6: drive map; 7: Android clean)
function PD-DirGB([string]$p) { try { if (Test-Path $p) { [math]::Round(((Get-ChildItem $p -Recurse -Force -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum) / 1GB, 2) } else { $null } } catch { $null } }
function PD-UserDirs { @(Get-ChildItem 'C:\Users' -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -notin 'Public','Default','Default User','All Users' }) }
function PD-DriveMap {
  $m = @{ windows = $env:SystemDrive; studio = @(); sdk = @(); avd = @(); gradle = @(); projects = @() }
  foreach ($s in @(Get-ChildItem 'C:\Program Files\Android','D:\Program Files\Android' -Directory -ErrorAction SilentlyContinue)) { $m.studio += @{ p = $s.FullName } }
  foreach ($u in PD-UserDirs) {
    $h = $u.FullName
    foreach ($x in @(@('sdk', "$h\AppData\Local\Android\Sdk"), @('avd', "$h\.android\avd"), @('gradle', "$h\.gradle"), @('projects', "$h\AndroidStudioProjects"))) {
      if (Test-Path $x[1]) { $m[$x[0]] += @{ p = $x[1]; gb = (PD-DirGB $x[1]) } } }
  }
  $m
}

# ---------- startup (6): power on -> desktop, slowest drivers / services / apps, "stuck at startup" ----------
function PD-Startup {
  $ev = @(Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Diagnostics-Performance/Operational'; Id = 100,101,102,103,106,109 } -MaxEvents 80 -ErrorAction SilentlyContinue)
  $last = $ev | Where-Object Id -eq 100 | Select-Object -First 1
  $r = @{ sec = $null; top = @(); at = $null; stuck = '' }
  if ($last) { try { $r.sec = [math]::Round([int64]$last.Properties[5].Value / 1000); $r.at = $last.TimeCreated.ToString('s'); $r.mainMs = [int64]$last.Properties[6].Value; $r.postMs = [int64]$last.Properties[48].Value } catch {} }
  $r.top = @($ev | Where-Object { $_.Id -ne 100 -and (!$last -or $_.TimeCreated -ge $last.TimeCreated.AddMinutes(-15)) } | ForEach-Object {
    $kind = @{ 101 = 'app'; 102 = 'driver'; 103 = 'service'; 106 = 'background'; 109 = 'device' }[$_.Id]
    @{ n = [string]$_.Properties[2].Value; what = $kind; ms = [int64]$_.Properties[5].Value } } | Sort-Object { -$_.ms } | Select-Object -First 8)
  # BIOS / POST time + the time since boot for the agent itself (before login) tells "stuck before Windows" vs "stuck at login"
  try { $fw = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power' -ErrorAction Stop).FwPOSTTime; if ($fw) { $r.biosSec = [math]::Round($fw / 1000, 1) } } catch {}
  if ($r.sec -and $r.top.Count) { $r.stuck = 'Slowest: ' + (($r.top | Select-Object -First 3 | ForEach-Object { $_.n + ' ' + [math]::Round($_.ms / 1000, 1) + ' s' }) -join ', ') }
  $r
}

# ---------- BSOD (6): code + guilty driver (cdb !analyze, downloaded once), plain words from lab/cfg/bsod ----------
function PD-Bsod([int]$Days = 30) {
  $c = PD-Cfg; $list = @()
  $ev = @(Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-WER-SystemErrorReporting'; Id = 1001; StartTime = (Get-Date).AddDays(-$Days) } -ErrorAction SilentlyContinue)
  foreach ($e in $ev) {
    $code = ''; if ($e.Message -match '0x([0-9a-fA-F]{8,16})') { $code = '0x' + ([Convert]::ToInt64($Matches[1], 16)).ToString('X') }
    $w = $null; if ($c -and $c.bsod -and $code) { $w = $c.bsod.$code }
    $list += @{ t = [int64](([datetimeoffset]$e.TimeCreated).ToUnixTimeMilliseconds()); code = $code; words = $(if ($w) { $w.w } else { 'Blue screen ' + $code }); vk = $(if ($w) { $w.vk } else { 'unknown' }); lv = $(if ($w) { $w.lv } else { 'orange' }) }
  }
  $dumps = @(Get-ChildItem "$env:SystemRoot\Minidump\*.dmp","$env:SystemRoot\LiveKernelReports\*\*.dmp" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 5)
  $df = PD-DeepFreeze
  $r = @{ list = $list; n7 = @($list | Where-Object { $_.t -gt (PD-NowMs) - 7 * 86400000 }).Count; dumps = @($dumps | ForEach-Object { @{ f = $_.Name; t = $_.LastWriteTime.ToString('s'); kb = [math]::Round($_.Length / 1KB) } }); note = '' }
  if (!$dumps.Count -and $list.Count -and $df.state -eq 'frozen') { $r.note = 'Minidump folder is empty - Deep Freeze wiped the crash files at restart. The code above comes from the event saved in DB5.' }
  if ($dumps.Count) { $an = PD-Analyze $dumps[0].FullName; if ($an) { $r.driver = $an.driver; $r.analyze = $an.text } }
  $r
}
function PD-Analyze([string]$dmp) {
  try {
    $cdb = Get-ChildItem "$env:ProgramFiles*\Windows Kits\10\Debuggers\x64\cdb.exe","$(PD-ThawPath)\cdb\cdb.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$cdb) { return $null }   # Debugging Tools: installed by the "Install crash reader" fix (winsdksetup /features OptionId.WindowsDesktopDebuggers)
    $o = & $cdb.FullName -z $dmp -c '!analyze -v; q' -y 'srv*C:\ProgramData\DavanPCDoctor\dl\sym*https://msdl.microsoft.com/download/symbols' 2>$null | Out-String
    $drv = ''; if ($o -match 'IMAGE_NAME:\s+(\S+)') { $drv = $Matches[1] } elseif ($o -match 'MODULE_NAME:\s+(\S+)') { $drv = $Matches[1] }
    @{ driver = $drv; text = ($o -split "`n" | Where-Object { $_ -match 'BUGCHECK_CODE|BUGCHECK_STR|IMAGE_NAME|MODULE_NAME|PROCESS_NAME|FAILURE_BUCKET_ID|DEFAULT_BUCKET_ID' }) -join "`n" }
  } catch { $null }
}

# ---------- network (deep): gateway / internet / DNS times, SMB 24H2, firewall, RPC printing ----------
function PD-NetCheck {
  $gw = (Get-NetIPConfiguration -ErrorAction SilentlyContinue | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1).IPv4DefaultGateway.NextHop
  $png = { param($h) try { $p = New-Object Net.NetworkInformation.Ping; $ok = 0; $ms = 0; 1..4 | ForEach-Object { $x = $p.Send($h, 1000); if ($x.Status -eq 'Success') { $ok++; $ms += $x.RoundtripTime } }; @{ ms = $(if ($ok) { [int]($ms / $ok) } else { -1 }); loss = (4 - $ok) * 25 } } catch { @{ ms = -1; loss = 100 } } }
  $g = & $png $gw; $i = & $png '8.8.8.8'
  $dns = -1; try { $sw = [Diagnostics.Stopwatch]::StartNew(); [Net.Dns]::GetHostAddresses('www.google.com') | Out-Null; $dns = [int]$sw.ElapsedMilliseconds } catch {}
  $smb = $null; try { $s = Get-SmbClientConfiguration -ErrorAction Stop; $smb = @{ signReq = $s.RequireSecuritySignature; guest = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters' -ErrorAction SilentlyContinue).AllowInsecureGuestAuth } } catch {}
  $fw = @(Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -ErrorAction SilentlyContinue | Where-Object { $_.Enabled -eq 'True' -and $_.Profile -match 'Private|Any' }).Count
  $rpc = $null; try { $p = Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' -ErrorAction Stop; $rpc = @{ RpcAuthnLevelPrivacyEnabled = $p.RpcAuthnLevelPrivacyEnabled } } catch {}
  $pp = $null; try { $q = Get-ItemProperty 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC' -ErrorAction Stop; $pp = @{ RpcUseNamedPipeProtocol = $q.RpcUseNamedPipeProtocol; RpcProtocols = $q.RpcProtocols } } catch {}
  $pwshare = $null; try { $pwshare = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' -ErrorAction Stop).everyoneincludesanonymous } catch {}
  @{ gw = $gw; gwMs = $g.ms; loss = $g.loss; netMs = $i.ms; netLoss = $i.loss; dnsMs = $dns; smb = $smb; fpsRules = $fw; rpc = $rpc; rpcPrint = $pp; prof = @(Get-NetConnectionProfile -ErrorAction SilentlyContinue | ForEach-Object { [string]$_.NetworkCategory }); anon = $pwshare
     creds = @((cmdkey /list 2>$null) | Where-Object { $_ -match 'Target:' } | ForEach-Object { ($_ -replace '.*Target:\s*','').Trim() } | Select-Object -First 15) }
}
function PD-PrintCheck {
  $sp = Get-Service Spooler -ErrorAction SilentlyContinue
  $jobs = @(Get-Printer -ErrorAction SilentlyContinue | ForEach-Object { $n = $_.Name; Get-PrintJob -PrinterName $n -ErrorAction SilentlyContinue | Where-Object { $_.SubmittedTime -lt (Get-Date).AddMinutes(-10) } | ForEach-Object { @{ prn = $n; doc = $_.DocumentName; st = [string]$_.JobStatus; at = $_.SubmittedTime.ToString('s') } } })
  $all = @(Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-PrintService/Admin'; StartTime = (Get-Date).AddDays(-7) } -MaxEvents 30 -ErrorAction SilentlyContinue | Where-Object Level -le 3)
  # 1.131 (user, 18-Dec-2026, NUTANA1 "Printer ?: ?"): event 315 "failed to share printer X ... Error 2114" comes once at every start when this PC
  # shares a printer but its Server service is off - printing on this PC still works, so it is counted apart (shareErr) and is not a printing error
  $shr = @($all | Where-Object { $_.Id -eq 315 }); $err = @($all | Where-Object { $_.Id -ne 315 })
  $code = ''; foreach ($e in $err) { if ($e.Message -match '0x0*(11b|709|bcb|bc4|5|3e3|6ba)\b') { $code = '0x' + $Matches[1]; break } }
  if (!$code -and $err.Count) { $code = 'event ' + $err[0].Id }
  $name = ''; if ($jobs.Count) { $name = [string]$jobs[0].prn } elseif ($err.Count -and $err[0].Message -match 'printer (.+?) (with|could|was|failed|because|on)\b') { $name = $Matches[1] }
  if (!$name -and ($err.Count -or $jobs.Count)) { $name = '(name not in the error)' }
  $shrName = ''; if ($shr.Count -and $shr[0].Message -match 'share printer (.+?) with') { $shrName = $Matches[1] }
  @{ spooler = [string]$sp.Status; stuck = $jobs.Count; jobs = $jobs; err = $err.Count; code = $code; name = $name; shareErr = $shr.Count; shareName = $shrName
     last = @($all | Select-Object -First 5 | ForEach-Object { $_.TimeCreated.ToString('s') + ' ' + (($_.Message -split "`n")[0]) }) }
}
function PD-SfcState {
  # read-only: the last sfc / DISM results from CBS.log + pending reboot flags
  $r = @{ bad = 0; fixed = 0; at = ''; pendingReboot = $false; reliability = $null }
  try { $l = Get-Content "$env:SystemRoot\Logs\CBS\CBS.log" -Tail 4000 -ErrorAction Stop
    $r.bad = @($l | Where-Object { $_ -match 'Cannot repair member file|corrupt' }).Count; $r.fixed = @($l | Where-Object { $_ -match 'Repaired file|Repairing corrupted file' }).Count } catch {}
  $r.pendingReboot = (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending') -or (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired') -or [bool](Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' -Name PendingFileRenameOperations -ErrorAction SilentlyContinue)
  try { $r.reliability = [math]::Round((Get-CimInstance Win32_ReliabilityStabilityMetrics -ErrorAction Stop | Select-Object -First 1).SystemStabilityIndex, 1) } catch {}
  $r
}
# Deep Freeze update loop (6): the same update downloaded again after every restart
function PD-UpdateLoop([object[]]$ev7) {
  # 1.4: only a PC with Deep Freeze can loop (first real PC, a laptop without it, was called "Update loop (Deep Freeze)")
  if (([string]$PD.DfState) -eq 'none' -or (!$PD.DfState -and (PD-DeepFreeze).state -eq 'none')) { return @{ loop = 0; loopN = 0; what = '' } }
  $dl = @($ev7 | Where-Object { $_.k -eq 'upd' -and $_.id -eq 44 })
  $g = $dl | Group-Object { if ($_.msg -match '(KB\d+)') { $Matches[1] } else { $_.msg.Substring(0, [math]::Min(60, $_.msg.Length)) } } | Where-Object Count -ge 3 | Sort-Object Count -Descending | Select-Object -First 1
  if ($g) { @{ loop = 1; loopN = $g.Count; what = $g.Name } } else { @{ loop = 0; loopN = 0; what = '' } }
}

# ---------- verdict (6): the rules in lab/cfg -> verdict + confidence, compared with same-model PCs ----------
function PD-Get($o, [string]$path) { $v = $o; foreach ($p in $path.Split('.')) { if ($null -eq $v) { return $null }; if ($v -is [hashtable]) { $v = $v[$p] } else { $v = $v.$p } }; $v }
function PD-Verdict([hashtable]$m) {
  $c = PD-Cfg; $hits = @()
  foreach ($r in @($c.rules)) {
    if (!$r -or !$r.id) { continue }
    $conds = @(); $mode = 'all'; if ($r.any) { $conds = @($r.any); $mode = 'any' } elseif ($r.all) { $conds = @($r.all) }
    $ok = 0
    foreach ($cd in $conds) { $v = PD-Get $m $cd[0]; if ($null -eq $v) { continue }
      $x = [double]$cd[2]; $y = 0.0; if (![double]::TryParse([string]$v, [ref]$y)) { continue }
      $pass = switch ($cd[1]) { '>' { $y -gt $x } '>=' { $y -ge $x } '<' { $y -lt $x } '<=' { $y -le $x } '==' { $y -eq $x } default { $false } }
      if ($pass) { $ok++ } }
    $fire = if ($mode -eq 'any') { $ok -gt 0 } else { $conds.Count -gt 0 -and $ok -eq $conds.Count }
    if ($fire) {
      $why = [regex]::Replace([string]$r.why, '\{([a-zA-Z0-9_.]+)\}', { param($mm) $v = PD-Get $m $mm.Groups[1].Value; if ($null -eq $v -or [string]$v -eq '') { '?' } else { [string]$v } })
      $conf = [int]$r.conf; if ($mode -eq 'any' -and $ok -gt 1) { $conf = [math]::Min(98, $conf + 5 * ($ok - 1)) }
      $hits += @{ id = $r.id; lv = $r.lv; vk = $r.vk; v = $r.v; why = $why; conf = $conf; fix = $r.fix }
    }
  }
  $rank = @{ red = 4; orange = 3; purple = 3; yellow = 2; green = 0 }
  $hits = @($hits | Sort-Object { -($rank[$_.lv] * 100 + $_.conf) })
  if (!$hits.Count) {
    $unk = ($m.ev.scm -gt 20) -or ($m.ev.apperr -gt 20)
    if ($unk) { return @{ lv = 'yellow'; vk = 'unknown'; v = '❓ Unknown problem'; why = 'Many errors but no rule fits - full data is on the PC page; ✨ Ask AI or Claude can look.'; conf = 30; all = @() } }
    return @{ lv = 'green'; vk = 'ok'; v = 'Healthy'; why = 'No problem found.'; conf = 90; all = @() }
  }
  $top = $hits[0]
  @{ lv = $top.lv; vk = $top.vk; v = $top.v; why = $top.why; conf = $top.conf; fix = $top.fix; all = @($hits | Select-Object -First 6) }
}
# 1.70 / 1.71 (user, 06-Nov-2026: "only NUTANANEW is not letting in"): the printer-SHARING side of this PC, read-only - command share_diag and the 🩺 evidence pack
function PD-ShareDiag([double]$Hours = 3) {
      $o = @(); $since = (Get-Date).AddHours(-[double]$Hours)
      $rv = { param($k) try { $q = Get-ItemProperty $k -ErrorAction Stop; ($q.PSObject.Properties | Where-Object { $_.Name -notmatch '^PS' } | ForEach-Object { $_.Name + '=' + $_.Value }) -join ', ' } catch { '(none)' } }
      $o += 'Windows: ' + (Get-CimInstance Win32_OperatingSystem).Caption + ' build ' + [Environment]::OSVersion.Version.Build + ' | name ' + $env:COMPUTERNAME
      $o += 'Policies Printers: ' + (& $rv 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers')
      $o += 'Policies Printers\RPC: ' + (& $rv 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC')
      $o += 'Policies Printers\WPP (Protected Print): ' + (& $rv 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\WPP')
      $o += 'Policies PointAndPrint: ' + (& $rv 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint')
      $o += 'Control\Print: ' + (& $rv 'HKLM:\SYSTEM\CurrentControlSet\Control\Print')
      $o += 'Spooler: ' + [string](Get-Service Spooler).Status + ' / ' + [string](Get-Service Spooler).StartType
      foreach ($pr in @(Get-Printer -ErrorAction SilentlyContinue)) { $dv = Get-PrinterDriver -Name $pr.DriverName -ErrorAction SilentlyContinue
        $o += 'Printer "' + $pr.Name + '" shared=' + $pr.Shared + ' share="' + $pr.ShareName + '" port=' + $pr.PortName + ' driver="' + $pr.DriverName + '" v' + $dv.MajorVersion + ' pkg=' + $dv.IsPackageAware + ' env=' + $dv.PrinterEnvironment + ' status=' + [string]$pr.PrinterStatus }
      try { $sc = Get-SmbServerConfiguration -ErrorAction Stop; $o += 'SMB server: signReq=' + $sc.RequireSecuritySignature + ' encrypt=' + $sc.EncryptData + ' rejectUnenc=' + $sc.RejectUnencryptedAccess + ' smb2=' + $sc.EnableSMB2Protocol + ' nullPipes=' + ($sc.NullSessionPipes -join ';') + ' authRateLimiter=' + $sc.InvalidAuthenticationDelayTimeInMs } catch { $o += 'SMB server: ' + $_.Exception.Message }
      $o += 'LanmanServer: ' + (& $rv 'HKLM:\SYSTEM\CurrentControlSet\Services\LanmanServer\Parameters')
      $o += 'Lsa: ' + ((& $rv 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa') -split ', ' | Where-Object { $_ -match '^(LimitBlankPasswordUse|everyoneincludesanonymous|restrictanonymous|restrictanonymoussam|forceguest|LmCompatibilityLevel|RunAsPPL|disabledomaincreds)=' }) -join ', '
      try { foreach ($u in @(Get-LocalUser -ErrorAction Stop)) { $o += 'User "' + $u.Name + '" enabled=' + $u.Enabled + ' pwRequired=' + $u.PasswordRequired + ' pwSet=' + $(if ($u.PasswordLastSet) { $u.PasswordLastSet.ToString('dd MMM yyyy') } else { 'never' }) + ' msAccount=' + ($u.PrincipalSource -eq 'MicrosoftAccount') } } catch {}
      $o += 'Logged-on user: ' + [string](Get-CimInstance Win32_ComputerSystem).UserName
      $o += 'Network: ' + ((Get-NetConnectionProfile -ErrorAction SilentlyContinue | ForEach-Object { $_.InterfaceAlias + '=' + $_.NetworkCategory }) -join ', ')
      $o += 'Firewall F&P Sharing: ' + ((Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -Direction Inbound -ErrorAction SilentlyContinue | ForEach-Object { $_.DisplayName + '[' + $_.Profile + ':' + $_.Enabled + ']' }) -join '; ')
      $o += 'Other firewall rules that BLOCK inbound: ' + ((Get-NetFirewallRule -Direction Inbound -Action Block -Enabled True -ErrorAction SilentlyContinue | Select-Object -First 15 | ForEach-Object { $_.DisplayName }) -join '; ')
      try { $o += 'Firewall profiles: ' + ((Get-NetFirewallProfile | ForEach-Object { $_.Name + ' on=' + $_.Enabled + ' in=' + $_.DefaultInboundAction }) -join ', ') } catch {}
      try { $o += 'Spooler listens on TCP: ' + ((Get-NetTCPConnection -State Listen -OwningProcess (Get-Process spoolsv).Id -ErrorAction Stop | ForEach-Object { $_.LocalPort }) -join ', ') } catch { $o += 'Spooler listens on TCP: none' }
      try { $o += 'Third-party firewall / antivirus: ' + ((Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct -ErrorAction Stop | ForEach-Object { $_.displayName }) -join ', ') } catch {}
      foreach ($q in @(@{ n = 'Failed logons (4625)'; f = @{ LogName = 'Security'; Id = 4625; StartTime = $since } }, @{ n = 'SMB server security'; f = @{ LogName = 'Microsoft-Windows-SMBServer/Security'; StartTime = $since } },
                       @{ n = 'SMB server operational'; f = @{ LogName = 'Microsoft-Windows-SMBServer/Operational'; StartTime = $since; Level = 1,2,3 } }, @{ n = 'Print admin'; f = @{ LogName = 'Microsoft-Windows-PrintService/Admin'; StartTime = $since } },
                       @{ n = 'Print operational'; f = @{ LogName = 'Microsoft-Windows-PrintService/Operational'; StartTime = $since; Level = 1,2,3 } })) {
        $ev = @(Get-WinEvent -FilterHashtable $q.f -MaxEvents 8 -ErrorAction SilentlyContinue)
        $o += $q.n + ': ' + $ev.Count + $(if ($ev.Count) { "`n   " + (($ev | ForEach-Object { $_.TimeCreated.ToString('HH:mm') + ' [' + $_.Id + '] ' + ((($_.Message -replace '\s+', ' ')).Substring(0, [math]::Min(330, ($_.Message -replace '\s+', ' ').Length))) }) -join "`n   ") } else { '' }) }
  $o -join "`n"
}
# ---------- 🩺 Fixes (1.71, user, 07-Nov-2026: "when any of my PCs turns on, send only what is new / changed, not the whole log again") ----------
# The settings that decide most office problems (sharing, printing, network, logins, security), as short text. The agent keeps the last copy;
# only CHANGED keys go to DB5 (lab/chg/<hwid>), and lab/snap/<hwid> always holds the current values for the Console and Claude.
function PD-Snap {
  $v = [ordered]@{}
  $rd = { param($k, $n) try { [string](Get-ItemProperty $k -Name $n -ErrorAction Stop).$n } catch { '' } }
  try { $v.windows = [string](Get-CimInstance Win32_OperatingSystem).Caption + ' ' + [Environment]::OSVersion.Version.Build } catch {}
  try { $v.network = ((Get-NetConnectionProfile -ErrorAction Stop | ForEach-Object { $_.InterfaceAlias + '=' + $_.NetworkCategory }) -join ', ') } catch {}
  try { $v.ip = ((Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' } | ForEach-Object { $_.IPAddress }) -join ', ') } catch {}
  try { $v.sharingRules = [string]@(Get-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -Direction Inbound -ErrorAction Stop | Where-Object { $_.Enabled -eq 'True' -and $_.Profile -match 'Private|Any' }).Count + ' on (Private)' } catch {}
  try { $v.firewall = ((Get-NetFirewallProfile -ErrorAction Stop | ForEach-Object { $_.Name + '=' + $_.Enabled }) -join ', ') } catch {}
  try { $sp = Get-Service Spooler -ErrorAction Stop; $v.spooler = [string]$sp.Status + ' / ' + [string]$sp.StartType } catch {}
  try { $v.printers = ((Get-Printer -ErrorAction Stop | Sort-Object Name | ForEach-Object { $_.Name + $(if ($_.Shared) { ' [shared as ' + $_.ShareName + ']' } else { '' }) + ' (' + $_.DriverName + ', ' + $_.PortName + ')' }) -join ' | ') } catch {}
  try { $v.defaultPrinter = [string](Get-CimInstance Win32_Printer -Filter 'Default=True' -ErrorAction Stop | Select-Object -First 1).Name } catch {}
  $v.printRpc = 'privacy=' + (& $rd 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' 'RpcAuthnLevelPrivacyEnabled') + ' namedPipe=' + (& $rd 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC' 'RpcUseNamedPipeProtocol') + ' protocols=' + (& $rd 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\RPC' 'RpcProtocols')
  $v.driverInstallAdminOnly = & $rd 'HKLM:\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint' 'RestrictDriverInstallationToAdministrators'
  $v.blankPasswordNetworkBlocked = & $rd 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' 'LimitBlankPasswordUse'
  try { $c = Get-SmbClientConfiguration -ErrorAction Stop; $v.smbClient = 'guest=' + $c.EnableInsecureGuestLogons + ' signReq=' + $c.RequireSecuritySignature } catch {}
  try { $c = Get-SmbServerConfiguration -ErrorAction Stop; $v.smbServer = 'signReq=' + $c.RequireSecuritySignature + ' smb1=' + $c.EnableSMB1Protocol } catch {}
  try { $v.shares = ((Get-SmbShare -ErrorAction Stop | Where-Object { $_.Name -notmatch '\$$' } | ForEach-Object { $_.Name + '=' + $_.Path }) -join ' | ') } catch {}
  try { $v.users = ((Get-LocalUser -ErrorAction Stop | Where-Object Enabled | ForEach-Object { $_.Name + $(if (!$_.PasswordRequired) { ' (no password needed)' } else { '' }) }) -join ', ') } catch {}
  try { $m = Get-MpComputerStatus -ErrorAction Stop; $v.defender = 'on=' + $m.AntivirusEnabled + ' realtime=' + $m.RealTimeProtectionEnabled } catch {}
  try { $v.remoteAgent = [string](Get-Service 'Mesh Agent' -ErrorAction Stop).Status } catch { $v.remoteAgent = 'not installed' }
  $v.pcDoctor = [string](PD-AgentVer)
  $v.restartPending = [string]((Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending') -or (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'))
  $v
}
# The evidence pack: saved at the moment somebody presses ❌ Still not working / 🆘 Report a problem, so the logs are on the server even when the PC
# is switched off right after. Read-only. Errors of the last hours from Windows, printing, sharing, network, logins + the current settings.
function PD-Evidence([double]$Hours = 2) {
  $o = @('=== ' + $env:COMPUTERNAME + ' · ' + (PD-IST (PD-NowMs)) + ' · logged on: ' + [string](Get-CimInstance Win32_ComputerSystem).UserName + ' · PC Doctor ' + (PD-AgentVer))
  $since = (Get-Date).AddHours(-$Hours)
  try { $pc = PD-PrintCheck; $o += '--- printing: spooler ' + $pc.spooler + ', ' + $pc.stuck + ' stuck job(s), ' + $pc.err + ' error(s) ' + $pc.code; foreach ($x in @($pc.jobs)) { $o += '   job: ' + $x.prn + ' - ' + $x.doc + ' - ' + $x.st }; foreach ($x in @($pc.last)) { $o += '   ' + $x } } catch { $o += '--- printing: ' + $_.Exception.Message }
  try { $nc = PD-NetCheck; $o += '--- network: gateway ' + $nc.gw + ' ' + $nc.gwMs + ' ms (loss ' + $nc.loss + '%), internet ' + $nc.netMs + ' ms, DNS ' + $nc.dnsMs + ' ms, profile ' + (@($nc.prof) -join ',') + ', sharing rules ' + $nc.fpsRules + ', saved logins: ' + (@($nc.creds) -join '; ') } catch { $o += '--- network: ' + $_.Exception.Message }
  $o += '--- settings now:'; try { $sn = PD-Snap; foreach ($k in $sn.Keys) { $o += '   ' + $k + ': ' + $sn[$k] } } catch {}
  $o += '--- sharing side (last ' + $Hours + ' h):'; try { $o += (PD-ShareDiag $Hours) } catch { $o += $_.Exception.Message }
  foreach ($q in @(@{ n = 'System errors'; f = @{ LogName = 'System'; StartTime = $since; Level = 1,2 } }, @{ n = 'Application errors'; f = @{ LogName = 'Application'; StartTime = $since; Level = 1,2 } },
                   @{ n = 'SMB client problems'; f = @{ LogName = 'Microsoft-Windows-SmbClient/Connectivity'; StartTime = $since } }, @{ n = 'Network profile changes'; f = @{ LogName = 'Microsoft-Windows-NetworkProfile/Operational'; StartTime = $since } })) {
    $ev = @(Get-WinEvent -FilterHashtable $q.f -MaxEvents 12 -ErrorAction SilentlyContinue)
    $o += '--- ' + $q.n + ': ' + $ev.Count
    foreach ($e in $ev) { $mm = ([string]$e.Message -replace '\s+', ' '); $o += '   ' + $e.TimeCreated.ToString('dd MMM HH:mm') + ' [' + $e.ProviderName + ' ' + $e.Id + '] ' + $mm.Substring(0, [math]::Min(260, $mm.Length)) } }
  $txt = $o -join "`n"; if ($txt.Length -gt 30000) { $txt = $txt.Substring(0, 30000) + "`n... (cut at 30000 characters)" }
  $txt
}

# ---------- 1.82 🔎 "What ran" log (user, 14-Nov-2026: GUJJARSONY showed a Windows 11 page + 100% CPU, nobody could say what it was) ----------
# Reads only; sends small lines to lab/events (pruned by the daily job). Installer / upgrade programs that START, with the folder they run from.
function PD-WatchKind([string]$name, [string]$path) {
  $n = $name.ToLower() -replace '\.exe$', ''
  if ($path -match '\$WINDOWS\.~BT|\\Windows10Upgrade|\\Windows11InstallationAssistant|\\WindowsUpdate\\Upgrade') { return @{ k = 'wupg'; icon = '🪟'; w = 'Windows upgrade program' } }
  if ($n -match '^(windows11installationassistant|windows10upgrader|windows10upgraderapp|setuphost|setupprep|mosetuphost|windowsupdatebox|mediacreationtool.*|pchealthcheck.*|windows11setup)$') { return @{ k = 'wupg'; icon = '🪟'; w = 'Windows 11 / upgrade program' } }
  if ($n -match '^(windowsbackup.*|onedrivesetup)$') { return @{ k = 'wbak'; icon = '☁️'; w = $(if ($n -eq 'onedrivesetup') { 'OneDrive setup' } else { 'Windows Backup' }) } }
  if ($path -match '\\Microsoft\\Edge' -and $n -in 'setup', 'microsoftedgeupdate', 'microsoftedgesetup') { return @{ k = 'winst'; icon = '🌐'; w = 'Microsoft Edge update' } }
  if ($n -in 'setup', 'install', 'installer', 'microsoftedgesetup') { return @{ k = 'winst'; icon = '📦'; w = ('Installer "' + $name + '"') } }
  $null
}
function PD-WatchProcs {
  $out = @()
  $ps = @(); try { $ps = @(Get-CimInstance Win32_Process -ErrorAction Stop | Select-Object ProcessId, Name, ExecutablePath, CreationDate) } catch { return $out }
  foreach ($p in $ps) {
    $path = [string]$p.ExecutablePath; $w = PD-WatchKind ([string]$p.Name) $path
    if (!$w) { continue }
    # Windows' own servicing "setup" under C:\Windows is the update machinery - only Windows-upgrade folders count there
    if ($w.k -eq 'winst' -and $path -match '^C:\\Windows\\' -and $path -notmatch 'Upgrade') { continue }
    $t = 0; try { $t = [int64](([datetimeoffset]$p.CreationDate).ToUnixTimeMilliseconds()) } catch { $t = [int64](([datetimeoffset](Get-Date)).ToUnixTimeMilliseconds()) }
    $dir = ''; try { $dir = Split-Path $path -Parent } catch {}
    $out += @{ t = $t; k = $w.k; icon = $w.icon; txt = ($w.w + ' started'); prog = [string]$p.Name; dir = $dir; id = [int]$p.ProcessId }
  }
  $out
}

function PD-UsbCheck {   # 1.121 (user, 04-Dec-2026, NUTANA1: HP 1020 plugged by USB but no printer shows) - read-only: printers, printer ports, USB / printer devices and their Windows error codes
  $o = @()
  $o += 'Spooler: ' + [string](Get-Service Spooler -ErrorAction SilentlyContinue).Status
  try { foreach ($pr in @(Get-CimInstance Win32_Printer -ErrorAction Stop)) { $o += 'Printer "' + $pr.Name + '" port=' + $pr.PortName + ' driver="' + $pr.DriverName + '" shared=' + $pr.Shared + ' workOffline=' + $pr.WorkOffline + ' status=' + $pr.PrinterStatus } } catch { $o += 'Printers: ' + $_.Exception.Message }
  try { $o += 'Printer ports: ' + ((@(Get-CimInstance Win32_TCPIPPrinterPort -ErrorAction SilentlyContinue | ForEach-Object { $_.Name }) + @(Get-CimInstance Win32_Printer | ForEach-Object { $_.PortName } | Where-Object { $_ -like 'USB*' -or $_ -like 'DOT4*' })) | Sort-Object -Unique) -join ', ' } catch {}
  try {
    $d = @(Get-CimInstance Win32_PnPEntity -ErrorAction Stop | Where-Object { ([string]$_.DeviceID) -like 'USB*' -or ([string]$_.DeviceID) -like '*VID_03F0*' -or $_.PNPClass -eq 'Printer' -or $_.Name -match 'HP|LaserJet|1020|Unknown|printer|USB Printing' })   # 1.122: by DeviceID (PNPClass is empty on old Windows)
    foreach ($x in ($d | Sort-Object Name | Select-Object -First 60)) { $o += 'Device: ' + $x.Name + ' | class=' + $x.PNPClass + ' | status=' + $x.Status + ' | error code=' + $x.ConfigManagerErrorCode + ' | ' + ([string]$x.DeviceID).Substring(0, [math]::Min(60, ([string]$x.DeviceID).Length)) }
    $bad = @($d | Where-Object { $_.ConfigManagerErrorCode -ne 0 }); $o += 'Devices with a problem: ' + $bad.Count
  } catch { $o += 'Devices: ' + $_.Exception.Message }
  try { $o += 'Drivers installed (HP / Canon): ' + ((@(Get-CimInstance Win32_PrinterDriver -ErrorAction SilentlyContinue | ForEach-Object { ([string]$_.Name).Split(',')[0] } | Where-Object { $_ -match 'HP|LaserJet|Canon' }) | Sort-Object -Unique) -join '; ') } catch {}
  ($o -join "`n")
}

# ---------- 1.134 proc_info (user, 01-Jan-2027, GUJJAR: AddInProcess takes half the processor - where is it from, what starts it?) - READ-ONLY: stops, changes and deletes nothing ----------
function PD-ProcNames($v) { @(([string]$v) -split '[,;|]' | ForEach-Object { ($_.Trim() -replace '(?i)\.exe$', '') } | Where-Object { $_ -match '^[\w][\w .+()-]{0,60}$' } | Select-Object -First 5) }
function PD-HideSecrets([string]$txt) { $txt -replace '(?i)((?:pass(?:word|wd)?|pwd|token|secret|api[-_]?key|auth(?:orization)?)["'']?\s*[=: ]\s*)("[^"]*"|\S+)', '$1***' }
function PD-FileFacts([string]$f) {
  if (!$f) { return 'file: not readable' }
  if (!(Test-Path -LiteralPath $f)) { return "file: $f (NOT on the disk now)" }
  $r = "file: $f"
  try { $i = Get-Item -LiteralPath $f -Force; $r += ' | ' + [math]::Round($i.Length / 1KB) + ' KB, put there ' + $i.CreationTime.ToString('dd MMM yyyy HH:mm') + ' | maker: ' + $i.VersionInfo.CompanyName + ' | product: ' + $i.VersionInfo.ProductName } catch {}
  try { $g = Get-AuthenticodeSignature -LiteralPath $f; $r += ' | signature: ' + $g.Status + $(if ($g.SignerCertificate) { ' (' + (([string]$g.SignerCertificate.Subject -split ',')[0]) + ')' } else { '' }) } catch {}
  try { $r += ' | sha256 ' + (Get-FileHash -Algorithm SHA256 -LiteralPath $f).Hash.ToLower() } catch {}
  $r
}
# the running copies: path, command line, owner, connections and the chain of programs that started them
function PD-ProcLive([string[]]$names) {
  $o = @(); $all = @(Get-CimInstance Win32_Process -ErrorAction Stop); $by = @{}; foreach ($x in $all) { $by[[int]$x.ProcessId] = $x }
  foreach ($x in @($all | Where-Object { $names -contains ([string]$_.Name -replace '(?i)\.exe$', '') } | Select-Object -First 6)) {
    $o += 'RUNNING ' + $x.Name + ' (pid ' + $x.ProcessId + '), started ' + $(if ($x.CreationDate) { $x.CreationDate.ToString('dd MMM HH:mm:ss') } else { '?' }) + ', processor time used ' + [math]::Round(([double]$x.KernelModeTime + [double]$x.UserModeTime) / 600000000, 1) + ' min, memory ' + [math]::Round([double]$x.WorkingSetSize / 1MB) + ' MB (private ' + [math]::Round([double]$x.PrivatePageCount / 1KB) + ' MB)'
    $o += '  ' + (PD-FileFacts ([string]$x.ExecutablePath)); $o += '  command line: ' + (PD-HideSecrets ([string]$x.CommandLine))
    try { $w = Invoke-CimMethod -InputObject $x -MethodName GetOwner -ErrorAction Stop; $o += '  user: ' + $w.Domain + '\' + $w.User } catch {}
    try { $cn = @(Get-NetTCPConnection -OwningProcess $x.ProcessId -ErrorAction Stop | Where-Object { $_.RemotePort -gt 0 } | Select-Object -First 8 | ForEach-Object { $_.RemoteAddress + ':' + $_.RemotePort + ' ' + $_.State }); $o += '  internet connections: ' + $(if ($cn.Count) { $cn -join ', ' } else { 'none' }) } catch { $o += '  internet connections: none' }
    $cur = $x; for ($i = 1; $i -le 6; $i++) {
      $up = $by[[int]$cur.ParentProcessId]
      if (!$up -or [int]$up.ProcessId -eq 0 -or ($up.CreationDate -and $cur.CreationDate -and $up.CreationDate -gt $cur.CreationDate)) { $o += '  started by: pid ' + $cur.ParentProcessId + ' (already closed)'; break }
      $o += '  started by: ' + $up.Name + ' (pid ' + $up.ProcessId + ') ' + $up.ExecutablePath + ' | ' + (PD-HideSecrets ([string]$up.CommandLine))
      if ([string]$up.Name -match '^(services|explorer|wininit|winlogon|System)(\.exe)?$') { break }; $cur = $up }
    if ($x.CreationDate) { $near = @($all | Where-Object { $_.ProcessId -ne $x.ProcessId -and $_.CreationDate -and [math]::Abs(($_.CreationDate - $x.CreationDate).TotalSeconds) -le 60 } | Select-Object -First 10 | ForEach-Object { $_.Name + ' (' + $_.ExecutablePath + ')' }); if ($near.Count) { $o += '  started within a minute of it: ' + ($near -join ', ') } }
  }
  $o
}
function PD-ProcInfo([string[]]$names) {
  $o = @('Asked: ' + ($names -join ', ') + ' | ' + (Get-Date).ToString('dd MMM yyyy HH:mm'))
  try { $lv = @(PD-ProcLive $names); if ($lv.Count) { $o += $lv } else { $o += 'Not running right now.' } } catch { $o += 'Programs: ' + $_.Exception.Message }
  foreach ($n in $names) { try { $pf = @(Get-ChildItem "$env:SystemRoot\Prefetch\$n.EXE-*.pf" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 3); foreach ($x in $pf) { $o += "Last start of $n (Windows Prefetch): " + $x.LastWriteTime.ToString('dd MMM HH:mm') + ' ' + $x.Name } } catch {} }
  # what starts by itself on this PC
  $keys = @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run') +
    @(Get-ChildItem 'Registry::HKEY_USERS' -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -match '^S-1-5-21-[\d-]+$' } | ForEach-Object { "Registry::HKEY_USERS\$($_.PSChildName)\Software\Microsoft\Windows\CurrentVersion\Run"; "Registry::HKEY_USERS\$($_.PSChildName)\Software\Microsoft\Windows\CurrentVersion\RunOnce" })
  foreach ($k in $keys) { $it = Get-ItemProperty $k -ErrorAction SilentlyContinue; if ($it) { foreach ($q in @($it.PSObject.Properties | Where-Object { $_.Name -notmatch '^PS(Path|ParentPath|ChildName|Drive|Provider)$' })) { $o += 'Startup entry: ' + $q.Name + ' = ' + (PD-HideSecrets ([string]$q.Value)) } } }
  try { foreach ($d in @("$env:ProgramData\Microsoft\Windows\Start Menu\Programs\Startup") + @(Get-ChildItem 'C:\Users' -Directory -Force -ErrorAction SilentlyContinue | ForEach-Object { "$($_.FullName)\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup" })) { foreach ($x in @(Get-ChildItem $d -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne 'desktop.ini' })) { $tg = ''; if ($x.Extension -eq '.lnk') { try { $ln = (New-Object -ComObject WScript.Shell).CreateShortcut($x.FullName); $tg = ' -> ' + $ln.TargetPath + ' ' + $ln.Arguments } catch {} }; $o += 'Startup folder: ' + $x.FullName + (PD-HideSecrets $tg) } } } catch {}
  try { foreach ($x in @(Get-ScheduledTask -ErrorAction Stop | Where-Object { $_.TaskPath -notlike '\Microsoft\*' -and $_.State -ne 'Disabled' } | Select-Object -First 60)) { $o += 'Timed task: ' + $x.TaskPath + $x.TaskName + ' -> ' + (PD-HideSecrets ((@($x.Actions | ForEach-Object { [string]$_.Execute + ' ' + [string]$_.Arguments }) -join ' ; '))) } } catch { $o += 'Timed tasks: ' + $_.Exception.Message }
  try { foreach ($x in @(Get-ScheduledTask -ErrorAction Stop | Where-Object { $_.TaskPath -like '\Microsoft\*' -and $_.State -ne 'Disabled' })) { $ac = (@($x.Actions | ForEach-Object { [string]$_.Execute + ' ' + [string]$_.Arguments }) -join ' ; '); if ($ac -match '(?i)\\Users\\|\\ProgramData\\(?!Microsoft\\)|\\Temp\\|powershell|mshta|wscript|cscript|regsvcs|regasm|installutil|addinprocess') { $o += 'Timed task (under a Microsoft name): ' + $x.TaskPath + $x.TaskName + ' -> ' + (PD-HideSecrets $ac) } } } catch {}
  try { foreach ($x in @(Get-CimInstance Win32_Service -ErrorAction Stop | Where-Object { $_.State -eq 'Running' -and $_.PathName -and ($_.PathName -notmatch '(?i)^"?C:\\(Windows\\(System32|servicing|Microsoft\.NET)|Program Files)' -or $names -contains [IO.Path]::GetFileNameWithoutExtension(($_.PathName -replace '(?i)^"?(.+?\.exe).*$', '$1'))) } | Select-Object -First 30)) { $o += 'Service: ' + $x.Name + ' (' + $x.DisplayName + ', ' + $x.StartMode + ') -> ' + (PD-HideSecrets ([string]$x.PathName)) } } catch {}
  try { foreach ($cl in 'CommandLineEventConsumer', 'ActiveScriptEventConsumer') { foreach ($x in @(Get-CimInstance -Namespace root\subscription -ClassName $cl -ErrorAction SilentlyContinue)) { $w = [string]$x.CommandLineTemplate + [string]$x.ScriptFileName + [string]$x.ScriptText; $o += "Hidden WMI starter ($cl): " + $x.Name + ' -> ' + (PD-HideSecrets $w.Substring(0, [math]::Min(300, $w.Length))) } } } catch {}
  # what Windows Defender found before, and what it was told to skip
  try { $nm = @{}; foreach ($x in @(Get-MpThreat -ErrorAction Stop)) { $nm[[string]$x.ThreatID] = [string]$x.ThreatName + $(if ($x.IsActive) { ' (STILL ACTIVE)' } else { '' }) }
    $dt = @(Get-MpThreatDetection -ErrorAction Stop | Sort-Object InitialDetectionTime -Descending); $o += 'Defender found: ' + $dt.Count + ' (newest 15 below)'
    foreach ($x in ($dt | Select-Object -First 15)) { $o += '  ' + $x.InitialDetectionTime.ToString('dd MMM yyyy HH:mm') + ' ' + $nm[[string]$x.ThreatID] + ' | handled: ' + $x.ActionSuccess + ' | ' + ((@($x.Resources) | Select-Object -First 2) -join ' ; ') } } catch { $o += 'Defender history: not readable' }
  try { $mp = Get-MpPreference -ErrorAction Stop; $ex = @($mp.ExclusionPath) + @($mp.ExclusionProcess) + @($mp.ExclusionExtension) | Where-Object { $_ }; $o += 'Defender is told to skip: ' + $(if (@($ex).Count) { @($ex) -join ' ; ' } else { 'nothing' }) } catch {}
  $r = (@($o | ForEach-Object { $ln2 = [string]$_; $ln2.Substring(0, [math]::Min(900, $ln2.Length)) }) -join "`n"); $r.Substring(0, [math]::Min(40000, $r.Length))
}
# The program comes and goes: proc_info keeps looking for it (once a minute, args.days, normally 7) and saves one report when it is running, then stops looking.
function PD-ProcWatch([string]$file) {
  $w = PD-ReadJson $file; if (!$w) { return $null }
  $left = @($w.names | Where-Object { $_ }); if (!$left.Count -or (PD-NowMs) -gt [int64]$w.until) { Remove-Item $file -Force -ErrorAction SilentlyContinue; return $null }
  $hit = @($left | Where-Object { Get-Process -Name $_ -ErrorAction SilentlyContinue }); if (!$hit.Count) { return $null }
  $live = @(PD-ProcLive $hit); if (!$live.Count) { return $null }
  $rest = @($left | Where-Object { $hit -notcontains $_ })
  if ($rest.Count) { PD-WriteJson $file @{ names = $rest; until = [int64]$w.until } } else { Remove-Item $file -Force -ErrorAction SilentlyContinue }
  @{ names = $hit; txt = (($live -join "`n")) }
}
