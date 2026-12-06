# money.html changelog (My Money - private app; its data and notes live in the private repo davan-scraper, money/MONEY.md)

- v1.01 (06-Dec-2026): ⬇ Android app link (DavanMoney.apk m1, money-app-version.json); no service worker inside the app (IN_APP).
- v1.00 (06-Dec-2026): first version. Installable web app (own manifest-money.json, icon-money-*, app-sw.js scoped to money.html), passphrase lock, tabs Overview / Shares / Crypto / Settings, charts, Move check, if-sold-today with charges and tax, crypto buys + 5-week plan + 2x card, auto refresh every minute, 🔄, self-update from money-version.json. Data: DB2 mm/* (encrypted, written by davan-scraper tools/money_job.py; app writes only mm/in). Main functions: loadAll, shareCalc, buyCalc, moveCheck, addBuy.
