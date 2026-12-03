# 🖥️ Davan PC Doctor - changelog (newest first, never deleted)
Parts: PC Doctor Agent (background), PC Doctor (tray window), PC Doctor Console (lab.html), PC Doctor Rescue (pendrive).
Versions of every part: pcdoctor/lab-version.json. Plan: ROADMAP-pcdoctor.md.

- **Win7-Setup.bat v2 (03-Dec-2026)** - Nutana1 stopped at step 1 with 0xC8000222 (Windows Update service off) after being started from the network path: it now switches to the same folder on the PC itself (\\<PC>\Users\... -> C:\Users\...), sets Windows Update / BITS / Windows Modules Installer from Disabled to Manual and starts them before installing, explains the usual error codes in plain words, and no longer says "failed twice" after one failure (new state file).
- **pcdoctor/win7/Win7-Setup.bat (03-Dec-2026)** - one double-click Windows 7 setup for Nutana1 and the other office Windows 7 PCs (user: "make a bat that installs everything and tells you when done"): saves the restart / crash records (events 41 / 1001 / 6008, systeminfo, disks, printers) and turns off automatic restart, then installs KB2533552, Service Pack 1 (checks 5 GB free), KB4490628, KB4474419, .NET 4.8, PowerShell 5.1, KB3140245 and switches TLS 1.2 on - skips what is installed, restarts by itself and continues at login (scheduled task DavanWin7Setup, removed at the end), stops after 2 failed tries of a step. Log next to the file; at the end log + records go to the worker /lab/diag (DB5 lab/diag/x_<PC>). Deletes nothing.
- **Console 1.42 / tray (agent 1.100) (03-Dec-2026)** - download speed shown for every PC (user: "download speed is not showing for all systems"): PC page network line (📶 Wi-Fi "name" signal % · link · ⬇️ Mbps, when tested), Lab tiles get a 📶/🔌 ⬇️ Mbps line (tooltip with the details), the tray's Internet line adds the Mbps. Data already in lab/now nt (dl, ssid, sig, link, type) - no new reads. Functions: netTxt, tile, tray Internet row.
- **Agent 1.99 (03-Dec-2026)** - two root-cause fixes found in B8's own log (read through MeshCentral, new read-only davan-scraper Action "Mesh PC Doctor log"). (1) B8's Windows PATH had lost System32 as well ("'cmdkey' / 'bcdedit' is not recognized"), so the daily inventory crashed every time and the Drives card stayed empty (user: "B8 nothing is showing"): every PC Doctor process now puts the Windows folders first in its own PATH and the agent puts missing Windows default entries back into the machine PATH (nothing removed). (2) The waiting-fixes list ran again every 5 minutes (B7 Rename x85, B8 rename every 5 min): clearing a value sent a PUT with no body, which Firebase refused, so the old list stayed - a clear is a DELETE now. Functions: common.ps1 $PD_WINPATH / PD-FixMachinePath / PD-Db, agent start.
- **Console 1.41 (02-Dec-2026)** - fix: 🖥️ Screen / ⌨️ Terminal / 📁 Files opened MeshCentral on "Desktop" with no PC (Connect greyed, F5 needed) - MeshCentral reloads after the login and drops gotonode. The remote tab now signs in first and 3 s later moves to the PC's view (no login in that second address). No data change. Function: openMesh.
- **Agent 1.98 (02-Dec-2026)** - fix: NUTANANEW (Windows 11 25H2) showed the desktop logo full screen, not centred - Windows 11 ignores "Center" for a locked background. PC Doctor now makes the finished picture itself: black, the PC's screen size (largest display), the logo at its real size in the middle (smaller only if bigger than the screen) - wallpaper\desk-<w>x<h>-....png, made again when the screen size or the logo changes. Same look on Windows 10 and 11. No data change. Functions: A-WallCompose, A-Wall.
- **Agent 1.97 / Console 1.40 (02-Dec-2026)** - 📜 standing rules for all PCs (user: "Stay on Windows 10 on every PC leaving admin; turn off the same startup programs - lab only"). lab/cfg policies: win10 = upgrade_hold for Lab 1, Lab 2, PUC + Degree office (not the admin laptops); labstartup = startup_off for Lab 1 + Lab 2 on WinZip Preloader, WinZip UN, Adobe Acrobat Synchronizer, MicrosoftEdgeAutoLaunch*, OneDrive* (AnyDesk + Canon kept). Each PC applies them hourly by itself (a check-based fix only when its check fails, e.g. after a Deep Freeze restart), so old-version PCs get them right after updating and new PCs automatically; on/off per rule in Console Settings → 📜 Rules for all PCs. Also lab/cfg relOk = 9999 so PCs still on an old loader take every new build at their next look. Policies reach DB5 through lab_cfg_seed.py. Functions: A-Policies, Console rulesCard / ruleOn.
- **Agent 1.96 / Console 1.39 (02-Dec-2026)** - (1) Updates reach every PC at once (user: "ASHOK came on but did not update until I clicked; my tray says new update but later"): the loader looks every 10 min (was 60; lab/cfg updMin) and the 2-h wait applies only when lab/cfg test lists test PCs (none now) - a new build installs within ~10 min, at boot straight away. (2) Startup card (user: "SearchApp 0.0 s with a full bar - fix the bar and list why it is slow"): bars = share of the whole start, items under 0.5 s hidden; "Why it starts slowly" lists the programs that start with Windows (⛔ Turn off each), auto services that are not running, a slow BIOS and a slow Windows part. (3) Turn off a startup item now also works for each user's Run key and the Startup folders (shortcut moved to a hidden DavanOff folder, never deleted; ↩ Undo puts it back). No new cost (a 10-min look at lab-version.json on GitHub). Functions: loader L-Fetch / main loop, Console startupCard / fixBtn, Fix-startup_off, PD-StartupKeys, PD-StartupDirs, PD-Undo startup_on.
- **Console 1.38 (02-Dec-2026)** - B7 freed 22 GB but the PC page still showed C: 8 GB free / Emulators 15.99 GB (user: "progress bar not showing, still data not deleted"): C: free on the Drives card now comes from the live minute row (lab/now cfreeGB); after a clean the page reloads by itself when the PC's fresh inventory arrives (watches lab/inv/<hwid>/t, 12 min); the progress bar shows the moment Clean is sent (a short clean of 1 GB ended before the first update). No data change. Functions: drivesCard, cmd, waitRes, invWatch, liveProg.
- **Agent 1.95 / Console 1.37 (02-Dec-2026)** - (1) 🧹 Clean is live: the PC reports every ~4 s (folders done, GB freed so far, the folder now; lab/res/<hwid>/<cid> pct + prog) and the Console shows a progress bar at the top until it ends (user: "it should be live"); right after a clean the PC sends a fresh report so the Drives card shows the new sizes at once (B7: Freed 22 GB but the card still showed the old inventory). (2) Rename loop fixed: B7 retried "rename to B7" ~85 times ("same as the current name") - an already-correct name now counts as done and renameReq is cleared. Small extra writes only while a clean runs. Functions: Fix-android_clean, PD-Fix ($script:PDFixCid), Fix-rename, A-SyncPc, Console liveProg / waitRes.
- **Tray (agent 1.94, 02-Dec-2026)** - fix: on B8 the logo was centred but the background stayed brown - Windows reads the saved desktop colour only at the next login. The tray now also calls SetSysColors (desktop colour) so black shows at once; Off puts the old colour back the same way. No data change. Functions: tray WallColor, WallApply.
- **Console 1.35 / 1.36 (02-Dec-2026)** - (1) 🔄 Reload button in the Console header inside the staff app: reloads only PC Doctor, newest version (user: "to refresh only the Console I have to refresh the whole staff app"). (2) Opened on its own, the Console logs in by itself when the Super Admin is logged in to the staff app in the same browser - it only READS that saved login (default Firebase app, never signs in / out there, so no new staff login and no sound); otherwise the PC Doctor password as before. No data change. Functions: staffToken, header #relBtn.
- **Console 1.34 (02-Dec-2026)** - (1) the Console updates itself: when lab-version.json has a newer Console build it reloads once with ?v=<build>, past every cache (user: "shows v1.32, not changing to 1.33"). (2) Inside the staff app the frame is made exactly as tall as the visible screen, so the bottom icon bar is no longer cut off (user: "down icons I can't see"). No data change. Functions: load (self-update), EMBED frame fit.
- **Console 1.33 (02-Dec-2026)** - opening 🖥️ Remote screen no longer shows the "THIS PC IS B8" card on the PC (user: "this should not show when I connect remotely"); it shows only when "Show me this PC" is pressed. No data change. Function: openMesh.
- **Agent 1.93 / Console 1.32 / worker v34 / davan-scraper mesh-names (02-Dec-2026)** - 🖼️ college logo desktop background + 🏷️ remote-screen names (user: "build all"). Background: Lab 1, Lab 2, PUC + Degree office (lab/cfg/wall groups); black, logo at real size in the centre, locked with the Windows policy (Personalise greyed out); the logo is kept on each PC (built-in copy pcdoctor/src/davan-logo.jpg ships with PC Doctor) so putting it back needs no internet; a new logo is uploaded in Console Settings to Cloudinary (lab/cfg/wall url + ver, downloaded once; worker GET /lab/wall when Cloudinary is blocked). Tray 🖼️ Background (tray password, checked again by the agent): Choose picture (locked at once, stays after restarts), Unlock (back to the logo at the next restart unless 🔒 Lock is pressed), Lock what is on the screen, College logo. Console PC card: Logo / Unlocked / Off (lab/pcs wall + wallT, applied at once via cmd wall_sync; the PC reports wallSt). Remote names: mesh-names.yml (daily, Console 🔁 Sync, after every Console rename) renames each MeshCentral device to its PC Doctor name and lists old duplicates (offline, linked to no PC, named like one of ours) in lab/meshdup; 🗑️ Remove (Super Admin, POST /lab/meshdel) removes only those. Also: upgrade_hold no longer uses New-Item -Force on existing policy keys. Functions: A-Wall, A-WallLogo, A-WallLock, A-WallUnlock, A-WallPwOk, tray WallApply / WallDlg, Console wallCard / wallBtns / wallSet / wallUpload / meshNamesLoad / meshSync / meshRemove, worker startMeshNames / labMeshDel / /lab/wall, tools/mesh_names.py.
- **Agent 1.92 / Console 1.31 (02-Dec-2026)** - per-PC "Emulators to keep" (user, B7: "20 GB of emulators, why can't Clean delete it" - option 2). Console -> PC -> Name, group, notes has a new field (empty = lab default 1, 0 = delete every emulator); 🧹 Clean sends it with the clean (args.keepAvd) and asks once more when it is 0; the agent also reads it from lab/pcs keepAvd (state\pc.json). With 0 the emulators' unused SDK system images go too. Still runs only when the Super Admin taps Clean. Data: lab/pcs/<hwid>/keepAvd. Functions: PD-AndroidPlan, Fix-android_clean, Console editCard / savePc / fixBtn.
- **Agent 1.91 / Console 1.30 (02-Dec-2026)** - two false alarms on B7 fixed (user: "build it"). (1) "Disk failing · 90%" fired for 6 pending sectors on a 2-month-old SSD that were 0 the next day: pending sectors now count for the red rule only on a hard disk or at 50+ on an SSD (smart.pending); fewer on an SSD = new orange rule disk_pend_ssd "Disk warning - watch" (smart.pendSsd). (2) "Windows damaged" fired for 102 failed starts of the old Office licence service + Oracle: service failures of other programs / harmless boot drivers (list = data, lab/cfg scmOther) no longer count (ev.scm) and show as yellow old_service "Leftover program fails to start" at 20+ in 7 days (ev.scmOther). New rules + scmOther reach DB5 lab/cfg through lab_cfg_seed.py. No new cost. Functions: A-Metrics, PD-ScmOther (new), Console STEPS disk_watch / old_service.
- **Worker v33 / Agent 1.90 (02-Dec-2026)** - alerts say WHICH PC (user: "send which PC and the details so I know what you are telling me"). Every PC Doctor alert's title starts "🖥️ B8 (LAB-1) ·" (Console name + Windows name) and its text ends with what it means / what to do (Windows upgrade, hardware error, NTFS, blue screen, C: full, rollback, thaw done, uninstall - words in LAB_ALERT_HELP, changeable in DB5 lab/cfg/alertHelp) and a PC line: lab, place, IP, who is logged on, date + IST time. Agent: a Windows upgrade sends ONE alert (kind winupg) instead of one per program. Reads lab/pcs + lab/now once per alert sent (2 small reads). Functions: labAlertPc, labAlertSend; agent A-Watch alert line.
- **Agent 1.89 / Console 1.29 (02-Dec-2026)** - new fix 🛑 "Stay on Windows 10" (user: B8 started the Windows upgrade at 9:31 am, "I want it to stay on Windows 10, stop it from PC Doctor"). Sets the Windows Update policy TargetReleaseVersion = Windows 10 22H2 (a Windows 11 PC stays on its own version), DisableOSUpgrade, AllowOSUpgrade 0, and stops a running upgrade program (SetupHost, SetupPrep, WindowsUpdateBox, anything from C:\$WINDOWS.~BT); deletes nothing; security updates still come; ↩ Undo puts the old values back; on a Frozen PC a permanent copy waits for Thawed. Button on each PC's Actions. No new Firebase cost. Functions: Fix-upgrade_hold, PD-Verify / PD-Undo upgrade_hold, PD_CMD, Console FIX + Actions.
- **Agent 1.88 (01-Dec-2026)** - fix (ROOT CAUSE of B8 / LAB-1 never reporting): that PC's Windows PATH had lost the PowerShell folder, so the PC Doctor service, the boot task and the loader could not start "powershell.exe" - the agent never ran (the tray, started another way, did). Every start now uses the full path (System32\WindowsPowerShell\v1.0\powershell.exe), setup puts the Windows default PATH entry back, PCDoctor-Check.bat sets it for itself, and setup skips a download road after it fails once (B8 waited 2 min per file). Such a PC needs setup run once more. No data / Firebase change. Changed: install.ps1 (service C#, boot task, PATH, I-Get), loader.ps1 L-Start, agent.ps1 uninstall task, dlh.ps1, tray.ps1, common.ps1 PD-TrayLauncher.
- **PCDoctor-Check.bat + worker v32 (01-Dec-2026)** - new: a read-only check for a PC whose agent never reports (B8). Double-click it, say Yes to admin: it collects Windows, Deep Freeze, which sites are blocked (Firebase / GitHub / Google, with DNS and time), proxy, service + boot task, running PC Doctor programs, files + heartbeat, antivirus + Defender blocks, Windows errors about PC Doctor, agent / loader / tray logs, plus a screenshot, saves them next to the file and on the Desktop and sends them to the worker POST /lab/diag -> DB5 lab/diag/<hwid>/d<time> (id.json key checked; newest 5 kept per PC). Read with the DB5 peek Action. One write per run.
- **Setup cmd + install.ps1 (01-Dec-2026)** - fix: on B8 setup hung forever at "Getting the newest installer from GitHub" (that PC cannot reach raw.githubusercontent.com; the download had no time limit). Setup and the installer now try GitHub raw, then our worker (/lab/raw), then GitHub's API, 25-40 s each, and say which one did not answer; every file is still checked against its SHA-256. No data / Firebase change. Functions: I-Get (install.ps1), PCDoctor-Setup.cmd download line.
- **Agent 1.86 / Console 1.28 (01-Dec-2026)** - fix: NUTANANEW was marked 🔴 "RAM error" for ONE corrected "PCI Express Root Port" WHEA event (user: "false notification"). A WHEA event now counts for the RAM rule only when the part is memory (or id 47); a not-corrected error on another part = new rule hw_fatal (red, "Hardware error"); corrected errors on other parts send no alert and only show as hw_bus (orange "Hardware errors (corrected)") at 5+ in 7 days. Old events are classified from their text. Data: lab/events (adds wk / comp fields), new rules reach DB5 lab/cfg/rules through tools/lab_cfg_seed.py; no new reads or writes. Functions: PD-WheaKind (new), PD-ReadEvents, A-Metrics, A-Events alert line, Console STEPS hw_error / hw_bus.
- **Console 1.27 (26-Nov-2026)** - "Sharing/printer check (read-only)" button added under More checks (PC detail page): runs the existing `share_diag` the agent already understood (1.70/1.71) but the Console had no button for - works straight through Firebase, with no GitHub Action / Actions minutes needed. Pairs: agent 1.85+. Function: CHECKS list.
- **Console 1.26 (26-Nov-2026)** - fix: on the PC grid, long names (GUJJARHOME, GUJJARSONY, NUTANANEW) and the "14% · 13% C:" line ran outside the tile. Tiles are wider (112 px) and text wraps. Display only; no data / Firebase change.
- **Setup cmd (26-Nov-2026)** - fix: PCDoctor-Setup.cmd said "powershell is not recognized" on a PC whose PATH lacks the PowerShell folder. It now adds System32\WindowsPowerShell\v1.0 to PATH first, and says so if powershell.exe is really missing. No data / Firebase change.
- **Agent 1.85 (26-Nov-2026)** - fix: PC Doctor setup stopped with "REFUSED tray.ps1 - its SHA-256 does not match". The 23-Nov tray.ps1 edit had no lab-version.json refresh, so every install / update was refused. Hashes regenerated (tools/pcdoctor_version.py). No data / Firebase change.
- 23-Nov-2026 · Cloud job (davan-release worker) -- The ☁️ morning summary (9:35 am) now goes out only when a PC is 🔴 or a fix failed (🟠 problems have their own alerts, so a repeating 🟠 no longer re-sends it every day); quiet days send nothing (user: "only when there is prob"). The day's record lab/sum/<date> is still saved (field quiet). No new cost. Function: hourly morning-summary block; tray balloon skips quiet days.
- 19-Nov-2026 · Agent 1.84 -- Fix to the 🎮 NVIDIA fixes: with one NVIDIA card the result was read as a single item, so the driver name / version came out empty and the check showed ok = false. Now read as a list (@(PD-NvCards)). First real run (Gujjar laptop): RTX 3060 Laptop, driver 32.0.15.6607 (20 Oct 2024), 18667 nvlddmkm errors in 14 days; Windows Update offered no newer driver. Names: Fix-nvidia_update, PD-Verify.
- 19-Nov-2026 · Agent 1.83 / Console -- 🎮 NVIDIA fixes (Gujjar laptop froze with a black screen that would not wake; NVIDIA driver errors before the 07 Nov freeze). `nvidia_check` (read-only: card, driver version + date, nvlddmkm errors in 14 days) and `nvidia_update` (installs the NVIDIA display driver Windows Update offers, restore point first, restart-kind so it runs at a free period or on ✅ now; undo = Roll Back Driver). Console buttons 🎮. Data: DB5 lab/book + lab/fixlog only. Not run through pwsh (none in the cloud box) - first real run is on the Gujjar laptop. Main names: Fix-nvidia_check, Fix-nvidia_update, PD-NvCards.
- 14-Nov-2026 · Settings (cfg-default.json) -- "Overheating" no longer fires when the CPU only steps down in speed (ASHOK: 53 °C, 0 heat slowdowns, idle 26% speed = power
  saving). The heat rule now needs 90 °C or more than 5 heat slowdowns. DB5 lab/cfg/rules (the copy the PCs read) is migrated once by davan-scraper tools/lab_cfg_seed.py. No new cost.
- 14-Nov-2026 · Agent 1.82 / Console 1.25 -- 🔎 "What ran" log (user, GUJJARSONY: a Windows 11 page + 100% CPU, nobody could say what it was). Every PC now records when
  an installer / Windows-upgrade program starts (Windows 11 assistant, setup.exe with its folder, Edge update, OneDrive setup, Windows Backup) and when the PC sits near
  100% CPU or disk for 5+ minutes (with the programs doing it). Shown in each PC's "Last 7 days" with the folder; only a Windows-upgrade start sends a Super Admin alert (amber).
  Data: lab/events/<hwid> (a few lines a day, pruned by the daily job) + state\watchseen.json on the PC. Reads only, deletes nothing. Functions: A-Watch, PD-WatchProcs, PD-WatchKind.
- 08-Nov-2026 · Tray 1.81 -- The "This PC" main screen was hidden: with 6 tabs (Gujjar laptop) the tab strip scrolled and only arrows reached it. The tab strip now wraps
  to two rows so every tab always shows (TabControl Multiline). No data / cost. Change: tray.ps1 tab control.
- 08-Nov-2026 · Agent 1.80 / Console 1.24 -- Bluetooth fixes (user: Gujjar laptop, "BT DONGLE10 - Driver error"): bt_check (read-only: devices, problem code, driver
  provider, service), bt_restart (service + dongle off/on, deletes nothing), bt_reinstall (remove device + rescan; del = true, so only after the Super Admin taps it).
  Console buttons 🔵 on each PC's Actions. No DB cost beyond the normal fix log. Functions: Fix-bt_check / Fix-bt_restart / Fix-bt_reinstall, PD-BtDevices, PD-Verify.
- 07-Nov-2026 · Agent 1.79 / Console 1.23 / worker v28 -- Option 1 (user: "every PC, any Windows, print + shared folder, no password typed"; guest printing
  is refused by Windows 11): fix print_user makes a normal hidden user "print" on the printer PC with the password from the Console (Settings -> Printer login,
  DB5 lab/secret/printPw AES-GCM; worker POST /lab/pcsecret lets a PC read it). save_login with args.secret: the tray fills the password in (state\printlogin.json),
  no typing; a password changed in the Console is set on the printer PC and saved again on the PCs within the hour (A-PrintPwSync, FxCredAuto). ↩ Undo removes the
  user. Windows test makes + checks + removes a test user. Fix-print_user, PD-GetPrintPw, A-PrintPwSync, tray FxCredSave / FxCredAuto, Console setPrintPw.
- 07-Nov-2026 · Agent 1.77 / Console 1.22 -- "Truly no password": Windows 11 refuses a GUEST printer install (0x40 / 0x709 - the printer service needs a real login),
  so two new one-click fixes: driver_share (on the sharing PC: each shared printer's driver package -> ProgramData\DavanPCDoctor\drivers-share + manifest.json, shared
  read-only as PCDoctor-Drivers, ↩ undo = share off) and printer_guest (on the other PCs: driver from \\PC\PCDoctor-Drivers, then a printer "<share> (<PC>)" whose port is
  \\PC\<printer share> - prints straight to the shared printer as a guest, no password; ↩ undo removes those printers). Both with PD-Verify. Windows test: shares Microsoft
  Print to PDF, offers its driver, adds it back via \\localhost, undoes both. Fix-driver_share, Fix-printer_guest, PD-FindPrinterInf; Console fixArgs printer_guest.
- 07-Nov-2026 · Agent 1.73 / Console 1.21 / worker v27 -- User: "when you queue something send me a push - tap goes to that place - and another push when it is
  approved and done". A command that waited for ✅ Approve (lab/cmd okBy) now pushes when it has run (kind cm<id> -> 🔔 lab_fix); 🩺 pushes open lab.html#fixes=<pc>
  (new Console address), other PC pushes #pc=<pc>. davan-scraper: db5_cmd (waiting command) and DB5 book (fix waiting / queued) send a push at once with the link
  (db5.sa_note link). A-Cmds, labAlertSend, start() hash fixes=.
- 07-Nov-2026 · Agent 1.72 / tray 1.46 / Console 1.20 / worker v26 -- 🩺 FIXES per PC (user: "keep every fix of a PC on that PC and on the server - the command, the undo,
  did it work; one click for the manager; he can say it is still not working; I fix late at night and once the PC is on it fixes itself; tell me with a push").
  Tray tab 🩺 Fixes: the PC's fix book (to-do first) with result, PD-Verify check, ↩ Undo, 📋 command / undo command; ▶ Fix now = one click (the SYSTEM agent runs it;
  a saved login runs in the user's own session via CredWrite, password typed on the PC only); ✅ Worked / ❌ Still not working (4 choices + words + 📷 screenshot or
  picture -> Cloudinary) / 🆘 Report a problem (7 kinds). Each report saves an evidence pack (PD-Evidence: printing, network, settings, sharing side, errors) at once.
  Approved fixes (st ready, need auto) run by themselves as soon as the PC is on; push after every fix / report (worker /lab/alert kind fx / pb -> 🔔 lab_fix, own kind
  per entry so never held back); a push that fails offline is kept and sent later. Only CHANGED settings go up (PD-Snap -> lab/chg + lab/snap); event upload resumes from
  the last sent time after a restart (state\lastev.txt). New fixes blank_pw_net (LimitBlankPasswordUse 0, with undo) and save_login (user). Every fix that runs anywhere
  also lands in the book. Read-only commands evidence / snap. Console page 🩺 Fixes: Needs you (✅ Approve Claude's fixes, open problems with photo + 📜 logs), per-PC
  history, ➕ Add a fix (auto / person / user), 🤖 let the PC run it itself, ↩ Undo, what changed, settings now, 🔁 Auto loop switch (OFF; ON = a push while problems wait).
  DB5 (new): lab/book/<h> (.indexOn st, t), lab/evid/<h>, lab/snap/<h>, lab/chg/<h>, lab/pcs/<h>.openProbs/openTitles, lab/cfg/autoLoop, lab/cfg/cloudinary (optional).
  Cost: one small book read a minute per PC, writes only on a change. davan-scraper: Action "DB5 book" (Claude adds fixes - they wait for ✅ Approve), db5_cmd read-only
  evidence / snap. Functions: A-BookSync / A-BookRun / A-BookRunOne / A-BookReq / A-BookUndo / A-BookEvidence / A-BookAlert / A-AlertRetry / A-SnapCheck, PD-Book*,
  PD-Verify, PD-FixCmd, PD-Snap, PD-Evidence, PD-ShareDiag; tray Fx*; Console pageFixes / bookAdd / bookSet / bookEvid / bookOverview.
- 06-Nov-2026 · Agent 1.70 -- "Only NUTANANEW is not letting in": every PC installs other PCs' shared printers, but NUTANANEW's give 0x709 (Windows 10) / 0x40 (Windows 11). New read-only command share_diag
  (Claude / DB5 cmd) reads the sharing side of a PC: spooler remote-connection + Protected Print + RPC policies, shared printers + driver type, SMB server, users / blank passwords, firewall,
  and the last hours' failed logons, SMB server and print events. No DB reads except its one answer. A-Do share_diag; davan-scraper db5_cmd READ_ONLY.
- 05-Nov-2026 · Agent 1.69 -- GUJJARHOME showed "driver install failed (exit 50)" and no temperature / fan: exit 50 = "not supported" - that desktop runs the very first Windows 10 (build 10240), too old for the
  signed temperature driver. The tray now says so ("this Windows (build N) is too old ... update Windows 10 to 22H2") instead of a code. No DB reads. PD-PawnIO.
- 05-Nov-2026 · tray 1.44 -- The PC Doctor version is now shown without the password: in the tray icon's tooltip ("PC Doctor v1.67 - Windows damaged"), in a pop-up on left click (version + verdict)
  and in the password box title. Read from state\running.json, no DB reads. VerTxt, Refresh, the icon's MouseClick.
- 05-Nov-2026 · Agent 1.67 -- The tray's Refresh now checks every area, not only the readings: settings from DB5, new Windows events, the other PCs, rows not yet sent, and the verdict
  (so the report and "Other findings" are redone at once), together with the update check it already did. A few extra DB reads per tap only; the heavy daily inventory stays with "Check now". A-Do refresh loop.
- 05-Nov-2026 · tray 1.43 -- "Every few minutes PC Doctor restarts and asks for the password": the open window restarted itself (password asked again) on EVERY agent build, and
  several agent builds came out that day. The tray now restarts only when its own file changed. No DB reads. TrayId, SelfUpdate.
- 05-Nov-2026 · Agent 1.65 -- The Sony showed "Windows damaged 70%: sfc found ? damaged files; 23 service start failures": sfc found none - the 23 failures were the boot right after
  the 4 Nov blue screen (services starting before the network), and "?" was a bug that printed every 0 as "?" (PowerShell: 0 -eq ''). Service failures in the 10 minutes after a crash restart are no longer
  counted, and 0 is shown as 0 (WHEA ?, sfc ? ...). No extra DB reads. A-Health (ev.scm), PD-Verdict text.
- 05-Nov-2026 · Agent 1.64 -- GUJJARSONY (the Sony) showed a red "RAM error": the DB5 data shows WHEA and memory-test counts empty, only ONE blue screen in 7 days whose code is
  memory-type (these are often a driver, not a bad stick). One such blue screen now gives an orange "Watch RAM" (new rule ram_bsod1); the red RAM error needs WHEA, a failed memory test, or 2+ of them. No extra DB reads. A-Health (bsod.ram / bsod.ram1).
- 05-Nov-2026 · Agent 1.63 / tray 1.39 -- The user: "give a Refresh option so any new change shows". This PC tab: Refresh (next to Open Console) - the agent takes fresh readings at once
  (req/refresh.flag: network + the minute reading) and the updater looks for a newer PC Doctor; the window re-reads every 3 s for 30 s. RefreshNow, agent 14-s loop.
- 05-Nov-2026 · Agent 1.62 / tray 1.38 -- The user moved to Ethernet and the tray still said Wi-Fi: PC Doctor took the first network with a gateway (Wi-Fi stayed connected) and
  looked only every 5 minutes. Now the connection Windows really uses (default route with the lowest metric), the other one shown as "(Wi-Fi also on)", read every minute. A-NetInfo.
- 05-Nov-2026 · tray 1.37 -- The Sony's list stopped at Temperature with "Error: Cannot compare "" to "0"": its empty fan list came back as an object. Every row of the list now runs on
  its own (FactSafe - first named R, which is PowerShell's alias for Invoke-History; the tray pictures caught it) so one bad value spoils only its own row, and temperature / fans / 12 V are used only when they really are numbers ("fans: not reported"). Refresh, FactSafe.
- 05-Nov-2026 · Agent 1.59 / tray 1.36 -- From the PCs' own checks: (1) the Sony's list went blank - one failing row left BeginUpdate open; the list now always finishes and a
  failing row shows its error in red. (2) "PowerShell has stopped working" = an error in a tray button / timer, then Windows could not draw its error box - the tray now catches every such
  error (SetUnhandledExceptionMode + ThreadException -> %TEMP%\pcdoctor-tray-errors.log). (3) GUJJARHOME: the reader needs .NET 4.7.2, Windows 10 build 10240 has 4.6 - the tray says
  "needs a newer Windows" instead of "the board gives no reading". (4) Internet row: Wi-Fi name + signal or LAN, link speed; Download row = 1 MB test every 3 h (lab/cfg speedH /
  speedUrl) and on Check now (~240 MB a day for 30 PCs); now.json nt. A-NetInfo, PD-Temp, temp_check, Refresh.
- 05-Nov-2026 · Agent 1.57 / tray 1.35 -- The user approved option 1 for CPU temperature: the old reader's WinRing0 driver is blocked by Windows Defender ("R0powershell ...
  potentially unwanted software" on both GUJJAR PCs) so no temperature showed. Now PawnIO 2.2.0 (signed namazso.eu, silent "-install -silent", signature checked before running;
  tested on the Windows runner: installs, Defender 0 detections) + LibreHardwareMonitor 0.9.6 (.NET Framework edition); addresses in lab/cfg pawnUrl / lhmUrl; a Frozen PC installs it
  only while Thawed; retried every 6 h. Minute rows get fans (fa) + 12 V (v12), now.json fans / v12 / tnote; tray "Temperature" row says why it is missing + a "Fan / power" row;
  crash_info shows the last reading before each power-off and the .NET crash text of PowerShell programs. PD-PawnIO, PD-Temp, A-Now, A-Live, crash_info, Refresh.
- 05-Nov-2026 · Agent 1.56 -- The user wants CPU temperature, fan speed and the 12 V line to tell why GUJJARHOME switches off (the tray says "not available"). Step 1, read-only command
  temp_check: is the built-in sensor reader (LibreHardwareMonitor) there, did it fail and why, every temperature / fan / voltage sensor the board gives, Windows thermal zone, antivirus blocks.
- 05-Nov-2026 · Agent 1.54 -- The user: GUJJARHOME switches off by itself - "learn it so we can fix the others too". New read-only command crash_info: every sudden power-off of 14 days with
  the crash code, POWER BUTTON pressed or not, sleep, last-alive time and the System events of the 20 minutes before; hardware-error (WHEA), CPU-limited and disk-error counts, planned
  restarts and who did them, board / BIOS / Windows build / temperature / power plan / minidumps. A-Do crash_info.
- 05-Nov-2026 · remote server -- Remote screen root cause: MeshCentral's forced 2-step login (force2factor) blocked Desktop / Files / Terminal for an admin without 2-step
  ("Unable to access this feature until two-factor authentication is enabled"). The user chose to switch it off: davan-scraper Action "PC Doctor - Mesh 2-step" (off / on)
  changed the live server (config backup kept), tools/mesh/setup.sh writes false. Found with the read-only Action "PC Doctor - Mesh diag" (agent connected, command answered, relay OK).
- 05-Nov-2026 · Agent 1.53 -- mesh_check stopped with "The parameter is incorrect" on GUJJARHOME (Get-WinEvent throws when the Mesh Agent never wrote an event) - each step now runs on its own. A-Do mesh_check.
- 05-Nov-2026 · Agent 1.52 -- Remote screen diagnosis (user: "Remote screen still does not connect"). New read-only Action "PC Doctor - Mesh diag" (davan-scraper) read the server: MeshCentral 1.3.1 up,
  no errors, all 8 PCs REGISTERED but NONE connected - so the screen had nothing to connect to. New read-only command mesh_check: the PC's remote agent service, its settings (server
  address only), process, TCP + HTTPS to the server, its own events, antivirus detections, Deep Freeze state - to find why the agents are offline. A-Do mesh_check.
- 05-Nov-2026 · tray 1.34 -- First look at the tray's real pictures (Windows test now draws every tab): the This PC list was cut off (Last 7 days hidden), the Windows-name row was truncated
  and Open Console showed an empty box instead of an icon. List taller (292), top block tighter, Thaw needed merged into the Deep Freeze row, shorter Windows-name text, no icon on Open Console.
- 05-Nov-2026 · Console 1.19 -- The user still could not connect the remote desktop ("unable to perform authentication", then a login box). The remote screen was drawn INSIDE the
  Console page - a third-party frame whose login cookie browsers block. Remote screen now opens in a NEW TAB (a normal page for the remote server, signs in by itself); the frame stays only
  as the fallback when pop-ups are blocked; the page says user admin + the Settings password if a login box still shows. openMesh.
- 05-Nov-2026 · Agent 1.49 / tray 1.33 / Console 1.18 -- The user: the "Show me this PC" name vanished after 10 s - keep it until cancelled; and Remote screen said "unable to perform
  authentication, click to reconnect". The name now stays on the PC's screen until it is clicked, or the Console's new "🙈 Hide the name" is tapped (6 h safety). The Remote screen
  panel has "🔄 Reconnect (new login)" which gets a fresh login and reloads (the Console's login for the remote server is made new each time). identify (off), IdentifyShow, openMesh.
- 05-Nov-2026 · Agent 1.48 / tray 1.32 -- The user: "Show me this PC" still shows nothing on B1. DB5: B1 answered the command "done" (the agent wrote the pop-up request) -
  the tray that draws it was an OLD one (a window left open since before an update does not replace itself). The tray now writes req/tray_run.json {sha} at its start;
  the agent (every 5 min) stops a tray that runs a different / unknown file and starts the "Davan PC Doctor Tray" task in the user's session (at most once per 30 min).
  agent_log now also says which trays run and what each said. A-TrayFresh.
- 05-Nov-2026 · Agent 1.47 / checks 1.6 / Console 1.17 -- User: "still not able to connect - show the progress here, what is happening, make a log". B1 answered "MeshCentral agent already installed" but sent no remote id: PD-MeshNode read only the registry key MeshAgent2, the agent uses its own key name - it now reads NodeId from every key under Open Source (also WOW6432Node). Tapping Screen on a PC with no id opens a live log on the Remote screen page (agent version, Deep Freeze, update to 1.47 first if older, then each install step from the PC, 📋 Copy, 🔁 Try again) and opens the screen when the id arrives. DB5 lab/res/<h>/<id>.steps (a few writes per install). Functions: PD-MeshNode, A-MeshInstall (steps, errors per step, registry dump when no id), A-Do mesh_install, meshInstall.
- 05-Nov-2026 · Agent 1.46 / tray 1.31 / Console 1.16 -- User: "I can't connect B1 Remote screen". No PC had a remote agent id (meshId): it was sent only with the daily inventory, which runs before the agent installs MeshCentral (and a Frozen PC reinstalls it with a new id at every start). The agent now sends the id every hour when it changes, and the Remote screen page installs the agent at once on a PC that has none. DB5 lab/pcs/<h>/meshId (one write per change). Functions: agent loop meshSent, A-Do 'mesh_install', openMesh.
- 05-Nov-2026 · Agent 1.45 / tray 1.30 / Console 1.15 -- User: "Check disk from the Console does not run on the restart of B1 - B1 is not Frozen, Deep Freeze is off". B1 and B3 read Frozen, so Check disk waited in Thaw needed: the first Thawed boot after a Frozen time always reads Frozen (the marker went back to the frozen image). New "✅ It is Thawed - run now" on the Thaw needed card: agent command thawed_now marks this boot Thawed and runs the waiting fixes at once. DB5 lab/cmd, lab/pcs/<h>/dfBoot + thawq (no new reads). Functions: A-Do 'thawed_now', thawedNow, cmd toast label; notes.txt step.
- 05-Nov-2026 · tray 1.24 -- The user renamed a lab PC to B1 and the tray still showed DESKTOP-H25PRDD (the Windows name, changed only at a Thawed restart). Title + headline now show the Console name; facts list gets Name + Windows name rows. PcNames.
- 05-Nov-2026 · Agent 1.42 / worker v25 -- The user's laptop tray: "Last check 2.12 PM: No internet - could not reach the update server" - stuck on 1.29 for 3 h while online
  (agent reporting). Its running (old) loader tried only raw.githubusercontent.com. New loader: third road through the worker (GET /lab/raw, files still
  checked by SHA-256) after raw and api.github.com. A running old loader needs one service restart (net stop / start PCDoctorSvc) or the update pendrive.
- 05-Nov-2026 · Agent 1.40 / tray 1.23 -- The user: "Show me this PC is not working". DB5: the PC got the command and answered "done" within seconds - the pop-up
  is shown by the tray, and a tray whose window had been left open since before the update never replaced itself (it waited for the window to close). Now
  it tells the user in the message line, waits about 45 s and restarts itself with the window open again (the launcher takes /show). SelfUpdate, PD-TrayLauncher.
- 05-Nov-2026 · Console 1.14 -- The user: "keep the same notes in lab.html also" - side menu 📒 Notes (how it works) shows pcdoctor/src/notes.txt (the very same file as the tray's
  Notes tab; Copy button), so the two never differ. pageNotes.
- 05-Nov-2026 · Agent 1.37 / tray 1.22 / Console 1.13 -- The user: from the web app with 30 PCs, "which PC am I working on" - a pop-up on the PC. Console PC page
  "📍 Show me this PC" (and automatically when Remote screen is opened) sends the read-only command identify; the agent writes state/identify.json and
  the tray shows the PC's Console name (B6 ...) BIG on its own screen for 10 s with a sound (click closes). Picked up within ~14 s. identify, IdentifyShow, openMesh.
- 05-Nov-2026 · Agent 1.36 / tray 1.21 / worker v24 -- The user: the web app is slow to check and reply; give the Super Admin laptop's tray the options.
  Tray All PCs tab (laptop only): pick PCs, "How much it frees" (read-only), "Clean now" (deletes: list + password), "Delete old history" (count, then
  list + password) with the answer in a box within seconds (Copy). The laptop agent sends through the worker (POST /lab/cmd, /lab/cmdres, /lab/purge;
  the laptop key + salap are checked there) and re-checks the password for the deleting steps. All PCs now look for commands every 14 s (was every
  minute) - also faster for the web app. Data: lab/cmd, lab/res, lab/events (purge keeps the last 30 days). A-LabCmd, A-LabPoll, LabSend, LabPurge, LabUi.
- 05-Nov-2026 · Agent 1.35 -- The user: a lab PC set to Boot Thawed (Deep Freeze Standard 8.60 dialog) was shown "Frozen". PD-DeepFreeze guessed from a marker
  file and only counted the first minute after a boot. Now once per boot: the boot id written to a local file last session is compared with the one kept in DB5
  (lab/pcs/<h>/dfBoot): same = the write survived the restart = Thawed, different = Frozen; kept for the whole boot. The Boot Control tab in the Deep Freeze
  window shows "Status on NEXT boot", not the state now. PD-DeepFreeze.
- 05-Nov-2026 · Agent 1.34 / worker v23 -- The user installed 2 identical lab PCs and the Console showed ONE PC. DB5 lab/fp: both have the cheap H610M board's
  placeholder BIOS UUID 03000200-0400-... (+ "Default string" board serial, same CPU id = 45 points), so the second took the first one's hwid and a new key.
  Worker: those placeholder UUIDs never count, and different MAC + different disks = different PC (fpScore). Agent / Setup: a PC whose key does not match
  registers again as a NEW PC by itself (PD-Token, install Step 3). Both lab PCs: run PCDoctor-Setup.cmd again (or wait - the agent re-registers).
- 05-Nov-2026 · Agent 1.33 / Console 1.12 -- The user ran the DFC.exe test on new lab PC B1 (not found) and showed "Overheating" at 41-45 C + "Thaw needed" +
  B1 in Lab 1. Overheating: an idle CPU's low speed (power saving) and Windows' "speed limited" events counted as heat - now speed counts only while
  the CPU is busy (50%+) and the slow-down events only when the CPU reached 80 C. Thaw needed: the Windows rename to B1 (a Frozen PC waits for Thawed -
  as designed). Group: Assign kept the first group (Lab 1) - typing a name now picks its group (B1 -> Lab 2). A-Verdict inputs, pickGrp.
- 05-Nov-2026 · Agent 1.32 / tray 1.20 / Console 1.11 -- The user: (1) update reach the laptop + test PCs in 5 min not 1 h; (2) a footer so everybody
  knows who built it; (3) install on a lab PC with no internet. (1) loader: Super Admin laptop + lab/cfg test PCs look every 5 min (cfg fastMin);
  the agent restarts a loader that is older than loader.ps1 (service starts it again in ~30 s) so the new loader needs no PC restart. (2) tray footer
  "Built by Harsh Gujjar for Davan College, Davangere - built with Claude" (cfg footer overrides). (3) Console Rescue page "Make offline install
  pendrive" (PCDoctor-Setup.cmd + src with lab-version.json); install.ps1 offline branch checks every fingerprint, writes running.json, copies
  notes.txt; registration failing = installs anyway and the agent registers by itself when internet comes (Thawed!). Notes tab updated.
  Loader, agent start, install.ps1 Step 2/3, makeOfflineSetup.
- 05-Nov-2026 · tray 1.19 -- The user: "keep all these steps in new notes in the tray so I know how it works after some days". New Notes tab
  (copy button) showing src/notes.txt - install, passwords, Command Prompt steps, tray / agent not working, updates + update pendrive, Deep Freeze
  behaviour, the DFC.exe test for an automatic Thaw / Freeze in lab hours (planned, not built), buttons, who to ask. notes.txt is downloaded
  with the other files (pcdoctor_version.py lists it), so the notes are editable on GitHub and read offline. NotesLoad.
- 05-Nov-2026 · tray 1.18 -- The user: "give every point a serial number" - the This PC facts list has a No. column (1, 2, 3 ...), then what | value.
  FactRow.
- 05-Nov-2026 · Agent 1.29 / tray 1.17 / Console 1.10 -- The user: neat, aligned tray facts + "build the update pendrive". Tray This PC: the facts are
  now a two-column list (what | value), one fact per row, RAM programs and the last-7-days findings one per row, coloured, PC Doctor version
  from the running build. Offline update: Console Rescue page -> "Make PC Doctor update pendrive" (DavanUpdate folder: lab-version.json +
  src files, each checked against its fingerprint); tray Updates -> "Update from pendrive" (password goes with the request, the SYSTEM agent
  checks it again + every fingerprint + a newer build; old copy kept for the 10-min rollback; progress bar). Needs 1.29 already installed.
  FactRow, UsbUpdate, A-UsbUpdate, A-PwOk, makeUpdatePen.
- 05-Nov-2026 · Agent 1.28 -- The user: Windows Script Host "tray-start.vbs line 8 Unterminated string constant" (shown at each tray start / 10-min
  check). In PD-TrayLauncher the comma bound tighter than + so the tray path landed on a line of its own; the Run line is now one bracketed string.
  The agent rewrites the launcher by itself at its next start (new text differs).
- 05-Nov-2026 · tray 1.16 -- The user: "Open Console button on every tray". This PC tab + the tray icon's right-click menu get "Open Console" on
  every PC: asks the tray password (unless unlocked), then opens lab.html in the browser, which has its own login + lock-out. Address from DB5
  lab/cfg consoleUrl (fallback harshgujjar.github.io/davan-attendance/lab.html). OpenConsole.
- 05-Nov-2026 · Agent 1.25 -- The user: "Update now says no internet" - 1DAVAN online (agent reporting) but its updater could not reach
  raw.githubusercontent.com (stuck on 1.19). The loader now tries 3 times, then GitHub's API as a second road, says the real reason, and a failed
  check retries in 5 minutes (was 1 hour). New read-only command loader_log (last 30 updater log lines). L-Get, L-Fetch, A-Cmd.
- 05-Nov-2026 · tray 1.15 -- The user: "show the version here always" - the tray window title reads "PC Doctor v1.24 - GUJJAR" and follows
  every update by itself (state/running.json). UpdRefresh.
- 05-Nov-2026 · Agent 1.23 / tray 1.14 -- The user: "when downloading a new update show the progress in the tray so I know what is happening".
  The updater (loader) writes each step to state/updp.json (looking, downloading file i of n, installing, starting); the tray's Updates tab
  shows a bar + the step every second while it runs, also on This PC's message line and the icon's text, with a notification when an update
  starts by itself and when the new version is running. Update now starts within 5 s (the loader looked once a minute). The new loader is
  used from the next PC start (it updates itself). L-P, L-Fetch, UpdProgress, UpdNow.
- 05-Nov-2026 · Agent 1.22 / Console 1.9 -- The user's Dashboard: "Thaw needed: GUJJAR, GUJJAR" and "2 PCs on an old version". Both laptops
  have no Deep Freeze; a thaw queue from an early wrong Frozen reading waited forever - the agent now clears it on a PC without Deep Freeze
  (logged 🧹, nothing run by itself) and the Console never says Thaw needed for such a PC. "Old version" counts only after the missing
  build has been out 3 hours (PCs update within the hour). A-ThawRun, thawNeeded, oldAgent.
- 05-Nov-2026 · Agent 1.21 / tray 1.13 -- The user: "PC Doctor got uninstalled on 1DAVAN, I pressed nothing". DB5: it was NOT uninstalled
  (agent reporting every minute, no uninstalled mark) - only the tray was gone, closed together with the PowerShell window it ran in.
  The launcher now starts the tray only when it is not running, and a task "Davan PC Doctor Tray" runs it for every user at sign-in and
  every 10 minutes - a closed or crashed tray comes back by itself. Uninstall removes that task too. PD-TrayLauncher, SelfUpdate, A-Uninstall.
- 05-Nov-2026 · Agent 1.20 / tray 1.12 -- The user: "at start a PowerShell window opens with red Get-Content errors". Windows 11 opens
  "powershell -WindowStyle Hidden" in Windows Terminal, which ignores Hidden. The tray now starts through wscript (tray-start.vbs, window
  style 0); the agent (SYSTEM) rewrites the launcher + HKLM Run key at every start, so installed PCs fix themselves; install.ps1 and the
  tray's self-restart use it too. J returns a quiet null for a missing state file. PD-TrayLauncher, J, SelfUpdate.
- 05-Nov-2026 · Agent 1.19 / tray 1.11 / Console 1.8 -- The user: "an option with a password to uninstall the tray software on a laptop or
  desktop". Tray This PC -> Uninstall: password, "also remove MeshCentral?", then the exact list of what goes (service + boot task, tray for
  every user, the ProgramData folder, MeshCentral if chosen); a Frozen PC is refused (Deep Freeze would bring it back). The agent (SYSTEM)
  checks the password again, marks DB5 lab/pcs/<hwid> old + uninstalled {t, who, mesh} (Old PCs, history kept), sends a Super Admin alert and
  hands over to a one-time SYSTEM task that removes everything. Setup again = back from Old PCs. Uninstall, PwText, A-Uninstall, A-SyncPc, pageOldPcs.
- 05-Nov-2026 · Agent 1.18 / tray 1.10 / Console 1.7 -- The user asked "why is 1DAVAN on 95% RAM" - the PC only reported the top programs by
  CPU. checks.ps1 now adds RAM per program (all copies summed, e.g. Firefox's many), lab/now gets rtop (3 items, ~100 bytes a minute, no new
  writes); tray This PC, Copy report, Ask AI and the Console PC page show "RAM used by". PD-Sample, A-Now, Refresh, Report, AskAi, pcPage.
- 05-Nov-2026 · tray 1.9 -- The user: ✨ Ask AI on the laptop did nothing (no answer, no "Asking"). The Ask click ran after LaptopTabs had
  ended, when its own question / answer boxes were gone (PowerShell event blocks do not keep a function's variables). Boxes now at script
  level, AskAi does the work, Enter asks, "Asking ..." shows, a 2-minute "no answer" message, and the question carries this PC's top
  programs + RAM size (so "why is RAM 95%" gets a real answer). AskAi, LaptopTabs, Refresh.
- 05-Nov-2026 · Console 1.6 -- The user: "show the version number always" - the side bar title now reads "Console · Davan College · v1.6"
  on every page (brandVer, set from LAB_VER, so it follows every build by itself).
- 05-Nov-2026 · Agent 1.16 / Console 1.5 -- The user: "duplicate PCs are still showing". DB5 lab/pcs: both laptops (ASUS, Windows 1DAVAN;
  Sony, Windows GUJJARSONY) were Assigned with an empty name box, which kept "GUJJAR" on both and asked Windows to rename both to GUJJAR.
  Console: 📥 New PCs shows the Windows name, the box starts with it (when free), Assign refuses a name another PC already has (nameFree,
  assignPc). Agent: compares with the name Windows gets after the restart and cancels a waiting rename when the Console name is the current
  name again (registry ComputerName + NV Hostname, event ↩). A-SyncPc.
- 05-Nov-2026 · Agent 1.15 / tray 1.8 -- The user: tray bars were plain white lines, nothing worked, buttons showed boxes, small items in a big
  window. Cause: PowerShell names are case-blind - Refresh's $lv overwrote the colour table $LV (and $c / $f overwrote $C / $F in Edit / Pw /
  All PCs), so every refresh crashed silently. Globals renamed ($LVL, $CL, $FT); WinForms buttons / labels without colour emoji (drawn as boxes),
  level dots = coloured ●; every form scaled by hand by the real DPI after its controls are in (Sharp), buttons right under the 7-day line.
  pcdoctor_version.py now refuses any name used in two spellings in one function. Agent: the Console name follows a Windows rename when it
  was never set by hand (two laptops were both "GUJJAR (duplicate)"). Refresh, Sharp, LaptopTabs, A-SyncPc.
- 05-Nov-2026 · Agent 1.14 / tray 1.7 / Console 1.4 -- The user: the new Console password did not work, wants it fixed as given + 👁 show password.
  Password set by the private Action "DB5 set Console password" (lab/secret/consolePw, same salted hash as the worker; lock cleared).
  Console login box + Settings (now an inline New / Again form instead of pop-ups) and the tray password box get 👁 Show. saveConsolePw, Pw.
- 05-Nov-2026 · Agent 1.13 / tray 1.6 / Console 1.3 / worker v22 / DB5 rules -- The user's list: (1) the daily job failed "Index not defined" -
  DB5 rules: lab/events/$h .indexOn t. (2) + (5) setup was slow and silent - PCDoctor-Setup.cmd says it is starting, install.ps1 shows 7 numbered
  steps with the time so far, each downloaded file, the total; the deep first check and the MeshCentral agent run in the background afterwards;
  a re-run stops the old loader / agent / tray first so the new ones really start. (3) tray bars were empty - the agent's minute step crashed
  before writing now.json (fixed in 1.5; reaches the PC with this setup). (4) blurry tray text on the laptop - DPI-aware + every form scales its
  layout (Sharp). Console: its OWN PC Doctor password (worker /lab/tok {pw} + /lab/setpw, salted hash in DB5 lab/secret/consolePw, 10 wrong = 1 h
  lock) - opening lab.html never logs in to the staff app any more (that login made the staff app's sound); inside the staff app it still uses
  the Super Admin who is logged in. 🚪 Log out. New 📊 Dashboard (first page: 8 tiles, health per group, Needs you now, Today, lab load,
  Add a PC), ⬇️ Add a PC always in the header + menu. DB5: reads already loaded by the Console, no new ones. pageDash, setupCard, customLogin,
  labTok, labSetPw, Step, Sharp.
- 04-Nov-2026 · Agent 1.12 / tray 1.5 -- The user: "if I want to update manually within the hour, give an option in the tray, and show which version,
  when it came and what's new - latest 5, rest Show / Hide". Tray: new ⬆️ Updates tab (also in the right-click menu) - ⬆️ Update now (the
  updater checks within a minute and skips the 2-h test wait, since it was asked by hand), this PC's version + build + IST date-time it came,
  the newest published one, the result of the last check, 🆕 What's new (5 newest, Show all (N) / Hide). Loader saves state\labver.json +
  state\upd.json. No DB5 reads / writes. L-Fetch, L-Res, UpdNow, UpdRefresh.
- 04-Nov-2026 · Agent 1.11 / Console 1.2 -- STRICT RULE (user: "never delete anything from a PC, especially my laptop - tell me what you want to
  delete and delete only if I say yes"). Fixes that delete or remove anything (temp / Android clean, spooler jobs, startup item, roll back driver,
  uninstall update) never run by themselves: the PC posts "🧹 ... suggested - nothing is deleted until you tap it" (event + one amber alert a day)
  and runs it only when the Super Admin taps it. The Super Admin laptop runs no fix by itself at all. Two locks: PD-FixAllowed and PD-Fix.
  DB5 lab/cfg/fix auto = false + deleting switches off (Action "DB5 auto-fix OFF"). Console Switches show 🔒 "asks you first". A-AutoFix.
- 04-Nov-2026 · Agent 1.10 / tray 1.4 -- tray 1.2-1.3 would not start (the password box set TopMost twice - PowerShell refuses the whole
  script); caught by the Windows test before any PC took it. Fixed, and tools/pcdoctor_version.py now refuses a key written twice in one @{...}. Pw.
- 04-Nov-2026 · Agent 1.9 / tray 1.3 -- The user: "it's not auto update". Every PC checks GitHub at start + every hour, but only test PCs took a
  new build at once (others wait 2 h, and each new build restarted the wait), and a running tray kept its old copy until sign-in. Now the Super
  Admin laptop (state\laptop.flag, set by A-Laptop) always takes a new build at once, and the tray restarts itself with the new copy when the
  build changes and its window is closed. Lab PCs keep the safe 2-h wait after the test PCs. No new reads / writes. L-Fetch, A-Laptop, SelfUpdate.
- 04-Nov-2026 · tray 1.2 -- The user: "we planned a password to open it, but it opens without". The PC Doctor window now asks for the password
  (2531, hashed in lab/cfg/trayPw, changeable on the Console) every time it opens from the tray icon or menu, also for 📋 Copy report; while
  it is open ⚙️ / 🔧 don't ask again; closing it locks it. The password box stays on top. No new reads / writes. OpenWin, Pw.
- 04-Nov-2026 · Agent 1.7 -- The Windows test (GitHub runner) registered itself as a PC in DB5 once the worker had its DB5 key: test mode
  now never registers, never reads / writes DB5 and sends no alerts ($PD.Test in PD-Register / PD-Token / PD-Db / PD-Alert). The fake PC entry is removed.
- 04-Nov-2026 · Agent 1.5 / checks 1.3 -- First real PC (the user's laptop): (1) every minute failed with "$S.ring is null" - PowerShell
  names are case-blind, so the sample variable $s replaced the agent state $S (no minute rows, wrong verdict / Deep Freeze state in lab/now);
  renamed in A-Minute / A-Now / A-Live, and tools/pcdoctor_version.py now refuses to publish a function that uses both $s and $S.
  (2) Get-WinEvent "The parameter is incorrect" stopped the event reading - each source is read on its own (2 provider names one by one),
  a failing source is logged and skipped. (3) A plugged-in pendrive was listed as "the disk" (false "Disk replaced") - USB / SD / virtual disks
  left out, Windows disk first, SMART matched by device path. (4) "Update loop (Deep Freeze)" was shown on a laptop without Deep
  Freeze - only PCs with Deep Freeze are checked now. No new reads / writes. A-Minute, A-Now, A-Live, PD-ReadEvents, PD-Smart, PD-UpdateLoop.
- 04-Nov-2026 · worker v21 -- The hourly check said MeshCentral was down although it answered HTTPS 200 from outside (would have sent a false
  "Remote server offline" alert). It now tries https, then http (a 302 counts as alive) and keeps the error text in DB5 lab/wstate.mesh.err. No new reads. labHourly.
- 04-Nov-2026 · staff widget w365 -- Step 15: 🖥️ PC Doctor page on the Super Admin's staff widget (grid at a glance, problems, morning
  summary, tap = Console). Data: DB2 davan_pub/lab_grid written by the worker (hourly + after each alert; one small read per 15 min). -next channel.
- 04-Nov-2026 · Console 1.1 + Agent 1.2 + tray / checks / fixes / Rescue 1.1 -- Steps 4-14. PC Doctor Agent (PowerShell, no .exe): PCDoctor-Setup.cmd
  (Safe-Mode service built on the PC from C# source, boot task, tray autostart, MeshCentral agent, per-PC key), loader (SHA-256 checked updates,
  test-PC channel + relOk, rollback after 10 silent min), minute rows + hourly lab load, every deep Windows check, daily inventory, data-driven verdicts,
  light / heavy / restart / Thawed-queue fixes with limits, peers ping, pendrive .dlh + fix pendrive, Rescue (WinRE batch). PC Doctor Console lab.html:
  Lab overview, PC page, Disk, Auto-fix (approve, Thaw helper, undo, switches), ✨ Ask AI, Office, Printers, Versions, Remote screen + Terminal
  (MeshCentral login per tap), New / Old PCs, Groups, Import, Rescue tools, Settings (passwords encrypted / •••). Staff app v2000 menu item.
  DB5 lab/load (+ rules), worker /lab/secret + 🔔 switches. Windows test Action (pcdoctor-test.yml) runs every check on a real Windows PC.
- 04-Nov-2026 · cloud 1 -- Step 2 + 3: worker davan-release v18 (/lab/tok Super Admin DB5 login, /lab/pc PC login with a scored hardware
  fingerprint so a PC keeps its identity after an OS reinstall, /lab/alert, /lab/ai with the lab's own daily limit, /lab/mesh remote-screen
  login, hourly check: remote server offline, PC left Thawed, 🔴 PC, lab-wide, morning summary). davan-scraper Actions: DB5 rules, DB5 peek,
  DB5 cmd (changes wait for the Super Admin's OK), PC Doctor daily (settings, timetable lab periods, history export, Old PCs, cleanup),
  Mesh setup + Mesh backup. Settings in data: pcdoctor/cfg-default.json -> DB5 lab/cfg. Needs the worker secret DB5_SA.
