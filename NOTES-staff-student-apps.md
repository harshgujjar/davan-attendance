# NOTES - Staff app, student portal / widgets, results, library, placement, meter and other apps
Read this for work on index.src.html (staff app), student_portal.html, the widgets, results.html, library.html, meter.html, placement, notifications. Rules for building: CLAUDE.md. History: CHANGELOG-admin.md / -portal.md / -results.md.


## 📌 STATUS 2-Jan-2027, 4 pm (READ FIRST)
**Built now:** staff app v2087 · website v11.143 · scraper v121 · Davan 54 (2054, page p55: facts of this phone in Settings, the logo on Today opens the website, versions of the other Davan apps in the Update box for the admin, the icon opens Today, home screen widget line, page, pop-up + the sample for the admin) · staff widget w402 · Davan Staff 12 (3012). His phone and the 3 test students have the newest at once; everyone has Davan 53 and w402 (w267) since 2-Jan 9:15 pm; Davan 54 follows on 3-Jan 9:15 pm.
**To check on 3-Jan:** release-state.json shows the 9:15 pm release · how many students and staff answered the two questions (before: 355 of 688 students, 18 staff) · "ERR me" in the phone logs · Stop / Hear again on a real phone: nobody has confirmed it yet, and the staff widget has no automatic tests.
**Waits for his word (do not build before):** who removed the app for everyone (`"all": true` in push-cfg.json) and one line about it in the staff What's new · greeting and normal morning voice together · recorded names at the same volume · fee cards closing by themselves · Instagram 4 to 5 times a day.
**Waits for something from him:** Dr. Shilpa's photo (never arrived) · the 14 April holiday dates.
**Sir or Madam known from him (2-Jan):** list in davan-scraper widgets/HUMAN-VOICE.md. Vijayalakshmi P S is also madam.
**Two chats built "Davan 43" within ten minutes on 2-Jan:** fetch main before choosing a number and again before pushing (rule in CLAUDE.md).

## 2-Jan-2027 - Calendar of events: Print, PDF, Excel (staff app v2085)
- Academic Calendar page: Colour / Black & white, Print, PDF, Excel. Code between `CAL-PRINT start / end` in index.src.html (calPrintRows = the list for all three). One A4 page always: the letters shrink (fit()). Excel: logos and page size are put into the finished file (calXlsxFinish), the Excel library cannot.
- All prints use davan_logo_round.png instead of the moving logo.
- OPEN: he said 14 April is a holiday, but the calendar has Ambedkar Jayanti as an event and IA-2 from 14 to 17 April. Asked twice, no dates yet.

## 📋 Lesson plan given / not given (2-Jan-2027, staff app v2080 + davan-scraper app.py v120) - LIVE
Where: teacher = ☰ -> Attendance Analysis -> My Dashboard; Principal / admin = Dashboard (short) and Lesson Plan (full list). OPEN: he checks v2081 on a teacher's phone.
v2081: the card is also on the Timetable page, and waits for a late allocation (it stayed empty before).
Full discussion, status per teacher, what waits for his word: PRIVATE davan-scraper docs/EVEN-2027-DISCUSSION.md.
- **Calendar class by class (v2083, 2-Jan-2027; form made compact again in v2084, the user disliked the tick grid).** Event fields: cls ["BCA-4"] ([] = whole college), off true / false (classes stop / go on), types semstart / semend. Older entries are read from their names. Published: davan_pub/calendar (cls, who, stop, gap), staff_pub/calo (cl), fac/<name>/tto/Later, board/<day>/later. Tests: davan-scraper tests/sem/test_cal.py. Staff widgets get it only after an admin has opened staff app v2083+.
- OPEN (calendar): II year BBA has no training entry for 4 to 8 Jan, so it shows "Classes start on 11 Jan": the user must confirm. The old Cloudflare faculty-alert worker script still ignores the calendar. Check on Mon 4 Jan that only I year shows.
- Portal checks: 1:00 and 5:30 pm on college days, 1:00 pm only on a holiday or Saturday off, never Sunday.
- Built: faculty dashboard card (topics planned, first topic, or "not updated yet" + next check time), Lesson Plan page + Principal / admin dashboard card (who has given / not). Goes away by itself; no notification (his word).
- Plans now come in every run that logs in, also with 0 students (before the first attendance) and in the light run of an off day. Two real runs on 2-Jan: 48 plans, 9 teachers all given, 7 teachers none (19 of 67 subjects).
- The portal keeps OLD subject codes, so never match a plan by its code: use `sub_full` in the plan (lp_match.py: teacher + class + words in the plan).
- OPEN: 11-Jan check that the normal lesson-plan pages take over. Student portal / student widget still match by code and hide plans stamped before the semester start (user said stop lesson plans for students - ask before changing). ~72 old Odd plans are still in DB2 lessonPlan (archived copy exists; delete only with his yes). The new Davan Staff app has it (page p6, v2082); the staff widget has no given / not given card. v2082: no syllabus numbers are published before the first class.

## 📅 Academic Calendar: Add / Edit pop-up (2-Jan-2027, staff v2079) - LIVE
The degree Principal could delete but not add or edit: his role was allowed, the form opened out of sight on top of the page. Now a pop-up (calFormOpen); a saved event always shows. OPEN: he has to confirm on his own phone; if it still fails, ask for the red message in the pop-up.

## ⭐ 2-Jan-2027 - ⏹ Stop on every voice + the two questions (then 1-Jan below)
**⭐ Davan 46 (2046, page p47) + staff widget w399, 2-Jan-2027 (his phone + test phones at once, both "-next" files for 9:15 pm):** all sentences of a voice message at the same volume, measured as a phone speaker plays them (all hvw/ packs and widget sounds). To check: he listens to "Word of the day". Open: recorded names in DB2 hv_names not levelled yet (needs his yes).

**⭐ Davan 45 (2045, page p46) + staff widget w398, 2-Jan-2027 (his phone + test phones at once, in both "-next" files for 9:15 pm):** the 🔔 rings while a message is unread and stays still when all are read; the recorded voice keeps one steady volume (the packing tool had changed the volume while a line was spoken; 1,500 lines repaired with davan-scraper widgets/human-voice/level.py, all hvw/ packs, nothing recorded again). To check: how it sounds on his phone.

**Built and released to his phone + the 3 test students at once, and in BOTH "-next" files (everyone at the 9:15 pm release of 2-Jan; his words: "first my phone and test students and about 9pm for everyone by default"):** Davan 44 (2044, page p45 inside; also has the bell, strip and messages list of Davan 43), staff widget w397, staff app v2078. Davan 44 also carries PushTok of 42 (the college list push-cfg.json still decides who registers).
- **⏹ / ▶ rule (NoteV):** every voice has ⏹ Stop while it speaks, ▶ Hear again after. A voice started by a button: `NoteV.tie(c, notification id)` before it; a voice without its own notification: `NoteV.small(c, words)` = small silent notification, id 7443, goes when the voice ends. A NEW voice must do one of the two. Launch greeting = `Launch.play` (message time AT = -7), coach = GrowNote's own buttons.
- **The two questions:** students in Davan (Me.java, page/ask.js): date of birth and boy / girl, only what is missing in DB2 portal_students/<URN>/dob and sq_a/gender/<URN>, "Not now" = tomorrow again, never overwrites, never in "Open as". Staff: Sir or Madam, widget card (Me.java, w397) and staff app after login (v2078, from 9:15 pm of 2-Jan), stored in hv_names/<name letters>/g. Staff date of birth = the old form of the staff app. Nobody fills hv_names by hand any more; corrections: staff app, Student questions -> "Staff: Sir or Madam?" and the boy / girl question.
- He can see the student card without saving: Me -> 👁 Sample: the two questions (admin only; from Davan 47 the card itself says Sample, and an admin phone is never really asked); the staff one: Student questions -> Staff -> 👁 See the question.
- **Check on 3-Jan:** how many answered (sq_a/gender was 355 of 688 on 2-Jan; hv_names had 18), errors "ERR me" in the phone logs.

## ⭐ 1-Jan-2027 - everything decided and built
**Live now:** staff app v2077, website v11.142, scraper v119. Davan 41 (page p42 inside) went to EVERY student at 9:15 pm on 1-Jan (w219). Davan 42 (page p43 inside) = his phone + 3 test students only, NOT in "-next". Staff widget w396 is in "-next": his phone at once, all staff at the next nightly release unless he presses Stop.
**📵 Who removed the app (built 1-Jan, TESTING):** PushTok.java (same file in widgets/staff and widgets/student) registers the phone with Google's push service -> DB2 davan_pub/push_tok/<code>; davan-scraper tools/push_check.py (push-check.yml, 12 noon + 7 pm IST) sends a silent push and writes davan_pub/uninst + ONE alert; staff app page 📵 Uninstalled (v2077). No new key needed (SA_DB2 may do it). Only people in push-cfg.json take part (his phones + 3 test students).
- 1-Jan 11:25 pm: proven on real phones: the admin phone (staff app + both student builds) and 1 of the 3 test students registered (t, no err). The other two test phones had not updated yet. Still to try: remove the app from one test phone and see it on the page.
- Davan 43 (has it inside) is in "-next" since 2-Jan, but only the people in push-cfg.json take part. When he says "for everyone": "all": true in push-cfg.json. No other build needed. Kannada / other texts: none.
**What he decided**
- Even semester 2026-27 = 4-Jan to 3-May-2027. Calendar of 1-Jan: 4 to 8-Jan training, classes from 11-Jan, 1st internal 24 to 27-Feb. (Older dates in PLAN.md, 17 to 19-Feb and 21-Apr, are replaced.)
- No morning / afternoon shift anywhere, college 9:30 to 4:40, Saturday holiday, one time grid. Internal exam sittings still say morning / afternoon (not asked to change).
- Faculty allocation is made in the portal and comes from there; class and subject choices in Edit Allocation are chips.
- Hr / Week counts a 2-hour lab as 1. In views and prints a 2-hour lab is one joined box.
- Students see only event name + date of the calendar; the details page is for staff.
- Show the new timetable early = Davan 39.
- New builds: him + test students at once, all others one update at night, only after HE presses Resume.
**Where Resume is (he asked):** staff app, side menu, Admin, 🎛 Global Switches, card "⬆ Widget updates", button "▶ Resume (automatic)". Before 9:15 pm = tonight, later = next night. It also lets a waiting staff widget build out.
**Waiting for his word (do not build before)**
1. (Done in Davan 40: a lab shows 2:30 to 4:40 everywhere, as in the mockup he approved.)
2. Fee cards still show to students: he closes both windows himself (staff app 💰 Fees, "⏹ Close the window", college and hostel). Offered: close by itself 7 days after the last date.
3. (Done in v2080, 2-Jan: lesson plan given / not given.)
4. Instagram "Latest from Davan" 4 or 5 times a day in place of once.
5. Publish page p42 to all (public p37 has the Grow league error); it also goes with Davan 41 after Resume.
6. On 31-Dec he wanted students to see only "starts on 4 January", no 11-January line. Davan 39 / 40 say "Classes start on Mon 11 Jan" (told him before building, he said build). If he minds: text in Pages.early and study.js V.timetable.
**Harmless leftover:** "sem" in student-app-ver.json still ends 2027-04-21. It is only a fallback between two semesters; the saved calendar dates (to 3-May) always win. Put the next semester's dates there when known.
**To check**
- 2-Jan 7:50 am: did the 7:30 greeting play (PLAN.md).
- Davan 41 on a real phone: the four Study pages, last semester's marks (402 of 421 students have them; the rest had none saved), widget page 2. From 11-Jan: "now" line and the lab end 4:40.
- 4-Jan: Today shows the training day, Timetable opens normally. 11-Jan: first classes, first attendance (1:00 / 5:30 pm); the lesson plan card hands over to the normal pages.

## 🗓️ Even timetable (1-Jan-2027, staff v2071) - LIVE
- 234 periods, 9 classes, one time grid "College time" (9:30 to 4:40, `std`); everything before it is in Firestore `semesters_2026-27_even/tt_backup_<time>` (JSON texts). Codes = the app's allocation codes, labs "DS - Lab A1·Lab 1" (Excel Lab A = Lab 1, B = Lab 2).
- Next semester needs no Claude: Edit Timetable -> 📤 Excel reads the college's own workbook (ttxRead / ttxPlan / ttxShow / ttxApply). Loader used this time: davan-scraper tools/tt_load.py.
- Davan 39 / p40 (1-Jan): early timetable (Data.early). College calendar: 4-8 Jan training (no classes), classes from 11-Jan, so the first attendance is expected about 11-Jan (lesson plans are already in). CHECK on 4-Jan (Today = training day, Timetable normal) and 11-Jan.
- v2076: a 2-hour lab is one joined box in views + prints (ttLabMark / ttMergeLabs); editor + Excel keep one per hour. Hr / Week counts a 2-hour lab as 1 (user's decision, 1-Jan).
- Lesson plans without attendance: DONE 2-Jan (v2080 / app.py v120, top section). Fee cards in the student app: the user closes both windows on the 💰 Fees page (idea offered: close by itself 7 days after the last date).
- v2074: logo size sliders on every print page (branding.printLogo, brandPrintBar); break text straight (v2073).
- v2072: every timetable view is one table for the whole day (ttDays hides Saturday); only internal exam sittings still say morning / afternoon. Data Structure teacher also changed in the portal by the user (1-Jan). 

## 📋 College event details (1-Jan-2027, staff v2066) - BUILT
Details page of the calendar Excel -> Firestore app_data/academic_calendar.details, keyed by event id. Reader + name rules: src/index.src.html calDetFrom / calIsNamed; the same name rules in davan-scraper tools/cal_remind.py (7:07 am push). Staff only, never in davan_pub/calendar.

## 📅 What students see of the calendar + internals card (1-Jan-2027, staff v2068, portal v11.141, davan-scraper v116 stu_feed.py) - LIVE
- No widget build. Short names + colour dot in DB2 `davan_pub/calendar`; `calStuName` here = `stu_name` in stu_feed.py (change both, tests/sem/test_feed.py). First line names the semester, one day only (`sem: 1`).
- Page 4 card = `cards_by_urn/<URN>/int_plan`: date + in charge of the next internal, follows each student's own marks. Written after every sync and daily 7:07 am.
- OPEN (asked 1-Jan, his choice): "Latest from Davan" (Instagram) updates once a day, 6:35 am, since 26-Nov (free GitHub minutes); 24 to 31-Dec it failed (minutes used up). One run = about 1 minute. Offered: 4 or 5 runs a day (worker startIg times).
- In Davan 37 (admin + test phones now, everyone after Resume): heading "EVEN SEM 2026-27", whole line in colour, right internal number from the calendar.

## 📦 New semester + archive (1-Jan-2027, staff v2065, portal v11.140) - BUILT
How it works, rules and tests: davan-scraper docs/SEMESTER-CHANGE.md. One copy shape from two places (semArchiveAll here, sem_archive.py in the cloud): change both together.
OPEN: watch the first import (Even 2026-27, starts 4-Jan-2027) and the first attendance run after it. Phone app: class notices to passed-out students are fixed in the source, comes with its next build.

## 🎉 Launch of the new Davan (1-Jan-2027, staff v2062, portal v11.139, Davan 33) - LAUNCHED 1-Jan-2027
Steps and details: PLAN.md in davan-scraper widgets/student-web. Staff app Global Switches -> Spoken alerts: 🔒 On / Off button for students (DB2 tts_cfg/unl {all, cls, stu}), 🎬 Who has seen the launch (DB4 learn/grow/launch).
launch-pack.zip / launch-demo.zip on main = voices + pictures, made by launch/pack.py there; never edit by hand. The portal's download buttons change by themselves when student-widget-next.json is above 2000.

## 📚 Librarian in Staff Directory (28-Dec-2026, v2051)
Library logins live in DB2 library/staff (login key in small letters), not in `users`. Staff Directory adds them to Non Teaching with `libKey`; name / password / phone save back to that login.
Rows with libKey are never matched to staff-app accounts. OPEN: her real name + mobile (user can type them in the row); library.html has logins and a master password in public code - suggested to the user, not started. E-library had 0 student opens in Nov / Dec. No Librarian role in User Management (a staff-app login with that role has no pages).

## 🎥 Who did what (10-Dec-2026, v2049 / v2050)
Clarity (project vzwrcdlt8z) recordings tagged user / role / page from v2049 - but phones that block clarity.ms (the Principal's) record nothing.
v2050 🕒 Timeline = Login & Activity Log -> Timeline tab: Firestore act_trail/<IST day>_<uid> {day, uid, name, role, dev, last, ev[{t,a,d}]}, a = open/page/tap/save/bg/fg. Saves logged only within 6 s of a tap. 60-day clean-up only on the Super Admin's 🗑 tap. Open items: link "See what he did" from the 🔑 login alert; nicer names for save paths (now raw like app_data/allocations).

## 🎓 University Rank tab - BUILT 30-Nov-2026 (results.html r497)
Admin-only tab in results.html: all BCA/BBA/BCom students by CGPA (ties 1,2,2,3), anyone with a fail / absent in any loaded sem or on a backlog list left out; same chips, column sort, search, Excel.
University rank holders = `univ-ranks.json` on main (one block per year, newest first, matched by URN). Next year: add a new year block from the university PDF (scanned - type it in). 2025-26: 6 ranks, all DI (BBA II, III, IV, V; B.Com V, IX).
r498 (same day): results.html loads all batches in parallel (was one read at a time) + Excel libs deferred.
r499 (same day): PASSED-OUT students hidden on every tab (joining year in URN + courseYears <= academic year; courseYears / ayStartMonth in univ-ranks.json, July turnover - nothing to do yearly). 👋 Show passed-out button brings them back. RES_ALL_DOCS = view (Proxy, writes go to the real doc), RES_ALL_DOCS_FULL = everyone (University Rank card, Excellence, student modal). University Rank list: Current / Passed out chip. Opens from an IndexedDB copy (per uid, cleared on logout) + background refresh. Changelog moved to CHANGELOG-results.md.
r500: results.html version text in the HTML (topbar/footer/sidebar) now matches RES_BUILD; CLAUDE.md rule: every bump updates every shown version/date.
r507: toppers full-pass only + no '?' section group. OPEN: resComputeResult treats Absent as PASS (all-absent student = PASS in pass rates) - asked the user whether to count absent as not passed everywhere.
r506: phone top bar - version visible, ← arrow only, 'Admin' once.
r505: section = the student's BATCH section from the attendance list (any sem) + remembered in app_data/res_sections; toppers per real class (9 attendance classes). 2023 batch sections were never captured (they left the list before r505) → shown as one group.
r503: own Results app icon. r504: Highest/Hardest subject skip Hindi/Sanskrit/Urdu + subjects < 10 students (results-config.json statsSkipLanguages / statsMinStudents); college labels on Dashboard.
r502: ticker text scrolls inside its own box (resStripMarquee), not under the badge.
r501 (01-Dec-2026): BATCH row (Running / Passed out <year>, never mixed) replaces 👋; settings in results-config.json (courseYears per course, ayStartMonth, exceptions). COLLEGE chip = DI/NU. Sections A/B from the attendance list app_data/students ("Davan-BCA-Sem5-SecB": today only BCA Sem 5 has A 63 / B 62), stamped into results at upload (classSec, subject.facultyBySec from the live allocation). Ticker + University Rank follow the BATCH row. DB check 01-Dec: Sem VI 2026 results ARE uploaded (Aishwarya CGPA 9.45 = university); earlier "our CGPA 9.36" was Sem V under the Odd default.
OPEN: 🌟 Excellence tab rule for passed-out students - user: "we'll come back to this tab later" (now it keeps everyone).
Not checked live: whether the 2023 batch's May/June 2026 Sem VI file (with CGPA) is uploaded - if not, the holders card shows "result not in this selection".

## 💻 E-Library - BUILT 14-Nov-2026 (library.html v1.44) - for the university affiliation (credit points)
- One e-library inside the existing Library app (library.html): new 💻 E-Library tab + cards on Dash / Browse / My Books / Reports / Admin.
- College by login: URN with NU = NUTANA E-LIBRARY (NIM, logo-nutana.png), DI = DAVAN E-LIBRARY (DIAMS, davan_degree.png); staff pick
  Davan / Nutana at login, Admin / Manager / VP may pick Both; the phone remembers it (localStorage lib_col). Physical books stay COMMON.
- Data: elibrary.json (57 curated free links, college names, subject fallback, newUntil for the NEW tags) + DB2 library/elib/items (librarian
  adds / edits / {del}), library/elib/stats/{YYYY-MM} (student opens), library/elib/cfg/{visit,checkReq}. Subjects = live allocation.
- Link check: .github/workflows/elib-linkcheck.yml + tools/elib_linkcheck.py -> elibrary-health.json (Sunday, on elibrary.json change, and
  within 3 h of "Check all links again"); dead twice = hidden from students; new hidden links = Super Admin cloud alert.
  Tested 14-Nov from the cloud: 39/47 open; DOAJ, Shodhganga, MySQL block robots; NCERT, India.gov.in, Income Tax, e-PG Pathshala did not
  answer the cloud - user to open these on a phone once.
- Committee report: Reports -> 📄 Davan PDF / 📄 Nutana PDF (8 pages, live counts, app screen pictures) + Excel (CSV) list.
- Visit day: Admin -> 🏛 Affiliation visit view (green when On) = login screen shows "Open the E-Library (visitors)" until midnight.
- Not done: question papers / notes ("coming" until departments upload), N-LIST / DELNET membership (college applies), BEd subjects are
  from elibrary.json (no BEd allocation in the app).

## ☁️ Super Admin cloud alerts (v1853, 15-Oct)
- Every alert = POST davan-release.harshgujjar.workers.dev/sa -> DB2 davan_pub/sa_ev (+ sa_ev_at) + push to laptops in davan_pub/sa_push
  (via fcm-push; sw.js tag sa-<colour>-<id>). Phone = staff widget SaEv (w293+, Super Admin only, polls ~5 min). Jobs: last step
  `tools/sa_notify.py "<name>" <kind>` (both repos), text from $RUNNER_TEMP/sa.json; a job alert must name its own running run (worker checks).
- 9:30 pm usage alert = worker cron "0,15 16" (16:00 UTC); 6:05 pm IST daily 🎯 Placement usage alert (v10, 19-Oct: the 3 daily timers merged into ONE cron "0,5,15,45 12,15,16 * * *", the worker picks the job by time; starts davan-scraper learn-usage.yml, which ends with sa_notify). Cloudflare account has 5 timers in total and 3 are used now (2 free).
- New job / feature that should tell the Super Admin: add the sa_notify step (or saPost in the staff app). Laptop: staff app ☁️ Cloud alerts -> "Get alerts on this laptop". From v1896 saAutoKeep re-adds the laptop on every open (address renewed -> worker dropped it).
- Not phone-tested: w293 channels / sounds; laptop photo + strip.
- v1914: a job's sa.json may carry `link` = a staff-app page `index.html?go=<panel>` (worker keeps it only for harshgujjar.github.io/davan-attendance/, else the run URL); saBoot clicks #nav-<panel> after login. Widget check uses it. Not checked: that the staff widget's SaEv tap opens `link`.

## 📝 Course-only exam / holiday (31-Oct-2026, v1978 / portal v11.102 / student 309 / staff w360)
- BCA Lab Exam SAVED by the user 31-Oct: exam 2-10 Nov, only ['BCA'] (checked with DB2 peek). staff_pub/calo fills on the next calendar save or dashboard open (v1979).
- How to add one: the admin adds it in Academic Calendar -> + Add Event, type Exam / Internals, tick BCA, from / to dates. Saved only:['BCA'] + for:"BCA".
- Student widget (all builds since w107) obeys for = course; staff widget needs w360 (calo); old staff widgets keep BCA reminders (never stop everyone).
- "Skip attendance" = Subject progress tracker class / working days leave the course's exam days out (calEventsForClass). No other attendance-expected check exists.
- Not phone-tested. Native ng test build not rebuilt for 309 (text-only change).
- 03-Nov: phones on staff widgets before w360 (Vijayalakshmi w358, Shankar 291 ...) still spoke BCA classes. v1986 moves those periods to fac/<name>/tto
  (old widgets never see them; w362 merges them back). Needs a staff-app publish at least weekly (admins open the app daily) - a stale publish keeps a
  stripped weekday until the next one. Old widgets' Live class board / college counts still show BCA (board not stripped).

## ⛔ Forced staff widget update (03-Nov-2026, v1986 / w362)
- Switch: Global Switches -> Widget updates -> "⛔ Force old staff widgets to update" = DB2 davan_pub/staff_widget_min {v, auto, days}. Missing = off.
  The user still has to PRESS it (Claude cannot write Firebase). Works only on widgets w362+; older ones listed daily by the 6:05 pm ☁️ alert
  (davan-scraper learn-usage.yml job widgets-behind, tools/widgets_behind.py) - they need ⟳ + Install once by hand.
- Stuck phones 03-Nov: Vijayalakshmi P S 358, Shankar B C 291 (both in davan-widget-next.json codes, still not installed = waiting for a tap),
  Almas Banu T 352, Sumithra K T 358, Rangaswammy Gs 359, Roopa M C 354 (battery), Smitha 352 / 301 (install permission off), Kotrappa K 250,
  Kiran Kumar G K 242, Veeresh Patil 225. Not phone-tested: the red update screen.

## 📲 Student widget forced update + report - BUILT 03-Nov-2026 (v1987 / portal v11.104 / student w311 on next / worker v18)
- 11-Nov-2026 v2011 / portal v11.119: 📝 Student questions. DB2 davan_pub/sq/def/<id> {q, kn, options:[{k,en,kn,e}], on, must, at}; sq_a/<id>/<URN> {a, at, by student|admin, prev}. First question id 'gender' (boy / girl) - seeded by davan-scraper Action 'SQ seed' (never overwrites) or when the Super Admin first opens the page. Gate = sqCheck in the portal (before wuCheck / shLoginPop via window._sqP). Gender is ONLY COLLECTED for now; to use it in messages (he / she) read sq_a/gender/<URN> (later: publish a compact map for the widgets). Test harness with a fake DB was run before release. Not phone-tested.
- 11-Nov-2026 v2010 / portal v11.118 / worker v22: the 💬 Student help chat was rebuilt per the approved mockup v3 (claude.ai/artifact/QkPJquyQtwdJwxmrPcfuyM). Test harnesses (fake DB, real code) were run before release: tools are only in the session scratchpad, not in the repo. Auto lines (problem answers, 'I will reply as soon as I see this') are the Admin's own words, no ✨; any future free-text AI reply MUST carry ✨. Not phone-tested.
- 16-Nov-2026 build 2033 + davan-scraper v113: "1st internal (Int 1)" switch (cfg.marks1) - off = scrape only Int 2.
- 19-Nov-2026: Int2 marks check = davan-scraper Action "Int2 check" (tools/int2_check.py, read-only): lists class+subject with no / partial int2, faculty from the live allocation, ready WhatsApp text. Run it after a Scrape. Hindi/Kannada show partial by design (students take one of them).
- **31-Dec-2026, evening - Davan 27 / staff v2060:** the coach's messages have friendly words and use the new human voice once recorded (from 1-Jan, order in davan-scraper widgets/HUMAN-VOICE.md); the smile is approved.
- **31-Dec-2026, evening - voice files only:** 7:30 lines with expressions (greeting, no class, number of classes, phone time, weather, parts of 7 / 8 / 9 o'clock) are live for the test phones; his answer: the smile is right, more expressions wanted.
- **31-Dec-2026 - student 1056 / staff w395 (test channels):** Got it answers on every tap (notification and card), also when "Speak my reminders" is off; quiet on silent / Do Not Disturb / call; each tap is in the phone's log ("Got it: ...").
- **30-Dec-2026 - student 1055 / staff w394 (test channels):** Kannada voice lines with expression (chuckle, laugh, sigh, whisper), a style per line, max 2 laughs a message, none on exam / sad days; recorded from 31-Dec 1:47 pm.
- **30-Dec-2026 - student 1054 / staff w393 (test channels):** the Kannada voice uses whole linked sentences like the user's first sample (weather, phone time, no classes, time as "nine thirty-five"); recordings start 31-Dec 1:47 pm and switch on by themselves (davan-scraper widgets/HUMAN-VOICE.md, FLOW). 1054 also holds the voice switch of 1053 (other session) - fetch both repos before taking a build number.
- **30-Dec-2026, afternoon - voice files only, no new build:** day, date, time (7 and 8 am), temperature, start / end lines and the word pairs of 31-Dec to 6-Jan are recorded as whole sentences (hvw/<m|f>); word-pairs.json is live, the pairs start 31-Dec 7:50 am. Open: pairs from 7-Jan (user looks at them first), report / canteen / Instagram / hourly / dishes / thoughts.
- **30-Dec-2026 - student 1052 / staff w392 (test channels):** Today's messages: the moving light stays on whole words (the page no longer redraws while a message plays), ▶ plays the renewed sentence at the first tap, older word-of-the-day messages get their ▶.
- **30-Dec-2026 - student 1051 / staff w391 (test channels):** Got it clears the 7:30 / word notification with a kind word; ▶ Hear again starts with the name and "missed it?"; every message has an ending, class reminders stay short (lines: davan-scraper human-voice/touch.py, heard only after the recording on 30-Dec afternoon). OPEN: user to try Stop / Hear again / Got it on the phone.
- **30-Dec-2026 - student 1050 / staff w390 (test channels):** ⏹ Stop / ▶ Play on every notification that speaks (NoteV service); temperature as one sentence (pack c_tp); word of the day new way = two words with one meaning, "did you use them?", Sunday revision, Gen Z line (word-pairs.json - goes live only when its voice is recorded; before that the old list). OPEN: recordings (scheduled daily after 1:30 pm), user has not yet tried the Stop button.
- **29-Dec-2026 (7 pm) - student 1049 / staff w389:** (evening: the date and time packs were too fast, now the same speed as the other sentences - PACE in pack_clock.py, no app build) time, day and date as whole sentences (packs hvw/<m or f>/c_*.json, now joined from word clips, real recordings follow without a new app), also for messages saved earlier; canteen / Instagram / thoughts recorded with more expression from 30-Dec. **1048 / w388:** exact class minutes, 7:40 placement word and Japanese sentence coded for the new voice, waiting for the 30-Dec recordings. **1047 / w387:** Today's messages: words light up one by one while spoken (Lit.java, hv/*.tim.json). **1046 / w386:** phone time high from 3 h 40 min (tts_cfg.phHigh / phVery); daily report, canteen, Instagram, hourly message coded for the new voice, waiting for the 30-Dec recordings. **1045 / w385:** 9:15 message in the new voice also without classes, ▶ in Today's messages turns red and stops on a second tap. **1044 / w384:** settings test buttons in the new voice (Hv.sample). **1043 / staff w383 (test channels only):** ▶ on older messages (24 h) plays the new voice, made from the saved text (Hv.again / morning, Msgs.renew). **1042 / w382:** the 7:30 voice says the 7:30 message in the same order in Kannada; feedback questions, word of the day, Japanese word and 4 staff alerts are recorded. Word clips are files in `hvw/<m|f>/` (made in davan-scraper `widgets/human-voice`: rec_words.py, align.py, pack_words.py). OPEN: English words are recorded for list places 725-788 (till about 29-Jan-2027), Japanese 60 days; not recorded = the phone's own voice.
- 28-Dec-2026: human voice in Kannada (Gemini, recorded clips inside the widgets) on the test channels: student 1041, staff w381, staff app v2052 page 🎙 Voice feedback (29-Dec: words of the voice under each message, forced Kannada, 8 questions from 31-Dec, tester log every 6 h) (▶ My day, class reminders, tomorrow, food ready, Instagram, ▶ on older messages too; free text and words of the day = phone's voice). Test list + admin only; groups from tts_cfg hvBCA hvBBA hvBCOM hvStaff, off = hvOn, laughs = hvLaugh (staff widget page 3). Names per person DB2 davan_pub/hv_names. NOT heard on a real phone yet - ask the user after the first morning. Details: davan-scraper widgets/HUMAN-VOICE.md.
- 01-Dec-2026 (3): learn/bank-v.txt = bank.json "v" (3). RAISE BOTH with every bank.json change - widgets (Placement.sync, every ~2 h) and placement.js v18 re-fetch the bank the same day. Student test 1037, staff w377 on -next (admin + test codes; Stop until resume ON), staff app v2048, portal v11.136.
- 01-Dec-2026 (2): student TEST 1036 + staff app v2046 / portal v11.135 (placement.js?v=17): every aptitude question in learn/bank.json has step-by-step "h" lines, shown after answering / on 👀 Tap to see the answer; 📅 Past questions & answers page = last 14 days (Placement.dayQ / how, placement.js qpast). Staff widget w376 = w374 + w375 + this, BUILT, NOT RELEASED (staff widget release held - user decides).
- 01-Dec-2026: student TEST build 1035 (w214.35): 🧠 Question of the day - after answering, tap the card to see the right answer + why ("You picked ..."; pick kept on the phone, Store plc_qp). PlcActivity.qodCard. learn/bank.json reason3_3 explanation made step-by-step. Same in staff widget w375 (built, held) and web placement.js v16 (staff app v2045, portal v11.134). Test channel only.
- 22-Nov-2026: Claude CAN write DB2 via davan-scraper Actions (SA_DB1/2/3 secrets). Student nightly "Tomorrow" note is now AUTOMATIC: Action "Auto student nightly note" (tools/auto_student_digest.py, twice daily) sets DB2 davan_pub/student_widget_notif_template.digestEnabled ON only while tomorrow is inside a semester of davan_pub/session_configs (startDate..endDate); it re-enables only what it turned off (flag digestAutoOff). So the next semester's dates MUST be saved in Session Configuration. Manual: Action "Set student nightly note". Public build with semester check = test 1034, not released.
- 22-Nov-2026: student TEST build 1034 (w214.34): after the semester end date (DB2 davan_pub/session_config endDate) the widget has no classes and sends no 8 pm "Tomorrow" note (Data.semOver, Alerts.digest). Test channel only. Source in davan-scraper widgets/student(-ng), W1034_CHANGES.md.
- 18-Nov-2026: Admin tools moved to the STAFF app (user: "both are built inside the staff native app in the Super Admin section"): staff w372 on -next only (codes = admin + test staff) = 🛑 Controls (CtlActivity, sa-screens "ctl"); Davan (new) test 1033 = no admin cards, admin phone always gets test builds (build-ng patches Update.testOffer), Settings card shows w214.33. USER MUST keep Stop until resume ON or the nightly job sends w372 to all staff.
- 18-Nov-2026: Davan (new) test 1032 (w214.32): 💬 Help chat in the app = same DB2 shelp records as the portal Help chat (synced); version label on the top bar right; "No classes today" reason capitalised (NgData.offName). Photo sending from the app chat not built yet.
- 18-Nov-2026 later: Davan (new) test 1031 (w214.31): 🛑 Controls davan_pub/ng_ctl, web-page card, classic-screen button. Staff v2041: send install guide to list, per-class PDF, wurAutoSave hourly. CLAUDE.md: NO public release until the user says. Next: Fees / Library real data, testing round on a phone, then release when the user says.
- 18-Nov-2026 (user): NO public student / staff widget release until the user says (Super Admin: press Stop until resume; nothing is in -next). Next public student release = Davan (new). Davan (new) test build 1030 (on student w314) = admin "Students widget report" screen (reads davan_pub/wupd_report) on the test channel (testUrns U13NU25S0031, U13NU24S0072). Portal v11.133: install guide + Director only after a real try; staff v2040. Open question: what "stop data" means in Davan (new) admin.
- 18-Nov-2026 build 2039 + staff widget w371: DB2 davan_pub/wupd_report = finished web report (rows + students per line) saved by wurCensus; Android Super Admin screen "wrep" (sa-screens.json + SaActivity.wrep) only displays it. w371 on the -next channel; sources in davan-scraper widgets/staff (w371 in place).
- 17-Nov-2026 build 2035: widget report (wurCensus) Android-no-widget row now from the list rows (was 88 vs button 53); serial numbers in wurList / wurNoWidget names. If the user still sees a mismatch, peek DB2 davan_pub/wupd + usage.
- 13-Nov-2026 staff app build 2023 + davan-scraper v112: 2nd internal marks never showed - SCRAPE_INT2 was hardcoded False in app.py (since v078). Now DB2 davan_pub/scraper/cfg.marks2 (default on) + "2nd internal (Int 2)" tick on the Scraper page. TO CHECK: after the next Full scrape, DB2 peek app_data/students for III BCA A (Akshatha U13DI25S0008, Ananya, Anjalina) - int2 in the right subjects, no wrong-subject marks (v078 guard).
- 13-Nov-2026 davan-scraper (no app change): Sync seating (tools/sync_seating.py) now exits quietly when no exam date >= today in davan_pub/internals_current.slots, and alerts only when sitting_by_urn CHANGED or result not ok. New manual Action 'Clear seating' (tools/clear_seating.py): confirm empty = list only; confirm=yes deletes davan_pub/sitting_by_urn + cards_by_urn/<URN>/exam_seat (listed 13-Nov: 402 seats, 402 cards; NOT yet deleted - waiting for the user's yes).
- 13-Nov-2026 staff v2019: Student questions page 📱 Phone mark switch (default Off, localStorage sq_emo; sqGrpLoad = wurCensus rules; no worker node - Cloudflare limits). Cross-check tool: davan-scraper Action 'SQ cross' (tools/sq_cross.py): 202/402 answered; 135 of them have a widget, 67 no widget. v2020: default = emoji for ANSWERED students, 'All students' switch (green On / yellow Off) = everyone; Android-no-widget / not-opened = no emoji. v2021: '📊 Today' count line (every group + total) under the legend.
- 13-Nov-2026 portal v11.127: floating icon always on (no Hide for today, no hide on keyboard); hidden only under chat / reply pop-up / photo zoom / widget card.
- 13-Nov-2026 portal v11.126 / staff v2018: floating icon drags anywhere + snaps to nearest side (sh_fab_s / sh_fab_b); Mark solved now sends the student a 'marked as solved' message (shpSolve), and solved + unread admin message still shows the icon dot / preview / login pop-up.
- 13-Nov-2026 portal v11.125: floating 💬 Ask Admin icon (shf* functions, localStorage sh_fab_b / sh_fab_hide, polls shelp/<URN> every 3 min only if sh_has). Mockup: artifact 5hUVTuY1UsBvMLV7yo7hUH. Not covered: full-screen exam / calculator pages (icon still shows there).
- 13-Nov-2026 portal v11.124: the Super Admin's test-phone code (wupd_cfg.testCodes) no longer makes a student look widget-less - wuCheck forgets it first and judges the student by her OWN widget (wupd_idx), so opening a student with a new widget on the admin's phone (master password) shows her screen, no card. Neesha U13NU25S0031 checked via DB2 peek: widget KPGYNC build 1029, fine.
- 13-Nov-2026 v2017: side menu group max-height 800px -> 4000px (items after DOB were clipped, untappable). Rule: never cap a menu group with a small max-height.
- 12-Nov-2026 v2015 / v2016 / portal v11.123: Install check steps have 📤 Send / 📋 Copy (v2015). 💬 Ask Admin for ALL students: sidebar item + topic chips (Attendance, Marks, Fees, App or widget, Other; DB2 help_faq/topics overrides), topic on shelp.tpL / shelp_m.tp; install chips only while widget lock on or topic App. NOT done: auto-delete of old solved chats (needs the user's OK + list first, delete rule).
- 10-Nov-2026 v2008 / portal v11.116 / worker v21: 💬 Student help chat. Student: card -> 🆘 Help -> common problems (davan_pub/help_faq) -> chat (shelp, shelp_m). Staff page nav-shelp, report rows have 💬 Chat. Screenshots -> Cloudinary dat0khbet / preset davan_students / folder davan_help (link only in DB2). Old screenshots are NOT deleted yet: needs the Cloudinary API key + secret as Cloudflare worker secrets CLD_KEY / CLD_SECRET (user adds in the Cloudflare dashboard) - then add a 60-day cleanup to the worker. Not phone-tested.
- 10-Nov-2026 v2005 / portal v11.115: report page opens with an all-students table (wurCensus); the Super Admin phone code EMTH7Q must be added under 📱 Test phones (wupd_cfg.testCodes) - signing in as a student on his phone re-links EMTH7Q to that student (seen: AMULYA B M U13DI26C0002), so the student looked like 'widget updated'. Read-only job: davan-scraper Action 'Wupd census'.
- 10-Nov-2026 (portal v11.114 / staff v2004): the "My phone can't install it" button is REMOVED. Checked: all 54 who tapped were Android 10+ modern phones, 0 slow. Only noapp.auto (Android<7 / 1 GB RAM) or noapp.dir (✅ Done by Director, staff report) leaves a student alone; old tapped records stay in DB2 but are ignored. No-widget (getMode req) = locked at once, no countdown; locked card has the Director box. Old widgets: user wants them BLOCKED - Super Admin presses 🔴 Hard in Global Switches (mode is 'auto' = soft 2 days then lock); "up to date" = newest build out 24 h. Read-only tool: davan-scraper Action "Wupd noapp" (tools/wupd_noapp.py). Mockup: claude.ai/artifact/KvMqBUWv5RdRn3PacFEJD9.
- Switch: Global Switches -> ⛔ Student widget update (DB2 davan_pub/wupd_cfg). ALL OFF until the user presses: start with 🧪 Test + his URN, then Soft, then Auto.
- Report: side menu 📲 Widget update report. Steps in davan_pub/wupd/<URN> (student app: saw/later/upd/dl/cant/dir/ok; widget w311: w/link|tap|ask|cancel|fail|uptodate).
- Cloudflare worker v18 at 6:05 pm: wupd_idx (URN -> widget code/model), wupd_sum/<date>, 📲 alert, 60-day clean-up; POST /sa kind wupd = "can't update" alert.
  The GitHub widgets-behind job was removed (user: "don't depend on GitHub"). Worker deploys by itself on push (deploy-worker.yml) - check it ran.
- Not phone-tested. wupd_idx is empty until the first 6:05 pm run (the student app then uses only this phone's own widget link).
- Survey tools (read only): davan-scraper Actions -> Widget stats. No class-teacher option (user).

## ⏳ QUEUED for the NEXT staff widget build (user, 07-Nov-2026: "keep in mind while building the next fix on the widget - add this also; not now")
- Staff widget SaEv (☁️ Super Admin alerts on the phone): a tap on the alert's notification must open the alert's own `link` (davan_pub/sa_ev/<key>.link),
  like the PWA does from v2003 (saOpen(key) / saFollow): `lab.html#fixes=<pc>` / `#autofix` / `#pc=<pc>` -> open the PC Doctor Console at that spot
  (in-app browser / the staff app `index.html?go=pcdoctor` + that hash, or lab.html in the browser); `index.html?go=<panel>` -> the staff app page;
  a GitHub run URL -> the browser; no link -> the ☁️ alerts list as now. Same for the 🩺 pushes (kinds fx / pb / cm, 🔔 lab_fix) and the amber
  "waiting for your OK" pushes. Build it WITH the next staff widget change, test on page 2 rule n/a (Super Admin only), add to BuildInfo.NEWS.

## 🔐 Native widget login + queued widget builds - PLAN ONLY (user, 24-Oct-2026: "keep it .md, we ll discuss later") - read ROADMAP-native-login.md
- Built this session: portal v11.99 only (admin-view popup: Cancel = link as that student). Everything else in the roadmap waits for the user.
- 30-Oct-2026: staff widget native login DEFERRED by the user (plan + options in ROADMAP-native-login.md section 5). Do not build until asked.
- 30-Oct-2026: student w308 -> -next, test 1029: 📋 All students photos - all (300 max) downloaded in one go, page redraws as they arrive; no photo link = initials not saved, retried after 1 day (plcnf_<id>). Not phone-tested.
- 30-Oct-2026: student w307 -> -next, test 1028: "XP (Experience Points)" written next to XP (widget Placement card, league card subtitle, app header / home, League page). Text only.
- 30-Oct-2026: student w306 -> -next, test 1027: League page 3rd tab 📋 All students (every student with XP this week, all classes, topper first, equal XP = equal rank, my row + tap to jump; card chip 📋 All opens it). Data DB4 learn/league_list (~50 B a student, written with league_all) read only when the tab opens and league_ver v moved. ⚡ XP = Experience Points explained (card footer + WHAT IS XP card). Not phone-tested.
- 30-Oct-2026: student w305 -> -next, test 1026: 🏆 league = WHOLE COLLEGE by default, 🏫 College / 👥 My class chips (plc_lgv), class board, college rank, Sunday result both. Data: davan-scraper tools/league_all.py (app v111) writes DB4 learn/league_all (few KB) only on change + learn/league_ver {v, at, ok}; runs as a step of ig-posts.yml hourly + league-all.yml safety net (Mon 00:35, 6:50 am, Sun 6:20 pm, alerts). Phones: ver check hourly (~60 B), summary only when v moved; class query only in the class view; Course battle uses the summary. Fallback: no / old summary or ok > 12 h -> class league. Staff widget unchanged. Not phone-tested.
- 30-Oct-2026: student w304 / staff w359 -> -next, test 1025: ▶ in Today's messages said the wrong voice note (9:15 row played the 9:25 note) - the voice now attaches to the message picked on the caller thread right after posting (Msgs.target + Msgs.ROW), not "newest in 2 min" on the voice thread; a new message no longer deletes another of TODAY with the same HH:mm (Msgs.old). Not phone-tested.
- 30-Oct-2026: student w303 / staff w358 -> -next, test 1024: only the Speak my reminders ON/OFF row hides when allowOffStu/Stf is off (w301/w357 hid the whole box - user: wrong).
- 30-Oct-2026: student w302 -> -next, test 1023: login screen shows the typed URN's photo + name + class (tap = zoom), saved logins with photos. w301/w357 were hand-released to everyone 30-Oct morning (display 207 / 253).
- 30-Oct-2026: student w301 / staff w357 -> -next, test 1022: Speak my reminders box only when tts_cfg allowOffStu / allowOffStf is on (or test list / page 3) - ROADMAP-native-login items 1-2 done.
- 30-Oct-2026: student w300 -> -next + native test 1021 -> test: not-linked phone shows the login FIRST when the app opens (both icons), 'Not now' skips until next open (user choice A), login opens right after Log out (LoginActivity.askIfNeeded).
- 30-Oct-2026: student w299 -> -next (settings: 🔑 Log in tile + hint when not linked) and native TEST build 1020 (Davan.Student-test.apk, rebuilt on w299 - 1019 was older than the widget login, so EMTH7Q had no login). Rebuild the ng test build after every student build that test phones need.
- 30-Oct-2026: student w298 / staff w356 -> -next: icon number clears when settings / Today's messages opens (Msgs.clearBar), 🆕 N new in Today's messages, a plain notification tap opens that message (Alerts.msgTap). ROADMAP-native-login item 3 done.
- 30-Oct-2026: student w297 / staff w355 -> -next: taps no longer open the app everywhere - only photo + college logo + section cards (act "none" for plain cards). Not phone-tested.
- 28-Oct-2026 (later): BUILT student w296 (native login LoginActivity/NLogin/Vault, option A #wl= + portal v11.101, Log out, link retry + 60 s wait) and staff w354 (retry + wait + Log out; NO native login for staff) -> -next channel, public 9:15 pm. Source in davan-scraper widgets/student + staff (student build.sh now compiles stubs/ for javax.crypto). Not phone-tested. Open: DB2 rule for an anonymous write to student_widget_active (if the first login says 'Could not save the link', read the rule). Old line: widget link retry built (staff v1955 / portal v11.100, DONE). Still open for the widget APKs (source in davan-scraper): poll for the link for ~1 min after linking + 📋 Copy failure detail. Roadmap I = this native login plan: it removes the 'tap the link, wait' step; waits for the user's go.
- Open: admin sign-in secret sits in the public portal file (rotate + remove, needs the user's go).

## Side projects (user's own)
- **Usage Meter for Claude** (browser extension): source davan-scraper `extensions/usage-meter/` (build.sh -> -firefox / -chrome zips).
  v1.6.1 APPROVED + listed on addons.mozilla.org (slug usage-meter-for-claude; user checked 05-Nov) - install from the store page. 05-Nov: user's "Claude Counter" (someone else's extension, v0.4.2, Feb 2026) showed no bar - told to switch to ours. Heartbeat -> DB4
  claude_meter/users, shown on the staff app 🧮 Claude Meter page (v1852). Updates: raise version, user uploads "Upload New Version".
- **Claude Pulse** (Android usage widget, upstream G-biggy/claude-pulse-android): source davan-scraper `claude-pulse/` (DAVAN-NOTES.md,
  build.sh). v2.6 sent 15-Oct: pace advice + notifications, floating bar over the Claude app, bigger text, usage details. Key
  claude-pulse.keystore (alias claudepulse) - user to upload it to davan-scraper/claude-pulse/ (ask for it + its password). Not phone-tested.
  v2.7 (15-Oct, source pushed, compiled, signed v2.9 LIVE via ClaudePulse.apk + claude-pulse-version.json, self-updating): fixes repeated alerts (week-key jitter), alerts only while Claude is open, notification
  settings + weekly graph. Release: copy APK to ClaudePulse.apk + raise apkVersion in claude-pulse-version.json. Keystore password: ask the user.
  v3.4 (16-Dec-2026, LIVE, apkVersion 21): bar grey "⚠ 2 h old" / "⚠ sign in again" when fetches fail (user saw Week 51% vs real 91%), widget "Updated" amber, sign-in-expired notification (Fresh.kt). Not phone-tested.
  v3.1 (22-Oct, IST everywhere, sound at fresh start; signed + LIVE, apkVersion 18; signing password: see davan-scraper claude-pulse/DAVAN-NOTES.md "SIGNING" line - never ask the user): LimitAlert.kt - countdown in bar when a limit is 100%, repeating chime when used up, exact-alarm buzz at reset.
  v3.2 (03-Dec, apkVersion 19, LIVE): bar chip "budget 15%/day" (was "today 15%", read as usage); reset time with minutes ("lasts till Thu 8:30 am").
  v3.3 (03-Dec, apkVersion 20, LIVE): bar fits one line - "Session 2% · Week 0% 🟢 · 15%/day".
- **Meter Tracker widget** (meter.html's Electricity / Water / Chetak widget): w26 live 01-Nov (source davan-scraper widgets/meter, key meter.jks, no "next" channel - DavanMeterWidget.apk + meter-widget-version.json, installs itself). w26: no red pop-up any more - the Smart advice shows on the Start charging form and the button always starts (w25 tried a fix inside the box; user still blocked). Start charging from the red Smart advice ("Charge anyway" / "only to N%") always starts; a failure shows the reason with 📋 Copy. If the user still can't start, ask them to tap 📋 Copy and paste it.
- **Gujjar Home Class** (kids' voice classes, 01-Nov-2026) - read HOMECLASS.md. **Problem reported? Read the log + sound FIRST: HOMECLASS.md "DO THIS FIRST" (hc-log.sh / hc-rec.sh / hc-test.py in davan-scraper widgets/homeclass/tools).** Kids app h27 (HomeClass.apk 6 MB, h24 also saves single answers to DB3 ans/ + ansdata/ (newest 60) - speech model homeclass-model-en-us-0.15.zip downloaded once on Wi-Fi, updates Wi-Fi only; real recordings in DB3 rec/ + recdata/ (test with /tmp scripts: vosk + C.grammar + C.checkRecite), h22 saves + uploads every recite recording to DB3 rec/ + recdata/ for real-voice tests, VoskMic own mic loop (Vosk SpeechService crashed - lambdas), crash guard, update progress card, screen-crash rebuild, Vosk offline engine + 🗣️ recite the table, ✋ hold to answer,, fresh recognizer per answer + listen log,, Google Home plays the phone voice WAV first,, one-shot Google Home fallback, short-answer fix,, installs updates at once, TV remote mic key, Listen service for parent Start, NLog, 🔊 Speaker page = staff Google Home options, Cast.java; self-updating; source + key
  davan-scraper widgets/homeclass), kids screen homeclass-kid.html v58 (h26: voice self-check + help bar; h25 app: HCA.model; name per phone, class phone, calls to ONE phone; spellings via offline engine, 3 ways) (table board, live words, auto-update via homeclass-ver.json), parent app homeclass.html v47 (also APK HomeClassParents.apk p3, source widgets/homeclass-parent),
  data DB3 homeclass/<familyKey> - DB3 rules job run 01-Nov (davan-student-news "DB3 rules - Home Class"), checked working.
  Built v11: 'two one ja two' parsing (C.tableJudge), TV starts the class on the phone, 1 perfect round (cfg.rounds). TV joined the main family 01-Nov.
  HOW TO TEST (user, 01-Nov: 'why so many corrections'): test every change against the REAL phone's 🩺 log patterns (early answer =
  silence, Google first guess wrong / second right, error 2 network, error 7 no match, stale timers) - /tmp test scripts used: real3.js style.
  LOGS: homeclass/<fam>/diag (HOMECLASS.md "Logs") - read them before asking the user. Families: main dKGA…SJZR? (phone "Vihaan Gujjar");
  bMSA… (TV) and sDsd… (empty) have moved = main key (01-Nov). User tested on real phones 01-Nov (pairing + Start issues fixed).
- Status Date app: PARKED (davan-scraper apps/statusdate/PLAN.md) - only when the user asks.

## ✅ BUILT 22-Oct-2026 (user: "go build all of it"): staff app v1938 / portal v11.94 / student widget 279 / staff w335 - on the "-next" channel (public 9:15 pm)
- Placement intro: bow stays, own arrow (Shot view) flies into own red/white target (Tgt) - PlcActivity.intro, student + staff. Placement word (30 words, learn/bank.json) renamed "💬 Placement word"; "📖 Word of the day" = daily-words.json (same index as widgets: (dayNo*2) mod len) on the page (learn/placement.js, native, widget page).
- 🛠 Super Admin page (staff widget settings, owner's phone only): SaActivity + sa-screens.json (this repo, root). Blocks text / nav / switch / choice / field / btn / qbank / report. Edit the JSON for wording / order / new switches on existing DB paths. NOT phone-tested yet; people rows have no photo.
- Source: davan-scraper widgets/student + staff (pushed). Optional still open: longer 30-word Placement list.

## 📞 Parent calls - WORKS fully automatic (29-Oct-2026 10:20, user: "rest all numbers I can hear")
**v1971 / dialer d14 / voice v4.2 (30-Oct):** tabs 📉 Attendance shortage, 💰 Fees due (DB2 fee_cfg + fee_paid: open 🎓 College fee window, not ✓ Paid; 'claim' listed, not called), 🤖 Call queue, 📄 Call report (Excel / PDF / Copy; ✅ full = answered + cable + said>=of), ⚙️ Settings (fromNum = 'Calls are made from', gapFee, msgFee). Numbers per student: DB4 hostel/private/<URN>/phones/<k> {n,who,at,by} + main (⭐ first; old parentPhone = p0; number on file = 'own' 🧑 Student); d14 retries the NEXT number and logs every try (log/<month>/<id>_<try>). Who can call: Super Admin, admin, manager, Principal (VP views). Auto-call all = 2 confirms. c15/d15/v4.7: phone writes phoneEnd -> voice stops + dialer finishes at once. v1973: report per type (PC_TYPES; voice v4.3 saves heard before its self-reload). v1972: ✓ Paid (Fees page Save / Parent calls open) cancels waiting fee calls (pcFeeUnqueue). Laptop must keep ASUS AI noise cancelling OFF. Not yet tested on a real call.
Flow: staff app 📞 Parent calls (v1963: 🤖 Auto call / 🧪 Test to me per-student number / ⏹ 🔁 ⏸ / 📋 Logs, messages say letters + semesters as words)
-> DB4 hostel/parent_calls/queue -> LAPTOP: "Davan Caller.cmd" (tools/davan-dialer.cmd, shortcut in shell:startup) opens caller-voice.html
in Edge (v4.1: no cancel of warm-up, self-reload when the voice hangs; v4.0: stuck online voice -> retry, then offline English msgEn; v3.9: saves said/of = heard; v3.8: keeps the voice warm every 4 s while ringing, 0.3 s after answer; newest tab speaks, Connections checklist, call list, logs) and runs tools/davan-dialer.ps1 (phone app c11 holds Bluetooth only for queue calls when a call slips to the earpiece - must be the DEFAULT Phone app; d9: answer = fresh timer 0:01-0:10, hang-up after 4 checks without timer/End; self-updating via
caller-version.json "dialer"): opens tel:<n> -> Phone Link, presses "Call Dialed number ..." (focus+Enter), sees the answer (Phone Link
timer 00:01) -> st talk -> page speaks (Edge natural voices Neerja / Sapna / Swara, speed cfg.rate) -> 'spoken' -> clicks End -> result
+ log/<month>. The phone app Davan Caller (c8) is NOT needed for calls (keep Auto calling OFF; it disturbed the audio when it followed calls).
Laptop settings that must stay: default speaker = CABLE In 16ch, default + communications mic = CABLE Output, Microphone Array DISABLED, ASUS Armoury Crate AI Noise Cancelation OFF (mic + speaker - with it ON, 30-Oct, Phone Link dropped the call audio back to the phone every 2 s, even "Transfer to PC")
(Phone Link's call stream resets its input every call), communications speaker = Speakers (Realtek), ASUS AI-noise off, keep the black
window minimised (clicking it pauses it). Logs (Claude reads them, anonymous auth): DB4 hostel/parent_calls/logs/{voice,dialer,phone},
heartbeats relay / dialer. 7026225550 = the college EPABX line (reception): the PBX answers first, so the message plays before a person picks up - expected, not a bug;
cfg.hours still 10:00-09:59 from testing; only hostel students have parent numbers. Rule (user): read the logs before asking for tests.

## 🎯 Placement - BUILT v1 (18-Oct): read ROADMAP-placement.md
- NEXT SESSION: 🇯🇵 Japanese letters-first + Type → 日本語 (A offline romaji, B word list, C Google Translate via worker) - read JAPANESE-PLAN.md
  (mockup row 3 of 96dDUE8i4qvc6K3HeXpFkY; Google key steps there - user adds it as Cloudflare secret GOOGLE_TRANSLATE_KEY). Still open: "Reply or hold" meaning (⏭ Later on widget question vs answer buttons on the 6:50 pm notification) - ask.
- Code: learn/placement.js (shared by portal stuPlacementOpen + staff app plcInit; Super Admin report + question bank inside), content learn/bank.json
  (v2: 8 tracks x 10 levels, 464 Qs, level 10 = PRO mixed, 5 company-pattern mocks; rebuild with python3 learn/build_levels.py; words, tips, jp, speak; "db" = where data lives). Widgets: Placement.java in both (student page 10, staff PLC 2nd page).
- Data DB4 learn/ (prog, log, qs, stats, hide, qx). DB4 rule "learn" (auth != null read/write) added 18-Oct by davan-scraper Action "DB4 rules - add Placement" (tested: write 200).
- Students: app page locked until the first widget answer (prog.xp > 0); dashboard promo stuPlcPromo. Widget update lesson (18-Oct): adding a view id shifts the others and launchers re-used old views -> Widgets.draw shows lockcard once per build.
- Widgets w246 / s298 (18-Oct): full page per mockup; class league reads learn/prog?orderBy="c" (staff: "r"="stf") every 6 h - needs
  the DB4 index from davan-scraper Action "DB4 rules - add Placement" (re-run 18-Oct for .indexOn). Staff widget id = STF_<pair name> - must match the staff app's login name.
- FINAL PLAN (18-Oct, ROADMAP-placement "FINAL PLAN"): widget = ONE 🎯 Placement home page (w247 / s299 built); a tile opens the widget app's
  NATIVE page 2 🎯 Placement (BUILT w248 / s300 as PlcActivity, not phone-tested yet; was: Speak / Map / Lesson / Practice / Tech (own course only) / Japan / MockResult / Cert of mockup
  96dDUE8i4qvc6K3HeXpFkY v9, bottom row); browser app = history + install banner. Build exactly the mockup, never a different design.
- BUILD-ALL steps 1-5 BUILT 19-Oct (w253 / s304 / portal v11.87 / v1913, not phone-tested): see ROADMAP-placement. Shared widget code PlcFun.java (same file both widgets) + PlcQr.java (QR, matches learn/placement.js qrMatrix and python qrcode). Next: step 6 (duel, Kannada for 464 questions),
  widget follows bank.db only for DB4 (Net.DB4) - a DB5 move needs a small widget change.

## Widget cards plan - ON HOLD (user, 17-Oct-2026: v2 = shared all/class cards, notify, link tap, dismiss, order; Learn needs it). (user, 17-Oct-2026: "a data change must never need a new widget build - only a new look")
- Idea: the app / cloud sync sends READY cards, the widget only draws them. Student widget w242 has `Cards.java` (fields documented
  at its top): DB2 `davan_pub/cards_by_urn/<URN>/<cardId>` = {hide, internal, needs, eligOnly, rows:[{page, pos top|bottom|at:<place>,
  title, body (b/br/small HTML), bg, color, from, until, hl, tap}]}. Any page shows top / bottom rows with no build; "at:" places so far:
  internals `at:examDays`. Built-in parts a card can hide: `examDays`, `todaySeat`.
- DONE: exam seats (card `exam_seat`, one row per DAY with subjects + times, seat once - sync v2.9.3; written by davan-scraper sync `_write_exam_seat_cards`, Sync seating job 4x a day;
  subject comes from staff app v1879 `_who` URN -> batch).
- NEXT (user will say when): today's timetable / class changes, attendance, today's sheet, notices -> one card writer each (staff app
  or sync), no widget build. Then the same `Cards.java` for the STAFF widget (one build). A build only for a new look, new phone
  ability (alarm / notification type / button), or Android fixes.

## ✅ BUILT 20-Oct-2026 (student w258 + staff w309 -> "next"; staff v1915/v1916, portal v11.88)
- Hostel meal questions: staff app card -> hostel/config/students keys fbPause (date), fbStyle both|gb|stars, fbDaily, fbRotate, fbPct, fbSkip (+fbSkipCap, portal only), fbQuiet. Portal: hsPendingList/hsGateOne/hsSkip. Student widget: StuHostel.paused/quiet/style, feedbackMeal, Pages.mealButtons. fbN/fbW/fbA ticks are the same switches the widget reads. NOT done: widget "Not now" button / 7-day pause (portal only; the widget card just stays till the next meal time and never blocks).
- Voice fix: Speak.speakSegs/sayParts (per-language parts). Today's messages: Msgs.java. Good morning: Usage.yesterdayLine (weather was already in the brief).
- Daily English word (students + staff from w310): public file daily-words.json (363 words, edit it to change words, widgets re-read weekly), Words.java, gen_dword_am 7:50 / gen_dword_pm 6:30, registry rows in the staff app. Words were hand-written - the user may want to review the Kannada.
- Release: to the "-next" channel; the 9:15 pm release makes it public.
Old plan text kept below for reference.

## 📣 Voice notes / Today's messages / Daily word - (plan, now built - see above) (user, 20-Oct-2026) - build in the next session with the other work
Both widgets (student + staff) unless noted; source in davan-scraper/widgets (add_repo). Investigated, nothing built.
1. **Voice bug (found in code)**: `Speak.speakNow` speaks ONE utterance in ONE language; kn text read by a kn voice garbles the English word/sentence, and if the kn voice is missing it falls back to the `en` text, which has NO Kannada meaning (`Placement.speakWord`). Fixed timer `max(14, len/8)` then `stop()` can cut long text. Log EMTH7Q 20-Oct: "Word of the day: Interview" logged spoken, no error, tts lang=kn.
   Fix: speak segment by segment (English word/sentence with en voice, Kannada with kn voice), wait for onDone of each (no fixed timer); say so when a voice is missing. Same for `Placement.talk`.
2. **🔔 Today's messages** (hidden by default, Show/Hide toggle, newest on top, ▶ small button on items with a voice note = re-speak the saved text, not audio). Kept 1 day, one per time slot: new 7:30 msg deletes yesterday's 7:30, 8:00 the 8:00 one, etc. (deleted when the new one arrives / on refresh). Local only, no Firebase.
3. **Good morning line**: add today's weather only (free weather source, once a day) + yesterday's mobile usage (UsageStatsManager, needs Usage Access permission, on-device, no Firebase). Tiers (user): <1h "great, very low" / 1-2h normal gentle / 2-2.5h mild heads-up / 2.5-3h "High usage" / 3-4h "High usage, please reduce" / >=4h "Very high, make it less". Both students and staff. If permission OFF: soft nudge to switch it on; tap opens Settings.ACTION_USAGE_ACCESS_SETTINGS for our package.
4. **Daily English word (NEW list, not placement words)**: uncommon but useful daily-life words (meticulous, procrastinate, reluctant, nostalgic, gullible ...), each with pronunciation (hand-written, e.g. pro-KRAS-ti-nate + Kannada script), English meaning, Kannada meaning, full daily-life example sentence in English + Kannada. ~365 words stored in the DATABASE (not in the app; weekly small download; no widget build to change words). Spoken: word slowly x2, kn meaning, en sentence, kn sentence. TWO a day, DIFFERENT words: morning ~7:50 and evening ~6:30 pm (inside 7am-9pm). Placement words (Interview...) stay in the Placement section only. Students first (ask if staff too).
   - Notification buttons **✅ Got it** / **🔁 Repeat** (repeat = word slowly then meaning + sentence; can repeat again). Voice only 7am-9pm, not silent.
   - Pronunciation line + **🔊 Hear it** button (word only, slowly, twice).
   - Widget home page card "Today's word" (word, pronunciation, meaning, sentence, 🔊, ✕): stays until ✕ / Got it, and is REMOVED when the next word comes (user OK'd). Also kept in Today's messages.
5. Release: build -> "next" (7UP47U Super Admin and EMTH7Q Neesha get it within minutes via `codes`), everyone else at the 9:15 pm release. Page-2 "Open as" rule: check once with a faculty + an admin for the staff widget.
Tip: peek a phone's log with DB2 peek `davan_pub/widget_logs/<code>` + `davan_pub/student_widget_report/<code>` (works, ~1 min).

## 🎯 Placement next steps - FINAL PLAN in ROADMAP-placement.md "FINAL BUILD PLAN" (23-Oct-2026, mockup v2 https://claude.ai/artifact/2RDGezjZqDbhu6999iZJQe, awaiting approval)
- Live data 23-Oct (davan-scraper Action "Placement report" = tools/learn_report.py, read only): 31 students + 2 staff; top Nanditha 76 / Akshatha 72 / Sindhu 70; 19 at level 0; L1 tests + company mocks hardest.
- Parts: 1 AI feedback chat (trigger-based, card + 1 notification, Later x3; Placement first, then app, widget) · 2 report card = graphics + code-written text (5 parts) + 🔊 Read, AI coach note auto for Ready 70+ · 3 teasers (PRO, Saturday challenge, Live AI at 20 PRO) · 4 course battle BCA/BBA/BCom + optional share card · 5 comeback engine · 6 class-teacher "Ask your class" · 7 Super Admin feedback themes.
- Where: screens 1-5 = student widget native app (PlcActivity) AND the student portal (backup, user 23-Oct); 6 = staff widget + staff app; 7 = SaActivity + staff app.
- User decisions: Level 1 pass mark unchanged; anti-cheat for PRO only; Ollama code to be removed from the staff app; AI = Cloudflare Workers AI (explore); PRO+ Rs 500 only after 10 students, Live AI after 20 PRO. Sharing optional (advised against forcing).
- DONE 23-Oct (v1945 / w341): Super Admin report new / moved up / stopped counts (prog.fd, prog.lu) + 🏨 on SaActivity rows.

## 🤖 AI - LIVE (23-Oct-2026, tested by the user: "cf · glm-4.7-flash · 8.2 s")
- Worker davan-release v12 POST /ai (staff Firebase ID token only for now); Workers AI binding AI, models @cf/zai-org/glm-4.7-flash then
  @cf/meta/llama-3.1-8b-instruct-fast (DB2 davan_pub/ai_cfg.model overrides); providers cf -> gemini (secret GEMINI_KEY) -> cf2 (CF2_ACCOUNT + CF2_TOKEN), each only when set.
- Limits DB2 davan_pub/ai_cfg {on, max 300, perUser 60, model}; use davan_pub/ai_use/<IST date> {n, u, p, out}. Staff app 🤖 AI page (v1942): aiAsk() = the ONE call for every AI feature.
- BUILT 23-Oct: Placement feedback (widgets 282 / w339 PlcFb, staff app v1943 💬 Feedback + 🤖 Sum up). Not yet: Ready-70 / Saturday / monthly moments, portal backup card, AI reply to students (needs student auth in /ai).
- NEXT: the rest of the Placement bundle (ROADMAP-placement FINAL BUILD PLAN). Students / widgets need their own check in aiIncoming (widget code via DB2 link) before they can call /ai.
- Name idea "Davan Smart" - waiting for the user's choice.

- ✨ RULE (user, 23-Oct-2026: "how do I know which is AI"): every AI-written text starts with / is marked ✨ (apps + widgets); 💬 = the app's own question. Keep this for every new AI feature.

## Student + admin app redesign - MOCKUPS ONLY, nothing built (user, 25/26-Oct-2026)
- Direction chosen: top tabs (Today / Study / Campus / Grow / Me) with data cards (no bottom tabs), Ask Davan bar, time-of-day Today hero, optional campus map. Two student mockups (cards always open / cards fold) + one admin mockup (role preview, new Designer tab). Mockups are single phone-friendly pages, opened from claude.ai artifacts: student 1 8votf8YiX4nmammsKTyjKT, student 2 1DfkX2JzFxssAFCK4nbKYq, admin RW7xpb1FbCDifNHBxvvWyP.
- Real data in them: V NEESHA (U13NU25S0031, BCA sem 3 A) read with the davan-scraper "DB2 peek" Action: davan_pub/students_by_urn, results_by_urn, sitting_by_urn, internals_current/meta, calendar, timetable_portal/data (class "II YEAR BCA (A)"), session_config, fee_cfg. Not read yet (shown as SAMPLE): hostel (DB4), placement/learn (DB4), library, lesson plan, fee_paid, ig_posts, news.
- Present student pages (widget): 1 Today, 2 Internals, 3 Results, 4 Attendance, 5 Notices, 6 News, 7 Stars, 8 Hostel, 9 Timetable, 10 Placement; portal panels: dashboard, attendance, internals, inttt, timetable, lessonplan, notices, reportcard, calendar, placement, library, hostel, getapp, notiflog.
- Open: user has not approved a final layout yet; next step is their pick (open vs fold cards) and the page-by-page review, then plan the build (data-driven JSON so text/box changes need no new APK; no release until the user says).

## Native student app redesign - ROADMAP-native-app.md (27-Oct-2026, design only)
- Plan, decisions and build order are in ROADMAP-native-app.md; mockup links are inside it. Nothing is built; the new screen goes to the user + testers only (test channel), never the nightly release, until after the semester ends 20 Nov. Admin-secret clean-up is deferred by the user.
