# NOTES - Gold / silver / currency rates
Where it lives (checked 05-Dec-2026): rates.html (page; staff app Rates page embeds it ?embed=1; both widgets open it on tap); staff app notification slots '🥇 Gold & silver', '🚨 Big gold move', '📊 Weekly rates' (src/index.src.html); student portal shows the rates (gold24Rate / gold22Rate / goldSilverAsOf, note when goldprice.dev could not be reached); data made by the news job in repo davan-student-news (scripts/fetch_news.js) into DB3 widgetConfig/...; AI paragraph by the Cloudflare worker davan-release (ratesAiRun).
History of this feature below (moved from HANDOFF.md).

## Open items (12-Dec-2026)
- **Check Mon 14-Dec after 12:30 pm IST**: fetch_news v1.13.0 (davan-student-news) now reads IBJA's separate TODAY table (Purity / AM / PM, no date). Since at least 30-Nov the dated
  "Previous 30 Days" list got today's row only after midnight, so every rate was one day late (rateHistory/<day>.d = day-1) and the 12:45 "🥇 Gold & silver today"
  notification (Gen.java needs goldSilverAsOf = today) never fired. Weekday HTML of that table not seen yet (fix tested on a built sample): peek DB3
  widgetConfig/newsSourceConfig/ibjaDebug/today - `used` = read OK; `seg` shows the real text if the pattern needs adjusting.

## Gold / silver analysis (31-Oct-2026)
- News job (repo davan-student-news, scripts/fetch_news.js v1.9.0) writes DB3 `widgetConfig/newsSourceConfig/ratesInsight` (public read; series up to 1 year, amount + % changes,
  buy / wait / sell zones, step plan, `sig` one-liner also put in news.ratesSignal) only when the rates change; limits in `newsSourceConfig/ratesCfg` (buyPct 30, sellPct 70, dipWeekPct 4, planAmount ...).
  rateHistory (DB3 widgetConfig/rateHistory/<day>) is kept 400 days. Before our own log reached back, public silver prices (PUBLIC_SILVER_SEED) fill the chart (dashed).
- `rates.html` (this repo, public) shows it; staff app Rates page embeds it (?embed=1); both widgets open it on tap. The numbers and zones are made by code (no ✨). The ✨ AI paragraph (worker davan-release v15 ratesAiRun, daily timer 12:15 / 12:45 / 15:00 UTC, not Sunday) is written to DB3 ratesInsight/ai once per rate change and shown only when ai.k = k; limits/providers = /ai (DB2 davan_pub/ai_cfg).
- Peek DB3: Action "DB3 peek" in davan-student-news (works now), or davan-scraper DB2 peek db=3 (needs secret SA_DB3 = same key as FIREBASE_SERVICE_ACCOUNT_KEY there - user must add).
- Not done: student portal has no rates page of its own (students reach rates.html from the widget only).
- 03-Nov-2026: rates.html rows renamed "Last 7 days" / "Last 30 days" / "Last 12 months" (rolling windows, were "This week / month / year"); worker v17 prompt says the same. The `sig` one-liner from fetch_news (davan-student-news) not checked.
