# NOTES - PC Doctor (Davan PC Doctor, Console lab.html, agent, tray, Android app, Phone Doctor)

**🖥️ 27-Dec: PC Doctor's remote server (davan-mesh) is BACK. Money + Business have their own cloud machine; notes: money/ORACLE.md in davan-scraper.**
Read this for ANY PC Doctor work. Newest first. Session story: SESSION-2026-12-04-pcdoctor.md. History: CHANGELOG-lab.md. Plan: ROADMAP-pcdoctor.md.
Tools to read PCs: davan-scraper Actions DB5 cmd / peek / book / remove PC (CLAUDE.md has the rules).

## ⏭️ 1-Jan-2027: GUJJAR laptop (hwid 90e4cc49c04fec48) suddenly slow (OPEN: AddInProcess source)
- Slow spell 4:51 - 5:11 pm: ONE firefox process (tab / extension, not known which) went 2 GB -> 6.8 GB, RAM 98%, disk 100% busy from 5:05, C: 10.5% -> 6.4% (page file, inferred). Back to normal by 5:13 (RAM 64%, disk 5%, C: 9.9%). RAM is 80-90% full on normal days too (16 GB).
- The user thinks that Firefox process was the STAFF APP page (not proven). It fits: one full CPU core busy 4:51 - 5:06 pm = a page stuck in a loop. v2068 was the newest live build then (v2069 came 5:15). Read so far: the v2065 semester archive (a few MB, not it), date loops, observers, timers: no endless loop found. load_report covers only 20 s after opening. NEXT: which page was open, and Firefox about:processes when it happens again.
- AddInProcess: about 48% CPU, 4 MB RAM, for most of 26-27 Dec, half of 31 Dec, short bursts 1 Jan (also seen 5 Nov). Miner-like, NOT proven. Path / parent / command line unknown: the agent has no read-only process check. DONE: proc_info in agent 1.134. Do not quarantine AddInProcess.exe itself (normally a real .NET file). Defender lists 56 threats in its history. csagtprosvc: file.net ties csagtpro.exe to C:\Windows\SysWOW64\nlcspro (monitoring type program, maker unknown) - ask the user, check path + signer.
- 2 blue screens 0x7E (17 + 28 Dec), each after a WATCHDOG (display) dump 8 min earlier; NVDisplay.Container crashes 28 + 31 Dec. SSD 81-83 C.
- 1-Jan 5:34 pm: proc_info (agent 1.134) ran; results + next steps are in the PRIVATE repo davan-scraper docs/GUJJAR-MALWARE-2027-01-01.md.
- Fix book: stop_program firefox + restart added, waiting for the user's OK. Nothing was changed on the laptop.

## ⏭️ 1-Jan-2027: 🛍️ Meesho watcher ready (fix `watcher_ready`, agent 1.133) for GUJJARSONY (hwid fc7e898392f38675)
- Firefox policies.json: ExtensionSettings force_installed Tampermonkey (Mozilla latest.xpi) + 3rdparty jsonImport -> watch-tm-1.json (hash in fixes.ps1 $PD_WATCH, or lab/cfg watcher {url, hash}). NEVER change watch-tm-1.json (hash); a new watcher needs nothing here, it updates itself (v4.2 boot).
- Tested: Linux Firefox 162 + Tampermonkey 5.5.1, and the Windows test Action (real Firefox). Only the user can paste the setup code (My Business > Settings > Laptop watcher) and log in to Meesho / Amazon.
- Queued in the Sony's fix book 1-Jan (the user asked for it in the chat). The Sony last reported 21-Dec 10:37: it runs when it is on and has taken agent 1.133. NEXT: read lab/book/fc7e898392f38675 and check verify = Tampermonkey is in Firefox.

## ⏭️ 28-Dec-2026: GUJJAR laptop (hwid 90e4cc49c04fec48) - HP LaserJet 1020 Plus on USB "not recognized" (OPEN, waiting for the user's cable test)
- Read live on the laptop (read-only): "Unknown USB Device (Port Reset Failed)", code 43, VID_0000. Same failure on 2 ports of 2 different USB controllers (4:07 pm Hub_#0001, 4:09 pm + 5:23 pm Hub_#0002), another USB device works. Driver "HP LaserJet 1020" is already installed. So not Windows / driver / port: USB cable first (NUTANA1's 1020 had the same code 43 on 04-Dec, a new cable fixed detection), then the printer's own USB socket / board. Nothing changed on the laptop.
- Next: other short USB A-B cable straight into the laptop. Still code 43 -> try the printer + that cable on another PC. If detected but not printing: check the HP1020 print processor / port.

## ⏭️ 18-Dec-2026: NUTANA1 (hwid dbc3caab1a11e42d) restarts by itself + "Printer ?: ?"
- RESTARTS = POWER, not Windows: crash_info 18-Dec: 12 Kernel-Power 41 in 14 days, all code 0, no power button, no blue screen, no minidump, 0 WHEA, 0 disk errors. 17 Dec 14:37, 14:46, 14:51, 14:58, 15:04, 16:47, 17:25; 18 Dec 15:04, 15:10 - each back up in 1-2 min. Only 17 Dec 14:33 was a mains cut (ASHOK cut at 14:34 too); all the others ONLY on NUTANA1 => its own power path: power cable / socket / extension board / its UPS, or the old SMPS (H61 board, i3-2120). Board temp 28 C fixed value (fake on H61, no real CPU temp on Win7). User to check cable + socket first, then swap SMPS.
- PRINTER: 7 errors = event 315 "failed to share Canon LBP2900, error 2114" (Server service off) once per start - printing works. Agent 1.131 stops calling it a Printer error; printer_unshare DONE 18-Dec (WMI, verified not shared; ↩ Undo in the book). share_diag fails on Win7 ("The parameter is incorrect") - open.
- 5050x event 7023 "WMI Performance Adapter terminated" on NUTANA1 (Win7 + PC Doctor perf reads) gave a false "Windows damaged" once the printer verdict cleared - agent 1.132 counts it as harmless (PD-ScmOther); verified 18-Dec: verdict now "Power cuts / no UPS" (13 KP41 in 7 days) = correct. Open: stop the agent's perf reads causing it on Win7.

## ⏭️ 12-Dec-2026: NEESHA (HP Pavilion 15-cs3xxx, hwid ed45ad657076070f, new PC, grp SA, user lokes)
- 17-Dec-2026: read DB5 with `bash /home/user/davan-scraper/tools/peek5.sh "paths" "filter" maxc` (Cloudflare worker v41 /peek5, same output as the DB5 peek Action, no GitHub minutes). DB5 cmd / book / DB2 peek are still Actions.
- 8 GB RAM (7.8 usable), SK hynix BC501 256 GB NVMe SSD, i5-1035G1, Win10 Home 19045. Built-in keyboard faulty (W also sends Enter, ghost Win key opened Device Manager) - only one keyboard device (PS/2 HPQ8001), no software cause; USB keyboard works; replace top cover. Touch screen = G2Touch 2A94:504D, user disabled it.
- Windows time zone wrong (taskbar IST but UTC reports ~12 h ahead) - user to set UTC+05:30.
- Agent 1.130 fix office_install: DONE on NEESHA 12-Dec (79 min, O365ProPlusRetail 16.0.20326.20440, verify ok). Not activated - user signs in later. Works for any PC from the 🩺 fix book.

## ✅ 09-Dec-2026: "?" in PC alert titles fixed (agent 1.129, PD-Json escapes non-ASCII). User asked why PC Doctor alerts kept coming after "stop all": that switch was Widget updates (davan_pub/release_ctl stopAll); PC alerts are stopped by Console ☁️ Alerts (lab/cfg alertsOn) or the 🔔 page lab_* rows - all were ON. Check the next PC alert shows ✅ / 🪟.

## ⏭️ 1DAVAN / GUJJAR (ASUS TUF A15, hwid 90e4cc49c04fec48) arrow keys dead (05-Dec-2026)
- driver_info (agent 1.128, match Keyboard|kbd|i8042|ATK|ASUS System): built-in keyboard = Standard PS/2 Keyboard (keyboard.inf, ACPI\VEN_MSFT&DEV_0001), signed, no error; ASUS System Control Interface v3 3.1.73.0 (19-Oct-2026); rogkb.inf 1.0.47.0 in the store (not bound). Windows 11 build 26300 (Insider build). External USB mice (Lenovo, Dell) connected. => no driver fault. BIOS test (user, 05-Dec): arrows dead in BIOS too, sometimes work = HARDWARE (keyboard ribbon / connector or the keyboard itself). Advised: shop reseats ribbon first, else replace keyboard; meanwhile USB keyboard or PowerToys remap. Nothing for PC Doctor to fix.
- 1st driver_info (c179644884655817, wide match incl. HID|Fn) stayed 'running' and the PC stopped reporting for ~30 min; the 2nd (narrow match) finished in ~1 min. Mesh pdlog could not find the device by meshId end. Check whether driver_info can hang the agent (Win32_PnPSignedDriver) before using wide matches.

## ⏭️ GUJJARSONY touchpad blue screen - FACTS read from the laptop (05-Dec-2026, driver_info on agent 1.128)
- Touchpad = Synaptics SMBus ClickPad, ACPI\SYN2706 (hw ACPI\VEN_SYN&DEV_2706), on the Intel SMBus controller PCI 8086:1E22 (Synaptics SMBus Driver). Laptop SVF15218SNW, BIOS R0250DA, Windows 10 build 19045.
- ACTIVE (crashing): Synaptics 19.0.19.13 (06-Oct-2015): oem66.inf (synpd, touchpad) + oem76.inf (synsmbdrv), SynTP.sys 19.0.19.13 (service Running). Crash dump 05-Dec 09:31: 0x3B / 0xC0000005 inside SynTP.sys at RVA 0x4aec9.
- Also in the driver store: 19.0.15.2 (09-Jul-2015): oem57.inf + oem6.inf; 19.4.5.3 (19-Apr-2017): oem91.inf + oem96.inf (the newer one the user tried - 'not compatible', symptom not yet asked).
- Web: Sony gives no Windows 10 drivers for this model; no known fix for this exact build found. NOT guessing: options = (1) switch to 19.0.15.2 from the store (nothing to download), (2) Windows' plain driver (touchpad basic only; needs the compatible-ID check first - driver_info does not print CompatibleID yet), (3) 19.4.5.3 (already tried). Each = one-click PC Doctor fix with undo, user taps Approve; verify = no new SynTP crash dump for ~7 days (dump_send after each blue screen). ASK the user what went wrong with 19.4.5.3 and which option to test first.

## ⏭️ OPEN ITEMS after the 01-04 Dec PC Doctor session (start here)
- 04-Dec end of session, still open: (1) SHIVARAJ RAM: BIOS iGPU memory set to 512M (UMA Specified) + bcdedit limit removed - verify ~7 GB usable in lab/pcs/<hwid>/inv after restart. (2) NUTANANEW: spooler fix c179636251829572 waits for OK; printers result unread. (3) Untested on devices: app a3 downloads, 📦 Downloads page, tray rows RAM/Server/Watchdog + '👉 What to do', watchdog. (4) Tray bars: CPU / Disk busy at 0% show an empty bar (normal, not a bug); the tray 'Printer ?: ?' line is the old print-event notice, clears by itself. (5) Not built: silent-PC alert, night auto-reboot, smart plug; Console does not yet show lab/now ramIn/ramUse/ramVid/err/wd. (6) PCDoctor-Offline.zip is a stale 1.113 snapshot.
- 05-Dec WATCHDOG BUG (user saw tray: Watchdog 'Installed but has not run for a while'): lab/now wd on ALL 8 PCs = task true, at 0 -> the scheduled task 'Davan PC Doctor Watchdog' exists but state\wd_run.txt is never written. Cause unknown (task /tr quoting? SYSTEM / execution policy? script error?). agent_log on NUTANA1 gave nothing yet. NEXT: add a read-only wd_check (schtasks /query /v for Last Run Time + Last Result, watchdog.ps1 exists, state files) and fix. Tray 1.59 / Console 1.53: overheating steps list has a tap-to-open Power Options line (max processor state 80-90%), shown only when the verdict is Overheating (GUJJARSONY's verdict is Blue screens - add the line there if the user wants).
- 05-Dec GUJJARSONY (Sony VAIO, Win10, agent 1.85 on 5 Dec, 6 blue screens in 90 days, 3 in 7 days = 0x3B driver; newest dump 5 Dec 09:31): the bsod check does not name the driver -> agent 1.123 dump_send (read-only, newest minidump -> DB5 lab/dump/<hwid>, deleted after 24 h; rule added). NEXT: when the PC is on 1.123, queue dump_send, read lab/dump/<hwid> via DB5 peek (maxc 2000000), parse with python minidump (module list + bugcheck arg2 address) -> name the driver. Sony was renamed GUJJARSONY -> GUJJAR on 5 Nov but GUJJAR is the ASUS TUF: user to tap Change back. Fan at full speed on a laptop: user asked why / silent mode (explained, not built). Console 1.52: Reports page per PC (copy results).
- 05-Dec GUJJARSONY BLUE SCREEN SOLVED (read from the dump, kernel triage dump PAGEDU64, build 19041): bugcheck 0x3B, arg1 0xC0000005 (access violation), faulting address inside SynTP.sys = Synaptics TOUCHPAD driver built 06-Oct-2015 (RVA 0x4aec9). Advice given: update the Synaptics touchpad driver for the VAIO SVF15218SNW, or uninstall it so Windows uses the generic one; test with an external mouse. How the dump was read: dump_send -> lab/dump/<hwid> -> python parse (triage header 0x2000: DriverListOffset/Count, entries 0x90 bytes: name offset @0, DllBase @0x38, SizeOfImage @0x48; BugCheck params @0x40). Idea: a dump_driver step in the agent / a Console 'name the driver' button. wd_check (agent 1.127) still to run on a PC with 1.127 (GUJJARSONY was on 1.126: unknown command).
- B8: Win11 upgrade package already downloaded (C:\$WINDOWS.~BT, SoftwareDistribution\Download\6d5ba076...) restarted 03-Dec 15:49 despite upgrade_hold. User has NOT yet said yes to deleting those files (planned fix "🧹 Remove Windows 11 upgrade files", del=true). Until then: do not restart B8.
- 📱 PC Doctor Android app a3 (04-Dec; a2 = remote screen inside the app, a3 = can save downloads; Console 1.48 has a 📦 Downloads page): PCDoctor.apk + pcdoctor-app-version.json (apkVersion 3) = lab.html in a WebView; source davan-scraper widgets/pcdoctor (build.sh, Home Class key). A page change needs NO new APK (bump LAB_BUILD + run tools/pcdoctor_version.py); a Java change = new a<n> + apkVersion + ?v=. Not yet phone-tested - user to install and report. Next: SHIVARAJ ram_unlock (needs update_now approved first).
- 🖨️ PUC2020 Canon MF240 (04-Dec, SOLVED): the shifted-down print (top half empty, Excel only) was the generic 'Canon UFR II B/W Class Driver' (v4) on the shared printer. Windows cannot switch v4 -> v3 in place, so `printer_driver_set` (agent 1.119) ADDS a 2nd printer 'Canon MF240 Series UFRII LT (A4)' (real v3 driver, USB001, share 'Canon MF240 Series UFRII LT A4', A4) - the user's test print was correct. `printer_remove` (agent 1.120, Console 1.50, deletes, needs the Super Admin's tap) removed the old one (done 2:10 pm). The 'Error' state seen on the new one was only the printer being switched OFF. Default printer = per-user, PC Doctor (SYSTEM) cannot set it: user sets it by hand. STILL TO DO: SHIVARAJ adds \\PUC2020\Canon MF240 Series UFRII LT A4 (it could not print to the old share: PUC2020 denied anonymous logons -> queued waiting for OK: print_user on PUC2020 (done), save_login on SHIVARAJ (user also presses ▶ in tray Fixes tab), net_private + rpc_print (done on PUC2020)). Idea: make 'printer_driver_set + remove' a one-click 'Fix class-driver Canon' for other PCs. A fix approved BEFORE the PC reaches the new agent fails 'unknown command' - wait for the PC's new version first. Console 1.51: Fixes page has a 📋 Result button per entry (only that entry).
- 04-Dec 12:38: PUC2020 is BACK (setup via offline package, agent 1.113, tray shows Last sent). Agent 1.114: tray rows RAM / Server / Watchdog; lab/now has ramIn / ramUse / ramVid / err / wd (Console does not show them yet). SHIVARAJ: ram_unlock done (truncatememory removed), BIOS iGPU memory 2G -> 512M set by the user (Chipset > UMA Frame Buffer Size), restart pending - check RAM ~7 GB usable.
- 🐕 Agent 1.113 watchdog (04-Dec): PCs get it with the normal update; PUC2020 (15392eba74500a9b, agent 1.98, silent since 02-Dec 10 pm, not answering pings, remote agent offline) needs a VISIT once (setup said Access denied on bin\agent.ps1; PCDoctor-Fix.cmd at the site root = setup + step 0 unlock; PUC2020 has Deep Freeze (df true) - thaw first) - then it updates itself. NUTANANEW: spooler fix c179636251829572 waits for OK (stuck Canon job); screenshot test OK there (lock screen picture). Ideas offered, NOT built: silent-PC alert, night auto-reboot, smart plug.
- SHIVARAJ (a17ed4aad7ef5119, Ryzen 5 3400G): 8 GB stick but Windows sees 2 GB (ramGB 2, ramSticks 8 GB) -> Doctor wrongly says 'Too little RAM'. Agent 1.112 fix ram_unlock (find limit + remove, restart) queued for him; screenshot cmd c179635827910891 still queued at last look. Check lab/book + lab/shot/<hwid>.
- 📸 Screenshot (1.111) not yet tested on a real PC (Nutana1 was off at 1.110). Test: DB5 cmd screenshot -> DB5 peek lab/shot/<hwid>.
- Nutana1: default printer still Brother on davan3 (offline) - user to set Canon (NUTANANEW) as default; group not set (New PCs); KVRT scan + password change advised; restarts = power (old SMPS likely) - user to check.
- Other 3 office Windows 7 PCs: same path (Win7-Setup.bat v5 -> PCDoctor-Setup.cmd -> printer_localport for NUTANANEW printers).
- Offered, NOT built (user: "for now build nothing"): print from anywhere (way 2 PC Doctor print queue / way 3 Tailscale), "Set service to Manual" (Oracle services slow B7 start), "Tidy desktop", alert for random-named AppData startup items, tray update bar only on Update now.
- Option 2 prompt (live remote control from the Claude desktop app) is in the 📸 section below - give it when the user asks.
- Explained (no action): why NUTANANEW (Win11 25H2) printer double-click fails from Win7 (no guest, RPC privacy, Point-and-Print driver) - use printer_localport + print login. Chetak scooter tracker question answered (4G GPS tracker -> Traccar; model unconfirmed).

## 📸 Seeing a PC's screen (03-Dec-2026, agent 1.111 / Console 1.46)
Option 1 (built): Claude asks a screenshot itself - davan-scraper Action "DB5 cmd" pcs=<PC> kind=screenshot (read-only, no approval), wait ~1 min,
then "DB5 peek" lab/shot/<hwid> (field img = JPEG base64, ~50-150 KB) -> base64 -d to a .jpg in the scratchpad -> Read it. One slot per PC, auto-deleted
after 24 h; the PC shows "a screenshot was taken". Console: PC page -> 📸 Screenshot / 🖼️ Last screenshot. Use it instead of asking the user for photos.
Option 2 (live control, NOT in a cloud session): when the user asks for "the option 2 prompt", give him exactly this to paste into a NEW session in the
Claude desktop app on his laptop with Claude in Chrome switched on:
---
I am the Super Admin of Davan College. In my Chrome, open the PC Doctor Console https://harshgujjar.github.io/davan-attendance/lab.html (it logs
in by itself with my staff-app login; if it asks, the staff app is https://harshgujjar.github.io/davan-attendance/ - I am already logged in there).
You have my standing permission, do not ask again for these: open the Console and any page in it, open 🖥️ Remote screen for any college PC,
look at the remote desktop and click / type inside it (Settings, Devices and Printers, Control Panel, Task Manager, error boxes), press PC Doctor
buttons and fixes, take and read screenshots. Ask me first ONLY before: deleting files, uninstalling programs, changing or typing passwords,
formatting, buying anything, or anything that cannot be undone. Work step by step, tell me in one short line what you see and do, and stop and
tell me if something looks risky. Task: <WRITE THE TASK HERE, e.g. "open Nutana1, print a test page on Canon LBP2900 (NUTANANEW)">
---
(The user said: "in the different session it should not ask me what you are telling, I don't have permission etc - make it ready.")

## 🪟 Windows 7 in PC Doctor (03-Dec-2026, agent 1.101-1.103)
Nutana1 (Win7 Ultimate x64, i3-2120, was RTM): pcdoctor/win7/Win7-Setup.bat v5 installed SP1, KB2533552/4490628/4474419, .NET 4.8, WMF 5.1 (wusa after SoftwareDistribution rename - DISM said OK but did not apply), KB3140245, TLS 1.2; report in DB5 lab/diag/x_NUTANA1. PC Doctor runs there (hwid dbc3caab1a11e42d, remote agent ok) via common.ps1 stand-ins for missing Win8+ cmdlets. Nutana1 restarts = 17x Kernel-Power 41, no BugCheck -> power: morning ones = switched off at mains; 5 daytime = likely old SMPS (told user). Printers: NUTANANEW's Canon iR2006 + LBP2900 added on Nutana1 as 'Canon iR2006 (NUTANANEW)' / 'Canon LBP2900 (NUTANANEW)' (fix printer_localport 1.109-1.110 + save_login print user) - both Ready 03-Dec 19:40; Nutana1 default printer still Brother on davan3 (offline) - user told to change default. Group for Nutana1 not set (New PCs); logo now applies to ungrouped PCs (1.103); 1.105 Win7 logo = JPG + per-user policy, stand-ins return nothing (inventory ok). Malware on Nutana1: startup A.lnk / F.lnk (Davan College Startup folder, ACL-locked, pointing at %APPDATA%\ee*.exe already gone) - fix malware_remove (1.106-1.108: every profile, startup by name, takeown/icacls unlock, quarantine) -> inventory 03-Dec 19:07 shows A/F gone. User advised KVRT scan + password change. Offered: alert for random-named AppData startup items on all PCs. B8: Win11 upgrade restarted 03-Dec 15:49 from the already-downloaded package - hold re-run; user's YES pending to delete C:\$WINDOWS.~BT + SoftwareDistribution\Download (fix not built yet). User pasted the DB5 service-account key in chat and chose NOT to rotate it.

## 🖼️ Desktop logo + 🏷️ remote names (02-Dec-2026, Agent 1.93-1.95 / Console 1.32-1.37 / worker v34)
Later same day: B8 logo + black confirmed (1.94 SetSysColors); Console self-updates (lab-version console.build), 🔄 Reload in staff app, standalone reads staff login; B7 Clean freed 22 GB (keepAvd 0 works); 1.95 live Clean progress + rename-same-name loop fixed. 1.96: loader looks every 10 min, no test hold without test PCs; DB5 lab/cfg relOk=9999 (old loaders release at once). 1.97: lab/cfg policies win10 (upgrade_hold, groups A,B,PUC,D - not SA) + labstartup (startup_off WinZip/Adobe sync/Edge autolaunch/OneDrive, groups A,B), Console Settings -> 📜 Rules. 1.98: logo composed to screen size (Win11 ignored Center). Console 1.41: remote screen = login first, then gotonode after 3 s (Mesh dropped gotonode after login) - confirm with the user it opens directly. 1.99 (03-Dec): PATH self-repair (B8 lacked System32 -> no inventory) + PUT-null=DELETE (thaw queue repeated). Read a stuck PC's log: davan-scraper Action 'Mesh PC Doctor log' (node = meshId end). Offered (not built): 'Set service to Manual' for unused Oracle services; 'Tidy desktop' fix (move loose desktop files to a dated folder, no delete).
Logo: lab/cfg/wall {on, groups A,B,PUC,D, url (Cloudinary dat0khbet / davan_students preset, folder pcdoctor), ver}; per PC lab/pcs wall/wallT, PC reports wallSt; files C:\ProgramData\DavanPCDoctor\wallpaper (logo.*, own.*, state.json); tray 🖼️ Background (pw). Mesh names: davan-scraper mesh-names.yml + tools/mesh_names.py -> lab/meshdup; First run 02-Dec: 12 renamed OK (editdevice works), 1 duplicate (old offline Gujjarsony), client5 offline not linked (no PC Doctor). Wallpaper not yet seen on a real PC - check wallSt in lab/pcs after PCs reach 1.93.

## 🛑 PC Doctor upgrade_hold (02-Dec-2026, Agent 1.89 / Console 1.29)
B8 started the Win11 / feature upgrade 02-Dec 9:31 am; user wants every PC to STAY ON WINDOWS 10. B8: 1.90, upgrade_hold DONE 11:44 (Win10 22H2, no upgrade program running). B7 02-Dec: pending sectors back to 0 (disk alarm was transient), C: 1.8 GB free - Clean frees 12.2 GB. Fix upgrade_hold (policy + stops SetupHost / WindowsUpdateBox, no delete, Undo). B7 false alarms FIXED in 1.91 (disk_pend_ssd orange, scm of other programs -> old_service). printer \\LAB-1 vs rename to B8 - user to choose.

## 🖥️ PC Doctor WHEA fix (01-Dec-2026, Agent 1.86 / Console 1.28)
NUTANANEW (new desktop) showed 🔴 RAM error from one corrected PCIe WHEA event (28 Nov). Now ev.whea = memory only; ev.wheaFatal -> rule hw_fatal, ev.wheaBus -> rule hw_bus (5+ / 7 days).
New rule ids are added to DB5 lab/cfg/rules by lab_cfg_seed.py (daily job / DB5 rules Action) - run "DB5 rules" if hw_bus / hw_fatal are missing.
B8 (Windows LAB-1, hwid a56da38abe4ca323): registered 26 Nov 3:21 pm, agent NEVER ran (no ver/now/events). Tray runs but loader never did; re-run of setup HUNG at the GitHub download -> B8 cannot reach raw.githubusercontent.com. Setup + install.ps1 now fall back to the worker / GitHub API (01-Dec). If B8 still fails: the loader's own 3 roads are fine, so check the service (PowerShell check in the 01-Dec chat).
ROOT CAUSE found: B8's Windows PATH lacks the PowerShell folder ('powershell' is not recognized) -> service / task / loader never started the agent. Agent 1.88 uses the full path everywhere + setup repairs PATH; B8 re-ran setup 01-Dec 5:23 pm -> REPORTING (1.88, seen); Windows rename LAB-1 -> B8 waits for a Thawed restart.
PCDoctor-Check.bat (pcdoctor/, read-only) uploads text + screenshot to worker /lab/diag -> DB5 lab/diag/<hwid> (worker v32). Read it: DB5 peek lab/diag/<hwid>.
Lab 2 B1-B4, B6, B10 offline = lab closed for theory exams (user, 01-Dec) - not a problem; B7 + B8 are on for exam work.

## 🖥️ PC Doctor daily job (28-Nov-2026, staff v2044 / worker v31)
No timer any more (user: run only when I want). Button "▶ Run PC Doctor daily job now" on the PC Doctor page -> worker `?labdaily=1` -> davan-scraper lab-daily.yml.

## 🔵 PC Doctor Bluetooth fixes (08-Nov-2026, Agent 1.80 / Console 1.24)
Gujjar laptop's "BT DONGLE10 - Driver error": added bt_check / bt_restart / bt_reinstall (del = true, tap only). NOT yet run on the laptop - next: run bt_check from the Console
(read the result + hardware id), then restart, then reinstall. Not syntax-tested with pwsh (none in the cloud box). Read the laptop's DB5 fix book first (not done this session).

## ⏳ QUEUED: PC Doctor 🔧 Fix buttons (user, 07-Nov-2026: "keep in memory, build with another build" - NOT now)
- Per-PC 🔧 Fix section in every tray (works alone, offline) + the same per PC in the Console. Each button = a recipe: check -> only needed fixes -> check again
  -> ✅ / ❌ + why -> 🩺 book line + push. Buttons: 🖨️ Connect to a shared printer (Private net, saved print login, add printer, test page), 🖨️ Share my
  printers (sharing, print user, RPC), 🧾 Stuck print jobs, 🌐 Network / sharing, 🔓 Account locked out, 🧹 Disk full (asks first), 🐢 PC slow,
  🔄 Windows Update stuck, 🛠️ Repair Windows, 💽 Disk check. Button list = DATA (lab/cfg/recipes) so every new solved problem becomes a button in the
  Console + all trays with the normal update. Win7 PCs (4 in office) cannot run PC Doctor (upgrade not possible now) - manual printing steps only.

## ⏳ QUEUED: PC Doctor 🧽 Lab clean (user, 07-Nov-2026 - plan agreed, build in a NEW session)
- Lab PCs only: student-made data of Android Studio (projects, .gradle, build, extra AVDs), Eclipse workspaces, R/RStudio files + .RData, Spyder .py, Notepad++
  backups, Office files of the STUDENT account, VirtualBox VMs, Turbo C++ user .c/.cpp/.obj/.exe, SQL*Plus .sql, student Desktop/Downloads/Documents, Recycle Bin,
  temp. Never software / SDK / Program Files. Rules list = DATA lab/cfg/labclean. Scan (read-only) -> you tick -> password -> Clean = move to a hidden PC Doctor
  recycle folder on the same PC (7 days, ↩ Restore) -> then emptied (list approved). Locks: per-PC 🔒 "Office PC - never clean" flag (sticky, not the group),
  lab group + lab-name check, office-signs check in the scan (Word/Excel of a non-student user, Outlook, Tally -> stop + type PC name), never while in use.
  Tray "🧽 Make this PC fresh" = THIS PC only; Console "🧽 Lab clean" = many PCs, after lab hours; 🩺 book line + push. Windows test with fake student + office files.
  Roll-out: scan B2 first, clean one PC, then lab, then Deep Freeze Frozen. OPEN QUESTIONS: student Windows account (read it when a B PC is on - B1-B3 off since
  05/06-Nov), VMs/emulators to keep, Oracle tables or only .sql, keep last N days? Also: B2/B3 SSD "Disk failing" (16 / 1 pending sectors), B3 C: 7.6 GB free.

## 🖥️ Davan PC Doctor - BUILT 04-Nov-2026 (ROADMAP-pcdoctor.md: every line [x] except 16 = user's test + roll-out)
Read CHANGELOG-lab.md + ROADMAP-pcdoctor.md. Pieces: worker davan-release v18 (/lab/tok /lab/pc /lab/alert /lab/ai /lab/mesh /lab/secret, hourly
labHourly + labGridPublish -> DB2 davan_pub/lab_grid); DB5 rules davan-scraper tools/db5_rules.json (Action "DB5 rules"); Actions DB5 peek / DB5 cmd /
PC Doctor daily (lab_daily.py) / Mesh setup / Mesh backup; MeshCentral LIVE https://144-24-111-207.sslip.io/ (cert ok, device group + login key in
DB5 lab/secret, first admin password = lab/secret/meshPass, 📋 on Console Settings). Agent: pcdoctor/src/*.ps1 + PCDoctor-Setup.cmd + DavanRescue.cmd;
after ANY change run `python3 tools/pcdoctor_version.py "note"` (BOM + SHA-256 + builds) - the PCs refuse files whose SHA differs. Windows test Action
pcdoctor-test.yml runs every check on a real Windows runner on each push to main. Console lab.html (LAB_BUILD = console build; bump it per change),
staff app v2000 menu 🖥️ PC Doctor (pcdInit). Staff widget w365 (LabPage) on -next.
OPEN (user): 1) worker secret DB5_SA (Cloudflare -> davan-release -> Settings -> Variables and Secrets, paste the davan-lab JSON) - until then the
Console says "worker has no DB5 key" and PCs cannot register; 2) run PCDoctor-Setup.cmd on 2 lab PCs + 1 office PC (Thawed, as admin), name PCs
A1.. B1.. PUC1.. D1..; 3) MeshCentral: first login (admin + the first password) -> set own password + 2-step; 4) Console Settings: type the Deep Freeze
password once; set test PCs on Versions. Not tested on a real lab PC yet (only GitHub's Windows runner).

### PC Doctor after the first real install (04-Nov evening, session 01BVkXcMKr6HK7qa23dAP4ee)
- First PC = the user's laptop 1DAVAN (hwid 90e4cc49c04fec48, ASUS TUF A15, grp SA). Worker DB5_SA secret set + working (Console "No PCs yet" then 1DAVAN).
- Fixed: Agent 1.5-1.12 ($s/$S same variable = no minute rows; Get-WinEvent per source; pendrive taken as disk; update-loop only with Deep Freeze;
  test mode never touches DB5 - 4 RUNNERVM fake PCs were removed from DB5; tray password to OPEN the window; tray TopMost twice; laptop gets new
  builds at once (state\laptop.flag) + tray restarts itself; ⬆️ Updates tab: Update now (skips the 2-h wait), version + date, What's new 5 + Show all).
- STRICT RULE (CLAUDE.md "Never delete without asking"): deleting fixes (del = $true) only suggested, run when tapped; laptop never auto-fixes;
  DB5 lab/cfg/fix auto = false (Action "DB5 auto-fix OFF"). Fix log was empty - nothing was ever deleted.
- Worker v21: MeshCentral hourly check https then http (it said down while the VM answered 200) - check lab/wstate.mesh after 15:05 UTC.
- davan-scraper Actions added: PC Doctor - infra check (SSH + MeshCentral from outside), DB5 remove test PCs, DB5 auto-fix OFF.
- tools/pcdoctor_version.py refuses: a function using both $s and $S, a key twice in one @{...}.
- The laptop runs an OLD loader until PCDoctor-Setup.cmd is run again (or a restart) - after that updates are automatic.
- 05-Nov: Agent 1.13 / tray 1.6 / Console 1.3 / worker v22 (all tests + deploy green). Console = OWN PC Doctor password (lab/secret/consolePw,
  set from Settings inside the staff app; standalone lab.html never touches the staff login), 📊 Dashboard first page, ⬇️ Add a PC always.
  Setup = 7 numbered steps, no deep check inside (background after). Tray DPI-sharp. DB5 lab/events/$h .indexOn t (daily job green again).
  Laptop self-updated to 1.12 overnight; MeshCentral check "https 200" up. A 2nd PC fc7e898392f38675 (Win 10) registered 05-Nov - ask the user its name.
- 05-Nov (later): Agent 1.15 / tray 1.8 - tray bars empty = $lv/$LV case clash (fixed + pcdoctor_version.py now refuses two spellings of a
  name in one function); emoji removed from WinForms text (boxes); manual DPI scale (Sharp after controls). Console "GUJJAR (duplicate)" x2 =
  the ASUS (now Windows name 1DAVAN) and a Sony SVF15218SNW both registered as GUJJAR - user to Assign name + group on 📥 New PCs.
- 05-Nov: Agent 1.16 / Console 1.5 - both laptops were Assigned "GUJJAR" (empty name box) + renameReq. User must Assign 1DAVAN (ASUS 90e4cc..)
  and GUJJARSONY (Sony fc7e89..) on 📥 New PCs (box now pre-filled); agent then cancels the waiting Windows rename. Check with DB5 peek lab/pcs.
- 05-Nov: tray 1.9 Ask AI fixed (handler lost LaptopTabs locals); Agent 1.18 / tray 1.10 / Console 1.7 = RAM per program (lab/now rtop).
  1DAVAN 05-Nov: RAM 97% of 15 GB, disk busy 100%, up ~6 days - user to restart + check "RAM used by" after the update.
- 05-Nov: Agent 1.19 / tray 1.11 / Console 1.8 - tray Uninstall (password, list, agent removes via task "Davan PC Doctor Uninstall"; DB5 old + uninstalled).
- 05-Nov: Agent 1.20 / tray 1.12 - tray starts via wscript tray-start.vbs (no console window on Win 11). Laptop restarted and Windows is now
  GUJJAR (the waiting rename ran before 1.16). rtop: firefox 31 copies 5.5 GB; AddInProcess 39% CPU - asked the user to check its path.
- 05-Nov: Agent 1.21 / tray 1.13 - task "Davan PC Doctor Tray" (Users, logon + every 10 min) restarts a closed tray (1DAVAN tray was closed with its console, agent fine).
- 05-Nov: Agent 1.22 / Console 1.9 - stale thaw queue cleared on PCs without Deep Freeze; "old version" after 3 h. ASUS Windows name is now GUJJAR;
  user still to Assign 1DAVAN (ASUS) + GUJJARSONY (Sony) on 📥 New PCs.
- 05-Nov: Agent 1.23 / tray 1.14 - update progress in the tray (loader state/updp.json; new loader active after the next PC start).
- 05-Nov 10:40: 1DAVAN updater says "no internet" (stuck on 1.19, agent online). Agent 1.25 loader has retries + api.github.com fallback, but the OLD
  loader must fetch it first. Asked the user to open raw.githubusercontent.com/.../pcdoctor/lab-version.json in a browser (ISP block?).
- 05-Nov: tray 1.16 - "Open Console" button + menu item on every PC (tray password, then the Console login; URL = cfg.consoleUrl).
- 05-Nov: Agent 1.29 / tray 1.17 / Console 1.10 - tray facts as a 2-column list; offline update pendrive (Console Rescue page + tray "Update from pendrive").
  Agent 1.28 fixed tray-start.vbs (comma vs + precedence: "Unterminated string constant" popup every 10 min on old launcher until the agent rewrites it).
- 05-Nov: tray 1.19 Notes tab (pcdoctor/src/notes.txt - update it whenever a PC Doctor step / behaviour changes). PLAN (not built, wait for the user's DFC.exe test
  result): lab-hours Thaw -> run queued fixes -> Freeze with Deep Freeze's DFC.exe (needs the DF password in Console Settings, only on PCs with nobody
  signed in, inside lab hours - the 30 lab PCs are off at night, so NOT a night job). Lab PCs not installed yet (test 2 lab + 1 office PC first).
- 05-Nov: Agent 1.32 / tray 1.20 / Console 1.11 - laptop + test PCs check updates every 5 min (cfg fastMin), tray footer (cfg footer), offline INSTALL pendrive
  (Console Rescue page; install.ps1 offline branch; agent registers later when internet comes - Deep Freeze PC must stay Thawed until it shows on the Console).
- 05-Nov 12:50: DFC.exe NOT found on lab PC B1 (Deep Freeze frozen, hwid 7b4bff0d83c3c5f1, Win name DESKTOP-H25PRDD, rename queued) -> automatic Thaw/Freeze via
  DFC.exe is NOT possible on this Deep Freeze (maybe another path: user to run `where /r C:\ DFC.exe` + `sc query DFServ`). Fallback = Thawed maintenance by hand.
  Agent 1.33: heat rule fixed (false "Overheating" on cool PCs). User must set B1's group to Lab 2 (Console 1.12 does it by the name).
- 05-Nov 13:10: 2 identical lab PCs (H610M, UUID 03000200-0400-0500-0006-000700080009) merged into hwid 7b4bff0d83c3c5f1 (B1) - fixed in worker v23 + Agent 1.34;
  user to run Setup again on both Thawed. Deep Freeze service DFServ is RUNNING on the lab PC; DFC.exe still not found (user typed `where /r C:\DFC.exe` wrongly).
- 05-Nov 13:40: Deep Freeze state detection rewritten (Agent 1.35, DB5 lab/pcs/<h>/dfBoot + state\df_state.json); DF Standard 8.60 has NO DFC.exe (confirmed on the PC) - no automatic Thaw/Freeze possible.
- 05-Nov: Agent 1.36 / tray 1.21 / worker v24 - tray All PCs tab: How much it frees / Clean now / Delete old history (via worker /lab/cmd, /lab/cmdres, /lab/purge); PCs poll lab/cmd every 14 s.
- 05-Nov: Agent 1.37 / tray 1.22 / Console 1.13 - "Show me this PC": big name pop-up on the PC (also when Remote screen is opened). Needs someone signed in (the tray is a user app).
- 05-Nov 13:39: DFC.exe FINAL: not on C: at all (DF Standard 8.60) -> automatic Thaw/Freeze is NOT possible. Do not build it; Thawed round by hand.
- 05-Nov 14:40: Agent 1.45 / tray 1.30 / Console 1.15 - B1 + B3 read Frozen with Deep Freeze OFF (first Thawed boot after Frozen always reads Frozen), Check disk
  waited in Thaw needed. New button "✅ It is Thawed - run now" (cmd thawed_now). OPEN (not built, user to say go): disk_smart rule shows 0 as "?"
  (checks.ps1 why-format: 0 -eq '' is true in PowerShell) and 1 pending sector alone = red 90% (suggested orange 'Disk warning - watch').
- 05-Nov 14:50: Agent 1.46 / Console 1.16 - Remote screen: no PC had meshId (sent only by daily inventory, before mesh install) -> sent hourly on change;
  Screen on a PC without one sends mesh_install. MeshCentral server checked OK (infra check). B1's Thaw queue = rename only (Check disk went to B6, ran there).
- 05-Nov 15:00: Agent 1.47 / Console 1.17 - B1 mesh installed but meshId empty: PD-MeshNode now scans all HKLM Open Source keys for NodeId; Remote screen
  shows a live install log (lab/res steps). B1/B3/B6 were still on agent 1.39 at 14:50 (hourly loader) - the log asks update_now first. If still no id: read the log's registry line.
- 05-Nov evening: REMOTE SCREEN root cause (davan-scraper Action "PC Doctor - Mesh diag", read-only): MeshCentral 1.3.1 up, 8 PCs registered, NONE connected (meshctrl conn absent).
  mesh_check (Agent 1.52, read-only, queued for ALL PCs 20:46) answers WHY when each PC starts: read lab/res/<hwid> filter mesh_check, then fix that cause only.
  Plan agreed with the user (go): 1 remote screen, 2 trustworthy findings (two signals before red, "Wrong" button, "What to do this week" page), 3 Thawed clean round (Android SDK/AVD,
  WU cleanup, install updates once to end the update loop). Tray pictures: Windows test prints PNGs into its log (PNGBEGIN..PNGEND) - read them before shipping tray changes.
  User is short on weekly tokens: facts first, one complete pass, short answers.
- 05-Nov 21:15: GUJJARHOME (hwid 9038219e70ef45ca, user's home PC, ASRock "To Be Filled" board, grp SA) powers off by itself: Kernel-Power 41 code 0x0 (no blue screen)
  on 29 Oct, 31 Oct x3 and 5 Nov x4 - BEFORE PC Doctor (installed 20:48) -> hardware / power (PSU, cable, socket, UPS, heat trip), not PC Doctor. CPU 0-58%, no temp sensor.
  mesh_check failed twice on it ("The parameter is incorrect", fixed in 1.53) - re-queue mesh_check once it runs 1.53 (it was still 1.52 at 21:15).
- 05-Nov 21:50 REMOTE SCREEN ROOT CAUSE FOUND + FIXED: MeshCentral forced 2-step (force2factor) blocked Desktop/Files/Terminal ("Unable to access this feature until
  two-factor authentication is enabled"). User chose OFF: davan-scraper Action "PC Doctor - Mesh 2-step" (mode off/on) set it false on the live server (backup config.json.bak-*),
  tools/mesh/setup.sh now writes false too. Facts that led there (Action "PC Doctor - Mesh diag", node = end of device id): agent connected, whoami answered, relay download OK.
  Lab PCs' agents were simply not connected (PCs off) - re-check with Mesh diag when they are on.
- 05-Nov 22:40: TEMPERATURE: old LHM 0.9.4 WinRing0 driver is blocked by Defender ("R0powershell ... potentially unwanted"). User approved option 1: Agent 1.57 installs
  PawnIO 2.2.0 (signed namazso.eu, "-install -silent", tested on the runner) + LHM 0.9.6 .NET Framework zip; Frozen PCs install it only while Thawed. Rows now carry fa (fans) + v12.
  Read-only checks added: temp_check, crash_info (now with last reading before each cut + .NET crash text), mesh_check (db5_cmd READ_ONLY list in davan-scraper).
  GUJJARHOME: 13 power-offs in 14 days, 3-10 min after start under load, no BSOD/WHEA -> cooling or PSU; run crash_info after its next cut to see CPU C / fans / 12 V.
  Open: "PowerShell has stopped working" on the Sony (fc7e8983...) at 21:16/21:58/22:19 - crash_info prints the .NET text; fix that program.
- 05-Nov 23:10: Agent 1.63 / tray 1.39 - Refresh button; Internet row = real route (LAN / Wi-Fi + "also on"), Download test; list rows isolated (FactSafe; never name a helper R =
  Invoke-History); tray catches UI errors (log %TEMP%\pcdoctor-tray-errors.log). Sony: CPU temp works (70-72 C), its board reports NO fans / 12 V (laptop). GUJJARHOME: reader needs
  .NET 4.7.2 -> Windows 10 22H2 update needed before temperature can be read. Always look at the tray picture of the Windows test before telling the user it is done.
- 06-Nov: OFFICE PRINTING: ASHOK (Win10 19045, be83e7..) could not print to NUTANANEW's shared printers (Win11 25H2 26200, d6e3ca..; Brother DCP-7080 (Copy 2) + Canon LBP2900 CAPT).
  Cause: both PCs network Public + 0 File & Printer Sharing rules; 25H2 RPC / admin-only driver install (ASHOK event 800702e4). User approved, all 5 DONE + verified 15:20 IST (both Private, 16-17 FPS rules, RPC keys set, 0 stuck):
  spooler on NUTANANEW (3 stuck jobs cleared), net_private + rpc_print on both. Then on ASHOK add \\NUTANANEW\<printer>; Canon CAPT may need its driver installed on ASHOK as admin.

  STILL 0x709 (ASHOK) / 0x40 (laptop) - only NUTANANEW. Agent 1.70 share_diag found: NUTANANEW Security 4625 "client" from DESKTOP-C94KOUK (=ASHOK) unknown user -> only Guest, and Guest cannot
  open printers. Fix given to user: on each client save a Windows credential NUTANANEW -> NUTANANEW\ADMIN (or a new local user on NUTANANEW), then double-click the printer.
- 07-Nov: 🩺 FIXES per PC BUILT (Agent 1.72 / tray 1.46 / Console 1.20 / worker v26 / staff app v2002; CHANGELOG-lab). Every PC's fix book = DB5 lab/book/<hwid>
  (tray tab 🩺 Fixes + Console 🩺 Fixes). READ IT FIRST for any PC (CLAUDE.md rule): davan-scraper Action "DB5 book" op list. Add fixes there (op add, st wait = user
  approves in Console; ready only when the user said yes in chat). Reports (❌ / 🆘 + choice, words, Cloudinary photo) push at once + evidence lab/evid/<h>/<id>.
  Only changes go up: lab/chg + lab/snap. Auto loop switch lab/cfg/autoLoop OFF. Seeded: NUTANANEW = spooler / net_private / rpc_print (done) + problem b179402931223434 + blank_pw_net READY (auto, user OK'd) ; ASHOK = net_private / rpc_print (done) + save_login READY (user, NUTANANEW\ADMIN, no password) ; 1DAVAN laptop = save_login READY. They run when each PC has Agent 1.72 (test PCs first, then the rest after lab/cfg testHoldH).

- 07-Nov: pushes for queued work (Agent 1.73 / Console 1.21 / worker v27 / staff app v2003): Claude queueing a fix / command = an amber push at once (tap -> Console
  #autofix or #fixes=<pc>); approved + run = a ✅ / ❌ push (tap -> that PC). Tapping any ☁️ push opens its link (saOpen(key) / saFollow, sw.js sak).

- 07-Nov NUTANANEW printing (user chose "truly no password"): ADMIN HAS a password (auto sign-in), so blank login failed and locked ADMIN for ~10 min; guest +
  double-click = 0x40 (Win11 printer service refuses guests). Built Agent 1.77 driver_share (NUTANANEW) + printer_guest (ASHOK, 1DAVAN laptop; args host NUTANANEW).
  ASHOK: smb_share guest done; its save_login still needs ↩ Undo pressed (else ADMIN lockouts). Laptop: smb_share guest added.

- 07-Nov later: user found ADMIN's password (weak, typed in chat - advised to change). Guest printer fix (anonymous spooler) was REFUSED (safety) - not built.
  User chose OPTION 1: Agent 1.79 print_user ("print" user on NUTANANEW, password only in Console Settings -> Printer login, encrypted) + save_login args.secret
  on the other PCs (no typing, password changes follow). Queued 07-Nov: NUTANANEW print_user (st wait), ASHOK + 1DAVAN save_login secret printPw (ready, need user), NUTANANEW blank_pw_net -> undo, driver_share marked not needed, update_now x3. Pending: user sets password in Console Settings, approves, presses ▶ on the PCs. Also suggest undoing the smb_share guest fixes later (not needed with option 1).

- 07-Nov ✅ WORKS: laptop (1DAVAN) printed to NUTANANEW's Canon LBP2900 via option 1 (print login). Next: ASHOK + other PCs the same; later undo the smb_share guest fixes (not needed).

## 🩺 Phone Doctor (Android app) - BUILT 03-Dec-2026, now p2
Why is a phone slow + one-tap fixes. Download: https://github.com/harshgujjar/davan-attendance/raw/main/DavanPhoneDoctor.apk (self-updates via phonedoc-version.json).
Source davan-scraper widgets/phonedoc (README there: build, key, actions). Reports in DB1 harsha_home_bills/phonedoc/<id> (open node - read with curl, no Action needed):
`last` = full check-up, `hist/<day>`; Claude can push ✨ tip cards to `phonedoc/<id>/tips/<key>`. p1 installed on the user's Redmi Note 8 (id 169437375b24, Android 11 - every update shows Android's one-tap prompt); now p7. `_probe` node = my write test, harmless.

## 🖥️ PC Doctor notes that were filed under "Gold" (05-Nov-2026, moved here)
- 05-Nov: Agent 1.65 - GUJJARSONY "Windows damaged" was a false alarm (crash-restart service failures + 0 printed as ?); 1.64 = one RAM-type blue screen is only orange. Blue screen 4 Nov 0x50 with Roblox + IOBit Driver Booster open - told the user to remove Driver Booster (not done by us).
- 05-Nov: tray 1.43 - tray restarted (password again) on every AGENT build; now only when bin\tray.ps1 itself changes.
- 05-Nov: Agent 1.67 - tray Refresh = readings + settings + events + peers + queue + verdict + update check (Check now still does the daily inventory).
- 05-Nov: tray 1.44 - version (running.json ver) in the icon tooltip, a left-click pop-up before the password, and the password box title.
- 05-Nov: Agent 1.69 - GUJJARHOME temp driver exit 50 = Windows 10 build 10240 too old (note now says so). Same PC: 8 unexpected power-offs in 7 days; its Windows needs updating to 22H2.

## 🔎 PC Doctor "What ran" log (14-Nov-2026, Agent 1.82 / Console 1.25)
User asked for a log after GUJJARSONY (Sony, Windows 10) showed a Windows 11 page + 100% CPU; the `setup` process seen was most likely Edge's installer (no upgrade running; book empty).
Built: A-Watch (agent.ps1) + PD-WatchProcs / PD-WatchKind (checks.ps1) -> events k wupg / wbak / winst / wcpu in lab/events; Console timeline shows folder. Alert only for wupg.
Not testable here (no PowerShell): confirm on a real PC that events appear after the agent updates (DB5 peek lab/events/<hwid>). Backup (wbak) is process-name only, may miss OneDrive folder backup.
Heat rule: freqMin<60 removed (cfg-default + DB5 migration via lab_cfg_seed.py, run Action 'DB5 rules'); check ASHOK verdict turns green.

## 🩺 Gujjar laptop blank-screen freeze (19-Nov-2026)
GUJJAR hwid 90e4cc49c04fec48. Froze ~2:26 PM IST, screen blank, no wake, hard restart (EventLog 6008 at boot; also 30 Oct 1:40 PM, 6 Nov 4:37 PM). No bsod/whea/display event logged. ASUS (Armoury Crate), disk often 100%, boot 100-130 s, CPU temp 76 C, C: 90% full. Queued read-only crash_info + temp_check (lab/cmd/90e4cc49c04fec48, c179508138787871 / c179508139073613) - still "queued" (agent not picked up). Next: peek lab/cmd/<hwid> filter crash_info|temp_check (power button? sleep? last temp/fans), then propose fixes via DB5 book.
UPDATE 19-Nov: crash_info + temp_check DID run (done at 15:13 IST) - results are in DB5 lab/res/<hwid>/<cmdId> (st/txt), NOT in lab/cmd (its st stays "queued" forever - don't read that). Findings: ASUS TUF FA506QM, Ryzen 9 5900HX + NVIDIA, power plan Silent, CPU 67-72 C (not overheating), no WHEA/disk errors. 19 Nov freeze: power button held, NOT asleep, last alive 14:26:39, rebooted 14:32. 7 Nov 12:29 freeze: power button, sleep=1, preceded by 6x nvlddmkm/14 (NVIDIA display driver) = same symptom. Leading cause: NVIDIA / hybrid-graphics driver hang (sleep/wake). Suggested (not yet queued, need user OK): NVIDIA clean driver update, BIOS update (314 -> newer), Fast Startup off, Armoury Crate mode.
19-Nov (later): BUILT Agent 1.83 - fixes nvidia_check (read-only) + nvidia_update (Windows Update display driver, restore point, restart-kind) + Console 🎮 buttons. NOT pwsh-tested. User said: do NOT turn off Fast Startup; BIOS 314 is already the latest listed. Next: when the laptop runs 1.83, queue nvidia_check then nvidia_update via DB5 book (op add, need user, st ready - user OK'd the update), read lab/book + lab/res.
19-Nov: Agent 1.84 fixed the single-card bug. Gujjar laptop: RTX 3060 Laptop, driver 32.0.15.6607 (20 Oct 2024), 18667 nvlddmkm errors/14 days, Windows Update offers nothing newer -> needs NVIDIA's own driver (manual, or a download fix that cannot be tested from the cloud box: NVIDIA hosts are blocked here).
- 20-Nov-2026 kids v128: restored chipsHTML + popWord (lost in v125 flash edit) - spelling was stuck. LESSON: after replacing a code block, compare the function list with the previous version.
- 20-Nov-2026 kids v129: spoken letter A = 'A.' (was 'ay' -> Sia TTS said 'I'). Spelling sound: child often says the whole word / one letter; recognition is the limit.
- 20-Nov-2026 HC Admin: fixes v117-v129 + h34 written to KV fix:<Gujjar hash> + fix:all (were never recorded). Rule in davan-scraper homeclass-play/STATUS.md: record every fix there. Doctor does not read logs (offered: diag-reading rule).
- 20-Nov-2026 pass server doctor v3 deployed (reads phone logs: jserr/crash/voicefail/stuck/notheard). HC Admin v17 weak = last 14 days.
- 20-Nov-2026: rates.html v1.03 + fetch_news (davan-student-news) v1.10.0. Note "Today's rate is not published yet" (weekday before 6 pm IST, was "holiday"). New `news.liveRate` = live spot x ratio re-measured against IBJA on the first run after each new IBJA row (DB3 `newsSourceConfig/liveCal`); hidden until a calibration exists / older than 12 h. Page shows its own version + date at the bottom (bump PAGE_VER / PAGE_DATE every edit) and `news.ratesJobVer`. Not reproduced: "🔄 button quits" (works in browser + staff-app iframe) - ask where it quits. IBJA had not posted 20-Nov by 6 pm IST in the job's read.
- 20-Nov-2026 rates.html v1.04: 📅 LAST 15 DAYS card (below Currency, above footer) for the chosen metal from ratesInsight.<metal>.series - date, day, price, ₹ + % more/less vs the rate day before ('since Fri' on gaps, public-data tag); Show 15 more / Hide (toggle15, keeps iframe height).
- 21-Nov-2026 rates.html v1.05: installable web app 'Davan Rates' (manifest-rates.json id/scope = rates.html, icon-rates-192/512, app-sw.js scope ./rates.html, 📲 Install button only when Chrome offers it and not in ?embed=1).
- 21-Nov-2026 Davan Rates Android app r1 (com.davan.rates, Home Class key, source davan-scraper widgets/rates, copy of HC Admin a4; DavanRates.apk + rates-app-version.json, self-update). rates.html v1.06 link.
- 21-Nov-2026 Davan Rates r2 (opens saved page at once; fresh page when rates-app-version.json page != PAGE_VER) + rates.html v1.07 (non-blocking web font). Raise rates-app-version.json "page" with EVERY rates.html change.
- 24-Nov-2026: rates.html v1.08 + fetch_news v1.11.0 (davan-student-news): ⚡ live line. IBJA row of today -> live international price x ratio matched to IBJA (A); IBJA late -> Indian retail rate pages Goodreturns / Groww / Kotak Neo read as text and checked against the last IBJA rate (B, tolerance in DB3 newsSourceConfig/liveCfg; debug in newsSourceConfig/liveDebug; spot log in spotLog). Silver row only when a silver value is found within 8% of IBJA. rates-app-version.json "page" raised to v1.08. If a retail site changes layout: read liveDebug.dbg, fix livePageText / liveCandidates.
- 25-Nov-2026: rates.html v1.09 - 👀 IBJA watcher while the page is open: tiny read of news/ratesAsOfText every 2 min (?poll=<ms> for tests, min 15 s); on change reloads the data, green "NEW IBJA RATE CAME" card (OK, seen), beep + vibration + title, optional Notification (🔔 button), and a card for a new rate since the last visit (localStorage rates_ibja). Limit: the news job (GitHub timer) must save the rate first. rates-app-version.json page v1.09.
- 26-Nov-2026: davan-student-news fetch-news.yml now also runs every 10 min (cron '5,15,25,35,45,55 5-14 * * 1-6' = 10:35 am-8:55 pm IST, Mon-Sat) + concurrency group (one run at a time); fetch_news v1.11.2 writes newsSourceConfig/ibjaDebug. IBJA posted nothing on Tue 24-Nov (holiday); the 3-day stale page was the job not running (GitHub timer). Public repo = free Actions minutes. Check the real run gaps in Actions if the page is late again.
- 26-Nov-2026: rates.html v1.10 - the 🔄 button text shows the job's data age. Idea not built (needs the user's GitHub key to include davan-student-news): a button in the page that asks the Cloudflare worker davan-release to start fetch-news.yml now (rate-limited).
- 27-Nov-2026: (Actions minutes: see the rule at the top.) Staff app v2042: after session_config endDate no degree timetable goes to staff widgets (stwPublish) - it only takes effect when the Director / Principal / Manager opens the staff app once; user's screenshot 27-Nov 8:58 still showed classes before that. No widget built (user: not needed). Open: confirm classes stop; check the saved endDate (app default is 11-Nov).
- 27-Nov-2026 kids v130: late answers for a just-missed line count (followLine/followTable S.fastMiss/S.fastLate) - TV 12 table log 21:53. Remote mic still sleeps (press OK) and cuts word starts.
- 27-Nov-2026 kids v131 · core v49 (skip / I don't know, split 'one hundred'+'eight', 'one twenty five'=125, screen joiner). ENGINE UPLOAD WITHOUT ACTIONS: the 'Home Class engine upload' Action cannot run while minutes are over - upload build/engine.js to KV engine:js + engine:at via Cloudflare MCP (gzip+base64 in 10 KB pieces to tmp:eng:N, join, gunzip, check sha256, then PUT). Done for v131 (sha f5a01364...). After 1-Dec just push engine.js (the Action runs again).
- 27-Nov-2026 kids v132 · core v50: zero/oh + digit-by-digit answers in qGrammar; skip / I don't know checked on every guess. Engine v132 patched into KV engine:js (old->new pairs on the v131 text, sha checked).
