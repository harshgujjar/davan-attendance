# NOTES - Home Class (Gujjar Home Class kids / parent app)
Read this + HOMECLASS.md + ROADMAP-homeclass.md for ANY Home Class work. Private plans: davan-scraper homeclass-play/ (STATUS.md, DECISIONS.md).

## 🏠 Home Class - CURRENT STATE (16-Nov-2026) - start here for any Home Class work
Everything (live versions, where the code is, how to read logs, deploy the pass server, rebuild the engine, delete a family, open items) is in
- 12-Dec-2026 HC Admin app a8 LIVE: page downloaded by the app + saved copy (motorola Android 16 log: WebView never started in 3 tries). If it still fails, the log now shows "webview <version>" + "app download failed after N ms".
**davan-scraper/homeclass-play/STATUS.md → "▶ NOW"** (attach davan-scraper first). Short version: ONE app for all families is ON (kids v92 · core v43 · app h29 ·
parent v63 · HC Admin v11 + app a2 · pass server homeclass-pass), old Parents app retired (move card inside it), WhatsApp invite live in HC Admin → Releases.
Problem reported → read the family's log yourself first (HOMECLASS.md "DO THIS FIRST"); never ask the user for keys or screenshots.
The older Home Class notes in this file (above, and the 14/15-Nov mockup notes that were here) are history.

- 17-Nov-2026 Home Class kids v117 · core v48: Vihaan's 13 table log - (1) practice0 "answers shown" ended after "now try the test" (class stopped) -> now continues into the test; (2) "one one seven" for 13x9 marked wrong -> tableJudge accepts 100+ answers said digit by digit. DB3 family key: DB3 peek Action is in davan-student-news (attached in this session; davan-scraper "DB2 peek" db=3 has no SA_DB3 secret). Gujjar key = dKGAS…SJZR. Engine rebuilt (davan-scraper homeclass-play/server/engine/build), homeclass-app.html updated.
- 17-Nov-2026 Home Class kids v118: SMART PACE - followLine/followTable read a clip with several lines (C.parseRecite), credit every line said right, skip them, grammar = this line + next two. Tested with real functions (scratchpad harness: slow 10/10, fast 3 clips, wrong line re-asked).
- 17-Nov-2026 kids v119: smart pace matches ANSWERS in order (phone mishears line numbers - log 12:16). Harness: followLine/followTable run in a node vm with stubbed hear (scratchpad ft.js, re-create).
- 17-Nov-2026 kids v120: after practice with answers the app asks 'more practice or test?' (voice test/practice + buttons kTestC/kMoreC; S.choice/S.choiceOK; default = practise again, max 5). Replaced v117 auto-test. Guide updated. Log 12:25: smart pace v119 heard 13 table 10/10 in 50 s.
- 18-Nov-2026 kids v121: line 1 in fast clips (answer = table number) + LIVE green from partial words (S.liveCb in onPartial, S.fastRead helper in followTable). Harness: followTable in node vm with stubbed hear + partials (scratchpad ft.js - re-create). Vosk test: pip install --no-deps vosk + stub srt module (srt wheel fails to build).
- 18-Nov-2026 kids v122: TV home fits 960x540 (CSS body.tv #sHome block), family-name pill, avatar focusable (tabindex + [data-ksay] in focusables, Enter = tap), TV test order switch (hc_test_order, S.testOrder). Harnesses in scratchpad: tvlay.js (layout 960x540), tvfn.js (focus + order).
- 18-Nov-2026 kids v123: TV layouts scale with vh (home fills screen, all pages fit - harnesses tvlay.js / tvall.js / tvcls.js in scratchpad, re-create), avatar = button, #kStopTop + Back -> focus Stop (hcBack TV branch). If the user still cannot reach Stop/picture on the real TV: add key logging (no TV key log exists yet).
- 18-Nov-2026 kids v124: practice result stays on class screen (.scr.done, #kAgain/#kHomeC, SES.again), TV settings tabs (setGroup, data-g). OPEN: TV icon click does not open the app (long-press > Open works) - log shows NO launch before 20:16:35 and last exit LOW MEMORY; cause unknown - idea: h34 APK with launch breadcrumbs (onCreate start time, exit time/lived N s).
- 18-Nov-2026 app h34 LIVE (launch diagnostics for the TV icon problem: next time the icon does not open the app, read the TV log: 'last run ended ... started/lived N s', 'app open ... opened by ... RAM free'). If lived is a few seconds + LOW MEMORY -> memory kill on launch: lighten start (Vosk init after first screen on TV).
- 18-Nov-2026 kids v125: flash() = small banner (gap under the board / under the question), not a full-screen layer. TV h34 opened fine 20:47 via LEANBACK_LAUNCHER.
- 18-Nov-2026 kids v126: TV - open .cfm box holds the remote focus (focusables scope), confirmSheet focuses Yes, notHeard listens yes/again/skip (3 tries), Back stays in the box.
- 18-Nov-2026 kids v127: TV uses followTable (smart pace) for answers + test In order (practice0 tvF); Mixed = questions.

- 18-Nov-2026 rates.html v1.02: top box shows rate date, checked time and now (IST); 🔄 Show present rate, date & time button re-reads DB3 (no cache); small "with 3% GST" amount beside the silver / gold rate. Page only, no widget build; reads same DB3 nodes.
