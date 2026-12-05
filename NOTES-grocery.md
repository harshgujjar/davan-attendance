# NOTES - Grocery Tracker (Grocery.html)
Read this for ANY Grocery work. Facts checked in the files on 05-Dec-2026: `Grocery.html` (title "🛒 Grocery Tracker", APP_VERSION 3.24, 4,354 lines), `manifest-grocery.json`, icons `icon-grocery-*.png`. No notes existed before this file (nothing was written in the old HANDOFF.md) - **the user must tell the next session what the app does and what is open; write it here at the end of the session.**

## Open items
- Android app g1 built 05-Dec-2026, not yet tried on the user's phone (install from DavanGrocery.apk link, then it updates itself).

## Android app (from 05-Dec-2026)
- `DavanGrocery.apk` (com.davan.grocery, label "Grocery") = full-screen WebView of Grocery.html, copy of Davan Rates r2. Source davan-scraper `widgets/grocery` (build.sh, Home Class key).
- Always loads the live page, so Grocery.html changes need NO new APK. New APK = bump versionCode/Name + BuildInfo, G<n>_CHANGES.md, copy to DavanGrocery.apk, bump `grocery-app-version.json` (apkVersion + ?v=). Phones check every 6 h and install by themselves.
- Page bridge `window.GROCAPP`: print(title, html) (used by printSummary from v3.25), copy, share, ver. window.open / wa.me / whatsapp: links open outside.

## History
- 05-Dec-2026: page v3.25 + Android app g1.
- 05-Dec-2026: file created when the notes were split per topic.
