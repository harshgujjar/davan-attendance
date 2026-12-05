# PC Doctor session - 04/05 Dec 2026 (notes for the next session)
Short story of everything done and still open. Current state also in HANDOFF.md (open items) and CHANGELOG-lab.md.

## Versions at the end
Agent 1.122 · Fixes 1.24 · Console 1.51 · Android app a3 (PCDoctor.apk) · tray 1.58.

## Built this session
- Screenshot feature checked on real PCs. Android app of the Console (a1-a3: one-time login, remote screen window, saves downloads, self-update through pcdoctor-app-version.json). Console 📦 Downloads page.
- Watchdog (scheduled task, restarts a stuck agent / loader / service), tray rows RAM / Server / Watchdog + "👉 What to do" list (steps.json).
- Fixes: `ram_unlock`, `printer_driver_set`, `printer_remove`. Read-only: `usb_check` (printers, ports, USB devices with error codes).
- Console: 📋 Result button on every Fixes entry (copies only that entry).
- davan-scraper: Action "DB5 remove PC" (ONE PC, only after the user's yes) + `usb_check` added to READ_ONLY in db5_cmd.py.

## Solved
- SHIVARAJ RAM: Windows boot limit removed; BIOS iGPU memory set to 512M (UMA Specified). Verify ~7 GB usable after restart (not yet verified).
- PUC2020 Canon MF240: print shifted down (Excel landscape) = generic "Canon UFR II B/W Class Driver" (v4). Windows cannot switch v4 -> v3 in place, so `printer_driver_set` ADDS a 2nd printer "Canon MF240 Series UFRII LT (A4)" (real driver, USB001, share "Canon MF240 Series UFRII LT A4"). Test print correct. Old printer removed with `printer_remove` (2:10 pm). The "Error" on the new one was only the printer switched OFF.
  Default printer is per user: user sets it by hand. A fix approved BEFORE the PC reaches the new agent fails "unknown command": wait for the new version first.
- DESKTOP-CTK8TON (Microsoft Virtual Machine, Xeon Gold, 127 GB virtual disk, first seen 2 Dec, agent 1.98) = not B7 / B8; probably a GitHub test machine. Removed from DB5 (Action "DB5 remove PC"). User removes it from MeshCentral by hand.
- GUJJARSONY shown twice in MeshCentral: DB5 has ONE record (fc7e898392f38675) -> the duplicate is a stale Mesh registration; user removes the old tile in MeshCentral (the live one has a recent "last connect").

## NUTANA1 HP LaserJet 1020 (USB) - in progress
1. Windows saw nothing: bad USB cable (Device Manager showed "Unknown Device", code 43). New cable fixed detection.
2. Printer "HP LaserJet 1020 1" on USB002 appeared, but did not print: spooler log "Windows could not load print processor HP1020PrintProc ... Error 126" = driver file broken. Spooler also crashed ("RPC server is unavailable"); queued `spooler` fix; user restarted the PC and all HP drivers were deleted.
3. NEXT: plug the HP in (rear USB), let Windows install the driver (or Add printer -> Windows Update, or HP "LaserJet 1020 Full Software and Drivers" for Windows 7), print a test page, then run `usb_check` / `printers` and read the spooler log (the same HP1020PrintProc error = driver still broken). NUTANA1 is Windows 7: no Get-PnpDevice / PNPClass is empty - `usb_check` matches by DeviceID.
- Also on NUTANA1: Canon LBP2900 on USB001 is OFFLINE (workOffline) and has a sharing error 2114 from 03-Dec.

## Still open
- Waiting for the Super Admin's tap: SHIVARAJ `save_login` (also press ▶ in tray Fixes tab) and the PUC2020 `print` login on the other PCs; NUTANANEW `spooler` fix c179636251829572.
- SHIVARAJ adds `\\PUC2020\Canon MF240 Series UFRII LT A4`.
- Untested on devices: app a3 downloads, Downloads page, tray rows, watchdog.
- Not built: silent-PC alert, night auto-reboot, smart plug; Console does not show lab/now ramIn / ramUse / ramVid / err / wd.
- Idea: one-click "Fix class-driver Canon" (driver set + remove old) for other PCs.
- GUJJARSONY blue screen: see the section below (filled at the end of the session).

## 05 Dec 2026 - GUJJARSONY (Sony VAIO SVF15218SNW) blue screens + watchdog
- Cause found FROM THE CRASH FILE (agent `dump_send` -> DB5 lab/dump/<hwid>, parsed in the container): bugcheck 0x3B, arg1 0xC0000005, faulting address inside **SynTP.sys** (Synaptics touchpad driver, built 06-Oct-2015). Not RAM / disk / Windows. The loud fan (CPU 69 C idle) is a separate heat problem (dust / thermal paste).
- Sony gives no Windows 10 drivers for this model (support article 2018: "does not plan to provide Windows 10 dedicated drivers"; the SVF152 Downloads page lists no Windows 10 touchpad driver). Generic web advice: remove the Synaptics driver so Windows uses its own PS/2 mouse driver. The user wants NO guess work and a 100% fix.
- PLAN (not done yet): 1) `driver_info` (agent 1.128, read-only) on GUJJARSONY -> exact Synaptics version / INF / device id / package. 2) Only then a one-click fix (waits for the user's tap, with undo) that removes that driver package so Windows loads its generic driver, and a check that SynTP.sys is no longer loaded. 3) Verify: read the next crash dumps / blue screen count over several days.
- Watchdog: root cause of "never runs" was the old command-line task; the XML-made task works (GUJJARSONY: last run 10:25, result 0, restarted a silent agent at 10:12). Agent 1.128 rebuilds every PC's task once from XML. Verify on other PCs after they reach 1.128: tray says the watchdog ran; Console `lab/now.wd.ok = true`.
- Tools added: `dump_send`, `wd_check`, `driver_info`, `usb_check` (all read-only), Console 🔎 Reports page, Action "DB5 remove PC".
