/**
 * Davan widget release timer - Cloudflare Worker "davan-release" (user, 06-Oct-2026: "set up the Cloudflare worker for the 9:15 pm release").
 * GitHub's own timer started the nightly release hours late or not at all, so this worker starts it on time.
 *
 * What it does
 *  - Every night at 9:15 pm IST (cron 45 15 * * *) and again at 9:45 pm (15 16 * * *, a backup) it starts the GitHub job
 *    .github/workflows/release-widgets.yml in "auto" mode. The job itself decides: it obeys the Super Admin's stop switch
 *    (staff app -> Global Switches -> Widget updates) and releases only ONCE a night, so the backup does nothing extra.
 *  - The staff app's "Release now" button calls this worker's address; it starts the same job in "auto" mode, which releases
 *    only if Release now was really pressed (davan_pub/release_ctl nowReq). Nobody else can force a release through it.
 *
 *  - v4 (user, 11-Oct-2026: "scraper did not run on time - build both fixes, use the same key"): GitHub's timer also started the
 *    college scraper hours late (Sat 10-Oct: the 1 pm run never started). The worker now also starts the PRIVATE repo's job
 *    harshgujjar/davan-scraper .github/workflows/scrape.yml (input timed=yes) at 1:00 pm, 1:45 pm (backup), 5:30 pm and 6:15 pm
 *    (backup) IST, Monday-Saturday. app.py decides the rest (holiday / off Saturday = light run, a slot that already ran is skipped).
 *    The same GH_TOKEN is used: on GitHub its repository access must include davan-scraper too (Actions: read and write).
 *  - v8 (15-Oct-2026): the marks button also takes "Mid Term" (PUC app v5.239).
 *  - v9 (user, 15-Oct-2026: "push notifications to the Super Admin only, laptop from Cloudflare, mobile from the app"): POST /sa = one
 *    Super Admin event (staff login, release, scrape done, job FAILED, sync done, widget check). It is saved to DB2 davan_pub/sa_ev
 *    (+ davan_pub/sa_ev_at = its time; the Super Admin's staff widget reads them) and pushed (via fcm-push) to the laptops in
 *    davan_pub/sa_push (staff app -> ☁️ Cloud alerts -> "This laptop"). Cloud jobs must send {repo, run} = their own running GitHub run,
 *    which is checked with GH_TOKEN, so nobody else can post job alerts. 9:30 pm IST (cron 0,15 16 = 9:30 usage + 9:45 backup release):
 *    DB2 usage of the day as one alert; events older than 30 days are deleted. A timer that cannot start a job sends a red alert.
 *  - v36 (10-Dec-2026): a scrape that GitHub answers with 5xx (e.g. 504 at 1:01 pm) is retried twice, 20 s apart, after checking the run was not created anyway.
 *  - v35 (07-Dec-2026): PUC scrape only 1:00 pm + 5:34 pm IST; college + PUC backup times start a run only when the main run failed (saves Actions minutes).
 *  - v34 (02-Dec-2026): GET /lab/wall (desktop logo through the worker), ?meshnames=1 + POST /lab/meshdel (remote-screen names sync / remove old duplicates).
 *  - v33 (02-Dec-2026): every PC Doctor alert names the PC (title) + a PC line (lab, IP, user, IST) + what it means / what to do (labAlertPc, LAB_ALERT_HELP, lab/cfg/alertHelp).
 *  - v32 (01-Dec-2026): POST /lab/diag - the PCDoctor-Check.bat report (text + screenshot) straight to DB5 lab/diag/<hwid> (B8 cannot reach GitHub).
 *  - v28 (07-Nov-2026): secret printPw (the office printer login, Console Settings) + POST /lab/pcsecret so PC Doctor PCs fill it in by themselves.
 *  - v27 (07-Nov-2026): PC Doctor pushes carry the exact place (🩺 Fixes of that PC / the PC page) - a tap on the push opens it; kind cm<id> = an approved command finished.
 *  - v26 (07-Nov-2026): 🩺 PC Doctor Fixes - pushes of kind fx<id> / pb<id> (a fix done / a problem reported) go to the 🔔 switch lab_fix, never held back by
 *    the 6-hour gap (each fix / problem has its own kind); lab/cfg autoLoop = true -> a push every alert gap listing the problems that still wait.
 *  - v25 (05-Nov-2026): GET /lab/raw?p=lab-version.json | src/<file> - PC Doctor files through the worker for PCs that cannot reach raw.githubusercontent.com (the loader's 3rd road).
 *  - v24 (05-Nov-2026): POST /lab/cmd, /lab/cmdres, /lab/purge - the Super Admin laptop's tray sends clean / how-much / delete-old-history to lab PCs (laptop key + salap checked).
 *  - v23 (05-Nov-2026): PC identity - the placeholder BIOS UUIDs of cheap boards never count, and different MAC + different disks = a different PC (two identical lab PCs were merged).
 *  - v22 (04-Nov-2026): PC Doctor Console has its OWN password (POST /lab/tok {pw}, /lab/setpw) - opening it never logs in to the staff app.
 *  - v21 (04-Nov-2026): PC Doctor hourly MeshCentral check tries https then http (302 = alive) and saves the error text (no false "offline" alert).
 *  - v23 (14-Nov-2026): the Student help alert link carries &urn=<URN> so a tap opens that student's chat.
 *  - v22 (11-Nov-2026): shelpAlert also stamps delA (delivered ✓✓ on the student's message).
 *  - v21 (10-Nov-2026): POST /sa kind 'shelp' = ☁️ alert when a student writes in the 🆘 Help chat (shelpAlert; one per student per 10 min).
 *  - v18 (04-Nov-2026): 🖥️ Davan PC Doctor - POST /lab/tok, /lab/pc, /lab/alert, /lab/ai + the hourly lab check (secret DB5_SA).
 *  - v14 (23-Oct-2026): POST /ai also answers widgets for ONE task (fb_reply), checked by the widget code.
 *  - v13 (23-Oct-2026): Sunday 🤖 coach notes for Placement learners with Ready 70+ (coachRun -> DB4 learn/coach).
 *  - v11 (23-Oct-2026): POST /ai - AI for the staff app (Workers AI binding AI; Gemini / a 2nd account later), daily limits in DB2.
 *  - v7 (13-Oct-2026): GET /?marks=<exam>&cls=<classes> starts the PUC marks scrape in the cloud (puc-marks.yml) - the PUC app's button.
 *  - v6 (12-Oct-2026, the user's Cloudflare log showed only the two release timers ran): timers are recognised by their minute list,
 *    not by the text "MON-SAT" (the dashboard may store the days as 2-7). Paste this code AND add the two scraper timers (RELEASE-WORKER.md).
 *  - v5 (user, 11-Oct-2026: "puc html also runs a scraper - handle that in auto mode"): the PUC attendance scrape no longer needs
 *    an open puc.html tab. The worker starts davan-scraper .github/workflows/puc-scrape.yml (timed=yes) at the PUC slots
 *    1:00 and 5:34 pm IST (v35; was also 10:34 / 3:18) and again 30 min later only if that run failed (backup), Monday-Saturday (own cron, PUC_CRON). puc_scrape.py
 *    decides the rest (PUC holiday / exam / Sunday = nothing, a slot that was already scraped is skipped).
 *
 * One-time setup (Cloudflare dashboard, works on the phone) - see RELEASE-WORKER.md in the repo for the steps with pictures-free detail:
 *  1. Workers & Pages -> Create -> Worker -> name it  davan-release  -> Deploy -> Edit code -> paste this file -> Deploy.
 *  2. Settings -> Variables and Secrets -> Add -> type Secret, name GH_TOKEN, value = the GitHub key (Actions: read and write,
 *     only the davan-attendance repository).
 *  3. Settings -> Trigger events -> Add -> Cron triggers:  45 15 * * *   and   15 16 * * *   (Cloudflare times are UTC).
 *  4. Open https://davan-release.<your-subdomain>.workers.dev/ - it must say "ok: key set".
 */
const REPO = 'harshgujjar/davan-attendance';
const WORKFLOW = 'release-widgets.yml';
const SCR_REPO = 'harshgujjar/davan-scraper';
const SCR_WORKFLOW = 'scrape.yml';
const SCR_TIMES = ['07:30', '08:15', '12:00', '12:45'];   // UTC = 1:00 pm, 1:45 pm, 5:30 pm, 6:15 pm IST (the cron fires every 15 min 07-12 UTC)
const SCR_CRON = '0,15,30,45 7,8,12 * * MON-SAT';
// v5: PUC slots 10:34 / 13:00 / 15:18 / 17:34 IST + 30 min backups, in UTC
// v35 (user, 07-Dec-2026: "PUC 2 times only, 1:00 and 5:34" - free Actions minutes): PUC runs at 1:00 pm and 5:34 pm IST only (the 1:00 run
// catches up the morning). The cron text stays the same (no timer change in Cloudflare); the other minutes do nothing.
const PUC_WORKFLOW = 'puc-scrape.yml';
const PUC_TIMES = ['07:30', '08:00', '12:04', '12:34'];
// v35: a backup time starts the job ONLY when the main run of that slot did not succeed (failed, cancelled or never started) - one free GitHub
// read; before, every backup started a run that just said "already done" and still cost a billed minute. backup UTC -> main UTC
const BACKUP_OF = { [SCR_WORKFLOW]: { '08:15': '07:30', '12:45': '12:00' }, [PUC_WORKFLOW]: { '08:00': '07:30', '12:34': '12:04' } };
async function backupNeeded(env, wf, mainHm, d) {
  try {
    const since = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +mainHm.slice(0, 2), +mainHm.slice(3)) - 120000).toISOString().slice(0, 19) + 'Z';
    const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/' + wf + '/runs?per_page=10&created=%3E%3D' + since, { headers: GH_HDR(env) });
    if (!r.ok) return true;   // cannot check -> start (safe side)
    const runs = ((await r.json()).workflow_runs || []);
    return !runs.some(x => x.status !== 'completed' || x.conclusion === 'success');
  } catch (e) { return true; }
}
async function timedScrape(env, ctx, wf, hm, d, label) {
  const main = (BACKUP_OF[wf] || {})[hm];
  if (main && !(await backupNeeded(env, wf, main, d))) { console.log(label + ' backup ' + hm + ' skipped: the main run is fine'); return; }
  await startOrAlert(startScrape(env, 'Cloudflare timer ' + hm + ' UTC' + (main ? ' (backup - main run failed)' : ''), wf), label);
}
const PUC_CRON = '0,4,18,30,34,48 5,7,8,9,10,12 * * MON-SAT';
const GH_HDR = env => ({ 'Authorization': 'Bearer ' + env.GH_TOKEN, 'Accept': 'application/vnd.github+json', 'User-Agent': 'davan-release-worker',
  'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' });

async function startPlacement(env) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/learn-usage.yml/dispatches', {
    method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main' }),
  });
  return { ok: r.status === 204, msg: r.status === 204 ? 'learn-usage.yml started' : 'GitHub said ' + r.status };
}
// v10 (user, 21-Oct-2026): starts davan-scraper ig-posts.yml (Instagram numbers + the Super Admin's commands). The job is cheap and its own
// concurrency group queues double starts; this also refuses a second start within 45 s.
let _igLast = 0;
async function startIg(env) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (Date.now() - _igLast < 45000) return { ok: true, msg: 'already started a moment ago' };
  _igLast = Date.now();
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/ig-posts.yml/dispatches', { method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main' }) });
  return { ok: r.status === 204, msg: r.status === 204 ? 'ig-posts.yml started' : 'GitHub said ' + r.status };
}
// v36 (user, 11-Dec-2026: the Rates page's "live" gold rate stayed at 9:14 am and IBJA's 5 pm rate reached the app at 11:14 pm - GitHub ran
// davan-student-news fetch-news.yml only 3-5 times a day although it is set to every 10 minutes): the worker starts it every 15 minutes,
// 9:30 am - 10:00 pm IST, Mon-Sat (04:00-16:30 UTC), so a new IBJA rate (and the 🥇 phone notification of My Money m9) is at most ~20 min late.
// GH_TOKEN must have Actions read + write on davan-student-news; if GitHub refuses, one Super Admin alert a day says what to do.
const NEWS_REPO = 'harshgujjar/davan-student-news';
let _newsLast = 0, _newsAlertDay = '';
async function startNews(env) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (Date.now() - _newsLast < 120000) return { ok: true, msg: 'already started a moment ago' };
  _newsLast = Date.now();
  const r = await fetch('https://api.github.com/repos/' + NEWS_REPO + '/actions/workflows/fetch-news.yml/dispatches', { method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main' }) });
  return { ok: r.status === 204, code: r.status, msg: r.status === 204 ? 'fetch-news.yml started' : 'GitHub said ' + r.status + (r.status === 404 || r.status === 403 ? ' - the GitHub key (GH_TOKEN) needs davan-student-news with Actions: read and write' : '') };
}
async function newsTimer(env, d) {
  const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
  if (d.getUTCDay() === 0 || mins < 240 || mins > 990) return { ok: true, msg: 'outside 9:30 am - 10 pm IST Mon-Sat' };
  const r = await startNews(env), day = new Date().toISOString().slice(0, 10);
  // 403/404 = the key has no davan-student-news: fine, the job chains its own runs (fetch-news.yml, 11-Dec-2026) - this timer is only a backup
  if (!r.ok && r.code !== 403 && r.code !== 404 && _newsAlertDay !== day) { _newsAlertDay = day; await saEvent({ kind: 'fail', color: 'red', title: '❌ The gold / IBJA rates job did not start', body: r.msg, by: 'Cloudflare timer' }); }
  return r;
}
// v35 (user, 11-Dec-2026: "check mail now" in My Money): start davan-scraper money.yml once the Gmail scripts have sent the new mails.
// Same pattern as Instagram: refuses a second start within 45 s; the job's concurrency group queues a double start.
let _moneyLast = 0, _moneyFin = 0;
// v40: fin = a Dhan order reached a final status - it has its own 45 s guard, so a fill seconds after the "new order" start still
// starts a run (the job's concurrency group queues it after the running one, which may have read the book before the fill).
// v41 (user, 17-Dec-2026: "how lower this" - money.yml was ~18 runs a day, ~1,100 GitHub minutes a month, mostly 2-5 starts within a few minutes
// from the two phones, both Gmail scripts and price alerts): how = 'fin' (Dhan fill / reject), 'now' (📬 Check mail now found mails, a new Dhan
// order), 'timer' (the worker's own times) start at once; a plain start (soft) runs at once only when no money run started in the last 10 min -
// otherwise it is remembered (DB5 worker/money_kick) and the 15-min timer starts ONE run for all of them (moneyPending). Any start is skipped
// while a run is still waiting in the queue (it reads everything new). GitHub not reachable = start as before.
const MONEY_GAP = 20 * 60000;   // 24-Dec: fewer GitHub minutes - one run for all that arrives in 15-30 min
async function moneyRuns(env) {
  try { const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/money.yml/runs?per_page=3', { headers: GH_HDR(env) });
    return r.ok ? ((await r.json()).workflow_runs || []) : null; } catch (e) { return null; }
}
async function startMoney(env, how) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  const fin = how === 'fin';
  if (Date.now() - (fin ? _moneyFin : _moneyLast) < 45000) return { ok: true, msg: 'already started a moment ago' };
  const runs = await moneyRuns(env);
  if (runs && runs.some(x => /queued|pending|waiting|requested/.test(x.status))) return { ok: true, msg: 'a money run is already waiting - it reads this too' };
  const age = runs && runs[0] ? Date.now() - Date.parse(runs[0].created_at) : 1e12;
  if (!how && age < MONEY_GAP) {
    try { await db5(env, 'PUT', 'worker/money_kick', { at: Date.now() }); } catch (e) { console.log('money kick save', e && e.message); return startMoney(env, 'now'); }
    return { ok: true, msg: 'a money run started ' + Math.round(age / 60000) + ' min ago - this one runs within 15 min', later: true };
  }
  if (fin) _moneyFin = Date.now(); else _moneyLast = Date.now();
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/money.yml/dispatches', { method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main' }) });
  return { ok: r.status === 204, msg: r.status === 204 ? 'money.yml started' : 'GitHub said ' + r.status };
}
// v41: the 15-min timer - one run for the starts remembered above (none when a run started after the last of them)
async function moneyPending(env) {
  const k = await db5(env, 'GET', 'worker/money_kick').catch(() => null);
  if (!k || !k.at) return;
  const runs = await moneyRuns(env); if (!runs) return;
  if (runs[0] && Date.parse(runs[0].created_at) > k.at + 20000) { await db5(env, 'DELETE', 'worker/money_kick').catch(() => {}); return; }
  if (runs[0] && Date.now() - Date.parse(runs[0].created_at) < 5 * 60000) return;   // let a fresh run finish; next timer
  const r = await startMoney(env, 'timer'); if (r.ok) await db5(env, 'DELETE', 'worker/money_kick').catch(() => {});
}
// v41 (user, 17-Dec-2026: GitHub minutes): GET /peek5?paths=a,b?shallow&filter=x|y&maxc=n - the same read-only DB5 print as davan-scraper's
// "DB5 peek" Action (tools/db5_peek.py), free and at once, for Claude. Key: header x-peek-key, checked against its SHA-256 (the key itself
// is only in the private repo davan-scraper, tools/peek.key). Never writes; ".settings/rules" via @rules.
const PEEK_HASH = 'ddeefcc53a2dda0e53fd9795564b2e7fed5c154be77c823be077a41a9f5df59f';
async function peek5(env, u, key) {
  if (!key || (await sha256(key)) !== PEEK_HASH) return { status: 403, text: 'no' };
  const flt = String(u.searchParams.get('filter') || '').toLowerCase().split('|').filter(Boolean), maxc = +u.searchParams.get('maxc') || 20000;
  let names = {}; try { const p = await db5(env, 'GET', 'lab/pcs') || {}; for (const h in p) names[h] = (p[h] || {}).name || (p[h] || {}).win || ''; } catch (e) {}
  const out = [];
  for (const raw of String(u.searchParams.get('paths') || 'lab/now').split(',').map(x => x.trim()).filter(Boolean)) {
    try {
      if (raw === '@rules') { const r = await fetch(DB5 + '/.settings/rules.json?access_token=' + (await db5Tok(env))); out.push('=== rules ===\n' + await r.text()); continue; }
      const sh = raw.endsWith('?shallow'), path = raw.replace('?shallow', '');
      const v = await db5(env, 'GET', path, undefined, sh ? 'shallow=true' : '');
      out.push('=== ' + path + (sh ? ' (shallow)' : '') + ' ===');
      if (flt.length && v && typeof v === 'object') {
        for (const k of Object.keys(v)) { const s = JSON.stringify(v[k]);
          if (flt.some(f => (k + ' ' + (names[k] || '') + ' ' + s).toLowerCase().includes(f))) out.push(k + (names[k] ? ' (' + names[k] + ')' : '') + ' => ' + s.slice(0, 6000)); }
      } else out.push(JSON.stringify(v, null, 1));
    } catch (e) { out.push('=== ' + raw + ' === ERROR ' + (e.message || e)); }
  }
  return { status: 200, text: out.join('\n').slice(0, maxc) };
}
// v16 (user, 31-Oct-2026: "new post is on Instagram but not showing"): GitHub ran the hourly ig-posts.yml only ~3 times a day, so a new post
// waited up to 7 h. The worker's own timer IG_CRON now starts it every hour, 5:35 am - 11:35 pm IST (00:05-18:05 UTC); GitHub's own
// schedule stays as a backup (the job's concurrency group queues a double start). A failed start alerts the Super Admin once a day only.
const IG_CRON = '5,20,35,50 * * * *';   // v36: every 15 min (the hourly jobs below still run only at :05 UTC; :20/:35/:50 only start the rates job)
const IG_CRON_OLD = '5 * * * *';   // v20: every hour, 24 h (the free plan allows only 5 timers per ACCOUNT) - Instagram still only 00-18 UTC, below
let _igAlertDay = '';
async function igTimer(env) {
  const r = await startIg(env), day = new Date().toISOString().slice(0, 10);
  if (!r.ok && _igAlertDay !== day) { _igAlertDay = day; await saEvent({ kind: 'fail', color: 'red', title: '❌ The hourly Instagram job did not start', body: r.msg, by: 'Cloudflare timer' }); }
  return r;
}
// v30 (user, 26-Nov-2026: "put alerts in the Super Admin when this is crossing"): ☁️ alert when this month's GitHub Actions minutes of the PRIVATE
// repos near the free 2,000. No billing token needed: it adds up the run times (each run rounded up to a minute) of this month - about 5-10 % off,
// so the levels are 65 / 85 / 100 %. Once a day (19:30 IST), each level once per month, resets itself. Settings (optional, DB2 davan_pub/actions_cap/cfg):
// {limit: 2000, repos: ["owner/name", ...], on: false}. State: davan_pub/actions_cap/st {m, min, lvl, day}. Costs <= 14 GitHub calls a day.
async function actionsCapCheck(env) {
  if (!env.GH_TOKEN) return;
  const now = new Date(), mon = now.toISOString().slice(0, 7), day = now.toISOString().slice(0, 10);
  const st = (await db2('GET', 'davan_pub/actions_cap/st')) || {};
  if (st.day === day) return;
  const cfg = (await db2('GET', 'davan_pub/actions_cap/cfg')) || {};
  if (cfg.on === false) return;
  const limit = Number(cfg.limit) > 0 ? Number(cfg.limit) : 2000, repos = Array.isArray(cfg.repos) && cfg.repos.length ? cfg.repos : [SCR_REPO];
  let min = 0;
  for (const repo of repos) for (let p = 1; p <= 14; p++) {
    const r = await fetch('https://api.github.com/repos/' + repo + '/actions/runs?per_page=100&page=' + p + '&created=>=' + mon + '-01', { headers: GH_HDR(env) });
    if (!r.ok) return;   // try again next hour
    const rs = (await r.json()).workflow_runs || [];
    for (const x of rs) { const t = Date.parse(x.updated_at) - Date.parse(x.run_started_at || x.created_at); if (t > 0) min += Math.max(1, Math.ceil(t / 60000)); }
    if (rs.length < 100) break;
  }
  const pct = Math.round(min * 100 / limit), lvl = pct >= 100 ? 100 : pct >= 85 ? 85 : pct >= 65 ? 65 : 0;
  const prev = st.m === mon ? Number(st.lvl) || 0 : 0;
  if (lvl > prev) {
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)), reset = next.getUTCDate() + ' ' + next.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
    await saEvent({ kind: 'fail', color: lvl >= 85 ? 'red' : 'amber', by: 'Cloudflare timer', link: 'https://github.com/settings/billing',
      title: (lvl >= 100 ? '❌ GitHub Actions free minutes used up' : '⚠️ GitHub Actions minutes ' + pct + '% used'),
      body: 'About ' + min + ' of ' + limit + ' free minutes used this month (' + pct + '%) - an estimate from the run times. Resets on ' + reset + '. ' +
        (lvl >= 100 ? 'Scheduled jobs may now skip or fail until then, unless a budget is set at github.com/settings/billing/budgets.' : 'Slow a schedule or set a small budget before it runs out.') });
  }
  await db2('PUT', 'davan_pub/actions_cap/st', { m: mon, min, pct, lvl: Math.max(lvl, prev), day, at: Date.now() });
}
// v31 (user, 28-Nov-2026: "PC Doctor daily - run only when I want"): the staff app's PC Doctor page button starts davan-scraper lab-daily.yml (no timer any more).
let _labDailyLast = 0, _meshNamesLast = 0;
// v34 (user, 02-Dec-2026: the remote-screen list showed old Windows names): davan-scraper mesh-names.yml renames every MeshCentral device to its
// PC Doctor name and lists old duplicates (lab/meshdup). ?meshnames=1 = sync (anyone may start it - it only renames, max once a minute);
// POST /lab/meshdel {token (Super Admin), ids} = remove those old entries (the job removes only ids that are still offline duplicates).
async function startMeshNames(env, op, ids) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (op === 'sync' && Date.now() - _meshNamesLast < 60000) return { ok: true, msg: 'already started a moment ago' };
  if (op === 'sync') _meshNamesLast = Date.now();
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/mesh-names.yml/dispatches', { method: 'POST', headers: GH_HDR(env),
    body: JSON.stringify({ ref: 'main', inputs: { op, ids: (ids || []).join(',') } }) });
  return { ok: r.status === 204, msg: r.status === 204 ? 'mesh-names.yml started (' + op + ')' : 'GitHub said ' + r.status };
}
async function labMeshDel(env, b) {
  if ((await labSaAuth(env, b)) !== 'sa') return { ok: false, msg: 'Only the Super Admin can remove remote devices.' };
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(x => String(x).replace(/[^A-Za-z0-9@$\/_-]/g, '')).filter(Boolean).slice(0, 60);
  if (!ids.length) return { ok: false, msg: 'Nothing chosen.' };
  return startMeshNames(env, 'remove', ids);
}
async function startLabDaily(env) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (Date.now() - _labDailyLast < 45000) return { ok: true, msg: 'already started a moment ago' };
  _labDailyLast = Date.now();
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/lab-daily.yml/dispatches', { method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main' }) });
  return { ok: r.status === 204, msg: r.status === 204 ? 'lab-daily.yml started' : 'GitHub said ' + r.status };
}
// v36 (10-Dec-2026: PUC scrape "did not start, GitHub said 504" at 1:01 pm): a GitHub 5xx / network error is GitHub's own hiccup, so wait,
// check whether the run was created anyway (a 504 often still starts it) and try again - up to 3 tries; the red alert only if all fail.
async function startScrape(env, why, wf) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  const w = wf || SCR_WORKFLOW, t0 = new Date(Date.now() - 60000).toISOString().slice(0, 19) + 'Z', errs = [];
  for (let i = 0; i < 3; i++) {
    if (i) {
      await new Promise(ok => setTimeout(ok, 20000));
      try {
        const c = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/' + w + '/runs?per_page=5&created=%3E%3D' + t0, { headers: GH_HDR(env) });
        if (c.ok && ((await c.json()).workflow_runs || []).length) return { ok: true, msg: w + ' started (' + why + ', after GitHub said ' + errs.join(', ') + ')' };
      } catch (e) {}
    }
    let st = 0;
    try {
      const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/' + w + '/dispatches', {
        method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main', inputs: { timed: 'yes' } }),
      });
      st = r.status;
    } catch (e) { st = 'network error'; }
    if (st === 204) return { ok: true, msg: w + ' started (' + why + (i ? ', try ' + (i + 1) : '') + ')' };
    errs.push(st);
    if (typeof st === 'number' && st < 500) break;   // 401 / 403 / 404 / 422: a real problem, trying again will not help
  }
  const last = errs[errs.length - 1];
  return { ok: false, msg: 'GitHub said ' + errs.join(', ') + (errs.length > 1 ? ' (' + errs.length + ' tries)' : '') + (last === 404 ? ' (the key cannot see davan-scraper)' : '')
    + (typeof last !== 'number' || last >= 500 ? ' - GitHub was down; the backup 30 min later starts it if it is back' : '') };
}

// v7 (user, 13-Oct-2026: "PUC marks: not daily - by hand when I want, from the app"): GET /?marks=IA%20-%201&cls=2PUC-COM-A,1PUC-COM-B
// starts davan-scraper puc-marks.yml (puc_marks_scrape.py). Only the 6 exam names and the 8 class labels are accepted; the job saves
// to the PUC database and writes its progress to puc_marks_cloud/<AY>/<exam>, which the PUC app shows.
const MARKS_EXAMS = ['IA - 1', 'IA - 2', 'IA - 3', 'IA - 4', 'IA - 5', 'Mid Term', 'ALL'];   // v8: + Mid Term
const MARKS_CLASSES = ['2PUC-SCI-A', '2PUC-COM-A', '2PUC-COM-B', '2PUC-COM-C', '1PUC-SCI-A', '1PUC-COM-A', '1PUC-COM-B', '1PUC-COM-C'];
async function startMarks(env, exam, cls) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (MARKS_EXAMS.indexOf(exam) < 0) return { ok: false, msg: 'unknown exam' };
  const list = String(cls || '').split(',').map(x => x.trim()).filter(x => MARKS_CLASSES.indexOf(x) >= 0);
  const r = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/puc-marks.yml/dispatches', {
    method: 'POST', headers: GH_HDR(env), body: JSON.stringify({ ref: 'main', inputs: { exam, classes: list.join(',') } }),
  });
  return { ok: r.status === 204, msg: r.status === 204 ? 'cloud marks scrape started: ' + exam + ' · ' + (list.length ? list.join(', ') : 'all classes') : 'GitHub said ' + r.status };
}

async function startRelease(env, why) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  const r = await fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/' + WORKFLOW + '/dispatches', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + env.GH_TOKEN, 'Accept': 'application/vnd.github+json', 'User-Agent': 'davan-release-worker',
      'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: 'main', inputs: { mode: 'auto', why: why } }),
  });
  return { ok: r.status === 204, msg: r.status === 204 ? 'release job started (' + why + ')' : 'GitHub said ' + r.status + ': ' + (await r.text()).slice(0, 200) };
}

// 07-Oct-2026 (user: "upload the widget log immediately when asked"): GET /?log=<code> starts log-request.yml, which puts the code in
// log-req.json; the student widget reads that file every 15 minutes (GitHub, no Firebase cost) and uploads its log.
async function logRequest(env, code) {
  if (!env.GH_TOKEN) return { ok: false, msg: 'GH_TOKEN secret is not set' };
  if (!/^[A-Z0-9-]{4,12}$/.test(code)) return { ok: false, msg: 'not a widget code' };
  const r = await fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/log-request.yml/dispatches', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + env.GH_TOKEN, 'Accept': 'application/vnd.github+json', 'User-Agent': 'davan-release-worker',
      'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: 'main', inputs: { code } }),
  });
  return { ok: r.status === 204, msg: r.status === 204 ? 'log request sent for ' + code : 'GitHub said ' + r.status + ': ' + (await r.text()).slice(0, 200) };
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type' };

// ── v9: Super Admin alerts ───────────────────────────────────────────────────────────────────────────────────────────────
const DB2 = 'https://davan-student-portal-default-rtdb.asia-southeast1.firebasedatabase.app';
const DB2_KEY = 'AIzaSyBnWSfjilDwri7dBpONF2GwgXDJnc1W--w';   // the apps' public web key (anonymous sign-in, like the release job)
const PUSH_URL = 'https://fcm-push.harshgujjar.workers.dev';
const SA_COLORS = ['green', 'red', 'blue', 'purple', 'amber'];
const ROLE_LABEL = { fulltime: 'Full-Time Faculty', visiting: 'Visiting Faculty', vp: 'Vice Principal', principal: 'Principal', manager: 'Manager',
  admin: 'Admin', warden: 'Hostel Warden', hostel_head: 'Hostel Head', office: 'Office' };
let _tok = '', _tokExp = 0;
async function db2Tok() {
  if (_tok && Date.now() < _tokExp) return _tok;
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + DB2_KEY, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
  const j = await r.json(); _tok = j.idToken || ''; _tokExp = Date.now() + 50 * 60000; return _tok;
}
async function db2(method, path, body, q) {
  const t = await db2Tok();
  const r = await fetch(DB2 + '/' + path + '.json?auth=' + t + (q ? '&' + q : ''), { method, headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body) });
  return r.ok ? r.json() : null;
}
const clip = (x, n) => String(x == null ? '' : x).slice(0, n);
const stampIST = ms => new Date(ms).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true }).replace(',', ' ·').replace(/\s?(am|pm)$/i, m => ' ' + m.trim().toLowerCase());
const istDate = ms => new Date(ms + 5.5 * 3600000).toISOString().slice(0, 10);

/** Saves one event to DB2 (the phone app reads it) and pushes it to the Super Admin's laptops. */
async function saEvent(ev) {
  const at = Date.now(), color = SA_COLORS.indexOf(ev.color) >= 0 ? ev.color : 'green';
  const e = { at, kind: clip(ev.kind || 'job', 20), color, title: clip(ev.title, 120), body: clip(ev.body, ev.kind === 'wupd_hr' ? 1500 : 500), by: clip(ev.by, 60), link: clip(ev.link, 200), who: clip(ev.who, 60) };
  if (ev.mode) e.mode = clip(ev.mode, 10); if (ev.say) e.say = clip(ev.say, 900);   // v20: wupd_hr - On / Quiet + the spoken text
  const key = 'e' + at + String(Math.floor(Math.random() * 90) + 10);
  await db2('PUT', 'davan_pub/sa_ev/' + key, e);
  await db2('PUT', 'davan_pub/sa_ev_at', at);
  const subs = (await db2('GET', 'davan_pub/sa_push')) || {};
  const list = e.mode === 'quiet' ? [] : Object.entries(subs).filter(([, s]) => s && s.endpoint && s.keys);   // v20: Quiet = no push
  const res = { ok: true, key, subs: list.length, sent: 0, failed: 0 };
  if (list.length) try {
    const r = await fetch(PUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      title: e.title, body: (e.body ? e.body + '\n' : '') + stampIST(at) + (e.by ? ' · ' + e.by : ''),
      subscriptions: list.map(([, s]) => ({ endpoint: s.endpoint, keys: s.keys })), tag: 'sa-' + color + '-' + key }) });
    const j = await r.json().catch(() => ({}));
    res.sent = j.sent || 0; res.failed = j.failed || 0;
    // a laptop whose browser dropped the subscription (404 / 410) is removed; other failures are kept for the next alert
    const fs = j.failedSids || [], er = j.errors || [];
    for (let i = 0; i < fs.length; i++) if (/Push failed (404|410)/.test(er[i] || '')) {
      const hit = list.find(([, s]) => s.endpoint === fs[i]); if (hit) await db2('DELETE', 'davan_pub/sa_push/' + hit[0]);
    }
  } catch (x) { res.pushErr = String(x.message || x); }
  return res;
}
/** POST /sa from the staff app (login, test) or a cloud job (must name its own running GitHub run). */
async function saIncoming(env, b) {
  b = b || {};
  if (b.kind === 'login') {
    const name = clip(b.name, 60).trim(); if (!name) return { ok: false, msg: 'no name' };
    return saEvent({ kind: 'login', color: 'blue', who: name, title: '🔑 ' + name + ' logged in', body: (ROLE_LABEL[b.role] || clip(b.role, 30)) + (b.how ? ' · ' + clip(b.how, 40) : ''), by: 'staff app' });
  }
  if (b.kind === 'wupd') return wupdCant(b);   // v18: student "My phone can't update"
  if (b.kind === 'shelp') return shelpAlert(b);   // v21: a student wrote in the 🆘 Help chat
  if (b.kind === 'test') return saEvent({ kind: 'test', color: b.color, title: '🧪 Test alert (' + (SA_COLORS.indexOf(b.color) >= 0 ? b.color : 'green') + ')',
    body: 'Super Admin alerts work on this device.', by: 'staff app' });
  const repo = [REPO, SCR_REPO].indexOf(b.repo) >= 0 ? b.repo : '', run = String(b.run || '').replace(/\D/g, '');
  if (!repo || !run || !env.GH_TOKEN) return { ok: false, msg: 'a job alert needs repo + run' };
  const r = await fetch('https://api.github.com/repos/' + repo + '/actions/runs/' + run, { headers: GH_HDR(env) });
  if (r.status !== 200) return { ok: false, msg: 'run not found (' + r.status + ')' };
  const g = await r.json(), age = Date.now() - Date.parse(g.created_at || 0), upd = Date.now() - Date.parse(g.updated_at || 0);
  if (!(age < 12 * 3600000 && (g.status !== 'completed' || upd < 15 * 60000))) return { ok: false, msg: 'run is not running' };
  return saEvent({ kind: b.kind || 'job', color: b.color || (b.ok === false ? 'red' : 'green'), title: b.title || (g.name + (b.ok === false ? ' FAILED' : ' done')),
    body: b.body, by: b.by || 'cloud',
    // v1914 (user, 19-Oct: "it should take us to the right place, not just a web page"): a job may name a staff-app page (?go=<panel>)
    link: /^https:\/\/harshgujjar\.github\.io\/davan-attendance\//.test(String(b.link || '')) ? b.link : g.html_url });
}
/** 9:30 pm IST: the day's DB2 download (staff app meter numbers) as one alert; old events deleted. */
async function saUsage() {
  const now = Date.now(), d = istDate(now);
  const t = (await db2('GET', 'davan_pub/meter_t/' + d)) || {}, cfg = (await db2('GET', 'davan_pub/meter_cfg')) || {};
  const budget = +cfg.budgetMB || 300, parts = Object.entries(t).filter(([, v]) => typeof v === 'number').sort((a, b) => b[1] - a[1]);
  const mb = parts.reduce((n, [, v]) => n + v, 0) / 1e6, pct = Math.round(mb / budget * 100);
  await saEvent({ kind: 'usage', color: pct > 100 ? 'red' : pct >= 80 ? 'amber' : 'green', title: '📊 DB2 today: ' + mb.toFixed(0) + ' MB of ' + budget + ' MB (' + pct + '%)',
    body: parts.slice(0, 4).map(([a, v]) => a + ' ' + (v / 1e6).toFixed(0) + ' MB').join(' · ') || 'no numbers yet', by: 'Cloudflare 9:30 pm' });
  const old = await db2('GET', 'davan_pub/sa_ev', undefined, 'orderBy=%22%24key%22&endAt=%22e' + (now - 30 * 86400000) + '%22');
  if (old && Object.keys(old).length) { const z = {}; for (const k of Object.keys(old)) z[k] = null; await db2('PATCH', 'davan_pub/sa_ev', z); }
}

/* v18 (user, 03-Nov-2026: "6:05 alert - don't depend on GitHub, use Cloudflare"): the daily 📲 widget update alert, made here.
   Reads DB2 student_widget_report / student_widget_active / staff_widget_report / wupd (the steps the student app and widgets write) and the
   public version jsons; writes davan_pub/wupd_idx/<URN> {code, model, v, at} (the student app finds a student's widget even on a new browser)
   and davan_pub/wupd_sum/<IST date> (the report page's daily numbers); deletes wupd entries untouched for 60 days. One alert, nothing new = none. */
const RAW = 'https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/';
function dueBuild(pub) {   // newest public build out for more than 24 h (a phone gets one night to update by itself)
  let best = 0;
  for (const [b, t] of Object.entries((pub && pub.times) || {})) {
    const at = Date.parse(String(t).replace(/(\d+) (\w+) (\d+), (.*)/, '$2 $1 $3 $4') + ' GMT+0530');
    if (at && Date.now() - at > 864e5 && +b > best) best = +b;
  }
  return best;
}
function wName(pub, b) { const n = (pub && pub.names) || {}; const ks = Object.keys(n).map(Number).filter(k => k <= b); return ks.length ? 'w' + n[Math.max(...ks)] : 'build ' + b; }
async function wupdDaily() {
  const now = Date.now(), cut7 = now - 7 * 864e5, today = istDate(now);
  const get = f => fetch(RAW + f + '?t=' + now).then(r => r.ok ? r.json() : null).catch(() => null);
  const [sp, tp, srep, sact, trep, wl] = await Promise.all([get('student-widget-version.json'), get('davan-widget-version.json'),
    db2('GET', 'davan_pub/student_widget_report'), db2('GET', 'davan_pub/student_widget_active'), db2('GET', 'davan_pub/staff_widget_report'), db2('GET', 'davan_pub/wupd')]);
  // 1. index URN -> newest widget
  const idx = {};
  for (const [code, a] of Object.entries(sact || {})) {
    const r = (srep || {})[code]; if (!a || !a.urn || !r) continue;
    const at = Math.max(+r.ts || 0, +r.workerLastRunAt || 0), k = String(a.urn).toUpperCase().replace(/[.#$\[\]\/]/g, '_');
    if (!idx[k] || idx[k].at < at) idx[k] = { code, model: clip(r.model, 30), v: +r.apkVersion || 0, at, name: clip(a.name, 40), cls: clip(a.class, 30) };
  }
  if (Object.keys(idx).length) await db2('PUT', 'davan_pub/wupd_idx', idx);
  // 2. who is behind
  const sd = dueBuild(sp), td = dueBuild(tp);
  const stuOld = Object.values(idx).filter(x => x.at >= cut7 && sd && x.v < sd);
  const staffOld = Object.values(trep || {}).filter(r => r && r.linked && String(r.name || '').trim() && (+r.at || 0) >= cut7 && td && (+r.v || 0) < td);
  // 3. what students did today (steps written by the student app / widget)
  const c = { saw: 0, upd: 0, dl: 0, ok: 0, cant: 0, dir: 0, later: 0 }, cant = [], dir = [], z = {};
  for (const [k, w] of Object.entries(wl || {})) {
    if (!w) continue; const s = w.s || {};
    for (const e of Object.keys(c)) if (s[e] && istDate(s[e]) === today) c[e]++;
    if (s.cant && istDate(s.cant) === today) cant.push(w.name || k);
    if (s.dir && istDate(s.dir) === today) dir.push(w.name || k);
    if ((+w.last || 0) < now - 60 * 864e5 && !(w.w && Object.values(w.w).some(t => t > now - 60 * 864e5))) z[k] = null;   // clean-up
  }
  if (Object.keys(z).length) await db2('PATCH', 'davan_pub/wupd', z);
  await db2('PUT', 'davan_pub/wupd_sum/' + today, { at: now, stuOld: stuOld.length, staffOld: staffOld.length, ...c });
  if (!stuOld.length && !staffOld.length && !c.saw && !c.ok) return;
  const st = staffOld.sort((a, b) => a.v - b.v).map(r => '• ' + clip(r.name, 30) + ' - ' + wName(tp, +r.v) + ((r.perm || []).includes('install') ? ' (install permission OFF)' : '') + (r.upd && r.upd.res && r.upd.res !== 'ok' ? ' · Android: ' + clip(r.upd.res, 40) : '')).join('\n');   // v19: w363 reports Android's answer
  await saEvent({ kind: 'widgets', color: c.cant || dir.length ? 'red' : 'amber',
    title: '📲 Widgets today: ' + c.ok + ' updated · ' + stuOld.length + ' student + ' + staffOld.length + ' staff still old',
    body: 'Students: saw ' + c.saw + ' · tapped Update ' + c.upd + ' · downloaded ' + c.dl + ' · updated ' + c.ok + ' · later ' + c.later
      + (cant.length ? '\n🆘 Can\'t update: ' + cant.slice(0, 8).join(', ') : '') + (dir.length ? '\n🏢 To meet the Director: ' + dir.slice(0, 8).join(', ') : '')
      + (st ? '\nStaff not updated:\n' + st : '') + '\nDetails: staff app → 📲 Widget update report.',
    by: 'Cloudflare 6:05 pm', link: 'https://harshgujjar.github.io/davan-attendance/index.html?go=wupd' });
}
/** POST /sa {kind: 'shelp', urn} from the student app's Help chat - one alert per student per 10 minutes, only for a fresh student message. */
async function shelpAlert(b) {
  const urn = clip(b.urn, 20).toUpperCase().replace(/[^A-Z0-9_]/g, ''); if (!urn) return { ok: false, msg: 'no urn' };
  const m = await db2('GET', 'davan_pub/shelp/' + urn); if (!m || m.lastW !== 's' || Date.now() - (+m.last || 0) > 5 * 60000) return { ok: false, msg: 'no fresh message' };
  if (m.alertAt && Date.now() - m.alertAt < 10 * 60000) { await db2('PATCH', 'davan_pub/shelp/' + urn, { delA: Date.now() }); return { ok: true, msg: 'already told' }; }   // v22: the Super Admin was told a moment ago = delivered (✓✓)
  await db2('PATCH', 'davan_pub/shelp/' + urn, { alertAt: Date.now(), delA: Date.now() });
  return saEvent({ kind: 'widgets', color: 'blue', who: clip(m.name, 60), title: '💬 ' + clip(m.name || urn, 60) + ' wrote in Student help',
    body: clip(m.cls, 30) + ' · ' + urn + (m.model ? ' · ' + clip(m.model, 30) : '') + '\n"' + clip(m.lastT, 120) + '"',
    by: 'student app', link: 'https://harshgujjar.github.io/davan-attendance/index.html?go=shelp&urn=' + encodeURIComponent(urn) });
}

/** POST /sa {kind: 'wupd'} from the student app's "My phone can't update" - one alert per student per day. */
async function wupdCant(b) {
  const urn = clip(b.urn, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!urn) return { ok: false, msg: 'no urn' };
  const w = await db2('GET', 'davan_pub/wupd/' + urn); if (!w || !w.s || !w.s.cant || Date.now() - w.s.cant > 10 * 60000) return { ok: false, msg: 'no fresh step' };
  if (w.alertDay === istDate(Date.now())) return { ok: true, msg: 'already told today' };
  await db2('PATCH', 'davan_pub/wupd/' + urn, { alertDay: istDate(Date.now()) });
  return saEvent({ kind: 'widgets', color: 'red', who: clip(w.name, 60), title: '🆘 ' + clip(w.name || urn, 60) + ' can\'t update the widget',
    body: clip(w.cls, 30) + ' · ' + urn + ' · build ' + (+w.v || '?') + (w.model ? ' · ' + clip(w.model, 30) : '') + (w.cantWhy ? '\n"' + clip(w.cantWhy, 120) + '"' : '') + '\nAsked to meet the Director.',
    by: 'student app', link: 'https://harshgujjar.github.io/davan-attendance/index.html?go=wupd' });
}

/* v20 (user, 04-Nov-2026: "one notification only for the Super Admin - which student / staff updated the widget in this new process, and today's
   numbers, one line each, with a voice note; every hour, 24 hours; switches On / Quiet / Off"): runs on IG_CRON, every hour at :05 UTC (= :35 IST).
   Compares the widget reports with the last snapshot (davan_pub/wupd_snap) - who moved to a newer build, who installed a widget for the first time -
   keeps today's counts (davan_pub/wupd_day/<IST date>) and sends ONE ☁️ alert kind wupd_hr with the summary + a spoken text (say / sayKn).
   davan_pub/wupd_cfg.alert: on (default) = notification + voice (night 9 pm - 7 am: no voice, ▶ in the widget), quiet = only the widget's
   messages box with ▶, off = nothing sent (counts still kept). Nobody updated in the hour = no alert. */
async function wupdHourly() {
  const now = Date.now(), today = istDate(now);
  const get = f => fetch(RAW + f + '?t=' + now).then(r => r.ok ? r.json() : null).catch(() => null);
  const [sp, tp, srep, sact, trep, wl, snap, cfg, day, use] = await Promise.all([get('student-widget-version.json'), get('davan-widget-version.json'),
    db2('GET', 'davan_pub/student_widget_report'), db2('GET', 'davan_pub/student_widget_active'), db2('GET', 'davan_pub/staff_widget_report'),
    db2('GET', 'davan_pub/wupd'), db2('GET', 'davan_pub/wupd_snap'), db2('GET', 'davan_pub/wupd_cfg'), db2('GET', 'davan_pub/wupd_day/' + today), db2('GET', 'davan_pub/usage/' + today, undefined, 'shallow=true')]);
  if (!srep || !trep) return;
  const cut7 = now - 7 * 864e5, pv = sp ? +sp.apkVersion : 0, tv = tp ? +tp.apkVersion : 0;
  const nowS = {}, nowT = {}, ups = [], d = Object.assign({ stu: 0, stf: 0, inst: 0 }, day || {});
  const urnOf = code => { const a = (sact || {})[code]; return a && a.urn ? String(a.urn).toUpperCase() : ''; };
  for (const [code, r] of Object.entries(srep)) { if (!r || !urnOf(code)) continue; const v = +r.apkVersion || 0; nowS[code] = v;
    const was = snap && snap.s ? snap.s[code] : undefined, a = sact[code];
    if (snap && was === undefined && v) { ups.push({ n: a.name || urnOf(code), c: String(a.class || '').replace('Davan-', '').replace(/-Sem(\d)-Sec(\w)/, ' $1 sem $2'), to: v, inst: 1 }); d.inst++; }
    else if (snap && was && v > was) { const w = (wl || {})[urnOf(code)] || {}, st = w.s || {}, via = st.upd > now - 3 * 3600e3 ? 'via the update card' : st.dl > now - 3 * 864e5 ? 'via Download' : 'by itself';
      ups.push({ n: a.name || urnOf(code), c: String(a.class || '').replace('Davan-', '').replace(/-Sem(\d)-Sec(\w)/, ' $1 sem $2'), from: was, to: v, via }); d.stu++; } }
  for (const [code, r] of Object.entries(trep)) { if (!r || !r.linked || !String(r.name || '').trim()) continue; const v = +r.v || 0; nowT[code] = v;
    const was = snap && snap.t ? snap.t[code] : undefined;
    if (snap && was && v > was) { ups.push({ n: String(r.name).trim(), c: 'Staff', from: was, to: v, via: r.upd && r.upd.res === 'tap' ? 'with a tap' : 'by itself', staff: 1 }); d.stf++; } }
  await db2('PUT', 'davan_pub/wupd_snap', { at: now, s: nowS, t: nowT });
  // v21 (user, 06-Nov-2026: "block the widget also till they update - students too"): the student widgets' built-in block (minApkVersion,
  // every build since w109 shows "UPDATE NEEDED") follows the switch: 🔴 hard = public build, 🤖 auto = newest public build out for softDays,
  // else 133 (the old floor). Written with _w (DB2 rule). Never above the public build.
  try { const BASE = 133, mode0 = (cfg && cfg.mode) || 'off'; let floor = BASE;
    if (mode0 === 'hard') floor = pv;
    else if (mode0 === 'auto') for (const [b, t] of Object.entries((sp && sp.times) || {})) { const at = Date.parse(String(t).replace(/(\d+) (\w+) (\d+), (.*)/, '$2 $1 $3 $4') + ' GMT+0530');
      if (at && now - at > (+cfg.softDays || 2) * 864e5 && +b > floor && +b <= pv) floor = +b; }
    const cur = await db2('GET', 'davan_pub/student_widget_latest');
    await db2('PUT', 'davan_pub/wupd_minblock', { v: floor, mode: mode0, at: now });
    if (cur && +cur.minApkVersion !== floor && pv) await db2('PATCH', 'davan_pub/student_widget_latest', { minApkVersion: floor, _w: Math.max(now, (+cur._w || 0) + 1), minBy: 'Cloudflare v21 (' + mode0 + ')' });
  } catch (e) { console.log('min block', e && e.message); }
  // v21: a staff widget that was given the "UPDATE THIS WIDGET" data and is now updated gets its real data back (fac_real -> fac)
  try { const stub = await db2('GET', 'davan_pub/staff_pub/fac_stub'), floorT = +((await db2('GET', 'davan_pub/staff_widget_min/webFloor')) || 362);
    for (const [k, name] of Object.entries(stub || {})) { const nm = String(name).toLowerCase().replace(/[^a-z]/g, '');
      const ok = Object.values(trep).some(r => r && String(r.name || '').toLowerCase().replace(/[^a-z]/g, '') === nm && (+r.v || 0) >= floorT);
      if (!ok) continue; const real = await db2('GET', 'davan_pub/staff_pub/fac_real/' + k); if (!real) continue;
      await db2('PATCH', 'davan_pub/staff_pub', { ['fac/' + k]: real, ['fac_stub/' + k]: null, ver: now }); }
  } catch (e) { console.log('staff unstub', e && e.message); }
  await db2('PUT', 'davan_pub/wupd_day/' + today, d);
  if (!snap || !ups.length) return;
  const mode = (cfg && cfg.alert) || 'on'; if (mode === 'off') return;
  const actS = Object.entries(srep).filter(([code, r]) => r && urnOf(code) && Math.max(+r.ts || 0, +r.workerLastRunAt || 0) >= cut7);
  const oldS = actS.filter(([, r]) => (+r.apkVersion || 0) < pv), oldT = Object.values(trep).filter(r => r && r.linked && String(r.name || '').trim() && (+r.at || 0) >= cut7 && (+r.v || 0) < tv);
  const dlS = oldS.filter(([, r]) => r.upd && r.upd.ready).length, dlT = oldT.filter(r => r.upd && r.upd.ready).length;
  const withW = new Set(actS.map(([code]) => urnOf(code))), noW = Object.keys(use || {}).filter(u => !withW.has(String(u).toUpperCase())).length;
  let cant = 0, dir = 0; for (const w of Object.values(wl || {})) { const st = (w && w.s) || {}; if (st.ok) continue; if (st.cant) cant++; if (st.dir) dir++; }
  const W = (pub, b) => wName(pub, b), when = ms => new Date(ms).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).replace(/\s?(am|pm)$/i, m => ' ' + m.trim().toLowerCase());
  const left = ms => { const x = Math.max(0, ms - now), dd = Math.floor(x / 864e5), h = Math.floor(x % 864e5 / 3600e3); return (dd ? dd + ' day' + (dd > 1 ? 's' : '') + ' ' : '') + h + ' h left'; };
  const relAt = sp && sp.times && sp.times[pv] ? Date.parse(String(sp.times[pv]).replace(/(\d+) (\w+) (\d+), (.*)/, '$2 $1 $3 $4') + ' GMT+0530') : 0;
  const lockS = cfg && cfg.mode === 'auto' && relAt ? relAt + (+cfg.softDays || 2) * 864e5 : 0, lockN = cfg && cfg.getMode === 'req' ? +cfg.getBy || 0 : 0;
  const lines = ups.slice(0, 5).map(u => (u.inst ? '🆕 ' : '✅ ') + u.n + ' · ' + u.c + ' · ' + (u.inst ? 'new widget installed (' + W(sp, u.to) + ')' : W(u.staff ? tp : sp, u.from) + ' → ' + W(u.staff ? tp : sp, u.to) + ' · ' + u.via));
  if (ups.length > 5) lines.push('+ ' + (ups.length - 5) + ' more');
  const hr = new Date(now + 5.5 * 3600e3), h1 = hr.getUTCHours(), fmtH = h => ((h % 12) || 12) + (h < 12 ? ' am' : ' pm');
  const body = lines.join('\n') + '\n── Summary today ──'
    + '\n🔄 Updated today: ' + d.stu + ' student' + (d.stu === 1 ? '' : 's') + ' · ' + d.stf + ' staff'
    + '\n🆕 New installs today: ' + d.inst + ' student' + (d.inst === 1 ? '' : 's')
    + '\n⬇ Downloaded, not installed yet: ' + dlS + ' student' + (dlS === 1 ? '' : 's') + ' · ' + dlT + ' staff'
    + '\n⏳ Still on an old widget: ' + oldS.length + ' student' + (oldS.length === 1 ? '' : 's') + ' · ' + oldT.length + ' staff'
    + '\n📲 No widget yet (opened the app today): ' + noW + ' student' + (noW === 1 ? '' : 's')
    + '\n🆘 Can\'t update: ' + cant + ' · 🏢 To meet the Director: ' + dir
    + (lockS > now ? '\n⏰ Student lock: ' + when(lockS) + ' (' + left(lockS) + ')' : '')
    + (lockN > now ? '\n⏰ No-widget lock: ' + when(lockN) + ' (' + left(lockN) + ')' : '');
  const nm = ups.slice(0, 3).map(u => u.n.split(' ').slice(0, 2).join(' ').toLowerCase().replace(/\b\w/g, x => x.toUpperCase()));
  const say = (ups.length === 1 ? 'One widget' : ups.length + ' widgets') + ' updated in the last hour: ' + nm.join(', ') + (ups.length > 3 ? ' and ' + (ups.length - 3) + ' more' : '') + '. '
    + 'Summary for today: ' + d.stu + ' students and ' + d.stf + ' staff updated. ' + d.inst + ' new widget installs. '
    + dlS + ' students and ' + dlT + ' staff have downloaded but not installed yet. ' + oldS.length + ' students and ' + oldT.length + ' staff are still on an old widget. '
    + noW + ' students have no widget yet. ' + (cant === 1 ? 'One student cannot update' : cant + ' students cannot update') + ', ' + (dir ? dir + ' to meet the Director.' : 'nobody to meet the Director.')
    + (lockS > now ? ' The student lock is on ' + when(lockS).replace(/^(\w+), \d+ \w+, /, '$1 at ') + '.' : '') + (lockN > now ? ' The no-widget lock is on ' + when(lockN).replace(/^(\w+), \d+ \w+, /, '$1 at ') + '.' : '');
  await saEvent({ kind: 'wupd_hr', color: 'green', title: '📲 ' + (ups.length === 1 ? '1 widget' : ups.length + ' widgets') + ' updated in the last hour (' + fmtH((h1 + 23) % 24) + ' – ' + fmtH(h1) + ')',
    body, by: 'Cloudflare hourly', link: 'https://harshgujjar.github.io/davan-attendance/index.html?go=wupd', mode, say });
}
/** A timer that could not start its job tells the Super Admin at once. */
async function startOrAlert(p, what) {
  const r = await p;
  if (!r.ok) await saEvent({ kind: 'fail', color: 'red', title: '❌ ' + what + ' did not start', body: r.msg, by: 'Cloudflare timer' });
  return r;
}


// ── v11 (user, 23-Oct-2026: "go AI - when the day's AI is used up we stop for that day; later more accounts, maybe Gemini") ─────────
// POST /ai {token, task, prompt, system?, max?}  ->  {ok, text, provider, left, msg}
// - Who: a logged-in staff member of the staff app (Firebase email/password ID token of davan-attendance-2026, checked here with
//   Google's public keys). Students / widgets come later (their own check).
// - Providers in order (PROVIDERS): 'cf' = this account's Workers AI (binding AI, free daily allowance), 'gemini' = Google Gemini
//   (secret GEMINI_KEY, only when set), 'cf2' = a second Cloudflare account over its REST API (secrets CF2_ACCOUNT + CF2_TOKEN, only
//   when set). A provider that fails with a limit / quota answer is marked "out" for the rest of the IST day and the next one is tried.
//   When all are out: "AI is resting - back tomorrow".
// - Limits + meter: DB2 davan_pub/ai_cfg {on (default true), max (calls a day, default 300), perUser (default 60)};
//   davan_pub/ai_use/<IST date> {n, out:{provider:true}, u:{uid:n}, p:{provider:n}}. 2 tiny DB2 reads + 1 write per call.
// v12 (23-Oct-2026: Cloudflare retired llama-3.1-8b-instruct on 30-May-2026): models tried in order; DB2 davan_pub/ai_cfg.model (set on the
// staff app's AI page) goes first, so a future retirement needs no new deploy.
const AI_MODELS = ['@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.1-8b-instruct-fast'];
const AI_MODEL = AI_MODELS[1];   // the 2nd Cloudflare account / REST path
const STAFF_PROJECT = 'davan-attendance-2026';
let _jwk = null, _jwkAt = 0;
const b64u = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((x.length + 3) % 4)), ch => ch.charCodeAt(0));
async function staffFromToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(p[0]))), body = JSON.parse(new TextDecoder().decode(b64u(p[1])));
  if (!_jwk || Date.now() - _jwkAt > 6 * 3600000) {
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); _jwk = (await r.json()).keys || []; _jwkAt = Date.now(); }
  const k = _jwk.find(x => x.kid === head.kid); if (!k) return null;
  const key = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  const now = Date.now() / 1000;
  if (!ok || body.aud !== STAFF_PROJECT || body.iss !== 'https://securetoken.google.com/' + STAFF_PROJECT || body.exp < now || !body.sub) return null;
  if ((body.firebase || {}).sign_in_provider !== 'password') return null;   // staff logins only (never an anonymous token)
  return { uid: body.sub, email: body.email || '' };
}
function aiProviders(env) {
  const l = [];
  if (env.AI) l.push('cf');
  if (env.GEMINI_KEY) l.push('gemini');
  if (env.CF2_ACCOUNT && env.CF2_TOKEN) l.push('cf2');
  return l;
}
const isLimit = (status, txt) => status === 429 || /quota|limit|exceed|neuron|allocation|exhaust|RESOURCE_EXHAUSTED/i.test(String(txt || ''));
const aiText = r => { if (!r) return ''; if (typeof r.response === 'string') return r.response;
  const c = r.choices && r.choices[0] && r.choices[0].message; if (c && typeof c.content === 'string') return c.content;
  return r.result ? aiText(r.result) : ''; };
async function aiCall(env, prov, messages, max, cfgModel) {
  if (prov === 'cf') {
    const errs = [], list = [cfgModel, ...AI_MODELS].filter((m, i, a) => m && a.indexOf(m) === i);
    for (const model of list) {
      try { const r = await env.AI.run(model, { messages, max_tokens: model.includes('glm') ? max + 1200 : max });   // glm thinks first - room for the answer
        const t = String(aiText(r) || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); if (t) return { text: t, model }; errs.push(model + ': empty answer');
      } catch (e) { const m = String(e.message || e); if (isLimit(0, m) && !/deprecat/i.test(m)) return { err: m, limit: true }; errs.push(model + ': ' + m.slice(0, 120)); }
    }
    return { err: errs.join(' / ') };
  }
  if (prov === 'cf2') {
    const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + env.CF2_ACCOUNT + '/ai/run/' + AI_MODEL, { method: 'POST',
      headers: { Authorization: 'Bearer ' + env.CF2_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ messages, max_tokens: max }) });
    const t = await r.text(); if (!r.ok) return { err: 'cf2 ' + r.status + ' ' + t.slice(0, 200), limit: isLimit(r.status, t) };
    try { return { text: String(JSON.parse(t).result.response || '').trim() }; } catch (e) { return { err: 'cf2 answer not readable' }; }
  }
  if (prov === 'gemini') {
    const sys = messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
    const contents = messages.filter(m => m.role !== 'system').map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + (env.GEMINI_MODEL || 'gemini-2.5-flash') + ':generateContent?key=' + env.GEMINI_KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, systemInstruction: sys ? { parts: [{ text: sys }] } : undefined, generationConfig: { maxOutputTokens: max } }) });
    const t = await r.text(); if (!r.ok) return { err: 'gemini ' + r.status + ' ' + t.slice(0, 200), limit: isLimit(r.status, t) };
    try { return { text: (JSON.parse(t).candidates[0].content.parts || []).map(x => x.text || '').join('').trim() }; } catch (e) { return { err: 'gemini answer not readable' }; }
  }
  return { err: 'unknown provider ' + prov };
}
async function aiIncoming(env, b) {
  let who = await staffFromToken(b.token).catch(() => null);
  // v14 (user, 23-Oct-2026 - S4 leftovers): a widget (student or staff) may ask for ONE kind of answer - the short reply to its Placement
  // feedback words (task fb_reply). Checked by its widget code: DB2 davan_pub/student_widget_active/<code> must exist. The system prompt and
  // the length are set HERE, never by the phone.
  let widget = false;
  if (!who && b.code && b.task === 'fb_reply') {
    const code = String(b.code).trim().toUpperCase();
    if (/^[A-Z0-9-]{4,12}$/.test(code) && await db2('GET', 'davan_pub/student_widget_active/' + code, undefined, 'shallow=true')) { who = { uid: 'w_' + code }; widget = true; }
  }
  if (!who) return { ok: false, msg: 'Please log in to the staff app again.' };
  if (widget) { b.system = 'You are the friendly placement coach of Davan College, Davangere. A student wrote feedback about the Placement training in the college app. Reply in ONE or TWO short sentences of simple English: thank them for their words, answer their point kindly and give one small practical tip if it fits. Never promise anything on behalf of the college, never invent facts, no lists.'; b.max = 160; }
  const prompt = clip(b.prompt, 4000).trim(); if (!prompt) return { ok: false, msg: 'Nothing to ask.' };
  const day = istDate(Date.now()), cfg = (await db2('GET', 'davan_pub/ai_cfg')) || {}, use = (await db2('GET', 'davan_pub/ai_use/' + day)) || {};
  if (cfg.on === false) return { ok: false, msg: 'AI is switched off (Super Admin).' };
  const max = +cfg.max || 300, per = +cfg.perUser || 60, mine = ((use.u || {})[who.uid]) || 0, out = use.out || {};
  if ((use.n || 0) >= max) return { ok: false, msg: 'Today\'s AI limit (' + max + ') is used up - back tomorrow.', left: 0 };
  if (mine >= per) return { ok: false, msg: 'You used your ' + per + ' AI answers for today - back tomorrow.', left: 0 };
  const messages = [{ role: 'system', content: clip(b.system, 12000) || 'You are a helpful assistant for Davan College, Davangere (India). Answer clearly and briefly in simple English.' },
    { role: 'user', content: prompt }];
  const mx = Math.min(Math.max(+b.max || 400, 50), 1200), tried = [];
  for (const prov of aiProviders(env)) {
    if (out[prov]) continue;
    const r = await aiCall(env, prov, messages, mx, cfg.model).catch(e => ({ err: String(e.message || e) }));
    if (r.text) {
      const patch = { n: (use.n || 0) + 1, ['u/' + who.uid]: mine + 1, ['p/' + prov]: (((use.p || {})[prov]) || 0) + 1, last: Date.now() };
      await db2('PATCH', 'davan_pub/ai_use/' + day, patch);
      return { ok: true, text: r.text, provider: prov + (r.model ? ' · ' + r.model.split('/').pop() : ''), left: Math.max(0, Math.min(max - patch.n, per - mine - 1)) };
    }
    tried.push(prov + ': ' + clip(r.err, 160));
    if (r.limit) await db2('PATCH', 'davan_pub/ai_use/' + day + '/out', { [prov]: true });   // used up for today -> next provider
  }
  const rest = Object.keys(out).length || tried.some(t => isLimit(0, t) && !/deprecat/i.test(t));
  return { ok: false, msg: (rest ? 'AI is resting - back tomorrow.' : 'AI error - not a daily limit, the AI will be fixed.') + (tried.length ? ' (' + tried.join(' | ') + ')' : '') };
}

// v13 (user, 23-Oct-2026: "build the report card next"): 🤖 coach notes - every Sunday the worker writes a short personal note for each
// Placement learner with Ready 70+ (DB4 learn/coach/<ID> {at, text}); the report card (widgets PlcRep, learn/placement.js repV) shows it.
// Runs Sunday 12:15 / 12:45 / 15:00 / 15:15 UTC (5:45 / 6:15 / 8:30 / 8:45 pm IST), max 12 learners a run (free plan: 50 sub-requests),
// only learners whose note is older than 5 days -> at most ~48 notes a week. DB4 address + key come from learn/bank.json (db), so a DB move needs no deploy.
const BANK_URL = 'https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/learn/bank.json';
async function coachRun(env) {
  if (!env.AI) return;
  const bank = await (await fetch(BANK_URL + '?t=' + Date.now())).json(), db = bank.db || {};
  const tk = (await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + db.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' })).json()).idToken;
  const u = p => db.url + '/' + db.root + '/' + p + '.json?auth=' + tk;
  const prog = (await (await fetch(u('prog'))).json()) || {}, done = (await (await fetch(u('coach') + '&shallow=false')).json()) || {};
  const tn = { quant: 'Quant', reason: 'Reasoning', verbal: 'Verbal', english: 'English', bca: 'BCA Technical', bba: 'BBA Technical', bcom: 'BCom Technical', japanese: 'Japanese' };
  const due = Object.entries(prog).filter(([id, p]) => p && (p.rs || 0) >= 70 && !(done[id] && Date.now() - (done[id].at || 0) < 5 * 864e5)).sort((a, b) => (b[1].rs || 0) - (a[1].rs || 0)).slice(0, 12);
  let n = 0;
  for (const [id, p] of due) {
    try {
      const lg = Object.values((await (await fetch(u('log/' + id) + '&orderBy=%22$key%22&limitToLast=200')).json()) || {});
      const byT = {}; lg.forEach(x => { const k = (x.tr || '?') + (x.l ? ' L' + x.l : ''); byT[k] = byT[k] || [0, 0]; byT[k][0] += x.s || 0; byT[k][1] += x.of || 0; });
      const weak = Object.entries(byT).filter(([, v]) => v[1] >= 5).map(([k, v]) => [k, Math.round(v[0] * 100 / v[1])]).sort((a, b) => a[1] - b[1]).slice(0, 4);
      const hours = {}; lg.forEach(x => { const h = new Date(x.t + 5.5 * 3600e3).getUTCHours(); if (x.of) { hours[h] = hours[h] || [0, 0]; hours[h][0] += x.s || 0; hours[h][1] += x.of; } });
      const bestH = Object.entries(hours).filter(([, v]) => v[1] >= 10).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0];
      const facts = ['Name: ' + (p.n || ''), 'Ready score: ' + p.rs + '/100', 'XP ' + (p.xp || 0) + ', days practised ' + (p.d || 0) + ', streak ' + (p.st || 0),
        'Levels: ' + Object.entries(p.lv || {}).map(([t, l]) => (tn[t] || t) + ' ' + l).join(', '),
        'Mock tests (best %): ' + (Object.entries(p.mk || {}).map(([m, v]) => m + ' ' + v).join(', ') || 'none yet'),
        'Weakest areas in the last answers (% right): ' + (weak.map(([k, v]) => k + ' ' + v + '%').join(', ') || 'not enough answers'),
        bestH ? 'Best time of day: around ' + bestH[0] + ':00 (' + Math.round(bestH[1][0] * 100 / bestH[1][1]) + '% right)' : ''].filter(Boolean).join('\n');
      const r = await env.AI.run(AI_MODELS[0], { max_tokens: 1400, messages: [
        { role: 'system', content: 'You are a friendly placement coach at Davan College, Davangere. Write ONE short note (3 to 4 sentences, simple English, speak to the student as "you", first name only) from the facts given: one thing they do well, the one area to work on next with a concrete step, and one tip (e.g. their best time of day). Use only the facts; never invent numbers. No lists, no headings.' },
        { role: 'user', content: facts }] });
      const text = String(aiText(r) || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().slice(0, 900);
      if (!text) continue;
      await fetch(u('coach/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ at: Date.now(), text }) }); n++;
    } catch (e) { if (isLimit(0, String(e.message || e))) break; }
  }
  if (n) { const day = istDate(Date.now()), use = (await db2('GET', 'davan_pub/ai_use/' + day)) || {}; await db2('PATCH', 'davan_pub/ai_use/' + day, { n: (use.n || 0) + n, 'p/coach': (((use.p || {}).coach) || 0) + n }); }
}

// v17 (user, 03-Nov-2026): the AI prompt says "in the last 7 days" / "in the last 30 days" (rolling windows), not "this week" / "this month".
// v15 (user, 31-Oct-2026: "add AI paragraph with ✨ in the gold / silver analysis"): after the news job (fetch_news v1.9.0) writes the numbers to DB3
// widgetConfig/newsSourceConfig/ratesInsight, the worker writes ONE short paragraph about them to .../ratesInsight/ai {k, d, text, prov, at}; rates.html shows it
// under "✨ AI · College AI" only when ai.k matches (the news job drops `ai` each time the rates change). Runs on the existing daily timer at 12:15 / 12:45 / 15:00 UTC
// (5:45 / 6:15 / 8:30 pm IST, not Sunday), once per rate change. Same limits and providers as /ai (DB2 davan_pub/ai_cfg + ai_use); a failure writes nothing and the page simply has no paragraph.
const DB3 = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app';
async function ratesAiRun(env) {
  const I = await (await fetch(DB3 + '/widgetConfig/newsSourceConfig/ratesInsight.json?t=' + Date.now())).json().catch(() => null);
  if (!I || !I.silver || !I.k || (I.ai && I.ai.k === I.k)) return;
  const day = istDate(Date.now()), cfg = (await db2('GET', 'davan_pub/ai_cfg')) || {}, use = (await db2('GET', 'davan_pub/ai_use/' + day)) || {}, out = use.out || {};
  if (cfg.on === false || (use.n || 0) >= (+cfg.max || 300)) return;
  const R = n => '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN');
  const ch = (o, w) => o && typeof o.d === 'number' ? w + ' ' + (o.d < 0 ? 'down ' : 'up ') + R(o.d) + ' (' + Math.abs(o.p) + '%)' : '';
  const line = (A, nm, u) => !A ? '' : nm + ' per ' + u + ': ' + R(A.cur) + '; ' + [ch(A.ch.day, 'since yesterday'), ch(A.ch.week, 'in the last 7 days'), ch(A.ch.month, 'in the last 30 days')].filter(Boolean).join(', ') +
    '; highest of the year ' + R(A.hi.v) + ', lowest ' + R(A.lo.v) + '; buy zone up to ' + R(A.buyBelow) + ', sell zone from ' + R(A.sellFrom) + '; app signal: ' + A.verdict + '.';
  const prompt = ['IBJA rates of ' + I.asOf + ' (before 3% GST and making):', line(I.silver, 'Silver', 'kg'), line(I.gold24, 'Gold 24K', '10 g'), line(I.gold22, 'Gold 22K', '10 g')].filter(Boolean).join('\n');
  const messages = [{ role: 'system', content: 'You write for the students and staff of Davan College, Davangere (India). Using ONLY the numbers given, write ONE paragraph of 70 to 90 words in simple English: what silver and gold did (use rupee amounts and %), whether it looks sensible to start buying in small parts or to wait, and when to think about selling a part. No markdown, no emoji, no promises about the future. End with: General guidance, not financial advice.' }, { role: 'user', content: prompt }];
  for (const prov of aiProviders(env)) {
    if (out[prov]) continue;
    const r = await aiCall(env, prov, messages, 300, cfg.model).catch(e => ({ err: String(e.message || e) }));
    if (r.text) {
      const text = String(r.text).replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 900);
      if (text.length < 40) return;
      await fetch(DB3 + '/widgetConfig/newsSourceConfig/ratesInsight/ai.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: I.k, d: I.asOf, text, prov: prov + (r.model ? ' · ' + r.model.split('/').pop() : ''), at: new Date().toISOString() }) });
      await db2('PATCH', 'davan_pub/ai_use/' + day, { n: (use.n || 0) + 1, ['u/rates']: (((use.u || {}).rates) || 0) + 1, ['p/' + prov]: (((use.p || {})[prov]) || 0) + 1, last: Date.now() });
      return;
    }
    if (r.limit) await db2('PATCH', 'davan_pub/ai_use/' + day + '/out', { [prov]: true });
  }
}

// ============================================================================================================================================
// v18 (user, 04-Nov-2026 - ROADMAP-pcdoctor.md 2): 🖥️ Davan PC Doctor. DB5 = Firebase davan-lab. Worker secret DB5_SA = the davan-lab
// service-account JSON (Cloudflare -> davan-release -> Settings -> Variables and Secrets). Without it every /lab route answers
// "DB5 key not set" and the Console shows a clear box - nothing else breaks.
//  POST /lab/tok   {token = staff ID token}            -> DB5 custom token {sa:true} for the Super Admin (Console / staff app)
//  POST /lab/pc    {hwid, key, fp, name, inst, ver}    -> a PC's DB5 custom token (uid pc_<hwid>); a new install is matched to a known PC by
//                                                         its hardware fingerprint (survives an OS reinstall), else gets a new hwid + key
//  POST /lab/alert {idToken (DB5, a PC), kind, title, body, color} -> ☁️ Super Admin alert, at most once per PC + kind per lab/cfg alertGapH
//  POST /lab/secret {token, name, set?} -> the Deep Freeze password (stored encrypted) / MeshCentral first password, Super Admin only
//  POST /lab/mesh  {token} -> a MeshCentral login cookie for the 🖥️ Remote screen (Super Admin)
//  POST /lab/ai    {token = staff or DB5 ID token, prompt, history, system} -> ✨ AI with the lab's own daily limit (lab/cfg aiMax)
//  hourly (IG_CRON): MeshCentral health, PCs left Thawed, PCs turned 🔴, lab-wide problems, the morning summary (lab/cfg sumHour IST).
// ============================================================================================================================================
const DB5 = 'https://davan-lab-default-rtdb.asia-southeast1.firebasedatabase.app';
const DB5_PROJECT = 'davan-lab';
const MESH_URL = 'https://144-24-111-207.sslip.io/';   // overridden by lab/cfg meshUrl (a new VM = a data change, no deploy)
let _sa5 = null, _sa5Key = null, _db5Tok = '', _db5Exp = 0;
const b64uEnc = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = s => b64uEnc(new TextEncoder().encode(s));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
async function sa5(env) {
  if (_sa5) return _sa5;
  if (!env.DB5_SA) throw new Error('DB5 key not set on the worker (secret DB5_SA)');
  const j = JSON.parse(env.DB5_SA), pem = String(j.private_key || '').replace(/-----[^-]+-----|\s/g, '');
  _sa5Key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  _sa5 = j; return j;
}
async function jwt5(env, claims) {
  await sa5(env);
  const h = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' })), p = b64uStr(JSON.stringify(claims));
  return h + '.' + p + '.' + b64uEnc(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', _sa5Key, new TextEncoder().encode(h + '.' + p)));
}
async function db5Tok(env) {
  if (_db5Tok && Date.now() < _db5Exp) return _db5Tok;
  const j = await sa5(env), now = Math.floor(Date.now() / 1000);
  const a = await jwt5(env, { iss: j.client_email, scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + a });
  const t = await r.json(); if (!t.access_token) throw new Error('DB5 key refused by Google: ' + JSON.stringify(t).slice(0, 160));
  _db5Tok = t.access_token; _db5Exp = Date.now() + 50 * 60000; return _db5Tok;
}
async function db5(env, method, path, body, q) {
  const r = await fetch(DB5 + '/' + path + '.json?access_token=' + (await db5Tok(env)) + (q ? '&' + q : ''), { method,
    headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error('DB5 ' + method + ' ' + path + ': ' + r.status);
  return r.json();
}
async function mint5(env, uid, claims) {
  const j = await sa5(env), now = Math.floor(Date.now() / 1000);
  return jwt5(env, { iss: j.client_email, sub: j.client_email, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',
    iat: now, exp: now + 3600, uid, claims });
}
/** Verifies a Firebase ID token of a project (staff project or DB5); returns its body or null. */
async function idTokBody(tok, project) {
  const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(p[0]))), body = JSON.parse(new TextDecoder().decode(b64u(p[1])));
  if (!_jwk || Date.now() - _jwkAt > 6 * 3600000) {
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); _jwk = (await r.json()).keys || []; _jwkAt = Date.now(); }
  const k = _jwk.find(x => x.kid === head.kid); if (!k) return null;
  const key = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  if (!ok || body.aud !== project || body.iss !== 'https://securetoken.google.com/' + project || body.exp < Date.now() / 1000 || !body.sub) return null;
  return body;
}
/** The staff login is the Super Admin (same test as the staff app's umMeSuper): its own users/<uid> doc, read with its own token. */
async function staffIsSuper(tok, who) {
  if (String(who.email || '').toLowerCase() === 'admin@davan.local') return true;
  try {
    const r = await fetch('https://firestore.googleapis.com/v1/projects/' + STAFF_PROJECT + '/databases/(default)/documents/users/' + who.uid, { headers: { Authorization: 'Bearer ' + tok } });
    if (!r.ok) return false;
    const f = (await r.json()).fields || {}, sv = k => String((f[k] || {}).stringValue || '');
    return sv('role') === 'admin' && (sv('username').toLowerCase() === 'admin' || (f.superAdmin || {}).booleanValue === true);
  } catch (e) { return false; }
}
// v22 (user, 04-Nov-2026: "my staff login and the lab.html login are the same - logging in to lab.html logs in the staff app and makes its sound;
// they must be different"): the Console opened on its own logs in with its OWN PC Doctor password (b.pw), checked here against the salted hash in
// DB5 lab/secret/consolePw - the staff login is never touched. 10 wrong tries -> locked 1 h. Inside the staff app (?embed=1) the staff token still works.
async function labTok(env, b) {
  if (b.pw != null) {
    const now = Date.now(), pf = (await db5(env, 'GET', 'lab/secret/pwFail')) || { n: 0, t: 0 };
    if (pf.n >= 10 && now - pf.t < 3600000) return { ok: false, msg: 'Too many wrong passwords - locked for ' + Math.ceil((3600000 - (now - pf.t)) / 60000) + ' min.' };
    const cp = await db5(env, 'GET', 'lab/secret/consolePw');
    if (!cp || !cp.h) return { ok: false, msg: 'No PC Doctor password yet. Open PC Doctor once from the staff app (☰ → 🖥️ PC Doctor) → 🔧 Settings → Set PC Doctor password.' };
    if ((await sha256(cp.salt + ':' + String(b.pw))) !== cp.h) {
      await db5(env, 'PUT', 'lab/secret/pwFail', { n: (now - pf.t < 3600000 ? pf.n : 0) + 1, t: now });
      return { ok: false, msg: 'Wrong PC Doctor password.' };
    }
    if (pf.n) await db5(env, 'PUT', 'lab/secret/pwFail', null);
    return { ok: true, token: await mint5(env, 'sa_console', { sa: true }), apiKey: 'AIzaSyAdebhgQpyjd3ZQgUl_UNhLXYUDRJK1C1s', db: DB5 };
  }
  const who = await staffFromToken(b.token).catch(() => null);
  if (!who) return { ok: false, msg: 'Please log in to the staff app again.' };
  if (!(await staffIsSuper(b.token, who))) return { ok: false, msg: 'PC Doctor is for the Super Admin only.' };
  return { ok: true, token: await mint5(env, 'sa_' + who.uid, { sa: true }), apiKey: 'AIzaSyAdebhgQpyjd3ZQgUl_UNhLXYUDRJK1C1s', db: DB5 };
}
// ---- PC identity: scored hardware fingerprint (5. identity survives an OS reinstall) ----
const BLANK_SERIAL = /^(|0+|f+|none|null|default string|to be filled by o\.?e\.?m\.?|system serial number|not specified|not applicable|n\/a|base board serial number|chassis serial number|123456789|0{8}-0{4}-0{4}-0{4}-0{12}|f{8}-f{4}-f{4}-f{4}-f{12}|03000200-0400-0500-0006-000700080009|00020003-0004-0005-0006-000700080009|12345678-1234-5678-9abc-def012345678|11111111-2222-3333-4444-555555555555)$/i;
const fpClean = v => { v = String(v == null ? '' : v).trim(); return BLANK_SERIAL.test(v) ? '' : v.toUpperCase(); };
const fpList = a => (Array.isArray(a) ? a : []).map(fpClean).filter(Boolean);
function fpScore(a, b) {
  // BIOS UUID 40, board serial 30, onboard MAC 15, CPU id 5, each disk serial 10 (max 20), each RAM serial 5 (max 10) - blank OEM values never count
  let s = 0; const m = { bu: 0, bb: 0, mac: 0, cpu: 0, disk: 0, ram: 0 };
  const eq = (k, w) => { const x = fpClean(a[k]), y = fpClean(b[k]); if (x && x === y) { s += w; m[k] = 1; } };
  eq('bu', 40); eq('bb', 30); eq('mac', 15); eq('cpu', 5);
  const da = fpList(a.disks), db = fpList(b.disks), ra = fpList(a.ram), rb = fpList(b.ram);
  m.disk = da.filter(x => db.includes(x)).length; m.ram = ra.filter(x => rb.includes(x)).length;
  s += Math.min(20, m.disk * 10) + Math.min(10, m.ram * 5);
  // v23 (user, 05-Nov-2026: two new lab PCs of the same board model were taken for ONE PC - the cheap H610M board gives every unit the same BIOS
  // UUID 03000200-0400-0500-0006-000700080009, "Default string" as its board serial and the same CPU id): two PCs whose onboard MACs differ AND
  // whose disk serials share nothing are different PCs, whatever else matches
  const ma = fpClean(a.mac), mb = fpClean(b.mac); if (ma && mb && ma !== mb && da.length && db.length && !m.disk) return { s: 0, m: { bu: 0, bb: 0, mac: 0, cpu: 0, disk: 0, ram: 0 }, conflict: true };
  return { s, m };
}
const rid = n => hex(crypto.getRandomValues(new Uint8Array(n)));
async function labPc(env, b) {
  const fp = b.fp || {}, name = clip(String(b.name || '').toUpperCase().replace(/[^A-Z0-9-]/g, ''), 20), now = Date.now();
  let hwid = String(b.hwid || '').replace(/[^a-f0-9]/g, '').slice(0, 16), key = String(b.key || '');
  if (hwid && key) {
    const k = await db5(env, 'GET', 'lab/pckey/' + hwid);
    if (k && k.h === await sha256(key)) {
      await db5(env, 'PATCH', 'lab/pckey/' + hwid, { seen: now });
      return { ok: true, hwid, token: await mint5(env, 'pc_' + hwid, { pc: hwid }) };
    }
    if (k) return { ok: false, msg: 'This PC\'s key does not match - run PCDoctor-Setup.cmd again (as admin, Thawed).' };
  }
  // a new install (or a lost key): at most cfg.regMax registrations a day (default 60) so nobody can fill DB5 with fake PCs
  const day = istDate(now), reg = (await db5(env, 'GET', 'lab/reg/' + day)) || 0, cfg = (await db5(env, 'GET', 'lab/cfg')) || {};
  if (reg >= (+cfg.regMax || 60)) return { ok: false, msg: 'Too many new PCs today - try again tomorrow.' };
  const all = (await db5(env, 'GET', 'lab/fp')) || {};
  let best = null;
  for (const [h, f] of Object.entries(all)) { const sc = fpScore(fp, f || {}); if (!best || sc.s > best.sc.s) best = { h, f, sc }; }
  let known = false, merge = '', ev = null;
  if (best && best.sc.s >= 45 && (best.sc.m.bu || best.sc.m.bb)) {
    const k = (await db5(env, 'GET', 'lab/pckey/' + best.h)) || {};
    const live = (await db5(env, 'GET', 'lab/now/' + best.h + '/t')) || 0;
    const sameInst = String(best.f.inst || '') === String(b.inst || '');
    if (live && now - live < 15 * 60000 && sameInst && k.h) return { ok: false, msg: 'Another running PC already has this hardware - check for a cloned disk.' };
    hwid = best.h; known = true;
    const pcs = (await db5(env, 'GET', 'lab/pcs/' + hwid)) || {};
    ev = { t: now, k: sameInst ? 'rekey' : 'reinstall', icon: sameInst ? '🔑' : '🔄', txt: sameInst ? 'PC Doctor installed again (same Windows)' : 'OS reinstalled ' + stampIST(now).split(' ·')[0], name: pcs.name || name };
    // parts that changed on a known board (5. part swap): one event per part, the old serial kept for that part's history
    const da = fpList(best.f.disks), dn = fpList(fp.disks), ra = fpList(best.f.ram), rn = fpList(fp.ram), parts = [];
    da.filter(x => !dn.includes(x)).forEach(x => parts.push({ t: now, k: 'part', part: 'disk', icon: '💾', old: x, txt: 'Disk replaced (old disk ' + x + ')' }));
    ra.filter(x => !rn.includes(x)).forEach(x => parts.push({ t: now, k: 'part', part: 'ram', icon: '🧠', old: x, txt: 'RAM changed (old stick ' + x + ')' }));
    for (const p of parts) await db5(env, 'POST', 'lab/events/' + hwid, p);
  } else {
    hwid = rid(8);
    if (best && best.sc.s >= 20) merge = best.h;   // disk + RAM match a known PC on a new board -> "Looks like PUC2 -> Merge?"
  }
  key = rid(24);
  await db5(env, 'PUT', 'lab/pckey/' + hwid, { h: await sha256(key), at: now, seen: now });
  await db5(env, 'PUT', 'lab/fp/' + hwid, Object.assign({}, fp, { inst: String(b.inst || ''), at: now }));
  await db5(env, 'PUT', 'lab/reg/' + day, reg + 1);
  if (ev) await db5(env, 'POST', 'lab/events/' + hwid, ev);
  if (!known) await db5(env, 'PATCH', 'lab/pcs/' + hwid, { win: name, first: now, merge: merge || null, isNew: true });
  const pcs = known ? ((await db5(env, 'GET', 'lab/pcs/' + hwid)) || {}) : {};
  return { ok: true, hwid, key, known, name: pcs.name || name, merge, token: await mint5(env, 'pc_' + hwid, { pc: hwid }) };
}
// the staff app's 🔔 page switches (NOTIF_REGISTRY a:'stf' lab_*): DB2 davan_pub/notif_off/stf/<key> = true -> not sent
const labNotifKey = k => /^(fx|pb|cm)/.test(k) ? 'lab_fix' : /^(wide_)/.test(k) ? 'lab_wide' : /^(thaw)/.test(k) ? 'lab_thaw' : /^mesh/.test(k) ? 'lab_mesh' : k === 'rollback' ? 'lab_update' : k === 'sum' ? 'lab_sum' : 'lab_red';
async function labNotifOff(k) { try { return (await db2('GET', 'davan_pub/notif_off/stf/' + labNotifKey(k))) === true; } catch (e) { return false; } }
// v33 (user, 02-Dec-2026: "when you send an alert, say WHICH PC and the details, so I know what you are telling me"): every PC alert names the PC
// in the title (Console name + Windows name) and ends with a PC line (lab / place, IP, who is logged on, IST time) and - for known kinds - what it
// means and what to do. The words are data: lab/cfg/alertHelp {<kind prefix>: text} overrides / adds to LAB_ALERT_HELP.
const LAB_ALERT_HELP = {
  winupg: 'Windows Update started the big Windows upgrade (Windows 11 / a new yearly version) - it can force a restart and take 30-60 min. To stay on Windows 10: Console -> this PC -> Actions -> 🛑 Stay on Windows 10 (stops it now). On a Frozen PC a restart also throws the upgrade away.',
  whea: 'Windows logged a hardware error. Open this PC -> Last 7 days to see the part (memory = RAM test; PCIe = re-seat the card).',
  ntfs: 'The file system on the disk is damaged. Run 💽 Check disk on this PC and copy important files off.',
  bsod: 'The PC crashed with a blue screen. Open this PC -> Last 7 days for the code; one crash is often a driver, two or more need a look.',
  cfull: 'C: is almost full - the PC becomes slow and updates fail. Press 🧹 Clean on this PC.',
  rollback: 'A new PC Doctor version did not start on this PC, so it went back to the last good version by itself. Nothing to do unless it repeats.',
  thaw_done: 'The fixes that waited for a Thawed restart are done. Set Deep Freeze back to Frozen.',
  uninstall: 'PC Doctor was removed from this PC.'
};
async function labAlertPc(env, hwid, a, cfg) {
  if (!hwid || hwid === 'lab') return a;
  const pc = (await db5(env, 'GET', 'lab/pcs/' + hwid).catch(() => null)) || {}, nw = (await db5(env, 'GET', 'lab/now/' + hwid).catch(() => null)) || {};
  const nm = String(pc.name || pc.win || nw.name || hwid), win = String(pc.win || ''), g = ((cfg.groups || {})[pc.grp] || {}).name || '';
  const tag = nm + (win && win.toUpperCase() !== nm.toUpperCase() ? ' (' + win + ')' : '');
  let title = String(a.title || '');
  for (const x of [win, nm]) if (x) title = title.replace(new RegExp('^\\s*(\\S+\\s+)?' + x.replace(/[^A-Za-z0-9]/g, '\\$&') + ':\\s*', 'i'), '$1');   // the old "🪟 LAB-1: " prefix
  if (!title.toUpperCase().includes(nm.toUpperCase())) title = '🖥️ ' + tag + ' · ' + title;
  const kind = String(a.kind || ''), help = Object.assign({}, LAB_ALERT_HELP, cfg.alertHelp || {});
  const hk = Object.keys(help).filter(k => kind.startsWith(k)).sort((x, y) => y.length - x.length)[0];
  const t = new Date(Date.now() + 5.5 * 3600000), hm = t.toISOString().slice(11, 16), d = t.getUTCDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getUTCMonth()];
  const line = 'PC: ' + tag + (g ? ' · ' + g : '') + (pc.place ? ' · ' + pc.place : '') + (nw.ip ? ' · IP ' + nw.ip : '') + (nw.user ? ' · logged on: ' + nw.user : '') + ' · ' + d + ' ' + hm + ' IST';
  return Object.assign({}, a, { title, body: String(a.body || '') + (hk ? '\n👉 ' + help[hk] : '') + '\n' + line });
}
async function labAlertSend(env, hwid, a, cfg, noGrid) {
  a = await labAlertPc(env, hwid, a, cfg);
  if (await labNotifOff(String(a.kind || ''))) return { ok: true, skipped: 'switched off on the 🔔 page' };
  const now = Date.now(), gap = (+cfg.alertGapH || 6) * 3600000, kind = clip(String(a.kind || 'pc').replace(/[^a-z0-9_]/gi, ''), 30) || 'pc';
  const last = (await db5(env, 'GET', 'lab/alerts/last/' + hwid + '/' + kind)) || 0;
  if (now - last < gap) return { ok: true, skipped: 'sent ' + Math.round((now - last) / 60000) + ' min ago' };
  const day = istDate(now), n = (await db5(env, 'GET', 'lab/alerts/day/' + day)) || 0;
  if (n >= (+cfg.alertMax || 40)) return { ok: true, skipped: 'daily alert limit' };
  await db5(env, 'PUT', 'lab/alerts/last/' + hwid + '/' + kind, now);
  await db5(env, 'PUT', 'lab/alerts/day/' + day, n + 1);
  await db5(env, 'POST', 'lab/alerts/log', { t: now, h: hwid, kind, title: clip(a.title, 120), body: clip(a.body, 700) });
  if (!noGrid) try { await labGridPublish(env); } catch (e) {}
  return saEvent({ kind: 'lab', color: a.color || 'red', title: clip(a.title, 120), body: clip(a.body, 700), by: 'PC Doctor', link: 'lab.html' + (/^(fx|pb)/.test(kind) ? '#fixes' + (hwid !== 'lab' ? '=' + hwid : '') : hwid !== 'lab' ? '#pc=' + hwid : '') });   // v27: a tap opens that PC's 🩺 Fixes
}
async function labAlert(env, b) {
  const t = await idTokBody(b.idToken, DB5_PROJECT).catch(() => null);
  const hwid = t && String(t.sub || '').startsWith('pc_') ? t.sub.slice(3) : '';
  if (!hwid) return { ok: false, msg: 'not a PC Doctor login' };
  const cfg = (await db5(env, 'GET', 'lab/cfg')) || {};
  if (cfg.alertsOn === false) return { ok: true, skipped: 'alerts switched off' };
  return labAlertSend(env, hwid, b, cfg);
}
// ---- ✨ AI for the Console + the Super Admin laptop's tray (11): the lab's own daily limit, follow-ups in history ----
// v24 (user, 05-Nov-2026: "the web app takes time to check and reply - give the Super Admin laptop's tray the clean / how-much / delete options"):
// the Super Admin laptop's PC Doctor agent sends commands to lab PCs and asks the answers through the worker (its own DB5 key may not write other PCs' nodes).
// POST /lab/cmd {token, pcs:[hwid], kind, confirm}  -> writes lab/cmd/<hwid>/<id> (clean_plan / check / report = read-only; clean = deletes, needs confirm:true)
// POST /lab/cmdres {token, ids:[{h,id}]}            -> the answers from lab/res/<hwid>/<id>
// POST /lab/purge {token, pcs, days, dry, confirm}  -> counts (dry) or deletes events + answers older than N days (min 7) of those PCs
async function labSaAuth(env, b) {
  const st = await staffFromToken(b.token).catch(() => null);
  if (st && await staffIsSuper(b.token, st)) return 'sa';
  const t = await idTokBody(b.token, DB5_PROJECT).catch(() => null);
  if (t && t.sa === true) return 'sa';
  if (t && String(t.sub).startsWith('pc_') && (await db5(env, 'GET', 'lab/salap/' + t.sub)) === true) return 'laptop';
  return '';
}
const TRAY_CMDS = { clean_plan: 1, check: 1, report: 1, clean: 0 };   // 1 = read-only
const labHw = a => (Array.isArray(a) ? a : []).map(x => String(x).replace(/[^a-f0-9]/g, '').slice(0, 16)).filter(Boolean).slice(0, 40);
async function labCmd(env, b) {
  if (!(await labSaAuth(env, b))) return { ok: false, msg: 'Only the Super Admin laptop can send PC commands.' };
  const kind = String(b.kind || ''); if (!(kind in TRAY_CMDS)) return { ok: false, msg: 'That command cannot be sent from the tray.' };
  const ro = TRAY_CMDS[kind] === 1; if (!ro && b.confirm !== true) return { ok: false, msg: 'This deletes files - it needs the confirmation.' };
  const hs = labHw(b.pcs); if (!hs.length) return { ok: false, msg: 'No PC chosen.' };
  const now = Date.now(), ids = [];
  for (const h of hs) { const nm = await db5(env, 'GET', 'lab/pcs/' + h + '/name'); if (nm == null) continue;
    const id = 'c' + now + String(Math.floor(Math.random() * 90) + 10);
    await db5(env, 'PUT', 'lab/cmd/' + h + '/' + id, { kind, args: {}, by: 'Super Admin (laptop tray)', why: String(b.why || 'tray').slice(0, 80), at: now, ro, ok: true, st: 'queued' });
    ids.push({ h, id, pc: String(nm) }); }
  return { ok: true, ids };
}
// v32 (user, 01-Dec-2026: B8 cannot reach GitHub / maybe Firebase - "collect all information, even a picture, and send it straight to the server"):
// POST /lab/diag {hwid, key (the PC's id.json - checked like /lab/pc), name, text, img (JPEG base64, optional)} -> DB5 lab/diag/<hwid>/d<time>.
// A PC with no id.json goes to lab/diag/x_<NAME> (marked unverified). Text max 80k chars, picture max 900k chars; only the newest 5 per PC are kept.
async function labDiag(env, b) {
  const name = clip(String(b.name || '').toUpperCase().replace(/[^A-Z0-9-]/g, ''), 20) || 'UNKNOWN', now = Date.now();
  let hwid = String(b.hwid || '').replace(/[^a-f0-9]/g, '').slice(0, 16), ok = false;
  if (hwid && b.key) { const k = await db5(env, 'GET', 'lab/pckey/' + hwid); ok = !!(k && k.h === await sha256(String(b.key))); }
  const node = ok ? hwid : 'x_' + name;
  const img = /^[A-Za-z0-9+\/=]+$/.test(String(b.img || '')) ? String(b.img).slice(0, 900000) : '';
  await db5(env, 'PUT', 'lab/diag/' + node + '/d' + now, { t: now, name, verified: ok, text: String(b.text || '').slice(0, 80000), img: img || null });
  const all = (await db5(env, 'GET', 'lab/diag/' + node, undefined, 'shallow=true')) || {};
  const old = Object.keys(all).sort().slice(0, -5); if (old.length) { const pt = {}; old.forEach(k => pt[k] = null); await db5(env, 'PATCH', 'lab/diag/' + node, pt); }
  return { ok: true, node, verified: ok, img: !!img };
}
async function labCmdRes(env, b) {
  if (!(await labSaAuth(env, b))) return { ok: false, msg: 'Only the Super Admin laptop can read the answers.' };
  const out = []; for (const x of (Array.isArray(b.ids) ? b.ids : []).slice(0, 40)) { const h = labHw([x.h])[0], id = String(x.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24); if (!h || !id) continue;
    const r = (await db5(env, 'GET', 'lab/res/' + h + '/' + id)) || {}; out.push({ h, id, st: r.st || 'queued', txt: r.txt ? String(r.txt).slice(0, 300) : '' }); }
  return { ok: true, res: out };
}
async function labPurge(env, b) {
  if (!(await labSaAuth(env, b))) return { ok: false, msg: 'Only the Super Admin laptop can do this.' };
  const hs = labHw(b.pcs); if (!hs.length) return { ok: false, msg: 'No PC chosen.' };
  const days = Math.max(7, Math.min(3650, +b.days || 30)), cut = Date.now() - days * 864e5, dry = b.dry !== false; if (!dry && b.confirm !== true) return { ok: false, msg: 'Deleting needs the confirmation.' };
  const rows = [];
  for (const h of hs) {
    const nm = (await db5(env, 'GET', 'lab/pcs/' + h + '/name')) || h;
    const ev = (await db5(env, 'GET', 'lab/events/' + h, undefined, 'orderBy=%22t%22&endAt=' + cut)) || {}, rs = (await db5(env, 'GET', 'lab/res/' + h, undefined, 'orderBy=%22%24key%22&endAt=%22c' + cut + '%22')) || {};
    const ek = Object.keys(ev), rk = Object.keys(rs);
    if (!dry) { for (let i = 0; i < ek.length; i += 400) { const p = {}; ek.slice(i, i + 400).forEach(k => p[k] = null); await db5(env, 'PATCH', 'lab/events/' + h, p); }
      for (let i = 0; i < rk.length; i += 400) { const p = {}; rk.slice(i, i + 400).forEach(k => p[k] = null); await db5(env, 'PATCH', 'lab/res/' + h, p); } }
    rows.push({ h, pc: String(nm), events: ek.length, res: rk.length });
  }
  return { ok: true, dry, days, rows };
}
async function labAi(env, b) {
  let ok = false, who = 'sa';
  const st = await staffFromToken(b.token).catch(() => null);
  if (st) ok = await staffIsSuper(b.token, st);
  if (!ok) { const t = await idTokBody(b.token, DB5_PROJECT).catch(() => null);
    if (t && (t.sa === true)) ok = true;
    else if (t && String(t.sub).startsWith('pc_')) { ok = (await db5(env, 'GET', 'lab/salap/' + t.sub)) === true; who = 'laptop'; } }
  if (!ok) return { ok: false, msg: 'PC Doctor AI is for the Super Admin only.' };
  const cfg = (await db5(env, 'GET', 'lab/cfg')) || {}, day = istDate(Date.now()), max = +cfg.aiMax || 50;
  const used = (await db5(env, 'GET', 'lab/ai_use/' + day)) || 0;
  if (used >= max) return { ok: false, limit: true, msg: 'AI limit used today (' + max + ') - back tomorrow. The rule verdicts keep working.' };
  const sys = clip(b.system, 6000) || 'You are PC Doctor, the computer-lab helper of Davan College, Davangere (India). You get measured data from Windows PCs. Answer in short, plain English for a non-expert: what is wrong, how sure you are, and what to do first. Use only the data given; if it is not enough, say what to check. When a fix button fits, name it exactly (Check now, Clean now, Stop a program, Restart, Repair Windows, Check disk, RAM test, Printer fixes, Roll back driver). Never claim you ran anything.';
  const messages = [{ role: 'system', content: sys }];
  (Array.isArray(b.history) ? b.history.slice(-6) : []).forEach(m => messages.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: clip(m.content, 2000) }));
  messages.push({ role: 'user', content: clip(b.prompt, 6000) });
  const out = await aiRun(env, messages, Math.min(Math.max(+b.max || 500, 80), 900), (await db2('GET', 'davan_pub/ai_cfg/model')) || '');
  if (!out.text) return { ok: false, msg: out.msg };
  await db5(env, 'PUT', 'lab/ai_use/' + day, used + 1);
  return { ok: true, text: out.text, provider: out.provider, left: max - used - 1, who };
}
/** One AI answer through the provider list (Workers AI -> Gemini -> 2nd account), skipping providers used up today. */
async function aiRun(env, messages, max, model) {
  const tried = [];
  for (const prov of aiProviders(env)) {
    const r = await aiCall(env, prov, messages, max, model).catch(e => ({ err: String(e.message || e) }));
    if (r.text) return { text: r.text, provider: prov + (r.model ? ' · ' + r.model.split('/').pop() : '') };
    tried.push(prov + ': ' + clip(r.err, 120));
  }
  return { msg: 'AI is resting - back tomorrow. (' + tried.join(' | ') + ')' };
}
// ---- 🖥️ Remote screen (10): a MeshCentral login cookie for the Super Admin, made with the server's login-token key (DB5 lab/secret/meshKey,
// saved by the davan-scraper Action "Mesh setup") - same format as MeshCentral's encodeCookie: AES-256-GCM, iv + tag + text, base64 with @ and $.
// v22: set / change the PC Doctor (Console) password - only a Super Admin who is already in (DB5 token with sa, or the staff Super Admin)
async function labSetPw(env, b) {
  let ok = false; const st = await staffFromToken(b.token).catch(() => null);
  if (st) ok = await staffIsSuper(b.token, st);
  if (!ok) { const t = await idTokBody(b.token, DB5_PROJECT).catch(() => null); ok = !!(t && t.sa === true); }
  if (!ok) return { ok: false, msg: 'Super Admin only.' };
  const pw = String(b.pw || ''); if (pw.length < 6) return { ok: false, msg: 'Use at least 6 characters.' };
  const salt = crypto.randomUUID(); await db5(env, 'PUT', 'lab/secret/consolePw', { salt, h: await sha256(salt + ':' + pw), at: Date.now() });
  await db5(env, 'PUT', 'lab/secret/pwFail', null);
  return { ok: true };
}
async function labMesh(env, b) {
  let ok = false;
  const st = await staffFromToken(b.token).catch(() => null);
  if (st) ok = await staffIsSuper(b.token, st);
  if (!ok) { const t = await idTokBody(b.token, DB5_PROJECT).catch(() => null); ok = !!(t && t.sa === true); }
  if (!ok) return { ok: false, msg: 'Remote screen is for the Super Admin only.' };
  const [k, cfg] = await Promise.all([db5(env, 'GET', 'lab/secret/meshKey'), db5(env, 'GET', 'lab/cfg/meshUrl')]);
  const url = cfg || MESH_URL;
  if (!k) return { ok: false, url, msg: 'Remote server not set up yet - run the davan-scraper Action "Mesh setup".' };
  const raw = Uint8Array.from(String(k).match(/../g).map(x => parseInt(x, 16))).slice(0, 32);
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify({ u: 'user//admin', a: 3, time: Math.floor(Date.now() / 1000) }))));
  const out = new Uint8Array(12 + enc.length); out.set(iv, 0); out.set(enc.slice(enc.length - 16), 12); out.set(enc.slice(0, enc.length - 16), 28);
  return { ok: true, url, login: btoa(String.fromCharCode(...out)).replace(/\+/g, '@').replace(/\//g, '$') };
}
// ---- 🔒 passwords on ⚙️ Settings (7 / 16): the Deep Freeze password is stored ENCRYPTED in DB5 lab/secret (AES-GCM, key made from the
// worker's DB5 key, never in the page); the Console only copies it (📋), never shows it. meshPass = MeshCentral's first password (Mesh setup).
async function secretKey(env) { const j = await sa5(env); return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lab-secret:' + j.private_key)), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function labSecret(env, b) {
  let ok = false;
  const st = await staffFromToken(b.token).catch(() => null);
  if (st) ok = await staffIsSuper(b.token, st);
  if (!ok) { const t = await idTokBody(b.token, DB5_PROJECT).catch(() => null); ok = !!(t && t.sa === true); }
  if (!ok) return { ok: false, msg: 'Super Admin only.' };
  const name = ['dfPw', 'meshPass', 'printPw'].includes(b.name) ? b.name : '';
  if (!name) return { ok: false, msg: 'unknown secret' };
  if (typeof b.set === 'string' && (name === 'dfPw' || name === 'printPw')) {
    if (!b.set) { await db5(env, 'PUT', 'lab/secret/' + name, null); return { ok: true, saved: false }; }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await secretKey(env), new TextEncoder().encode(clip(b.set, 200))));
    await db5(env, 'PUT', 'lab/secret/' + name, { iv: btoa(String.fromCharCode(...iv)), ct: btoa(String.fromCharCode(...ct)), at: Date.now(), n: b.set.length });
    return { ok: true, saved: true };
  }
  const v = await db5(env, 'GET', 'lab/secret/' + name);
  if (!v) return { ok: true, has: false };
  if (name === 'meshPass') return { ok: true, has: true, text: String(v) };
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(atob(v.iv), c => c.charCodeAt(0)) }, await secretKey(env), Uint8Array.from(atob(v.ct), c => c.charCodeAt(0)));
  return { ok: true, has: true, text: new TextDecoder().decode(pt), at: v.at };
}
// v28 (user, 07-Nov-2026: option 1 - one "print" login for NUTANANEW's printers + folder, saved once per PC): POST /lab/pcsecret {idToken (a PC)} -> the
// printer-login password (lab/secret/printPw, AES-GCM, set by the Super Admin in the Console). Any registered PC may read it - it is the office's shared login.
async function labPcSecret(env, b) {
  const t = await idTokBody(b.idToken, DB5_PROJECT).catch(() => null);
  if (!t || !String(t.sub || '').startsWith('pc_')) return { ok: false, msg: 'not a PC Doctor login' };
  const v = await db5(env, 'GET', 'lab/secret/printPw');
  if (!v) return { ok: true, has: false };
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(atob(v.iv), c => c.charCodeAt(0)) }, await secretKey(env), Uint8Array.from(atob(v.ct), c => c.charCodeAt(0)));
  return { ok: true, has: true, text: new TextDecoder().decode(pt), at: v.at };
}
// ---- 15: the Super Admin's staff widget 🖥️ Lab page reads a SMALL copy of the grid from DB2 davan_pub/lab_grid (widgets cannot log in to DB5):
// {at, cnt, g: [{k, n, pcs: ["A1|red|Disk failing", ...]}], sum, alerts}. Written hourly and after every PC Doctor alert. PC names + states only.
async function labGridPublish(env, pre) {
  const [nowRows, pcs, cfg, sum] = pre || await Promise.all([db5(env, 'GET', 'lab/now'), db5(env, 'GET', 'lab/pcs'), db5(env, 'GET', 'lab/cfg'), db5(env, 'GET', 'lab/sum/' + istDate(Date.now()))]);
  const now = Date.now(), groups = (cfg || {}).groups || {}, by = {}, cnt = { green: 0, yellow: 0, orange: 0, red: 0, purple: 0, off: 0 };
  const grpOf = (h, p) => { if (p.grp && groups[p.grp]) return p.grp; const n = String(p.name || p.win || ''); let b = '';
    for (const k of Object.keys(groups)) if (n.toUpperCase().startsWith(k) && /^\d+$/.test(n.slice(k.length)) && k.length > b.length) b = k; return b; };
  for (const h of new Set([...Object.keys(pcs || {}), ...Object.keys(nowRows || {})])) {
    const p = (pcs || {})[h] || {}, n = (nowRows || {})[h] || {}; if (p.old || p.mergedInto) continue;
    const lv = n.t && now - n.t < (+((cfg || {}).thr || {}).offMin || 30) * 60000 ? (n.lv || 'green') : 'off'; cnt[lv] = (cnt[lv] || 0) + 1;
    const k = grpOf(h, p); (by[k] = by[k] || []).push(String(p.name || p.win || n.name || h).slice(0, 15) + '|' + lv + '|' + clip(lv === 'off' ? 'Off / not reporting' : (n.v || 'Healthy'), 40) + (n.df === 'thawed' ? '|T' : ''));
  }
  const g = Object.keys(by).sort((a, b) => Object.keys(groups).indexOf(a) - Object.keys(groups).indexOf(b)).map(k => ({ k: k || 'NEW', n: k ? ((groups[k].icon ? groups[k].icon + ' ' : '') + groups[k].name) : '📥 New PCs',
    pcs: by[k].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) }));
  await db2('PUT', 'davan_pub/lab_grid', { at: now, cnt, g, sum: sum ? clip(sum.base, 300) : '', ai: sum && sum.ai ? clip(sum.ai, 500) : '' });
}
// ---- hourly (12): MeshCentral health, PCs left Thawed, 🔴 PCs, lab-wide problems, the morning summary ----
const LEVEL = { red: 4, orange: 3, yellow: 2, purple: 3, off: 1, green: 0 };
async function labHourly(env) {
  if (!env.DB5_SA) return;
  const now = Date.now(), cfg = (await db5(env, 'GET', 'lab/cfg')) || {}, st = (await db5(env, 'GET', 'lab/wstate')) || {};
  const nowRows = (await db5(env, 'GET', 'lab/now')) || {}, pcs = (await db5(env, 'GET', 'lab/pcs')) || {};
  const nm = h => ((pcs[h] || {}).name || (pcs[h] || {}).win || h);
  const patch = { at: now }, alerts = [];
  // MeshCentral (remote screen) - 2 failed checks in a row = offline alert, once, then "back online"
  // v21 (04-Nov-2026): the 1st hourly check said "down" while MeshCentral answered HTTPS 200 from outside - try https, then http (manual
  // redirect, a 302 = alive), keep the error text in lab/wstate.mesh.err so the Console / Claude can see why
  let up = false, err = '', how = '';
  const mu = String(cfg.meshUrl || MESH_URL);
  for (const url of [mu, mu.replace(/^https:/, 'http:')]) {
    try { const r = await fetch(url, { method: 'GET', redirect: 'manual', cf: { cacheTtl: 0 }, signal: AbortSignal.timeout(15000) });
      if (r.status < 500) { up = true; how = url.slice(0, 5) + ' ' + r.status; break; } err += url.slice(0, 5) + ' ' + r.status + '; ';
    } catch (e) { err += url.slice(0, 5) + ' ' + String(e.message || e).slice(0, 80) + '; '; }
  }
  patch.mesh = { up, t: now, fails: up ? 0 : ((st.mesh || {}).fails || 0) + 1, told: up ? false : !!(st.mesh || {}).told, how, err: up ? '' : err };
  if (!up && patch.mesh.fails >= 2 && !patch.mesh.told) { patch.mesh.told = true; alerts.push({ h: 'lab', kind: 'mesh', color: 'red', title: '🖥️ Remote server offline', body: 'MeshCentral (' + (cfg.meshUrl || MESH_URL) + ') did not answer twice. Run the davan-scraper Action "Mesh setup" to rebuild it.' }); }
  if (up && (st.mesh || {}).told) alerts.push({ h: 'lab', kind: 'mesh_up', color: 'green', title: '🖥️ Remote server back online', body: 'MeshCentral answers again.' });
  // Thawed too long, 🔴 PCs, lab-wide (many PCs with the same problem within the hour)
  const thawH = +cfg.thawRemindH || 3, labN = +cfg.labWideN || 5, recent = now - 70 * 60000, same = {};
  for (const [h, n] of Object.entries(nowRows)) {
    if (!n || (pcs[h] || {}).old) continue;
    if (n.df === 'thawed' && n.dfSince && now - n.dfSince > thawH * 3600000 && n.t > recent)
      alerts.push({ h, kind: 'thawed', color: 'amber', title: '🔥 ' + nm(h) + ' left Thawed', body: 'Thawed for ' + Math.round((now - n.dfSince) / 3600000) + ' h. ' + (n.thawQ ? 'Queued fixes are done - ' : '') + 'set Boot Frozen in Deep Freeze.' });
    if (n.lv === 'red' && n.t > recent) alerts.push({ h, kind: 'red_' + String(n.vk || 'pc').slice(0, 20), color: 'red', title: '🔴 ' + nm(h) + ': ' + clip(n.v, 80), body: clip(n.why, 300) });
    if (n.vk && n.t > recent && LEVEL[n.lv] >= 2) (same[n.vk] = same[n.vk] || []).push(nm(h));
  }
  for (const [vk, list] of Object.entries(same)) if (list.length >= labN)
    alerts.push({ h: 'lab', kind: 'wide_' + vk.slice(0, 20), color: 'purple', title: '🟣 Lab-wide: ' + list.length + ' PCs - ' + vk.replace(/_/g, ' '), body: list.slice(0, 15).join(', ') + ' - check the network, server or a Windows update.' });
  if (cfg.alertsOn !== false) for (const a of alerts.slice(0, 3)) await labAlertSend(env, a.h, a, cfg, true).catch(() => {});   // free plan: 50 calls a run - at most 3 new alerts an hour (the rest come next hour)
  // v26 🩺 Auto loop (Console switch, OFF by default): while problems wait, a push lists them (one per alert gap). Reads only the open problems of each PC.
  if (cfg.autoLoop === true && cfg.alertsOn !== false) {   // lab/pcs/<h>.openProbs + openTitles are kept by each PC's agent and the Console (no extra reads here)
    const open = [];
    for (const [h, p] of Object.entries(pcs)) if (p && !p.old && +p.openProbs > 0) open.push(nm(h) + ': ' + (Array.isArray(p.openTitles) && p.openTitles.length ? p.openTitles.slice(0, 2).map(x => clip(x, 50)).join(', ') : p.openProbs + ' open'));
    if (open.length) await labAlertSend(env, 'lab', { kind: 'pbsum', color: 'amber', title: '🩺 ' + open.length + ' PC' + (open.length === 1 ? ' has' : 's have') + ' open problems', body: open.slice(0, 10).join(' · ') + ' - open PC Doctor -> 🩺 Fixes, or ask Claude.' }, cfg, true).catch(() => {});
  }
  // morning summary at lab/cfg sumHour (IST, default 9 -> the :35 tick = 9:35 am), once a day: counts + fixes of the last 24 h + ✨ AI paragraph
  const ist = new Date(now + 5.5 * 3600000), day = istDate(now);
  if (ist.getUTCHours() === (+cfg.sumHour || 9) && st.sumDay !== day) {
    patch.sumDay = day;
    const cnt = { green: 0, yellow: 0, orange: 0, red: 0, purple: 0, off: 0 }, bad = [];
    for (const [h, n] of Object.entries(nowRows)) { if ((pcs[h] || {}).old) continue;
      const lv = n && n.t > now - 30 * 60000 ? (n.lv || 'green') : 'off'; cnt[lv] = (cnt[lv] || 0) + 1; if (LEVEL[lv] >= 2) bad.push(nm(h) + ': ' + clip(n.v, 60)); }
    const fixes = [];   // lab/fixlog/<IST date>/<hwid>/<id> - today + yesterday only
    for (const d of [day, istDate(now - 86400000)]) { const fl = (await db5(env, 'GET', 'lab/fixlog/' + d)) || {};
      for (const [h, x] of Object.entries(fl)) for (const f of Object.values(x || {})) if (f && f.t > now - 86400000) fixes.push(Object.assign({ h, name: nm(h) }, f)); }
    const fixTxt = fixes.length ? fixes.length + ' fix' + (fixes.length === 1 ? '' : 'es') + ' in the last 24 h (' + fixes.filter(f => f.ok).length + ' worked)' : 'No fixes in the last 24 h';
    const total = Object.values(cnt).reduce((a, x) => a + x, 0);
    const base = total ? '🟢 ' + cnt.green + ' healthy · 🟡 ' + cnt.yellow + ' · 🟠 ' + (cnt.orange + cnt.purple) + ' · 🔴 ' + cnt.red + ' · ⚫ ' + cnt.off + ' off. ' + fixTxt + '.' : 'No PCs have reported yet.';
    let ai = '';
    if (total && cfg.aiSummary !== false) {
      const used = (await db5(env, 'GET', 'lab/ai_use/' + day)) || 0;
      if (used < (+cfg.aiMax || 50)) {
        const r = await aiRun(env, [{ role: 'system', content: 'You write a 2-3 sentence morning note about a college computer lab for its admin, plain simple English, no lists, no greetings. Mention what needs attention first. Use only the data.' },
          { role: 'user', content: base + '\nProblems: ' + (bad.slice(0, 20).join('; ') || 'none') + '\nFixes: ' + fixes.slice(-15).map(f => f.name + ' ' + f.fix + (f.ok ? ' ok' : ' failed')).join('; ') }], 220, '').catch(() => ({}));
        if (r.text) { ai = r.text; await db5(env, 'PUT', 'lab/ai_use/' + day, used + 1); }
      }
    }
    await db5(env, 'PUT', 'lab/sum/' + day, { at: now, base, ai, cnt, fixes: fixes.length, bad: bad.slice(0, 30), quiet: !(cnt.red || fixes.some(f => !f.ok)) });
    // user 23-Nov-2026: no daily notice - only when a PC has a problem (🟠/🔴) or a fix failed
    if (cfg.alertsOn !== false && total && (bad.length || fixes.some(f => !f.ok)) && !(await labNotifOff('sum'))) await saEvent({ kind: 'lab', color: cnt.red ? 'red' : 'blue', title: '🖥️ PC Doctor morning summary', body: base + (ai ? '\n✨ ' + ai : ''), by: 'PC Doctor', link: 'lab.html' });
  }
  // 6 / 13: release channel - when every test PC (lab/cfg/test) runs the newest agent build and reports within 15 min for testHoldH hours,
  // lab/cfg/relOk = that build and every other PC takes it at its next hourly check (no test PCs = the loader's own 2 h wait)
  try {
    const lv = await fetch(RAW + 'pcdoctor/lab-version.json?t=' + now).then(r => r.ok ? r.json() : null).catch(() => null);
    const tests = (cfg.test || []).map(x => String(x).toUpperCase());
    if (lv && lv.agent && tests.length && (cfg.relOk || 0) < lv.agent.build) {
      const ver = (await db5(env, 'GET', 'lab/ver')) || {};
      const tp = Object.keys(pcs).filter(h => tests.includes(h.toUpperCase()) || tests.includes(String(nm(h)).toUpperCase()));
      const hold = (+cfg.testHoldH || 2) * 3600000;
      const okAll = tp.length && tp.every(h => (ver[h] || {}).build >= lv.agent.build && now - ((ver[h] || {}).at || now) >= hold && now - ((nowRows[h] || {}).t || 0) < 15 * 60000 && !((ver[h] || {}).rolledBack && ver[h].rolledBack.build === lv.agent.build));
      if (okAll) { await db5(env, 'PATCH', 'lab/cfg', { relOk: lv.agent.build }); patch.rel = { build: lv.agent.build, t: now }; }
    }
  } catch (e) { patch.relErr = String(e.message || e).slice(0, 120); }
  try { await labGridPublish(env, [nowRows, pcs, cfg, null]); } catch (e) { patch.gridErr = String(e.message || e).slice(0, 120); }
  await db5(env, 'PATCH', 'lab/wstate', patch);
}

export default {
  // the timers: 9:15 pm IST + 9:45 pm backup (release); v4: SCR_CRON -> the college scraper at SCR_TIMES only; v5: PUC_CRON -> PUC at PUC_TIMES
  async scheduled(event, env, ctx) {
    // v6 (12-Oct-2026: the dashboard can store a timer as "... * * 2-7" instead of "MON-SAT"): the two release timers are recognised by
    // their exact time (minute + hour); every other timer is a scraper timer, and the minute decides which scraper (if any) runs
    const c = String(event.cron || '').trim().replace(/\s+/g, ' ');
    const d = new Date(event.scheduledTime), hm = String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
    // v9: the old backup timer "15 16" became "0,15 16": 16:00 UTC = 9:30 pm IST usage alert, 16:15 = the 9:45 pm backup release
    if (/^(45 15|15 16|0,15 16) \* \* \*$/.test(c)) {
      if (hm === '16:00') { ctx.waitUntil(saUsage()); return; }
      ctx.waitUntil(startOrAlert(startRelease(env, 'Cloudflare timer ' + (hm === '15:45' ? '45 15' : '15 16')), 'The 9:15 pm widget release')); return;
    }
    // v10 (user, 19-Oct-2026): the 3 daily timers became ONE (the free plan allows 5 timers in all): "0,5,15,45 12,15,16 * * *"; only these
    // times do anything: 12:05 UTC = 6:05 pm IST Placement usage alert (davan-scraper learn-usage.yml), 15:45 = 9:15 pm release,
    // 16:00 = 9:30 pm usage alert, 16:15 = 9:45 pm backup release; the other minutes of the cross product (12:00 / 12:15 / 12:45 ...) are ignored
    if (c === '0,5,15,45 12,15,16 * * *') {
      if (hm === '12:05') { ctx.waitUntil(startOrAlert(startPlacement(env), 'The 6:05 pm Placement usage')); ctx.waitUntil(wupdDaily().catch(e => saEvent({ kind: 'widgets', color: 'red', title: '❌ 6:05 pm widget alert failed', body: String(e.message || e), by: 'Cloudflare' }))); }
      else if (d.getUTCDay() === 0 && ['12:15', '12:45', '15:00', '15:15'].includes(hm)) ctx.waitUntil(coachRun(env).catch(() => {}));   // v13: Sunday coach notes
      else if (d.getUTCDay() !== 0 && ['12:15', '12:45', '15:00'].includes(hm)) ctx.waitUntil(ratesAiRun(env).catch(() => {}));   // v15: ✨ gold / silver paragraph
      else if (hm === '16:00') ctx.waitUntil(saUsage());
      else if (hm === '15:45' || hm === '16:15') ctx.waitUntil(startOrAlert(startRelease(env, 'Cloudflare timer ' + (hm === '15:45' ? '45 15' : '15 16')), 'The 9:15 pm widget release'));
      return;
    }
    if (c === IG_CRON || c === IG_CRON_OLD) {
      ctx.waitUntil(moneyPending(env).catch(e => console.log('money pending', e && e.message)));   // v41: one run for remembered starts
      ctx.waitUntil(newsTimer(env, d).catch(e => console.log('news timer', e && e.message)));   // v36: gold / silver / IBJA rates job every 15 min
      // v37 (user, 14-Dec-2026: "MY PICKS still says ready 2:20 pm" at 6:55 pm - GitHub ran money.yml's 6:47 pm timer hours late, at night):
      // the worker starts My Money's job on time. Mon-Fri 9:35 am, 3:35 pm and 6:50 pm IST (no 12:35: money v2.76 dropped the midday run to save GitHub minutes) (My Picks ~7 pm); Sat / Sun 11:50 am.
      // v38 (16-Dec-2026, money v3.50 🏦 Dhan token lasts 24 h): Sat / Sun also 9:50 pm IST, so no gap is longer than ~17 h.
      // GitHub's own timers in money.yml stay as a late backup (a second run only refreshes the same data).
      { const wd = d.getUTCDay(), wk = wd >= 1 && wd <= 5;
        if ((wk && ['04:05', '10:05', '13:20'].includes(hm)) || (!wk && ['06:20', '16:20'].includes(hm))) { _moneyLast = 0; ctx.waitUntil(startMoney(env, 'timer').then(r => { if (!r.ok) return saEvent({ kind: 'money', color: 'red', title: '❌ My Money job did not start', body: r.msg }); }).catch(e => console.log('money timer', e && e.message))); } }
      if (d.getUTCMinutes() !== 5) return;   // v20: the same hourly timer - 📲 widget-update alert every hour, Instagram 5:35 am - 11:35 pm IST as before
      ctx.waitUntil(wupdHourly().catch(e => console.log('wupd hourly', e && e.message)));
      ctx.waitUntil(labHourly(env).catch(e => console.log('lab hourly', e && e.message)));   // v18: 🖥️ PC Doctor
      if (d.getUTCHours() === 1) ctx.waitUntil(igTimer(env).catch(() => {}));   // user, 26-Nov-2026: Instagram ONCE a day at 6:35 am IST (was hourly; saves free Actions minutes). The staff app "Run now" still starts it any time.
      if (d.getUTCHours() === 14) ctx.waitUntil(actionsCapCheck(env).catch(e => console.log('actions cap', e && e.message)));   // v30: 7:30 pm IST, once a day
      return; }   // v16: hourly Instagram, every day incl. Sunday
    if (d.getUTCDay() === 0) return;
    const puc = c.split(' ')[0].split(',').indexOf('4') >= 0;   // the PUC timer's minutes are 0,4,18,30,34,48; the college one's 0,15,30,45
    if (puc) { if (PUC_TIMES.indexOf(hm) >= 0) ctx.waitUntil(timedScrape(env, ctx, PUC_WORKFLOW, hm, d, 'The PUC scrape')); return; }
    if (SCR_TIMES.indexOf(hm) >= 0) ctx.waitUntil(timedScrape(env, ctx, SCR_WORKFLOW, hm, d, 'The college scrape'));
  },
  // GET /            -> health check (no release)
  // GET /?now=1      -> "Release now" from the staff app: the job releases only if the Super Admin pressed it
  // GET /?log=CODE   -> a widget log request (log-request.yml -> log-req.json)
  async fetch(request, env) {
    const u = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response('', { headers: CORS });
    if (request.method === 'GET' && u.pathname === '/lab/raw') {   // v25: PC Doctor files through our own server when a PC cannot reach raw.githubusercontent.com (each file is still checked against its SHA-256 on the PC)
      const p = String(u.searchParams.get('p') || ''); if (!/^(lab-version\.json|src\/[A-Za-z0-9._-]{1,40})$/.test(p)) return new Response('not allowed', { status: 400, headers: CORS });
      const r = await fetch('https://raw.githubusercontent.com/harshgujjar/davan-attendance/main/pcdoctor/' + p + '?t=' + Date.now());
      return new Response(await r.arrayBuffer(), { status: r.status, headers: Object.assign({}, CORS, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }) });
    }
    if (request.method === 'POST' && u.pathname === '/sa') {   // v9: Super Admin alert
      let b = {}; try { b = JSON.parse(await request.text()); } catch (e) {}
      let r; try { r = await saIncoming(env, b); } catch (e) { r = { ok: false, msg: String(e.message || e) }; }
      return new Response(JSON.stringify(r), { headers: CORS });
    }
    if (request.method === 'POST' && u.pathname.startsWith('/lab/')) {   // v18: 🖥️ PC Doctor (DB5)
      let b = {}; try { b = JSON.parse(await request.text()); } catch (e) {}
      const fn = { '/lab/tok': labTok, '/lab/pc': labPc, '/lab/alert': labAlert, '/lab/ai': labAi, '/lab/cmd': labCmd, '/lab/cmdres': labCmdRes, '/lab/purge': labPurge, '/lab/mesh': labMesh, '/lab/secret': labSecret, '/lab/pcsecret': labPcSecret, '/lab/setpw': labSetPw, '/lab/diag': labDiag, '/lab/meshdel': labMeshDel }[u.pathname];
      let r; try { r = fn ? await fn(env, b) : { ok: false, msg: 'unknown /lab route' }; } catch (e) { r = { ok: false, msg: String(e.message || e) }; }
      return new Response(JSON.stringify(r), { headers: CORS });
    }
    if (request.method === 'POST' && u.pathname === '/ai') {   // v11: AI for the staff app (Super Admin test box first)
      let b = {}; try { b = JSON.parse(await request.text()); } catch (e) {}
      let r; try { r = await aiIncoming(env, b); } catch (e) { r = { ok: false, msg: 'AI error: ' + String(e.message || e) }; }
      return new Response(JSON.stringify(r), { headers: CORS });
    }
    if (u.searchParams.get('marks')) return new Response(JSON.stringify(await startMarks(env, String(u.searchParams.get('marks')).trim(), u.searchParams.get('cls') || '')), { headers: CORS });
    if (u.searchParams.get('log')) return new Response(JSON.stringify(await logRequest(env, String(u.searchParams.get('log')).trim().toUpperCase())), { headers: CORS });
    if (u.searchParams.get('news') === '1') return new Response(JSON.stringify(await startNews(env)), { headers: CORS });   // v36: start the rates job now (test / Rates page)
    // v39 (user, 17-Dec-2026: "live order alert"): Dhan postback - Lakshmi's Dhan token is made with the Postback URL https://davan-release.harshgujjar.workers.dev/dhan,
    // Dhan POSTs every order update here; on a final status the money job starts at once (it reads the order book, adds the fill, rings the phones via mm/df).
    // Nothing from the body is stored or answered back. Only bodies that look like a Dhan order update count.
    if (request.method === 'POST' && u.pathname === '/dhan') {
      let b = {}; try { b = JSON.parse(await request.text()); } catch (e) {}
      const d = b && (b.Data || b.data || b), st = String((d && (d.orderStatus || d.status)) || '').toUpperCase();
      if (!d || !(d.orderId || d.orderNo) || !d.dhanClientId) return new Response('{"ok":false}', { status: 400, headers: CORS });
      // v40 (user, 17-Dec-2026: "show new order in app at once"): a new or changed waiting order (PENDING, also after a modify) starts the job
      // too, so it shows in My Money within ~2 min (the page refreshes every minute). TRANSIT (the step before PENDING) is skipped: one run per order.
      if (/TRADED|REJECTED|CANCELLED|EXPIRED/.test(st)) return new Response(JSON.stringify(await startMoney(env, 'fin')), { headers: CORS });
      if (/PENDING|TRIGGER/.test(st)) return new Response(JSON.stringify(await startMoney(env, 'now')), { headers: CORS });
      return new Response('{"ok":true,"msg":"noted"}', { headers: CORS });
    }
    if (u.searchParams.get('money') === '1') return new Response(JSON.stringify(await startMoney(env, u.searchParams.get('now') === '1' ? 'now' : '')), { headers: CORS });   // v41: &now=1 = at once
    if (request.method === 'GET' && u.pathname === '/peek5') { const r = await peek5(env, u, request.headers.get('x-peek-key')); return new Response(r.text, { status: r.status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }   // v35: My Money 📬 Check mail now
    if (u.searchParams.get('ig') === '1') return new Response(JSON.stringify(await startIg(env)), { headers: CORS });   // v10: the staff app's Instagram page - Run now / after a command
    if (u.searchParams.get('meshnames') === '1') return new Response(JSON.stringify(await startMeshNames(env, 'sync')), { headers: CORS });   // v34
    if (request.method === 'GET' && u.pathname === '/lab/wall') {   // v34: the desktop logo (Cloudinary) for PCs that cannot reach Cloudinary themselves
      const w = (await db5(env, 'GET', 'lab/cfg/wall').catch(() => null)) || {}, url = String(w.url || '');
      if (!/^https:\/\/res\.cloudinary\.com\//.test(url)) return new Response('no logo', { status: 404, headers: CORS });
      const r = await fetch(url); return new Response(await r.arrayBuffer(), { status: r.status, headers: Object.assign({}, CORS, { 'Content-Type': r.headers.get('Content-Type') || 'image/jpeg', 'Cache-Control': 'no-store' }) });
    }
    if (u.searchParams.get('labdaily') === '1') return new Response(JSON.stringify(await startLabDaily(env)), { headers: CORS });   // v31: PC Doctor page button
    if (u.searchParams.get('now') === '1') return new Response(JSON.stringify(await startRelease(env, 'Release now button')), { headers: CORS });
    // 07-Oct-2026 (user: "show whether my new Cloudflare worker is connected"): gh = the GitHub key really opens the release job
    // (one read-only GitHub call); the staff app's Faculty Class Alerts page and Widget updates card show it. crons = its timers.
    let gh = null, ghMsg = '', scr = null, scrMsg = '';
    if (env.GH_TOKEN) try {
      const r = await fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/' + WORKFLOW, { headers: { 'Authorization': 'Bearer ' + env.GH_TOKEN,
        'Accept': 'application/vnd.github+json', 'User-Agent': 'davan-release-worker', 'X-GitHub-Api-Version': '2022-11-28' } });
      gh = r.status === 200; ghMsg = gh ? 'GitHub key works' : 'GitHub said ' + r.status + (r.status === 401 ? ' (key wrong or expired)' : '');
      // v4: can the same key see the scraper job? (scr false = add davan-scraper to the key's repositories on GitHub)
      const r2 = await fetch('https://api.github.com/repos/' + SCR_REPO + '/actions/workflows/' + SCR_WORKFLOW, { headers: GH_HDR(env) });
      scr = r2.status === 200; scrMsg = scr ? 'scraper timer works' : 'GitHub said ' + r2.status + (r2.status === 404 ? ' - add davan-scraper to the key (Actions: read and write)' : '');
    } catch (e) { ghMsg = 'GitHub not reachable: ' + e.message; }
    return new Response(JSON.stringify({ ok: true, msg: env.GH_TOKEN ? 'ok: key set' : 'GH_TOKEN secret is NOT set yet', gh, ghMsg, scr, scrMsg, ver: 22, sa: true, ai: aiProviders(env), lab: !!env.DB5_SA, now: Date.now() }), { headers: CORS });
  },
};
