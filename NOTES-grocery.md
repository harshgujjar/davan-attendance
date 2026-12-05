# NOTES - Grocery Tracker (Grocery.html)
Read this for ANY Grocery work. Facts checked in the files on 05-Dec-2026: `Grocery.html` (title "🛒 Grocery Tracker", APP_VERSION 3.24, 4,354 lines), `manifest-grocery.json`, icons `icon-grocery-*.png`. No notes existed before this file (nothing was written in the old HANDOFF.md) - **the user must tell the next session what the app does and what is open; write it here at the end of the session.**

## Open items
- page v3.32 (05-Dec-2026): Add/Edit Item suggests the Kannada name (knSuggest: saved items learnt, KN_WORDS list, knTranslit by sound) + Google chip (gtKn). Add words to KN_WORDS when a suggestion is wrong.
- page v3.31 (05-Dec-2026): Admin -> 📲 Grocery App card (app only): versions, Check for update (GROCAPP.update -> hcAppUpd status), What's new = grocery-app-version.json "news" - ADD A LINE THERE WITH EVERY NEW APK.
- page v3.30 (05-Dec-2026): 🌐 ಕನ್ನಡ = waBuild (fixed spoken Kannada + item nameKn), Google only for typed-in extra lines (gtKn). Claude filled nameKn for 37 items + 2 shops in items_master / shops (left English: 'Lartikiya Shampoo Full Sheet', '2nd Shop'; guessed 'Kaadul Chana' = ಕಾಬೂಲಿ ಚನಾ, 'Shamunar' = ಶಾಮನೂರು).
- g8 + page v3.29 (05-Dec-2026): 🌐 Browser header button in the app; step-aside in its own <script> (tested in headless Chromium); app reloads a changed page when back after 5+ min.
- g7 (05-Dec-2026): Kannada still failed - native requests now send the WebView UA (Google Translate gives 'Dalvik' UA a captcha). New app build drops the saved page.
- g6 + page v3.28 (05-Dec-2026): g5 OPENED on the user's phone. WebView's own requests fail there (translate failed) -> GROCAPP.get native fetch (grocGetText); saved page opens at once. Floating Add Item / Save Draft hide while Send Order shows. Still to do: port native download to Rates / HC Admin / PC Doctor.
- g5 (05-Dec-2026): g4 log = Java internet fine, WebView main request never starts on the user's S26 (Android 17, WebView 158). g5 downloads the page natively and loadDataWithBaseURL(real https URL). If this works, port to Rates / HC Admin / PC Doctor.
- g4 (05-Dec-2026): g3 still stuck, no log -> Safe Browsing off, app sends its OWN log (fields nlog/nAt/dev/nver, LogUp.java), try 4 = app downloads the page itself. A doc 'test_from_build' in app_logs is Claude's write test.
- Android app g3 (05-Dec-2026): g2 stuck on 'Opening Grocery…' on the user's Samsung SM-S948U1 / Android 17 (log: request never started, 'still loading 10%'). g3 retries after 7 s (3 tries, 3rd clears cache), no service worker inside the app. CHECK the next log yourself: Firestore (project davan-attendance-2026) grocery/config/app_logs/<phone> {log, lastFail} - anon sign-in with the page's apiKey via REST.
- Reminders: order 'ordered' not delivered -> 2 days later 7 pm; 'draft' -> next day 7 pm; no order this month -> next 10 am; 1st of next month 10 am. Page grocSyncReminders() (on open, on leaving the app) -> GROCAPP.setReminders; Off switch = localStorage grocRemOff. Browser shows 'Get the Grocery app'.

## Android app (from 05-Dec-2026)
- `DavanGrocery.apk` (com.davan.grocery, label "Grocery") = full-screen WebView of Grocery.html, copy of Davan Rates r2. Source davan-scraper `widgets/grocery` (build.sh, Home Class key).
- Always loads the live page, so Grocery.html changes need NO new APK. New APK = bump versionCode/Name + BuildInfo, G<n>_CHANGES.md, copy to DavanGrocery.apk, bump `grocery-app-version.json` (apkVersion + ?v=). Phones check every 6 h and install by themselves.
- Page bridge `window.GROCAPP`: print(title, html) (used by printSummary from v3.25), copy, share, ver. window.open / wa.me / whatsapp: links open outside.

## History
- 05-Dec-2026: page v3.25 + Android app g1; then v3.26 + g2 (reminders, auto-update job, no-cache open). g3 + v3.27 (7-s retry, auto log upload). Same first-open watchdog + retry fix shipped in Rates r3/r4, HC Admin a5/a6, PC Doctor a4/a5 (user: 'web apks don't open the 1st time').
- 05-Dec-2026: file created when the notes were split per topic.
