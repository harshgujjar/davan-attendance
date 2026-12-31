# Price Calculator changelog (calculator.html + Davan Calculator APK)

Page: edit `src/calculator.src.html` (screens, saving, log) or the CALC block in `business.html` (the sums), raise `ver` / `date` / `stamp` / `news` in `calc-version.json`,
run `node tools/build_calc.js`, then `node tools/test_calc.js`. Every open app reloads itself within a minute. APK: source in davan-scraper widgets/calculator,
`DavanCalculator.apk` + `calc-app-version.json`.

v1.9 (31-Dec-2026) - Packing prices fill by themselves from what was bought last, also in saved items; only what is typed stays with the item. Pairs with My Business v2.25. Functions: `pkAuto, calPk, calV, calSnap, calPkBox`.

v1.8 (31-Dec-2026) - Price paid and Packs how many parcels for each packing item; one parcel is worked out. Tape is its own line. Pairs with My Business v2.20. Functions: `pkEach, calPkBox, calIn_`.

v1.7 (31-Dec-2026) - Box, bubble sheet and tape, bag, paper and printing each have their own box (the total adds up by itself), and "Pieces I have". Pairs with My Business v2.19. Functions: `calPk, calPkBox, calIn_, calSnap, calBoxes`.

v1.2 (27-Dec-2026) - Name is the first box on top, typed once, shown again at Save. Kept when the app closes, and in the log. Pairs with My Business v1.79.

v1.1 (27-Dec-2026) - Add photo / Change photo on every saved item. Full photo goes to Cloudinary (waits on the phone without internet), small one to My Business. addPhoto, hdRun. Pairs with My Business v1.77.

v1.0, app c1 (27-Dec-2026) - First version (user: separate web app and APK, own version, log of what I enter, saved items show in My Business). Works without a login; connecting once
sends saved items to My Business (biz/<id>/cx) and the log to Claude (biz/<id>/in). My Business data is only read. Pairs with My Business v1.76.
