# Davan Phone Doctor - changelog
(App: DavanPhoneDoctor.apk + phonedoc-version.json, settings phonedoc-cfg.json; source in davan-scraper widgets/phonedoc.)

- p7 (03-Dec-2026): 🔄 Refresh + ⬆️ Update now buttons at the top (Update now looks at once, shows download %, opens the installer). MainActivity.updateNow.
- p6 (03-Dec-2026): updates like Home Class - version file + APK from GitHub Pages first, "✅ Phone Doctor updated to pN" note after an update (silent on Android 12+, one tap on 11 = Android rule). Updater.latest, BootReceiver.
- p5 (03-Dec-2026): MIUI ads button opened an empty Security page - now it finds and opens the phone's own Authorization & revocation screen (Fixes.findScreens); report lists those screens.
- p4 (03-Dec-2026): screen stuck on "Checking…" ~20 s on a phone with 216 apps - now live progress "Checking apps 120 / 216… 8 s", results shown first, then saved. Scan.step, MainActivity.scan.
- p3 (03-Dec-2026): "apps not opened for 30+ days" was wrong (201 of 216 on the Redmi) - MIUI last-used dates are unreliable and phone-maker apps were counted; now only apps you installed with zero screen time in 30 days. Scan.run.
- p2 (03-Dec-2026): buttons open the exact screen (Clean junk now = the phone's own cleaner, Passwords & security for MIUI ads, chains a|b), auto update on every open + hourly, version + date on top ("Version p2 · 3 Dec 2026 · ✅ up to date"). Fixes.tryOne, DocJob UPD job, BuildInfo.
- cfg 03-Dec-2026: cleaner words made exact ("phone cleaner", "junk cleaner"...) - "Video Noise Cleaner" on the Redmi Note 8 was wrongly flagged.
- p1 (03-Dec-2026): first build. User: "this phone has become super slow - help me with phone doctor". Checks restart age, storage,
  RAM, heat, battery saver, animations, live wallpaper, system update age, cleaner/booster apps, unused / biggest apps, cache,
  photos/videos, WhatsApp, speed test; each problem has a one-tap fix button. Saves a check-up every 6 h to DB1
  harsha_home_bills/phonedoc/<id> (last + 60 days of day lines, ~2 KB per check, no extra reads by the staff apps). Scan, Fixes, Report, DocJob.
