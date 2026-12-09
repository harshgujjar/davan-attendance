# Davan PC Doctor - common.ps1 (shared by the PC Doctor Agent, tray and Rescue). PowerShell 5.1 (Windows 10 / 11), no .exe.
# DB5 = Firebase davan-lab. Login: worker davan-release /lab/pc -> custom token -> Firebase ID token; the refresh token is kept in
# id.json (made at install while Thawed) so a PC keeps working even when the worker is down.
$ErrorActionPreference = 'Continue'
# 1.99 (03-Dec-2026, B8: "'cmdkey' / 'bcdedit' is not recognized" - its Windows PATH had lost System32 too, so the daily inventory never finished):
# every PC Doctor process puts the Windows folders first in its OWN path; the agent (SYSTEM) also puts the missing Windows default entries back
# into the machine PATH (PD-FixMachinePath) - nothing is removed from it
$PD_WINPATH = @("$env:SystemRoot\System32", "$env:SystemRoot", "$env:SystemRoot\System32\Wbem", "$env:SystemRoot\System32\WindowsPowerShell\v1.0", "$env:SystemRoot\System32\OpenSSH")
$env:Path = (@($PD_WINPATH) + @([string]$env:Path -split ';') | Where-Object { $_ } | Select-Object -Unique) -join ';'
function PD-FixMachinePath {
  try { $mp = [string][Environment]::GetEnvironmentVariable('Path', 'Machine'); $have = @($mp -split ';' | Where-Object { $_ } | ForEach-Object { [Environment]::ExpandEnvironmentVariables($_).TrimEnd('\').ToLower() })
    $miss = @($PD_WINPATH | Where-Object { (Test-Path $_) -and ($have -notcontains $_.TrimEnd('\').ToLower()) })
    if ($miss.Count) { [Environment]::SetEnvironmentVariable('Path', ((@($miss) + @($mp -split ';')) | Where-Object { $_ }) -join ';', 'Machine'); PD-Log ('Windows PATH repaired (Windows default entries put back): ' + ($miss -join ', ')) }
  } catch { PD-Log ('PATH repair: ' + $_.Exception.Message) } }
# ---------- 1.101 Windows 7 (user, 03-Dec-2026: "can we install PC Doctor on Nutana1 (Windows 7 SP1 + PowerShell 5.1)? install it") ----------
# Windows 8+ commands do not exist on Windows 7. Only where a command is MISSING, PC Doctor gets a stand-in: network + printers from WMI,
# scheduled tasks through schtasks.exe; other read commands answer nothing; other change commands say "not on Windows 7" (the fix then reports
# that instead of breaking). Windows 10 / 11 keep the real commands - nothing changes there.
function PD-NoCmd([string]$n) { !(Get-Command $n -CommandType Cmdlet, Function -ErrorAction SilentlyContinue) }
if (PD-NoCmd 'Get-NetAdapter') { function global:Get-NetAdapter { param([Parameter(Position = 0)][string[]]$Name, [switch]$Physical, [Parameter(ValueFromRemainingArguments = $true)]$Rest)
    @(Get-CimInstance Win32_NetworkAdapter -Filter 'NetConnectionID IS NOT NULL' -ErrorAction SilentlyContinue | Where-Object { !$Name -or $Name -contains $_.NetConnectionID } | ForEach-Object {
      [pscustomobject]@{ Name = $_.NetConnectionID; InterfaceAlias = $_.NetConnectionID; InterfaceDescription = $_.Description; Status = $(if ($_.NetConnectionStatus -eq 2) { 'Up' } else { 'Disconnected' })
        LinkSpeed = $(if ($_.Speed) { [string][math]::Round([double]$_.Speed / 1e6) + ' Mbps' } else { '' }); PhysicalMediaType = $(if ($_.Description -match 'Wi-?Fi|Wireless|802\.11|WLAN') { 'Native 802.11' } else { '802.3' })
        MacAddress = $_.MACAddress; InterfaceIndex = $_.InterfaceIndex; ifIndex = $_.InterfaceIndex } }) } }
if (PD-NoCmd 'Get-NetIPConfiguration') { function global:Get-NetIPConfiguration { param([Parameter(ValueFromRemainingArguments = $true)]$Rest)
    $ads = @{}; foreach ($a in @(Get-CimInstance Win32_NetworkAdapter -ErrorAction SilentlyContinue)) { $ads[[int]$a.Index] = $a.NetConnectionID }
    @(Get-CimInstance Win32_NetworkAdapterConfiguration -Filter 'IPEnabled = TRUE' -ErrorAction SilentlyContinue | ForEach-Object {
      [pscustomobject]@{ InterfaceAlias = $ads[[int]$_.Index]; InterfaceIndex = $_.InterfaceIndex; IPv4Address = @([pscustomobject]@{ IPAddress = @($_.IPAddress | Where-Object { $_ -match '\.' })[0] })
        IPv4DefaultGateway = $(if ($_.DefaultIPGateway) { @([pscustomobject]@{ NextHop = @($_.DefaultIPGateway)[0] }) } else { $null })
        DNSServer = @([pscustomobject]@{ AddressFamily = 2; ServerAddresses = @($_.DNSServerSearchOrder) }) } }) } }
if (PD-NoCmd 'Get-Printer') { function global:Get-Printer { param([Parameter(Position = 0)][string]$Name, [string]$ComputerName, [Parameter(ValueFromRemainingArguments = $true)]$Rest)
    @(Get-CimInstance Win32_Printer -ErrorAction SilentlyContinue | Where-Object { !$Name -or $_.Name -eq $Name } | ForEach-Object {
      [pscustomobject]@{ Name = $_.Name; DriverName = $_.DriverName; PortName = $_.PortName; Shared = [bool]$_.Shared; ShareName = $_.ShareName; ComputerName = $_.SystemName
        Type = $(if ($_.Network) { 'Connection' } else { 'Local' }); PrinterStatus = $(if ($_.WorkOffline) { 'Offline' } elseif ($_.PrinterStatus -in 1, 2, 3) { 'Normal' } else { 'Error' }) } }) } }
if (PD-NoCmd 'Register-ScheduledTask') {   # schtasks.exe stand-ins (SYSTEM tasks at start / once; a task for the Users group is skipped - the tray also starts from the Run key)
  function global:New-ScheduledTaskAction { param([string]$Execute, [string]$Argument, [Parameter(ValueFromRemainingArguments = $true)]$Rest) [pscustomobject]@{ PDX = 'act'; Execute = $Execute; Arguments = $Argument } }
  function global:New-ScheduledTaskTrigger { param([switch]$AtStartup, [switch]$AtLogOn, [switch]$Once, $At, [Parameter(ValueFromRemainingArguments = $true)]$Rest)
    [pscustomobject]@{ PDX = 'trg'; Kind = $(if ($AtStartup) { 'onstart' } elseif ($AtLogOn) { 'onlogon' } else { 'once' }); At = $At } }
  function global:New-ScheduledTaskPrincipal { param([string]$GroupId, [string]$UserId, [string]$RunLevel, [Parameter(ValueFromRemainingArguments = $true)]$Rest) [pscustomobject]@{ PDX = 'pri'; GroupId = $GroupId } }
  function global:New-ScheduledTaskSettingsSet { param([Parameter(ValueFromRemainingArguments = $true)]$Rest) [pscustomobject]@{ PDX = 'set' } }
  function global:Register-ScheduledTask { param([string]$TaskName, $Action, $Trigger, $Principal, $Settings, [string]$User, [string]$RunLevel, [switch]$Force, [Parameter(ValueFromRemainingArguments = $true)]$Rest)
    if ($Principal -and $Principal.GroupId) { return $null }
    $tr = '"' + $Action.Execute + '"' + $(if ($Action.Arguments) { ' ' + $Action.Arguments } else { '' }); $t = @($Trigger | Where-Object { $_ })[0]
    $sc = if ($t -and $t.Kind -eq 'onstart') { @('/sc', 'onstart') } elseif ($t -and $t.Kind -eq 'onlogon') { @('/sc', 'onlogon') } else { @('/sc', 'once', '/st', '23:59') }
    $o = & schtasks.exe /create /tn $TaskName /tr $tr @sc /ru SYSTEM /rl highest /f 2>&1; if ($LASTEXITCODE) { throw "schtasks: $o" }; [pscustomobject]@{ TaskName = $TaskName } }
  function global:Start-ScheduledTask { param([string]$TaskName, [Parameter(ValueFromRemainingArguments = $true)]$Rest) & schtasks.exe /run /tn $TaskName 2>&1 | Out-Null }
  function global:Unregister-ScheduledTask { param([string]$TaskName, [Parameter(ValueFromRemainingArguments = $true)]$Rest) & schtasks.exe /delete /tn $TaskName /f 2>&1 | Out-Null }
  function global:Get-ScheduledTask { param([string]$TaskName, [Parameter(ValueFromRemainingArguments = $true)]$Rest)
    if (!$TaskName) { return $null }; & schtasks.exe /query /tn $TaskName 2>&1 | Out-Null; if ($LASTEXITCODE -eq 0) { [pscustomobject]@{ TaskName = $TaskName; TaskPath = '\'; State = 'Ready' } } } }
foreach ($n in 'Get-NetConnectionProfile', 'Get-NetFirewallRule', 'Get-NetFirewallProfile', 'Get-NetRoute', 'Get-NetIPAddress', 'Get-PhysicalDisk', 'Get-StorageReliabilityCounter', 'Get-PrinterDriver', 'Get-SmbShare', 'Get-MpComputerStatus', 'Get-MpThreatDetection', 'Get-LocalUser', 'Get-PnpDevice', 'Get-PrinterPort', 'Get-PrintJob', 'Get-SmbServerConfiguration', 'Get-SmbClientConfiguration', 'Get-PnpDeviceProperty', 'Get-Tpm', 'Get-Partition', 'Get-NetTCPConnection', 'Get-LocalGroup', 'Confirm-SecureBootUEFI') {   # 1.102: + the ones Nutana1 hit (Get-PrinterPort stopped the daily inventory)
  if (PD-NoCmd $n) { Set-Item "function:global:$n" { } } }   # 1.105: answer NOTHING (not one empty item - a pipeline then ran once on it and broke the daily inventory on Nutana1)
foreach ($n in 'Set-NetConnectionProfile', 'Enable-NetFirewallRule', 'Add-Printer', 'Add-PrinterPort', 'Remove-Printer', 'Add-PrinterDriver', 'New-SmbShare', 'Remove-SmbShare', 'New-LocalUser', 'Remove-LocalUser', 'Set-SmbClientConfiguration', 'Set-LocalUser', 'Remove-PrinterPort', 'Enable-PnpDevice', 'Disable-PnpDevice', 'Enable-LocalUser', 'Add-LocalGroupMember') {
  if (PD-NoCmd $n) { Set-Item "function:global:$n" { throw ($MyInvocation.MyCommand.Name + ' is not available on Windows 7') } } }
$PD = @{
  Root   = "$env:ProgramData\DavanPCDoctor"
  Db     = 'https://davan-lab-default-rtdb.asia-southeast1.firebasedatabase.app'
  Key    = 'AIzaSyAdebhgQpyjd3ZQgUl_UNhLXYUDRJK1C1s'
  Worker = 'https://davan-release.harshgujjar.workers.dev'
  Raw    = 'https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/pcdoctor/'
  Tok = ''; TokExp = [datetime]::MinValue; Id = $null; Cfg = $null; CfgAt = [datetime]::MinValue
  Queue = New-Object System.Collections.ArrayList; Online = $false; LastSent = $null; LastErr = ''
}
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
foreach ($d in 'state','log','req','bin','good','dl','out') { New-Item -ItemType Directory -Force -Path (Join-Path $PD.Root $d) | Out-Null }

function PD-Log([string]$m) {
  $f = Join-Path $PD.Root 'log\agent.log'
  try { if ((Test-Path $f) -and (Get-Item $f).Length -gt 2MB) { Move-Item $f "$f.old" -Force }
    Add-Content -Path $f -Value ((Get-Date).ToString('dd-MMM HH:mm:ss') + '  ' + $m) -Encoding UTF8 } catch {}
}
function PD-NowMs { [int64](([datetimeoffset]::UtcNow).ToUnixTimeMilliseconds()) }
function PD-IST([int64]$ms) { ([datetimeoffset]::FromUnixTimeMilliseconds($ms)).ToOffset([timespan]::FromHours(5.5)).ToString('dd MMM yyyy, h:mm tt') + ' IST' }
function PD-ISTDate([int64]$ms = 0) { if (!$ms) { $ms = PD-NowMs }; ([datetimeoffset]::FromUnixTimeMilliseconds($ms)).ToOffset([timespan]::FromHours(5.5)).ToString('yyyy-MM-dd') }
# 1.129 (user, 09-Dec-2026: alert titles showed "?" for ✅ / 🪟): Windows PowerShell 5.1 sends a string -Body as ISO-8859-1, so every emoji
# became "?". PD-Json now writes every non-ASCII character as \uXXXX (valid JSON, pure ASCII), so every upload keeps its emoji.
function PD-Json($o, [int]$d = 12) { [regex]::Replace(($o | ConvertTo-Json -Depth $d -Compress), '[^\x00-\x7F]', { param($m) '\u{0:x4}' -f [int][char]$m.Value }) }
function PD-ReadJson([string]$f) { try { if (Test-Path $f) { return (Get-Content $f -Raw -Encoding UTF8 | ConvertFrom-Json) } } catch {}; $null }
function PD-WriteJson([string]$f, $o) { try { [IO.File]::WriteAllText($f, (PD-Json $o), (New-Object Text.UTF8Encoding($false))) } catch {} }
function PD-Sha256File([string]$f) { (Get-FileHash -Algorithm SHA256 -Path $f).Hash.ToLower() }
function PD-Sha256Text([string]$s) { $b = [Text.Encoding]::UTF8.GetBytes($s); (-join ([Security.Cryptography.SHA256]::Create().ComputeHash($b) | ForEach-Object { $_.ToString('x2') })) }

# ---- ThawSpace / place that survives a Deep Freeze restart (6: queue) ----
function PD-ThawPath {
  foreach ($v in (Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -ErrorAction SilentlyContinue)) {
    if ($v.VolumeName -match 'thaw' -or (Test-Path ($v.DeviceID + '\ThawSpace'))) { $p = $v.DeviceID + '\DavanPCDoctor'; New-Item -ItemType Directory -Force $p | Out-Null; return $p }
  }
  $null
}
function PD-DeepFreeze {
  # Deep Freeze Standard: state from its driver / registry (no DFC.exe command line). frozen | thawed | none
  $r = @{ state = 'none'; ver = ''; thaw = (PD-ThawPath) }
  $svc = Get-Service -Name 'DFServ' -ErrorAction SilentlyContinue
  if ($svc) {
    $r.state = 'frozen'
    try { $k = Get-ItemProperty 'HKLM:\SOFTWARE\Faronics\Deep Freeze 6' -ErrorAction Stop; if ($k.'DF Status' -eq 0 -or $k.'DF Status' -eq 'Thawed') { $r.state = 'thawed' } } catch {}
    try { $f = Get-Item "$env:SystemRoot\System32\DFC.exe","$env:ProgramFiles\Faronics\Deep Freeze\Install C-0\DF5Serv.exe" -ErrorAction SilentlyContinue | Select-Object -First 1; if ($f) { $r.ver = $f.VersionInfo.ProductVersion } } catch {}
    # 1.35 (user, 05-Nov-2026: "it is Thawed but PC Doctor says Frozen"): the old marker test said "thawed" only for the FIRST minute after a boot and
    # "frozen" for the rest (and a Frozen PC could read "thawed" from the marker kept in the frozen image). Now ONCE per boot, from what really survived:
    # this boot's first run compares the boot id it wrote last session into a file (L) with the one it told DB5 (R). Same = the write survived the
    # restart = Thawed. Different = the file went back to the frozen image = Frozen. The answer is kept for the whole boot (state\df_state.json).
    # (The very first boot after you set Boot Frozen reads Thawed once: Deep Freeze keeps everything written until that restart.)
    if (!$PD.Test -and $r.state -ne 'thawed') {
      try { $boot = (Get-CimInstance Win32_OperatingSystem).LastBootUpTime.ToString('s'); $cf = Join-Path $PD.Root 'state\df_state.json'; $c = PD-ReadJson $cf
        if ($c -and [string]$c.boot -eq $boot -and $c.state) { $r.state = [string]$c.state }
        else { $m = Join-Path $PD.Root 'state\df_marker.txt'; $loc = ''; if (Test-Path $m) { $loc = (Get-Content $m -Raw).Trim() }
          $hw = PD-Hwid; $rem = ''; if ($hw) { $rem = [string](PD-Db GET ('lab/pcs/' + $hw + '/dfBoot')) }
          if ($hw -and $PD.Online) {
            $r.state = $(if (!$rem -or ($loc -and $loc -eq $rem)) { 'thawed' } else { 'frozen' })
            PD-Db PATCH ('lab/pcs/' + $hw) @{ dfBoot = $boot } | Out-Null
            Set-Content $m $boot; PD-WriteJson $cf @{ boot = $boot; state = $r.state } } } } catch {}
    }
  }
  $r
}

# ---- identity + login ----
function PD-LoadId { $PD.Id = PD-ReadJson (Join-Path $PD.Root 'id.json'); $PD.Id }
function PD-SaveId { PD-WriteJson (Join-Path $PD.Root 'id.json') $PD.Id }
function PD-Fingerprint {
  $cs = Get-CimInstance Win32_ComputerSystemProduct -ErrorAction SilentlyContinue
  $bb = Get-CimInstance Win32_BaseBoard -ErrorAction SilentlyContinue
  $cpu = Get-CimInstance Win32_Processor -ErrorAction SilentlyContinue | Select-Object -First 1
  $nic = Get-CimInstance Win32_NetworkAdapter -Filter 'PhysicalAdapter=True' -ErrorAction SilentlyContinue | Where-Object { $_.MACAddress -and $_.PNPDeviceID -match '^PCI' } | Select-Object -First 1
  $disks = @(Get-CimInstance Win32_DiskDrive -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceType -ne 'USB' } | ForEach-Object { ($_.SerialNumber + '').Trim() } | Where-Object { $_ })
  $ram = @(Get-CimInstance Win32_PhysicalMemory -ErrorAction SilentlyContinue | ForEach-Object { ($_.SerialNumber + '').Trim() } | Where-Object { $_ })
  $inst = ''; try { $inst = [string](Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion').InstallDate } catch {}
  @{ bu = [string]$cs.UUID; bb = [string]$bb.SerialNumber; mac = [string]$nic.MACAddress; cpu = [string]$cpu.ProcessorId; disks = $disks; ram = $ram; inst = $inst;
     model = ([string]$cs.Vendor + ' ' + [string]$cs.Name).Trim() }
}
function PD-Register([switch]$New) {
  if ($PD.Test) { throw 'test mode never registers' }   # 1.6: the GitHub test machine registered itself as a PC
  $fp = PD-Fingerprint
  $body = @{ fp = $fp; name = $env:COMPUTERNAME; inst = $fp.inst; ver = (PD-AgentVer) }
  if (!$New -and $PD.Id) { $body.hwid = $PD.Id.hwid; $body.key = $PD.Id.key }
  $r = Invoke-RestMethod -Method Post -Uri ($PD.Worker + '/lab/pc') -Body (PD-Json $body) -ContentType 'text/plain' -TimeoutSec 40
  if (!$r.ok) { throw ('register: ' + $r.msg) }
  if ($r.key) { $PD.Id = [pscustomobject]@{ hwid = $r.hwid; key = $r.key; refresh = ''; known = [bool]$r.known; name = $r.name; merge = $r.merge } }
  $t = Invoke-RestMethod -Method Post -Uri ('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + $PD.Key) -Body (PD-Json @{ token = $r.token; returnSecureToken = $true }) -ContentType 'application/json' -TimeoutSec 30
  $PD.Tok = $t.idToken; $PD.TokExp = (Get-Date).AddSeconds([int]$t.expiresIn - 300)
  $PD.Id | Add-Member -NotePropertyName refresh -NotePropertyValue $t.refreshToken -Force
  PD-SaveId; $r
}
function PD-Token {
  if ($PD.Test) { return $null }
  if ($PD.Tok -and (Get-Date) -lt $PD.TokExp) { return $PD.Tok }
  if (!$PD.Id) { PD-LoadId | Out-Null }
  if ($PD.Id -and $PD.Id.refresh) {
    try {
      $t = Invoke-RestMethod -Method Post -Uri ('https://securetoken.googleapis.com/v1/token?key=' + $PD.Key) -Body ('grant_type=refresh_token&refresh_token=' + $PD.Id.refresh) -ContentType 'application/x-www-form-urlencoded' -TimeoutSec 30
      $PD.Tok = $t.id_token; $PD.TokExp = (Get-Date).AddSeconds([int]$t.expires_in - 300); return $PD.Tok
    } catch { PD-Log ('refresh failed: ' + $_.Exception.Message) }
  }
  # 1.34: a PC whose key was replaced (two PCs were once merged by mistake) registers again as a NEW PC by itself
  try { PD-Register | Out-Null } catch { if ($_.Exception.Message -match 'key does not match') { PD-Log 'key lost - registering again as a new PC'; PD-Register -New | Out-Null } else { throw } }
  $PD.Tok
}
function PD-Hwid { if (!$PD.Id) { PD-LoadId | Out-Null }; if ($PD.Id) { $PD.Id.hwid } else { '' } }

# ---- DB5 REST; a failed write goes to the queue (ThawSpace file if present, else memory) and is sent later ----
function PD-Db([string]$Method, [string]$Path, $Body = $null, [string]$Query = '', [switch]$NoQueue) {
  if ($PD.Test) { return $null }   # test mode (Windows runner) never touches DB5
  try {
    # 1.99: a PUT of nothing ("clear this") was sent with no body, Firebase refused it and the old value stayed (the waiting-fixes list ran again every
    # 5 min - B7 Rename x85, B8 every 5 min); clearing is a DELETE now
    if ($Method -eq 'PUT' -and $null -eq $Body) { $Method = 'DELETE' }
    $u = $PD.Db + '/' + $Path + '.json?auth=' + (PD-Token) + $(if ($Query) { '&' + $Query } else { '' })
    $p = @{ Method = $Method; Uri = $u; TimeoutSec = 30; ContentType = 'application/json; charset=utf-8' }
    if ($null -ne $Body) { $p.Body = [Text.Encoding]::UTF8.GetBytes((PD-Json $Body)) }
    $r = Invoke-RestMethod @p
    $PD.Online = $true; if ($Method -ne 'GET') { $PD.LastSent = Get-Date }
    return $r
  } catch {
    $PD.Online = $false; $PD.LastErr = $_.Exception.Message
    if ($Method -ne 'GET' -and !$NoQueue) { PD-Enqueue $Method $Path $Body }
    return $null
  }
}
function PD-QueueFile { $t = PD-ThawPath; if ($t) { Join-Path $t 'queue.jsonl' } else { $null } }
function PD-Enqueue($Method, $Path, $Body) {
  $row = PD-Json @{ m = $Method; p = $Path; b = $Body; t = (PD-NowMs) }
  $f = PD-QueueFile
  if ($f) { try { Add-Content -Path $f -Value $row -Encoding UTF8; return } catch {} }
  if ($PD.Queue.Count -gt 5000) { $PD.Queue.RemoveAt(0) }
  [void]$PD.Queue.Add($row)
}
function PD-FlushQueue {
  $rows = New-Object System.Collections.ArrayList
  $f = PD-QueueFile
  if ($f -and (Test-Path $f)) { Get-Content $f -Encoding UTF8 | ForEach-Object { [void]$rows.Add($_) }; Remove-Item $f -Force }
  $rows.AddRange($PD.Queue); $PD.Queue.Clear()
  $sent = 0
  foreach ($r in $rows) {
    try { $o = $r | ConvertFrom-Json } catch { continue }
    $res = PD-Db $o.m $o.p $o.b -NoQueue
    if ($PD.Online) { $sent++ } else { PD-Enqueue $o.m $o.p $o.b }
  }
  if ($sent) { PD-Log "queue: sent $sent saved rows" }
  $sent
}
function PD-QueueCount { $n = $PD.Queue.Count; $f = PD-QueueFile; if ($f -and (Test-Path $f)) { $n += @(Get-Content $f).Count }; $n }

# ---- settings (lab/cfg, every hour; fallback pcdoctor/cfg-default.json, then the last copy on disk) ----
function PD-Cfg([switch]$Force) {
  if (!$Force -and $PD.Cfg -and ((Get-Date) - $PD.CfgAt).TotalMinutes -lt 60) { return $PD.Cfg }
  $c = PD-Db GET 'lab/cfg'
  if (!$c) { try { $c = Invoke-RestMethod -Uri ($PD.Raw + 'cfg-default.json?t=' + (PD-NowMs)) -TimeoutSec 30 } catch {} }
  $f = Join-Path $PD.Root 'state\cfg.json'
  if ($c) { PD-WriteJson $f $c } else { $c = PD-ReadJson $f }
  $PD.Cfg = $c; $PD.CfgAt = Get-Date; $c
}
function PD-Thr([string]$k, $def) { $c = PD-Cfg; if ($c -and $c.thr -and $null -ne $c.thr.$k) { $c.thr.$k } else { $def } }
function PD-Group([string]$name) {
  # 4: the longest prefix in lab/cfg/groups wins (A5 -> A = Lab 1, PUC2 -> PUC); a laptop -> SA
  $c = PD-Cfg; $best = ''
  if ($c -and $c.groups) { foreach ($p in $c.groups.PSObject.Properties.Name) { if ($name -like ($p + '*') -and $name.Substring($p.Length) -match '^\d+$' -and $p.Length -gt $best.Length) { $best = $p } } }
  if (!$best -and (Get-CimInstance Win32_SystemEnclosure -ErrorAction SilentlyContinue).ChassisTypes -match '^(8|9|10|14|30|31|32)$') { $best = 'SA' }
  $best
}
function PD-AgentVer { $v = PD-ReadJson (Join-Path $PD.Root 'state\running.json'); if ($v) { [string]$v.ver } else { '0' } }
function PD-Alert([string]$kind, [string]$title, [string]$body, [string]$color = 'red') {
  if ($PD.Test) { return }
  try { Invoke-RestMethod -Method Post -Uri ($PD.Worker + '/lab/alert') -Body (PD-Json @{ idToken = (PD-Token); kind = $kind; title = $title; body = $body; color = $color }) -ContentType 'text/plain' -TimeoutSec 30 | Out-Null } catch { PD-Log ('alert not sent: ' + $_.Exception.Message) }
}
# 1.113 (user, 04-Dec-2026: PUC2020 sat silent for 41 h with PC Doctor stuck): a SECOND, tiny watchdog task (SYSTEM, every 5 min, plain PowerShell, no
# dependency on the loader or agent). If state\hb.txt is older than 10 min it kills the stuck loader / agent and restarts PCDoctorSvc; it also starts a stopped
# Mesh Agent. At most once per 20 min and 3 tries, then waits 6 h. The agent (re)installs it hourly - existing PCs get it with the normal update.
$PD_WD_SCRIPT = @'
$Root = "$env:ProgramData\DavanPCDoctor"; $st = "$Root\state"; $f = "$st\wd.txt"
try {
  $now = [int64]([DateTime]::UtcNow - (New-Object DateTime 1970, 1, 1)).TotalMilliseconds
  try { [IO.File]::WriteAllText("$st\wd_run.txt", [string]$now) } catch {}
  $os = Get-WmiObject Win32_OperatingSystem; $up = ((Get-Date) - [Management.ManagementDateTimeConverter]::ToDateTime($os.LastBootUpTime)).TotalMinutes
  if ($up -lt 12) { exit }
  $m = Get-Service 'Mesh Agent' -ErrorAction SilentlyContinue; if ($m -and $m.Status -ne 'Running') { Start-Service 'Mesh Agent' -ErrorAction SilentlyContinue }
  $hb = 0; try { $hb = [int64]([IO.File]::ReadAllText("$st\hb.txt").Trim()) } catch {}
  if (($now - $hb) / 60000 -lt 10) { exit }
  $n = 0; $at = 0; try { $a = ([IO.File]::ReadAllText($f).Trim() -split ' '); $n = [int]$a[0]; $at = [int64]$a[1] } catch {}
  if (($now - $at) -gt 21600000) { $n = 0 }
  if ($n -ge 3 -or ($now - $at) -lt 1200000) { exit }
  foreach ($pp in @(Get-WmiObject Win32_Process -Filter "Name='powershell.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match 'DavanPCDoctor\\(loader|bin\\agent)\.ps1' })) { try { [void]$pp.Terminate() } catch {} }
  Restart-Service PCDoctorSvc -Force -ErrorAction SilentlyContinue
  Start-Sleep 20
  schtasks.exe /run /tn 'Davan PC Doctor' | Out-Null
  [IO.File]::WriteAllText($f, ([string]($n + 1) + ' ' + [string]$now))
  Add-Content "$Root\log\watchdog.log" ((Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + ' silent ' + [math]::Round(($now - $hb) / 60000) + ' min - restarted PC Doctor (try ' + ($n + 1) + ')') -ErrorAction SilentlyContinue
} catch {}
'@
function PD-EnsureWatchdog {   # 1.125: the task is made from an XML file (the old command-line /tr lost its quotes, so the task existed but never ran); an existing task whose action does not name watchdog.ps1 is made again
  try {
    $f = Join-Path $PD.Root 'watchdog.ps1'
    if (!(Test-Path $f) -or ([IO.File]::ReadAllText($f) -ne $PD_WD_SCRIPT)) { [IO.File]::WriteAllText($f, $PD_WD_SCRIPT) }
    $q = (& schtasks.exe /query /tn 'Davan PC Doctor Watchdog' /xml 2>&1 | Out-String)
    $script:WD_TASK = ($q -match 'watchdog\.ps1')
    $wmark = Join-Path $PD.Root 'state\wd_task_v2.txt'   # 1.128: every PC gets the XML-made task once - it was proven on GUJJARSONY (ran every 5 min, result 0, restarted a silent agent); the old command-line tasks never wrote their run mark
    if (!$script:WD_TASK -or !(Test-Path $wmark)) {
      $ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
      $x = '<?xml version="1.0" encoding="UTF-16"?><Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"><Triggers><TimeTrigger><Repetition><Interval>PT5M</Interval><StopAtDurationEnd>false</StopAtDurationEnd></Repetition><StartBoundary>2026-01-01T00:00:00</StartBoundary><Enabled>true</Enabled></TimeTrigger></Triggers>' +
        '<Principals><Principal id="Author"><UserId>S-1-5-18</UserId><RunLevel>HighestAvailable</RunLevel></Principal></Principals>' +
        '<Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><ExecutionTimeLimit>PT10M</ExecutionTimeLimit><Enabled>true</Enabled></Settings>' +
        '<Actions Context="Author"><Exec><Command>' + $ps + '</Command><Arguments>-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $f + '"</Arguments></Exec></Actions></Task>'
      $xf = Join-Path $PD.Root 'state\wd_task.xml'; [IO.File]::WriteAllText($xf, $x, [Text.Encoding]::Unicode)
      $o = (& schtasks.exe /create /tn 'Davan PC Doctor Watchdog' /xml $xf /f 2>&1 | Out-String); if ($LASTEXITCODE) { PD-Log ('watchdog task: ' + $o.Trim()) }
      & schtasks.exe /run /tn 'Davan PC Doctor Watchdog' 2>&1 | Out-Null
      $script:WD_TASK = ((& schtasks.exe /query /tn 'Davan PC Doctor Watchdog' /xml 2>&1 | Out-String) -match 'watchdog\.ps1')
      if ($script:WD_TASK) { try { Set-Content $wmark ([string](PD-NowMs)) } catch {} }
    }
  } catch { PD-Log ('watchdog install: ' + $_.Exception.Message) }
}
# tell the Console when the watchdog had to restart PC Doctor (once per episode), then clear the counter
function PD-WatchdogReport {
  try {
    $f = Join-Path $PD.Root 'state\wd.txt'; if (!(Test-Path $f)) { return }
    $a = ([IO.File]::ReadAllText($f).Trim() -split ' '); $n = [int]$a[0]; if ($n -lt 1) { return }
    $ago = [math]::Round(((PD-NowMs) - [int64]$a[1]) / 60000)
    PD-Event 'watchdog' '🐕' ("PC Doctor was stuck and the watchdog restarted it ($n time(s), last $ago min ago) - details in log\watchdog.log") @{ n = $n } | Out-Null
    [IO.File]::WriteAllText($f, '0 ' + $a[1])
  } catch {}
}
# 1.114 (user, 04-Dec-2026: "the PC window must tell me how much RAM I have and can use, whether it talks to the server, and whether the watchdog is live"):
# RAM installed vs usable (read hourly), and the watchdog state (its last run + tries, read from its own small files every minute)
function PD-RamFacts {
  try { $in = (Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum; $cs = Get-CimInstance Win32_ComputerSystem
    $vid = (Get-CimInstance Win32_VideoController | Where-Object { $_.AdapterRAM } | Measure-Object -Property AdapterRAM -Maximum).Maximum
    @{ inst = [math]::Round($in / 1GB, 1); use = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1); vid = [int]([math]::Round($vid / 1MB)) } } catch { $null }
}
function PD-WdState {
  try { $r = 0; $f = Join-Path $PD.Root 'state\wd_run.txt'; if (Test-Path $f) { $r = [int64]([IO.File]::ReadAllText($f).Trim()) }
    $n = 0; $at = 0; $g = Join-Path $PD.Root 'state\wd.txt'; if (Test-Path $g) { $a = ([IO.File]::ReadAllText($g).Trim() -split ' '); $n = [int]$a[0]; $at = [int64]$a[1] }
    @{ ok = [bool]($r -gt 0 -and ((PD-NowMs) - $r) -lt 720000); at = $r; n = $n; nAt = $at; task = [bool]$script:WD_TASK } } catch { @{ ok = $false; at = 0; n = 0; task = $false } }
}
function PD-Event([string]$k, [string]$icon, [string]$txt, $extra = $null) {
  $t = PD-NowMs; $e = @{ t = $t; k = $k; icon = $icon; txt = $txt }
  if ($extra) { foreach ($p in $extra.Keys) { $e[$p] = $extra[$p] } }
  PD-Db PUT ('lab/events/' + (PD-Hwid) + '/e' + $t) $e | Out-Null
  $e
}

# 05-Nov-2026 (user: "a PowerShell window opens at start with red Get-Content errors"): Windows 11 opens "powershell -WindowStyle Hidden" in
# Windows Terminal, which ignores Hidden - so the tray showed a console. The tray now starts through wscript (window style 0 = never shown).
# Run as SYSTEM by the agent at every start (old installs fix themselves) and by install.ps1.
function PD-TrayLauncher {
  # 1.21 (user, 05-Nov-2026: "PC Doctor got uninstalled, I pressed nothing" - the agent was running; the tray had been closed with its
  # console window): the launcher starts the tray only when it is not running, and a task runs it for every signed-in user at sign-in
  # and every 10 minutes, so a closed / crashed tray comes back by itself (the tray's own lock keeps one copy)
  $v = Join-Path $PD.Root 'tray-start.vbs'; $tp = Join-Path $PD.Root 'bin\tray.ps1'
  $body = (@(
    'On Error Resume Next',
    'Set w = GetObject("winmgmts:\\.\root\cimv2")',
    'If WScript.Arguments.Count = 0 Then',
    '  For Each p In w.ExecQuery("SELECT CommandLine FROM Win32_Process WHERE Name=''powershell.exe''")',
    '    If InStr(LCase(p.CommandLine & ""), "davanpcdoctor\bin\tray.ps1") > 0 Then WScript.Quit',
    '  Next',
    'End If',
    'x = ""',
    'If WScript.Arguments.Count > 0 Then',
    '  If WScript.Arguments(0) = "/show" Then x = " -show"',
    'End If',
    ('CreateObject("WScript.Shell").Run "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File ""' + $tp + '""" & x, 0, False')) -join "`r`n")   # 1.28: own brackets - the comma bound tighter than + and put the path on its own line
  try { if (!(Test-Path $v) -or (Get-Content $v -Raw -ErrorAction Stop).Trim() -ne $body) { [IO.File]::WriteAllText($v, $body, [Text.Encoding]::ASCII) } } catch {}
  $run = 'wscript.exe "' + $v + '"'; $k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run'
  try { if ((Get-ItemProperty $k -Name DavanPCDoctor -ErrorAction SilentlyContinue).DavanPCDoctor -ne $run) { Set-ItemProperty $k 'DavanPCDoctor' $run } } catch {}
  try { if (!(Get-ScheduledTask -TaskName 'Davan PC Doctor Tray' -ErrorAction SilentlyContinue)) {
      $tg = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 10)
      Register-ScheduledTask -TaskName 'Davan PC Doctor Tray' -Action (New-ScheduledTaskAction -Execute 'wscript.exe' -Argument ('"' + $v + '"')) `
        -Trigger @((New-ScheduledTaskTrigger -AtLogOn), $tg) -Principal (New-ScheduledTaskPrincipal -GroupId 'S-1-5-32-545' -RunLevel Limited) `
        -Settings (New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 2) -MultipleInstances IgnoreNew) -Force | Out-Null } } catch {}
  $v
}
