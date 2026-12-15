# NOTES - Gold / silver / currency rates
Where it lives (checked 05-Dec-2026): rates.html (page; staff app Rates page embeds it ?embed=1; both widgets open it on tap); staff app notification slots '🥇 Gold & silver', '🚨 Big gold move', '📊 Weekly rates' (src/index.src.html); student portal shows the rates (gold24Rate / gold22Rate / goldSilverAsOf, note when goldprice.dev could not be reached); data made by the news job in repo davan-student-news (scripts/fetch_news.js) into DB3 widgetConfig/...; AI paragraph by the Cloudflare worker davan-release (ratesAiRun).
History of this feature below (moved from HANDOFF.md).

## Open items (15-Dec-2026, 1:15 pm)
- ✅ Tue 15-Dec: runs every ~15 min from 9:04 am IST (chain + Cloudflare), today's IBJA AM rate in by 12:17 pm (goldSilverAsOf 2026-12-15), so the 12:45
  "🥇 Gold & silver today" notification had its data in time. Only open point: ask the user if it arrived on the phone (user wants it for everyone, 13-Dec).
  Mon 14-Dec: the v1.13.0 TODAY-table parser WORKED (ratesAsOfText "IBJA rate of Mon 14 Dec, opening (AM)", goldSilverAsOf 2026-12-14), but the job
  never ran 7:36 am - 3:44 pm IST: GitHub's timer was late and the Cloudflare backup (davan-release newsTimer) gets **403 - its GH_TOKEN has no access to
  davan-student-news**. Fix 15-Dec (davan-student-news fetch-news.yml): the self-chain never stops - every 15 min 9:15 am - 9:45 pm IST Mon-Sat, else
  hourly (and exactly 9:15 am), concurrency group keeps one chain. 15-Dec: the user added davan-student-news to the worker's GH_TOKEN (fine-grained
  token davan-release) - `?news=1` now answers 204 "fetch-news.yml started", so the 15-min Cloudflare backup works too. Gen.java's 60-min window after 12:45 means a rate that arrives later gives no notification.
- Old (fixed 12-Dec): the dated "Previous 30 Days" list got today's row only after midnight, so every rate was one day late.

## Gold / silver analysis (31-Oct-2026)
- News job (repo davan-student-news, scripts/fetch_news.js v1.9.0) writes DB3 `widgetConfig/newsSourceConfig/ratesInsight` (public read; series up to 1 year, amount + % changes,
  buy / wait / sell zones, step plan, `sig` one-liner also put in news.ratesSignal) only when the rates change; limits in `newsSourceConfig/ratesCfg` (buyPct 30, sellPct 70, dipWeekPct 4, planAmount ...).
  rateHistory (DB3 widgetConfig/rateHistory/<day>) is kept 400 days. Before our own log reached back, public silver prices (PUBLIC_SILVER_SEED) fill the chart (dashed).
- `rates.html` (this repo, public) shows it; staff app Rates page embeds it (?embed=1); both widgets open it on tap. The numbers and zones are made by code (no ✨). The ✨ AI paragraph (worker davan-release v15 ratesAiRun, daily timer 12:15 / 12:45 / 15:00 UTC, not Sunday) is written to DB3 ratesInsight/ai once per rate change and shown only when ai.k = k; limits/providers = /ai (DB2 davan_pub/ai_cfg).
- Peek DB3: Action "DB3 peek" in davan-student-news (works now), or davan-scraper DB2 peek db=3 (needs secret SA_DB3 = same key as FIREBASE_SERVICE_ACCOUNT_KEY there - user must add).
- Not done: student portal has no rates page of its own (students reach rates.html from the widget only).
- 03-Nov-2026: rates.html rows renamed "Last 7 days" / "Last 30 days" / "Last 12 months" (rolling windows, were "This week / month / year"); worker v17 prompt says the same. The `sig` one-liner from fetch_news (davan-student-news) not checked.
