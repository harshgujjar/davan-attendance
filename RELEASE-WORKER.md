# Nightly widget release timer (Cloudflare) - one-time setup

GitHub's own timer started the nightly widget release hours late, or not at all (6-Oct-2026). A small Cloudflare Worker,
**davan-release**, now starts it at **9:15 pm IST**, with a backup at 9:45 pm. The release job still obeys your stop switch
(staff app → Global Switches → ⬆ Widget updates) and releases only once a night. The worker also makes **🚀 Release now**
go out within a few minutes.

It is separate from the class-alert worker (fcm-push), which stays as it is. Both run on the free Cloudflare plan.

Total time: about 10 minutes, once. It works from the phone browser.

## Part A - the GitHub key (lets the worker start the release job)

1. Open **github.com** and log in → tap your photo (top right) → **Settings**.
2. At the bottom of the menu: **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
3. Fill in:
   - **Token name:** `davan-release`
   - **Expiration:** the longest it offers (if it is 1 year, note the date - the timer stops when the key expires).
   - **Repository access:** *Only select repositories* → `harshgujjar/davan-attendance`.
   - **Permissions → Repository permissions → Actions:** *Read and write*. Leave everything else as it is.
4. **Generate token** → copy the key (starts with `github_pat_`). Keep it only for step B3 - never paste it in a chat.

## Part B - the Cloudflare worker

1. Open **dash.cloudflare.com** → **Workers & Pages** → **Create** → **Create Worker** (Hello World) →
   name it exactly **`davan-release`** → **Deploy**.
2. **Edit code** → select all and delete → paste the worker code → **Deploy**.
   The code: staff app → Global Switches → ⬆ Widget updates → **📋 Copy worker code**
   (or the file `tools/cloudflare-release-worker.js` in this repository).
3. Back to the worker → **Settings** → **Variables and Secrets** → **Add**:
   - Type **Secret**, Name **`GH_TOKEN`**, Value = the key from part A → **Deploy** (or Save).
4. **Settings** → **Trigger Events** (or Triggers) → **Add** → **Cron Triggers**:
   - `45 15 * * *` → Add  (= 9:15 pm IST; Cloudflare times are UTC)
   - `15 16 * * *` → Add  (= 9:45 pm IST backup; it does nothing if 9:15 already released)

## Check

Staff app → Global Switches → ⬆ Widget updates: the line under the buttons must say
**✅ Cloudflare release timer is on**. If it says "not set up yet", the worker name or its address is different
(it must be `https://davan-release.harshgujjar.workers.dev`), or the key is missing (step B3).

## How it works

- 9:15 pm: the worker asks GitHub to start `.github/workflows/release-widgets.yml` in **auto** mode.
- The job reads the stop switch (DB2 `davan_pub/release_ctl`): Stop tonight / Stop until resume → nothing is released.
- Otherwise it makes the newest test build public (one whole number up, e.g. w226 → w227) and writes `release-state.json`.
  A second start the same night (9:45 pm backup, GitHub's late timer) does nothing.
- 🚀 Release now in the staff app saves the request and calls the worker; the job releases only when that button was pressed.

## Weekly log and "connected" check (07-Oct-2026)

- Staff app → **Faculty Class Alerts** → **☁ Nightly release**: shows ✅ *Cloudflare worker connected*, when the 9:15 pm timer started
  the job each night (on time / minutes late), the result, and who got each release. The job writes `release-log.json` on every start
  by the worker or by hand and on every release; entries before the last **Sunday 11:49 pm IST** are dropped (one week, then fresh).
- To also test the GitHub key from the card, paste the current worker code once more (📋 Copy worker code → Edit code → Deploy).
  Opening `https://davan-release.harshgujjar.workers.dev/` then shows `"gh":true,"ghMsg":"GitHub key works"`.

## Widget log requests (07-Oct-2026, worker v3)

`GET /?log=<widget code>` starts `.github/workflows/log-request.yml`, which writes the code into `log-req.json` on main. Student widget
w185+ reads that file every 15 minutes and uploads its log at once. The apps' 📥 Get log buttons call it. Paste the current worker code
once (📋 Copy worker code → Edit code → Deploy); `https://davan-release.harshgujjar.workers.dev/` then shows `"ver":3`.

## Automatic deploy from GitHub (07-Oct-2026)

Claude cannot reach Cloudflare from its sessions, so GitHub deploys the worker: `.github/workflows/deploy-worker.yml` runs whenever
`tools/cloudflare-release-worker.js` changes on main (or by hand: Actions -> Deploy Cloudflare worker -> Run workflow). Settings
(name, the two timers) are in `tools/cloudflare/davan-release.wrangler.toml`. The GH_TOKEN secret stays in Cloudflare.

One-time setup (phone works):
1. **Cloudflare**: dash.cloudflare.com -> top-right profile -> **My Profile** -> **API Tokens** -> **Create Token** -> template
   **Edit Cloudflare Workers** -> Account Resources: your account -> Zone Resources: All zones (or leave) -> **Continue** ->
   **Create Token** -> copy it (shown once). Never paste it in a chat.
2. **GitHub**: github.com/harshgujjar/davan-attendance -> **Settings** -> **Secrets and variables** -> **Actions** ->
   **New repository secret** -> Name `CLOUDFLARE_API_TOKEN`, Secret = the key -> **Add secret**.
3. Actions -> **Deploy Cloudflare worker** -> **Run workflow**. The last step must say "worker v6 is live (4 timers)" - the deploy also adds the scraper timers from the toml (no code pasting).

## College scraper timer (11-Oct-2026, worker v4)

GitHub's own timer started the scraper hours late (Sat 10-Oct: the 1 pm run never started). The worker now also starts
`harshgujjar/davan-scraper` → `scrape.yml` (input `timed=yes`) at **1:00 pm, 1:45 pm, 5:30 pm and 6:15 pm IST, Monday-Saturday**.
app.py (v104) decides the rest: a slot that already ran is skipped, a holiday / off Saturday only saves the day attendance once.

One-time steps (phone works):
1. **Same GitHub key, one more repository**: github.com → photo → Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → **davan-release** → Repository access → also tick **davan-scraper** → Actions stays *Read and write* → **Update**.
   (No new key: the GH_TOKEN in Cloudflare stays as it is.)
2. **New code + one more timer** (only if the automatic deploy is not set up): Cloudflare → davan-release → Edit code → paste
   `tools/cloudflare-release-worker.js` → Deploy; Settings → Trigger events → Add Cron Trigger `0,15,30,45 7,8,12 * * MON-SAT`.
   (It fires every 15 min 12:30-6:45 pm IST; the worker starts the scraper only at the four times above.)
3. Check: `https://davan-release.harshgujjar.workers.dev/` shows `"ver":4,"scr":true`; the staff app's 🕷 Scraper page says
   ✅ Cloudflare timer on.

## v5 (11-Oct-2026): the PUC attendance scrape too

puc.html's Scraper used to run only while a browser tab was open. Now `harshgujjar/davan-scraper` → `puc-scrape.yml`
(`puc_scrape.py`, input `timed=yes`) is started by this worker at the PUC slots **10:34 am, 1:00, 3:18, 5:34 pm IST** and again
30 min later (backup), Monday-Saturday. The job skips a slot that was already scraped and PUC holidays / exams / Sundays; an open
puc.html tab (v5.231) leaves the timed scrapes to the cloud while the cloud works (puc_sp_config/cloud_last).

One-time steps (phone works):
1. **PUC portal login as GitHub secrets**: github.com/harshgujjar/davan-scraper → Settings → Secrets and variables → Actions →
   New repository secret: `PUC_PORTAL_USER` = the email used on the PUC app's Scraper login, `PUC_PORTAL_PASS` = its password.
2. **New code + one more timer** (only if the automatic deploy is not set up): Cloudflare → davan-release → Edit code → paste
   `tools/cloudflare-release-worker.js` → Deploy; Settings → Trigger events → Add Cron Trigger
   `0,4,18,30,34,48 5,7,8,9,10,12 * * MON-SAT` (type it EXACTLY like this - the worker recognises the PUC timer by this text).
3. Check: the worker URL shows `"ver":5`; then davan-scraper → Actions → **PUC scrape** → Run workflow (timed empty) once - it must
   end green with "N classes, N students".

## v6 (12-Oct-2026): the scraper timers were never added

The user's Cloudflare "Cron events" log (12-Oct) showed only `45 15 * * *` and `15 16 * * *` (the nightly release) - the college
and PUC scraper timers were missing, so nothing started the 1 pm scrape. v6 recognises its timers by their minute list (not by the
text MON-SAT), so the days can be typed or stored either way. Steps (phone works):
1. Cloudflare → Workers & Pages → davan-release → Edit code → select all → paste `tools/cloudflare-release-worker.js` → Deploy.
2. Settings → Trigger events → **Add** → Cron Trigger: `0,15,30,45 7,8,12 * * MON-SAT` → Add (college: 1:00 / 1:45 / 5:30 / 6:15 pm IST).
3. **Add** again → Cron Trigger: `0,4,18,30,34,48 5,7,8,9,10,12 * * MON-SAT` → Add (PUC: 10:34 am, 1:00, 3:18, 5:34 pm + backups).
4. Settings → Trigger events must list 4 timers. The worker URL shows `"ver":6`. Next college day the Cron events log shows the
   `0,15,30,45 ...` timer at 07:30 UTC and davan-scraper → Actions shows "Scrape (run once)" started at 1:00 pm.

## 🖥️ PC Doctor (worker v18, 04-Nov-2026)
The /lab routes need ONE more worker secret: **DB5_SA** = the whole davan-lab service-account JSON (the same text as the davan-scraper secret DB5_SA).
Either Cloudflare -> davan-release -> Settings -> Variables and Secrets -> Add -> Secret, name `DB5_SA`, paste the JSON -> Deploy;
or add a repository secret `DB5_SA` here (davan-attendance -> Settings -> Secrets -> Actions) and run "Deploy Cloudflare worker" - it copies it.
`https://davan-release.harshgujjar.workers.dev/` then shows `"ver":18 ... "lab":true`.

## Rates job every 15 minutes (worker v20, 11-Dec-2026)
GitHub ran davan-student-news `fetch-news.yml` only 3-5 times a day, so IBJA / live gold rates reached the apps hours late. The worker's
`5,20,35,50 * * * *` timer now starts it every 15 min, 9:30 am - 10 pm IST, Mon-Sat (`?news=1` starts it by hand). The GitHub key
(GH_TOKEN) must include **davan-student-news** with Actions: read and write (GitHub -> Settings -> Developer settings -> Fine-grained
tokens -> the worker's key -> Edit -> Repository access -> add davan-student-news -> Update). Not required: since 11-Dec-2026 fetch-news.yml starts its own next run every 15 min (GITHUB_TOKEN), so the worker timer is only a backup and a 403 sends no alert.
