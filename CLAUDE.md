# Davan attendance — working rules

**Who the user is + how he likes answers: read `PROFILE.md` in the PRIVATE repo davan-scraper (attached every session) before replying - read ONLY its "How to write and talk" section at the start (`sed -n` / grep, ~400 tokens); read the other sections (family, health, salary, travel...) only when the question needs them. Update it when he shares new facts. Never copy its contents into this public repo.**

**New session? Read `HANDOFF.md` first** (short index: which file to read, current versions, how the user works), then ONLY the topic file you need: `NOTES-pcdoctor.md`, `NOTES-homeclass.md`, `NOTES-goldrate.md`, `NOTES-meter.md`, `NOTES-grocery.md`, `NOTES-puc.md` or `NOTES-staff-student-apps.md` - then work without asking the user to
repeat anything. At the end of every session update the ONE topic file you worked in (open items on top) and, if urgent for everyone, one line in HANDOFF.md, in the same commit.

**Every session: attach `harshgujjar/davan-scraper` at the start (add_repo, access push, then ONE `git clone --depth 1` into /home/user/davan-scraper, then register_repo_root) - user, 12-Nov-2026: "always attach davan-scraper here and future also". Needed to read DB2 / DB5 (peek Actions) yourself.**



## Save tokens (user, 15-Oct-2026 - every session)
- HANDOFF.md / big files: read only the part needed (grep, `sed -n a,bp`), never a whole big file; never re-read a file just edited.
  src/index.src.html is ~90k lines: always grep first, then read a small range.
- Keep command output short (`| tail`, `| head`, `-q`); no subagents / workflows unless the user asks; no screenshots or mockups unless asked.
- Short answers. Do the work, then say what changed - no long explanations, no repeating what the user said.
- Claude cannot run /compact or /clear itself and cannot see the exact token count. So: when a task is finished (committed, merged,
  HANDOFF updated) and the session has become long (about 3+ separate tasks, or big builds / big file reads), end the reply with ONE line:
  "💡 Good point to start a new session - HANDOFF is saved." (or "type /compact" if the user wants to continue the same topic).
- **Save first, then say it (user, 16-Dec-2026 - STRICT):** never write "start a new session" / "HANDOFF is saved" / "everything is saved"
  unless, in that SAME turn and BEFORE the line, Claude has updated + pushed the topic file (e.g. davan-scraper money/MONEY.md, NOTES-*.md:
  what was built, versions, open items on top) AND the one HANDOFF.md line. The changelog alone does not count.
- **Every fix / build reply shows the new version (user, 16-Dec-2026):** end it with one line naming the new live version(s) so the user can
  check the phone has it, e.g. "✅ Now live: My Money **v3.44** · app m28" (staff app CODE_BUILD, portal APP_VERSION, widget w<nn>, Home Class
  kids vNN · core vNN · app hNN ...). If nothing was published, say "No new version - nothing changed".
- Model: switching model in the MIDDLE of a session re-reads the whole conversation (cache lost) - it can cost more than it saves.
  So suggest it only as the FIRST reply of a NEW session: small job (text change, small fix, question, release step) ->
  "💡 Small job - Sonnet is enough (pick it before you start next time)". Never suggest switching mid-session.
- One topic per session is cheapest: a new session starts small and reads CLAUDE.md + only the HANDOFF section it needs.

## index.html is BUILT (from v1581) - edit src/index.src.html

Never edit `index.html` or `js/admin-*.js` by hand. Edit `src/index.src.html` (the whole staff app, as before), then run
`node tools/build_index.js` (first time in a session: `cd tools && npm install`). It writes `index.html` (HTML + small scripts) and
`js/admin-<n>-<hash>.js` (each big script, comments removed by terser, no renaming) and deletes the old ones. Commit all of them together.
Everything below that says `index.html` (CODE_BUILD, HTML_CHANGELOG, ...) means `src/index.src.html`. Syntax-check the source, not the output.

## Changelog: short entries, kept OUT of the app files

The full history lives in markdown files that the apps never download:

| App file | History file | Also in the app file |
|---|---|---|
| `src/index.src.html` (builds `index.html`) | `CHANGELOG-admin.md` | bump `CODE_BUILD`; add a one-line entry at the top of `HTML_CHANGELOG` (the "What's new" popup) and remove the oldest so it keeps **15** entries |
| `results.html` | `CHANGELOG-results.md` (new line at the top of section 1) | bump `RES_BUILD` |
| `student_portal.html` | `CHANGELOG-portal.md` (new `VERSION : vX.YY (date) -- ...` line at the top of the VERSION list) | bump `APP_VERSION` + the topbar / footer version strings |
| other app files | their own changelog / version header | — |
| student widget source (kept out of git) | `W<nn>_CHANGES.md` in the widget folder | — |

**Every version bump also updates every place the version / date is SHOWN** (user, 30-Nov-2026: "always update footer version date etc"): topbar, footer, sidebar, settings / About text, the "Updated" date, manifest or json version fields - including the fallback text written in the HTML (e.g. results.html #topbar-version / #footer-version / #footer-updated / #res-sidebar-version, student_portal topbar + footer). grep the old number before committing; none may be left.

Every change adds its entry **in the same commit**. An entry is **short** (2–5 sentences):
1. What changed for the user, and why (the request / bug).
2. Data touched (database paths) and the Firebase cost if it adds reads or writes.
3. Pairs with (versions of the other apps), if any.
4. The main function names changed. **No line numbers** in changelogs.

Line numbers and the detailed list of changed functions go in the **git commit message** only.

Never put long notes, handoff text or history back into `index.html` / `student_portal.html`: every byte there is downloaded by every user and read on every edit.

## Widget builds

Every new student-widget zip gets a NEW version (never re-zip the same number). From w108 the widget is Java with no Gradle
(built with its `build.sh`, signed with `davan-student-widget.keystore`, alias davanstudent, password davanstudent2026 — the SAME key
as w107, keep it): bump `versionCode` / `versionName` in AndroidManifest.xml and `BuildInfo.CODE` / `NAME`,
name the folder and zip `DavanStudentWidget_w<nn>`, and write `W<nn>_CHANGES.md`. The widget source stays out of git.
LIVE (from w115, no GitHub Release step): copy the APK to `Davan.Student.apk` on main, bump `apkVersion` in `student-widget-version.json` (from w133 the widgets update themselves from it, no staff-app dependency) and raise `LATEST_STUDENT_WIDGET_APK.apkVersion`
in student_portal.html AND `LATEST_STUDENT_WIDGET_APK_V` in src/index.src.html (the admin's staff app raises davan_pub/student_widget_latest,
which the students' widgets update from). From w121 (user, 01-Oct-2026): every new student widget build is RELEASED LIVE directly,
no test round, unless the user asks for testing; also copy it to `Davan.Student-test.apk` and bump `student-widget-test.json` so test phones stay level.
TEST builds: copy to `Davan.Student-test.apk` and bump `apkVersion` in `student-widget-test.json` (phones in its `testUrns` update to it).
Never put a test build in `Davan.Student.apk`. The published version is never raised from phone self-reports.

## "What's new" in the student widget (user, 10-Oct-2026)

From w212 the student widget's settings screen shows "🆕 What's new in w…" above ✓ Close, from `BuildInfo.NEWS` (plain words for
students, newest first) and "🌙 Next update: tonight / tomorrow at 9:15 pm". Update `BuildInfo.NEWS` with EVERY new student widget build. The staff widget has the same box from w262 (its own `BuildInfo.NEWS` - update it with every staff build too).
From build 228 / 288 (user, 17-Oct-2026: "say w100 this update, w101 this update, with date and time") every item is `"<build>|text"`
and the history is KEPT (never drop old items): the settings screen groups them under the public version that brought them
("w191 · 17 Oct 2026, 9:16 pm", from names[] + times[] in the public json - the nightly release writes times[]), unreleased ones under
the phone's own label "· everyone gets it at 9:15 pm"; the newest 6 versions show (Update.news).

## Staff widget (Davan Staff = DavanWidget, Java, no Gradle)

From w140 the staff widget for faculty, admin and hostel staff is ONE app: app id `com.davan.widget`, signed with `davan-widget-release.keystore`
(alias davanwidget, password davan2026 - the old DavanWidget w132 key, keep it), so it installs over w132. Source stays out of git (folder `DavanWidget_w<nnn>`,
built with its `build.sh`, which renames the manifest package to com.davan.widget; keep the receiver name com.davan.widget.DavanWidgetProvider).
Every new APK gets a NEW version (> 140): bump `versionCode` / `versionName` in AndroidManifest.xml and `BuildInfo.CODE` / `NAME`, write `W<nnn>_CHANGES.md`,
copy the APK to `DavanWidget.apk` on main, and bump `apkVersion` AND the `?v=<n>` at the end of `apkUrl` in `davan-widget-version.json` (from w215 the link is versioned so GitHub's cache never serves the old APK; same for `student-widget-version.json` / `student-widget-test.json`) (the widgets update themselves from it) AND `LATEST_APK.apkVersion`
in index.html (old w132 phones). Its data comes from DB2 davan_pub/staff_pub, published by index.html's stwPublish. Its codes are always `S-XXXXXX`; the student
app must never link them. The old Davan Hostel Staff app (com.davan.hostelstaff, staff.jks, DavanHostelStaff.apk, staff-widget-version.json) is retired.

## NO public release until the user says (user, 18-Nov-2026 - overrides the nightly-release rules below)
"We stop public release - we don't release till I tell. All updates pile up for me and testing. When we release we update only one number:
now v100, after 68 fixes testers see v100.68, then we release v101 only - when I say, it may be any number of days."
- **DEFAULT, every day (user, 2-Jan-2027: "whole day what all we build should be put tonight 9.15 update. If in between I ask in personal then only update, else 9.15"):** everything built in the day (student app
  and staff widget) goes into the `-next` files the same day WITHOUT asking him, and everyone gets it as ONE update at 9:15 pm. Never ask "shall I put it in tonight's update?". Everyone gets it earlier ONLY when he himself asks for it in the chat.
  His phone + the test phones still get each build at once. His "Stop until resume" switch still wins. Do not hold a build back from `-next` unless a test fails or he says hold.
- **Newest rule (user, 1-Jan-2027: "it will go to test students and me immediately, rest all in the night 9 or 9.30, all in one update, whole day update at one time"):** a new Davan build goes
  at once to him + the test students (davan-app, davan-swap, student-widget-test json) AND into `Davan.Student-next.apk` + `student-widget-next.json`; the night job (9:15 pm, backup 9:45) gives
  everyone that day's newest build as ONE update. While his switch "Stop until resume" is ON nothing reaches the other students; only he presses Resume. Never raise `student-app-ver.json` /
  `student-app.html` for a test: a page reaches every student at once. The lines below are the older rule for the same switch.
- Every student build goes ONLY to the test channel (`Davan.Student-test.apk` + `student-widget-test.json`). Never touch `Davan.Student-next.apk`,
  `student-widget-next.json`, the public APKs / version files, `LATEST_STUDENT_WIDGET_APK(_V)`. Same for the staff widget: no `-next` / public change unless the user says.
- The next public student release IS Davan (new) (widgets/student-ng, build-ng.sh, versions 1000+N). Testers see w<public display>.<N> (e.g. w214.30).
  On release the public number goes up by ONE (w215), done by the nightly job when the user says (then put the build in "-next").
- The old student widget (widgets/student) gets no new public build; fixes go into it and reach students only through Davan (new) builds.
- Ask the user to keep Global Switches -> Widget updates -> "Stop until resume" ON (Claude cannot press it).

## Widget release channels (user, 05-Oct-2026) - read before releasing any widget

A new widget build NEVER goes straight to everyone. Copy it to the "next" files: `Davan.Student-next.apk` + `student-widget-next.json`
and `DavanWidget-next.apk` + `davan-widget-next.json` (apkVersion + apkUrl `raw.githubusercontent.com/.../<file>-next.apk?v=<n>`; `codes` =
widget codes that always get it at once, e.g. the Super Admin's S-7UP47U). From w175 / w221 the Super Admin, the spoken-alerts test list
(davan_pub/tts_cfg/test) and those codes update from "next" within minutes. Every night from 9 pm IST (user, 06-Oct; GitHub starts timed runs late, so a run until 6 am still releases - once a night, release-state.json "night") `.github/workflows/release-widgets.yml`
copies a newer "next" build to the public APK and json (`Davan.Student.apk` / `-test.apk` / `DavanWidget.apk`, version files) - one update a day
for everyone else, silent where Android allows. Do NOT edit the public version files or APKs, and keep `LATEST_APK` / `LATEST_STUDENT_WIDGET_APK_V`
(and the portal's `LATEST_STUDENT_WIDGET_APK`) at the PUBLIC version, or the staff app pushes the build to everyone early.
GitHub's raw file cache keeps an APK up to 5 min after a push (user saw "the server gave the old file", 12-Oct): push the "-next" APK FIRST, then bump the "-next" json as soon as raw.githubusercontent.com serves the NEW APK (check its versionCode with curl + aapt; usually 1-3 min, at most ~5 - user, 12-Oct: "GitHub takes only a minute"); the nightly workflow waits 5.5 min.
Download buttons (both apps, from v1774 / portal v11.33) give the "-next" APK, so a NEW install is always the newest build, held or not.
AUTOMATIC every night (user, 06-Oct: "fully independent, without Claude"): the job releases by itself, nobody asks. Holds are gone - never add
`"hold"`. The only stop is the Super Admin's switch in the staff app (Global Switches -> Widget updates: Stop tonight / Stop until resume /
Resume / Release now = DB2 `davan_pub/release_ctl` {stopDate, stopAll, nowReq}); if the user tells Claude to stop, set that switch the same way
(tell the user to press it - Claude cannot reach Firebase). The job runs every half hour for "Release now"; `release-state.json` remembers it.
Display numbers: each release raises `display` in the public json by ONE and records `names[build]`; the apps and widgets (w238 / w181+) show
w<display>, testers w<display>.<build - public build>. Never edit `display` / `names` by hand.
The release is STARTED by the Cloudflare Worker davan-release at 9:15 pm IST (+ 9:45 backup) in "auto" mode - GitHub's own timer is unreliable (code `tools/cloudflare-release-worker.js`, setup `RELEASE-WORKER.md`, secret GH_TOKEN); Release now calls it too.
Urgent fix for everyone: run the workflow by hand (Actions -> Release widgets -> Run workflow) or press Release now. The widget rules above about copying to
`Davan.Student.apk` / bumping the public jsons are replaced by this.

## PWA rule (every installable page)

Each page links its OWN `manifest-<app>.json` with a unique `id` and `scope` = that one page (never "./" or the folder), and registers its
service worker for its own page only (`register('app-sw.js', {scope: './<page>.html'})`). Only index.html's `sw.js` (push) sits at the folder.
No data: / blob: manifests or blob: workers. Every icon a manifest lists must exist.

## Permissions first, in every new app (user, 2-Jan-2027 - rule)
"Whenever we build a new app, the permissions are taken in the first hand only - all the main required ones." Every new app (and big rebuild) opens the first time on ONE
permission screen, before the login: each main permission with plain words why, one Allow button each, ticks as they are given, "x of y done", then the login. It must always include
"Install unknown apps" (so updates come by themselves), notifications, exact alarms and battery where the app uses them. If Android refuses one, a Continue button appears after each was tried
(asked again the next day) - nobody is locked out. Optional ones are marked. Never hide a missing main permission.

## Debug panels (user, 01-Oct-2026)

Every debug / timing / diagnostic text shown to the user gets a one-tap **📋 Copy** button (`dvCopyText(text, btn)` in the staff app) so it can be pasted back fast.

## Everything runs by itself, for years (user, 23-Oct-2026 - standing rule for every build)
"My apps and widgets should be self-working; as we move forward I fix only bugs - the rest must work independently for ages to come."
Every new feature (apps, widgets, workers, cloud jobs) must be built so nobody has to touch it again:
- **No manual steps**: timers, releases, refreshes, clean-ups and yearly / semester changes happen automatically (dates from data, never typed into code).
- **Content and settings live in data**, not in code: JSON files on main or DB nodes the Super Admin can edit (words, facts, limits, model names, texts), so a change never needs a new build.
- **Always a fallback**: a missing permission, service, key, AI model or network gives a safe default (e.g. local weather -> Davangere, AI model retired -> next model), never a broken screen.
- **Outside services can change**: never depend on one provider, model or version; keep a list to fall back through and make it changeable from data (AI models: DB2 davan_pub/ai_cfg.model).
- **Free limits and expiry**: stop for the day when a free limit is used up and continue the next day; warn the Super Admin well before any key, token or certificate expires.
- **Self-repair + tell**: a failed job retries / recovers by itself and sends a Super Admin alert (☁️ Cloud alerts) only when it cannot.
- **Old data cleans itself up** (keep what reports need, delete the rest on a timer) so databases never fill up.
- Before saying a feature is done, check: "Will this still work in 2 years with nobody touching it?" If not, fix that first.
- **Claude never does an app's daily work by hand** (user, 14-Dec-2026: "not always Claude to update - make it a proper rule, whatever happens all my apps should be self independent"):
  if Claude is asked to add / update data that an app should get by itself (a mail, a price, a buy, a statement, a status), it builds or fixes the
  automatic path in the SAME session (mail parser, cloud job, worker) so the next one comes in without Claude, and says so. A one-off hand fix is
  allowed only to fill today's gap while the automatic path is built. Claude and the user only add new features and fix what is missing.
- **Keep the user updated by itself**: every automatic job reports what it did / what failed where the user sees it (the app's log, a notification,
  ☁️ Cloud alerts) - never silently. Every NEW feature added later follows these same rules from day one.

## Minute-to-minute details (user, 31-Oct-2026 - default rule for every build)
"Keep small small things properly set, minute to minute, so it gives a good impact to the users." Every build gets the small things right, not only the main feature:
- Every place the change shows up says the right thing: real names / labels (e.g. "BCA Lab Exam", never a raw type like "exam"), correct
  words for the case (an exam day is not called a holiday), singular / plural, dates, times, IST, emojis matching the meaning.
- Check every screen the feature touches (both apps, both widgets, notifications, voice, morning brief, boards, empty states) and the
  edge cases: nothing to show, one item, many items, first / last day, old app or widget versions still on phones.
- Same look and wording everywhere (colours, icons, button names, Kannada text when the English text has it).
- Before saying "done", go through it once as the user would see it, and fix the small mismatches in the SAME build - don't leave them for later.

## ✨ = written by AI (user, 23-Oct-2026 - rule)
Every text written by AI (any app, widget, worker, notification, voice) is marked ✨ (e.g. "✨ AI · College AI", "✨ YOUR AI COACH SAYS");
text made by the app's own code never gets ✨ (the app's own questions use 💬). Every NEW AI feature must follow this.

## Always commit, push and merge to main (standing instruction)

After every change: bump versions, write the changelog entries, commit, push the session branch, then **merge it into `main` and push `main`** so the apps go live. Do this automatically, never ask. This holds in every session.

## Building the widgets in a NEW session (user, 03-Oct-2026)

From 08-Oct-2026 the newest widget sources live in the PRIVATE repo harshgujjar/davan-scraper, folder `widgets/` (student/, staff/;
see its widgets/README.md) - attach it with add_repo and clone it, no zips needed. The signing keystores there are uploaded by the user;
if one is missing, ask for it. After every widget build copy the new source back to davan-scraper/widgets and push (never into this
public repo). Older way, still fine: the user uploads the zips (DavanWidget_w<nnn>.zip, DavanStudentWidget_w<nnn>.zip). Then run `bash tools/widget-toolchain.sh` once (installs aapt, dalvik-exchange,
zipalign, apksigner and a JDK from Ubuntu, and puts Android API 34 `android.jar` at `$HOME/tc/android.jar` from this repo's
`build-tools` branch - dl.google.com is blocked in cloud sessions; the jar is a slim 77 MB copy, checked 07-Oct-2026: w182 / w241
rebuilt with it are identical to the released APKs). Never put android.jar on main. Build: in the widget folder
`ANDROID_JAR=$HOME/tc/android.jar bash build.sh`. New version = copy the folder to the next number, bump AndroidManifest + BuildInfo,
write W<nn>_CHANGES.md, build, then release as above. Do NOT send the user the APK (user, 21-Oct-2026: "auto update happens, no need to waste tokens") - only when the user asks for it. Send the source zip ONLY when the user asks for it
(user, 04-Oct-2026: it wastes tokens otherwise) - and always before a session is about to end so the next session can build.

## Never delete without asking (user, 04-Nov-2026 - STRICT rule, every app / script / cloud job)
"Never delete anything from a PC - especially my laptop. If you want to delete something, tell me what and delete only if I say yes."
- Claude: before ANY delete (files on a PC, DB entries, repo files the user made, PCs in DB5, Firebase nodes, branches) list exactly what and
  wait for the user's yes. Clean-up jobs that delete must show the list first and run only after the user's OK.
- PC Doctor: fixes that delete or remove anything (`del = $true` in pcdoctor/src/fixes.ps1) never run by themselves - they are suggested and run
  only when the Super Admin taps them; the Super Admin laptop runs no fix by itself. Never weaken PD-FixAllowed / PD-Fix's locks.

## PC Doctor 🩺 Fixes - every PC's fix book (user, 07-Nov-2026 - standing rule)
**DB5 reads (user, 17-Dec-2026 - GitHub minutes): use `bash /home/user/davan-scraper/tools/peek5.sh "<paths>" "<filter>" <maxc>` (worker /peek5, free, instant) - NEVER the "DB5 peek" Action.**
Before working on ANY PC (or when the user says "check PC Doctor"), read its fix book first: davan-scraper Action "DB5 book" (op list, pcs) or DB5 peek
`lab/book/<hwid>` - open problems (❌ / 🆘 with choice, words, photo), waiting fixes, what was tried and whether it worked; the logs at report time are in
`lab/evid/<hwid>/<id>`, settings changes in `lab/chg/<hwid>`. Never try a fix that already failed there. Every fix Claude finds goes INTO that PC's book as a
one-click fix ("DB5 book" op add: fix key + args, need auto / person / user; st wait = the Super Admin approves, ready only when the user OK'd it in the chat) -
never a command to type. A manual command that is not a PC Doctor fix yet: add it as a new fix in pcdoctor/src/fixes.ps1 (with ↩ undo, PD-Verify, $PD_CMD) first.
Claude works only when asked (no automatic chats); the Console's 🔁 Auto loop stays OFF unless the user turns it on.

## Faculty without classes (user, 03-Oct-2026)

A faculty member (full-time / visiting / VP) with **no subject allocated** this semester is left out of every list, count and report
(device report, widget lists, alerts, numbers) - they are not using the apps. They come in by themselves once a subject is allocated
(degree allocations of the current semester, the PUC app's Subject Map) or their login has a Title. Principal, admins, managers, office
and hostel staff always count. In the staff app use `facActiveSets()` + `facIsActive(u, sets)` for any new staff list.

## Notifications / feedback roadmap (user, 04-Oct-2026)

Before any work on notifications, weekly feedback, rates, fees or submissions read `ROADMAP-notifications.md` and follow its
standing decisions (new notifications ON by default, every notification in the one registry shown on the 🔔 page, 7 am - 9 pm
outside class periods, photos where possible, PUC left out). After a step is done tick it there with the versions.

## DB2 widget settings are guarded (user, 07-Oct-2026)

DB2 rules (project davan-student-portal) refuse any write to `davan_pub/student_widget_latest`, `student_widget_kill_floor` and
`student_widget_manual_version` unless it carries `_w` = a time newer than the stored `_w` (and not more than 10 min ahead). Every new
write to these nodes (any app, any script) must send `_w: Date.now()`, or Firebase answers 401. This keeps old cached app copies
(e.g. a student's portal v8.74) from putting old values back. Old student widgets up to w108 are blocked (minApkVersion 109).

## Every list of people: photo, tap to zoom, 🏨 (user, 07-Oct-2026 - default rule)

Any NEW list, card, chip or table that shows students or staff by name (both apps, every page) must show:
1. Their **photo** - student portal `davanAvatarHTML(urn, name, {size})`, staff app `_facAvatar(name, size, true)` for staff (call
   `_facAvatarInject()` after drawing so late photos fill in); students in the staff app use its existing student-photo helper.
2. **Tap the photo to zoom** (`rcZoomPhoto`) - pass zoom = true; never draw a photo without it.
3. The **🏨 hostel mark** - both apps add it automatically to text that is EXACTLY a hostel resident's name, so put the name in its
   OWN element (`<span>NAME</span>` / `<b>NAME</b>`): never glue an emoji, number or comma into the same text as the name.

## Every page loads by itself after a refresh (user, 07-Oct-2026)

A refresh reopens the last page and runs its side-menu onclick after `switchPanel(...)` (`_navRunExtra`, v1806). So a new page's
loader goes in its menu item (`switchPanel('x');xInit()`) and must work when called on its own - never only from a tap.

## Page 2 "Open as" shows the person's REAL widget and settings (user, 12-Oct-2026 - rule)

When the Super Admin opens someone on page 2 of the staff widget, the widget AND its settings screen must show exactly what that
person sees - every feature built for their role (faculty, admin, Principal, hostel ...), so he can test it on her real role. In the
staff widget every role check for what is SHOWN uses `Roles.who(c)` (the person opened, else the owner) / `Store.pair`, never
`pair_raw`; `pair_raw` is only for the owner's own things (test-list place, his Super Admin switches, his own alarms, his app links).
Any new feature: check it once on page 2 with a faculty member and an admin.

## Who teaches a section = the LIVE allocation only (user, 12-Oct-2026 - rule)

"Fix this kind of error from the core - now and next semester": the teacher of a class + section + subject comes ONLY from the live
allocation (Edit Allocation -> app_data/allocations / davan_pub/allocations; sections are written "MORNING (B)" / "AFTERNOON (A)" - use the
letter in brackets). Staff app: `allocFacFor(classKey, subject)`; student app: the subject normalisation at load (v11.62) / `cfbFaculty`;
scraper: `_alloc_faculty_for`. Never decide it from the DI / NU column (per course, not per section), the old per-batch `allocation_each`
copy, or the portal's column heading - those are fallbacks only when the allocation has no single teacher. Any NEW feature that shows or
counts "my classes" must go through these. The 🧭 Teacher check (Edit Allocation page) lists classes where the portal disagrees.
Any code that saves the allocation must call `allocPortalPush(why)` (staff app, v1844): the student app and student widget read DB2
`davan_pub/allocations` and reload it only when `davan_pub/pub_ver/allocations` moves.

## Widget errors: read them yourself first (user, 17-Oct-2026)
Before asking the user for a screenshot of a widget problem, read the phone's own report with the davan-scraper Action "DB2 peek"
(db 2): `davan_pub/student_widget_report/<code>` (field `crashSummary` = last error; from w226 an "Open as" failure is saved as
"open as <URN>: ...") and `davan_pub/widget_logs/<code>` (full log, when the Super Admin asked for it). Staff widget: its own report node.
Find a phone's code with filter = the person's name. Keep token use low: peek with narrow paths + filter, small maxc.

## Instagram page: Super Admin + digital marketing (user, 21-Oct-2026 - rule)
Amith John (digital marketing) sees the 📸 Instagram page exactly like the Super Admin - staff app (side menu) and staff widget (📸 page) -
EXCEPT the Settings tab (alert switches + Widget look), which stays Super Admin only. Access = "Graphic Designer" (his existing Title), "Digital Marketing" or "Instagram"
in the login's Title (User Management): staff app `igAccess(p)` / `igCanOpen()`, link payload `ig:true` (hswPayload), widget `IgStaff.mkt(c)`,
cloud job `is_super` in davan-scraper tools/ig_posts.py (accepts his commands). Every NEW Instagram feature or fix must use these checks
(never `umMeSuper()` / `Speak.isSup` alone), so he gets it with the normal release - except settings, which stay `umMeSuper()` only.

## "Tell me" = explain only; mockups are exact (user, 21-Oct-2026)
- When the user says "tell me", only explain / plan - build NOTHING until the user says to build (go / build it).
- A mockup must be accurate (real colours, fonts, sizes, data from the code), and the build must match the last approved mockup exactly -
  no extra changes after the corrections. If something cannot be built as shown, say so before building.

## Mockups are phone-first (user, 25-Oct-2026)
Every mockup is ONE full-width, phone-friendly page (fluid, max ~480px, tap to move between screens) - never several phone frames on a canvas.
The user opens mockups on a phone.

## Native app: two icons stay (user, 27-Oct-2026 - rule, never change)
**Changed by the user on 31-Dec-2026: the NEW web-based Davan (DavanSwap, from build 2025) has only ONE icon, "Davan". The rule below is only for the older native builds.**
The student app keeps BOTH launcher icons: the old "Davan" and the new "Davan (new)" (NgHomeActivity, added by widgets/student-ng/build-ng.sh). Never remove or merge either icon,
in test builds or the later public release, unless the user asks. The old icon opens the old screen, Davan (new) the new screen (no redirect).

## Davan Caller (parent-call phone app): updates install by themselves (user, 30-Oct-2026 - rule)
"Install without any tap, at once, no waiting." Never ask the user to install a Davan Caller APK by hand: publish it (DavanCaller.apk + caller-version.json
apkVersion / name / ?v=) and the phones install it themselves within ~5 min when no call is on (c14+), silently - a hand-installed copy resets
Android's installer of record and makes the next update ask for one tap. Send the APK only when the user asks for it (e.g. a new phone).

## Gujjar Home Class (user's kids app, 01-Nov-2026) - read HOMECLASS.md first
**Every Home Class session (user, 17-Nov-2026): at the start attach `harshgujjar/davan-student-news` too (add_repo, access push, clone, register_repo_root) - its "DB3 peek" Action gives the family key needed to read phone logs / recordings. The user allows it; never stop at "attach was denied" without asking for it once.**
**Home Class Google Play project (user, 14-Nov-2026): the plans, decisions, mockups (v4 + admin-v2) and next steps live in the PRIVATE repo davan-scraper, folder `homeclass-play/` - read its `STATUS.md` + `DECISIONS.md` FIRST in every Home Class session (attach davan-scraper), update them at the end. Two versions always: direct NGP (1.x, auto-update) + Google Play GPV (2.x, one Launch button). Free = any 5 tables + 1 child; Paid by signed online pass. Admin app is a SEPARATE app.**
Kids screen = `homeclass-kid.html` (a change needs NO new APK - the app downloads it), parent app = `homeclass.html`, shared `homeclass-core.js`,
data DB3 `homeclass/<familyKey>`. Every change: entry in `CHANGELOG-homeclass.md` + bump KID_VER / PAR_VER AND the same number in
`homeclass-ver.json` (kid / par, + a short `news` line for the family - every open app shows it and updates itself within a minute);
a homeclass-core.js change also bumps `?v=` on its <script> tag in both pages. APK builds also raise kidApk / parApk there. Java changes: new APK version
(source + keystore in davan-scraper widgets/homeclass), HomeClass.apk + HomeClass-64.apk + HomeClass-32.apk (build.sh makes all three, from h33) + homeclass-version.json (apkVersion + ?v= on apkUrl / apk64Url / apk32Url) - it installs itself.
No login by design (the user: "no login, I want it open"). English only for now; Kannada / Hindi later.
**Home Class for other families (user, 08-Nov-2026): one app (roles Parent / Child / Shared phone with PIN / TV), admin page for the user (all families -> tap a family: children, class timeline, devices, sound, problems with one-tap fixes, live, log). Work in DB2 for now (DB6 later). Every mockup and build carries the small "feel-good" details (buddy, streaks, notes to parents...) and must match the approved mockup exactly; before saying done, test every screen (phone + TV 960x540) so no bug reaches the family.**
**MAIN RULE (user, 09-Nov-2026): Home Class is a VOICE app - hearing the child by voice is the core. Every change keeps or improves voice recognition; taps / typing are only backups. Later items: ROADMAP-homeclass.md "Later".**
**WhatsApp invite is ALWAYS current (user, 16-Nov-2026: "it should happen auto, never not updated"): HC Admin → Releases builds it live from homeclass-guide.json ({guide}), the release news in homeclass-ver.json ({news}) and the version files. Every Home Class build that changes what a family sees or does updates homeclass-guide.json IN THE SAME COMMIT, without being asked - never leave it for the user to notice.**
**⏹ Stop on every voice (user, 17-Nov-2026 - rule): whenever Home Class speaks a summary / voice note (parent or child screen, on open, on 🔄, on a tap) a ⏹ Stop button shows and stays until the voice really ends.**
**After every Home Class build (user, 08-Nov-2026): end the reply with the version line - kids screen vNN · core vNN · app hNN · parent vNN - and say per point what is fixed / not fixed.**
**A Home Class problem is reported ("check the log", "no sound", "not recognising", "stuck"): FIRST read the phones' log, the phone list and the saved recordings from DB3
yourself (HOMECLASS.md "A problem is reported - DO THIS FIRST": tools hc-log.sh / hc-rec.sh / hc-test.py in davan-scraper widgets/homeclass/tools) - never say you cannot
read the log, never ask for a screenshot first, never ask for the family key (get it with the DB3 peek Action). Test fixes on the real recordings, then publish.

## Google Home = ONE package in every app (user, 01-Nov-2026 - rule)
"It's all one package - once we add something, add it everywhere, all the time." The 🏠 Google Home voice (Google Cast to a speaker on the
home Wi-Fi) lives in the staff widget (HomeCast.java + HomeActivity, davan-scraper widgets/staff) AND Gujjar Home Class (Cast.java +
the kids 🔊 Speaker page + parent ⚙️ → Devices → 🔊). Every new Google Home option or fix (speed, volume, modes, TV words, warm-up,
re-find by name, error handling ...) goes into BOTH in the same session, same names and same values (Slower 0.85 / Normal 1 /
Faster 1.2 / Fastest 1.4; Auto / Always Google Home / Phone only). Staff widget still to get: class-style warm-up + volume (from Home Class h7).

## On / Off buttons: green when On, yellow when Off (user, 13-Nov-2026 - rule for every build)
Every on/off switch button in any app: the WHOLE button is green when On (staff app: `background:#1E7B3A;border-color:#1E7B3A;color:#fff;font-weight:800;` with a "✅ " before the label, the existing pattern) and the normal yellow button when Off. One pattern everywhere - copy the existing `b(lab, fn, on)` helpers.

## ⏹ Stop / ▶ Hear again on every voice note (user, 2-Jan-2027 - rule)
"Every voice note should have stop, once stop, hear again": in every app and widget a voice shows ⏹ Stop while it speaks and ▶ Hear again after it. Widgets and Davan: `NoteV.tie` / `NoteV.small` (NOTES-staff-student-apps.md, 2-Jan).

## Every build is for staff too (user, 2-Jan-2027 - rule)
"Make it rule: when we build we will think for staff also and build for them also, from here on." Every new student page or feature gets its staff side in the SAME session: what would a teacher, the Principal, the office or the hostel
want to see or do here (not only a copy of the student page). Student side = Davan (student-web), staff side = Davan Staff (staff-web). Shared pages are ONE file used by both (example: page/lib.js). Mockups show both sides. If a page has nothing for staff, say so and why.
**STRICT, he had to say it again the same evening ("my rule is clear, what we do we do it for both apps, why are you skipping it"):** this covers EVERY change, also small ones (a button, a box in Settings, a logo tap, a fix), not only new pages.
A screenshot or request about one app means BOTH: Davan (widgets/student-web) and Davan Staff (widgets/staff-web) are built, tested and published in the same turn. Before saying "done", check the same screen in the other app
(Davan: Settings = `settings`; Davan Staff: Settings = `setts` in page/real.js) and end the reply with both version numbers.

## The name "Davan" in every voice (user, 2-Jan-2027 - rule)
Every new voice, sound or video in any session says "Davan" like the sample he approved: davan-scraper `widgets/human-voice/davan-name.mp3`. In Kannada voice text write ದವನ್, never ದಾವನ್ ("dhaavan"). Details: "Every recorded voice" in davan-scraper CLAUDE.md. Old recordings and the parent call text: change only when he asks.

## One topic a day, with a 1 minute video (user, 2-Jan-2027)
Order: Library (2-Jan), share market, classes, attendance, then the rest. Each topic: the page for students and staff, then a 1 minute Kannada video only about it (ElevenLabs friend voice with laughs and expressions, Davan branding "new app", made like the New Year
video: davan-scraper widgets/student-web/launch/video/README.md).

## Two chats at the same time (2-Jan-2027, two chats both built "Davan 43")
`git fetch origin main` before choosing a version number AND again just before pushing. If main has moved, join both works, take the NEXT number, build and test again. Never push over the other chat's APK or version file.

## My Kit marks (user, 24-Dec-2026)
Code between `KIT:<model> start` / `end` comments belongs to the user's kit. Keep the marks, put new code of that model inside them, and in the
same session run `python3 kit/build.py` in davan-scraper (see its CLAUDE.md).

## My Business laptop layout = 3 across, ALWAYS (user, 27-Dec-2026 - HARD rule, said twice)
From 1000 px wide EVERY page, tab and new list in business.html stands 3 across (phone = 1 column). A new page is not done until it is checked at 1366 px;
`node tools/test_business.js` checks it and must say ALL PASS - add the new page to that check in the same change.
