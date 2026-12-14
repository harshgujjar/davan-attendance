# GitHub Actions minutes - notes (open items on top)

## Open items
- Watch the end of December: davan-scraper was projected at ~1,850 of 2,000 free minutes before the 14-Dec trim, ~1,650-1,700 after it.
  The worker's ☁️ alert (actionsCapCheck, 65 / 85 / 100 %) is the early warning. If the 85 % alert comes before ~28 Dec, trim more.
- Suggested to the user (not done, his choice): a small spending limit ($2-5) in GitHub → Settings → Billing, so jobs never get blocked again.
- Claude sessions: DB5 peek + DB5 cmd were 272 of 984 minutes (1-14 Dec). Each run is billed a FULL minute even when it takes 15 s.
  Put all paths in ONE peek, read the fix book first, max 2-3 peeks a session (rule from 07-Dec, still not kept).

## Facts
- Only the PRIVATE repo davan-scraper uses the 2,000 free minutes (GitHub Free). davan-attendance and davan-student-news are PUBLIC: free,
  they show as "Gross" on the billing page with the same "Discount" (Billed $0).
- Linux price $0.006 a minute (so $16 = ~2,000 min is not right; 2,000 min = $12). Windows $0.010. Every job is rounded UP to a whole minute.
- Billing page: github.com/settings/billing/usage, Group by: Repository. "Get usage report" mails a CSV (date, repo, workflow_path, quantity).
- Claude cannot read billing from a cloud session (users/.../settings/billing API is blocked); estimate from run times or ask for the CSV.

## History
- Nov 2026: ~23,500 min used, ~21,300 of it "Sync allocations" runs stuck for hours. From ~20 Nov every davan-scraper job failed in 2-3 s:
  "The job was not started because recent account payments have failed or your spending limit needs to be increased" (26-30 Nov: 149 runs, all failed).
  The minutes reset on 1 Dec and the jobs ran again by themselves.
- 07-Dec trim: PUC scrape 1:00 + 5:34 pm only, Scrape no GitHub timers (Cloudflare starts it), backups only when the main run failed, Instagram once a day.
- 14-Dec usage report (CSV, 1-14 Dec), minutes: davan-scraper 984 (Billed $0) · davan-student-news 1,930 · davan-attendance 1,404 Linux + 183 Windows.
  davan-scraper top: DB5 peek 218, Scrape 185, PUC scrape 160, Money prices 139, DB5 cmd 54, DB usage 25, Home Class doctor 24, Auto student digest 24.
  Per day: 86 76 106 141 98 54 69 44 42 57 57 87 16 51 (last 7 days ~50 a day).
- davan-student-news jumped on 11 Dec (~800 min a day): fetch-news.yml now WAITS ~14 min after each 40 s fetch and starts the next run itself
  (IBJA rate every 15 min, 9:15 am - 9:45 pm IST Mon-Sat). On purpose, free (public). Not a bug.
- 14-Dec trim (user: "reduce the busy scraper jobs"): homeclass-doctor every 6 h (was 3 h; HC Admin's Doctor page still runs it when stale),
  money.yml 12:37 pm weekday run dropped (money.html v2.76 texts updated). Saves ~100 min for the rest of December.
  Not changed: Scrape / PUC scrape (Cloudflare timers, attendance), DB usage every 3 h (the staff app's Claude Meter text says 3 h).
- Unused (from 26-Nov): `.github/workflows/ig-posts.yml` in davan-attendance (public, would run Instagram for free; needs secrets IG_TOKEN, SA_DB1,
  SA_DB2, SA_DB4, SCRAPER_PAT here, then point the worker's startIg at it). Not done - the user cannot recover the keys; Instagram runs once a day from davan-scraper.
