# business.html changelog (My Business - the online store page; plan and notes in the private repo davan-scraper, meesho-seller/)

v2.38 (2-Jan-2027) - his Amazon shop beside the Meesho one: My Amazon shop button on Home and the Amazon tab, Share shop asks Meesho / Amazon / both, an Amazon product share also carries the shop link, name and link can be changed in Business details (a pasted link is shortened to the whole shop). Data: store.azShop, azName, azShopSet; no extra reads. Functions: azShopUrl, azShopFix, shops, shopBtn, shopBox, shareBox, ACT.shop, ACT.shareShop.
v2.37 (1-Jan-2027) - the shaker pack of 2 showed twice on the Amazon tab (listed, and again under Yet to be listed). Its new Amazon listing was joined to the single jar, because only the first 40 letters of the title were compared. Now the product filled on the laptop, then the pack number, decide. Amazon's profit uses the cost already typed for the product. No new database paths or reads. Functions: mkAll, azMoney.
v2.36 (1-Jan-2027) + watcher v5.1 - Add to Amazon said 51 of 95 although he had filled the form on Amazon: the sheet counted only the app's own answers. Now what stands on his Amazon form is used too ("On Amazon now"), and wins over the app unless he typed or approved here later; the time it was read is shown. Amazon's long "All attributes" form is sorted to its 6 pages, and its optional boxes his goods do not need (gift, pallets, sale dates, leagues) are hidden while empty. Watcher: needed boxes by Amazon's own mark, the long form's titles, price boxes and quantity. No new database paths or reads. Functions: azMine, azKey, azNow, azSeen, azSheet, azSay, azSave, azBox; watcher readForm, formRows, boxesFor.
v2.35 (1-Jan-2027) + watcher v5.0 - Amazon said 11 errors although the boxes had text: the watcher told Amazon's boxes "changed" without the value. Now it goes into the box, types, hands the value over in the event (Firefox: object made by the page), and leaves the box; list boxes (Item Type Name, Color, Color Map) wait for the list and press the line that is exactly the same; on a tap of Fill the same text is typed again in boxes that already have it. Red boxes of Amazon are written to the log. Color Map fills from the Meesho colour, Model Name from the SKU (KJ-SHAKER), both needed. Checked in real Firefox with Tampermonkey. No new database paths or reads. Functions: azColMap, azCode, azExtra, azSheet; watcher setVal, hostChange, leave, pred, nextPred, optLines, tellErrors, fill.
v2.34 (1-Jan-2027) + watcher v4.9 - Add to Amazon page by page, as the mockup he approved: summary on top (filled / needed / optional), Amazon's 6 pages with number and colour, every label numbered 3.1, 3.2 in the order of his own Amazon form, red / orange / green, All / Empty / Filled, pencil to change; laptop = summary left, labels 2 across. The old Check first boxes moved to the Offer page. HSN Code fills by itself in External Product Information Entity; AI never answers Yes / No questions (an old AI "No" is dropped); the parcel size of a pack is EMPTY until measured and is no longer sent as the size of one piece. Watcher: Yes / No choices by value or words, his own choice kept; labels sent in Amazon's order. No new database paths or reads. Functions: azPages, azSum, azOne, azFlush, azYN, azSheet, azSeen, azWrite, whyEmpty; watcher raIs, fill, seeTab.
v2.33 (1-Jan-2027) - AI is on: worker davan-bizai deployed (Workers AI, free daily limit), tested with the real models. AI fills only boxes without a written text, so the shaker pack keeps its approved description and bullets; durability / easy-to-clean claims are dropped too; model order in amazon-ai.json (Mistral first, it stayed closest to the facts). Functions: azClean, azWrite, azInit, azSheet.
v2.32 (1-Jan-2027) + watcher v4.8 - the item's own size, weight and capacity on Amazon's Product Details are filled from the Meesho details (user: "I have already used this data in Meesho, why are we not using that"): any box named length / width / height / depth / weight / capacity / volume / size, with its unit; parcel, maximum and count boxes are left to their own numbers. The sheet carries the numbers (f) in azl2. Functions: factFor (both files), azNums, azSheet, azPublish, boxesFor, pickOpt.
v2.31 (1-Jan-2027) + watcher v4.7 - every empty Amazon box says why (user: "per label should tell me why you have not filled"): no answer in the app, weigh / measure / count it, only if printed on the packet, only for electric goods, or "your app has X but the box did not take it / it is not in Amazon's list". List boxes now match Amazon's words (India = IN). Bug fixed: Fill stopped after 2 of the 5 bullets, because one Amazon box is several parts with one name and each was counted. After Fill the log lists the boxes still empty (amazon still empty: ...). No new data. Functions: whyEmpty (both files), whyRow, pickOpt, optsOf, tellEmpty, moreBullets, drawList, azPages.
v2.30 (1-Jan-2027) + watcher v4.6 - Amazon sheet (user: "my app should know per page what data will come and fill it before I approve; use AI one time"). Add to Amazon shows Amazon's 5 pages, every box with its data and where it came from; red = needed and empty. Approve once; on the laptop one tap on Fill, then each tab fills when opened (once per tab, only empty boxes, never another product or form). The watcher sends the box names of every tab it sees (pg, pid inside az/<id>), so the next product of the same kind has them ready. AI (worker davan-bizai, tools/cloudflare-bizai-worker.js, models and address in amazon-ai.json): description, bullets, highlight, style and other text boxes, once per product, marked with the AI mark; numbers and claims that are not in the product's facts are dropped; it never fills weight, size, brand, maker, country, price. NOT DEPLOYED yet (Cloudflare connector has no Workers permission): the page says AI is not connected. No new database paths; azl2 entries carry at + s:2. Functions: azSheet, azSeen, azPages, azFinal, azBox, azWrite, azClean, azInit, azReady, azPublish, azPull; watcher seeTab, auto, draft, learn, boxesFor, fill.
Watcher v4.5 (1-Jan-2027) - Fill writes the approved description, 5 bullets and Item Highlight of the shaker pack (user: "put this in the watcher so I need not copy and paste"). New data file amazon-text.json: texts by SKU, no new watcher needed for the next product; they win over the app's sheet, his own typing on Amazon wins over them. Fill also presses Amazon's "Add more" until there is a box for each bullet (nothing else is pressed). No database paths. Changed: boxesFor, fill, moreBullets.
Watcher v4.4 (1-Jan-2027) - Amazon box grew taller than the window, its black bar went above the top and could not be dragged (bug of v4.3): it now never goes past the window and scrolls inside. Titles and * are also read when Amazon's Feedback link is not seen; if the brand box has no switch beside it, the log gets how Amazon built that row (amazon row 1..n). Changed: place, formRows, drawList, diag, sr_.
v2.29 (1-Jan-2027) + watcher v4.3 - Amazon form as a list (user: "highlight which is not filled; filled show data, not filled show empty; maximum filled"): every box of the open tab with Amazon's own title, needed ones (*) first, red EMPTY / orange optional / green with its data, count on top, tap jumps to the box, border on the empty field. Fill also turns on Amazon's "does not have a brand name / Product ID" switches when the app has no brand / barcode and the box is empty, sets the barcode kind, and fills Item Highlight, Item Type Name, Included Components (new app field Item Highlight, made from the description, can be typed). Switches are found by the words beside them; their build is logged ("amazon switches"). Nothing is submitted. No new database paths. Functions: azHi, azExtra, azAsk, azPublish; watcher formRows, drawList, swOn, swPress, fill.
Watcher v4.2 (1-Jan-2027) - Updates itself (user: "auto till date updated, ready when I open it"): every Meesho / Amazon page asks our site for the newest watcher first and runs it (GM value `code`, last good copy kept for no internet); Tampermonkey alone looks only after an hour of open browser. If a page blocks it, the box says Tap to refresh, then the install link. Two copies on one laptop: only one runs, the one with the setup code. `watch-tm-1.json` = the fixed file PC Doctor's fix watcher_ready gives Tampermonkey (never change it). Changed: boot, main, claim, show; new tools/build_watch_tm.js.
v2.28 (1-Jan-2027) - Meesho orders update by themselves (user: an order was Shipped on Meesho but the app still said To send). Watcher v4.1 reads the Orders page on the laptop (Pending, Ready to Ship, Shipped, Cancelled) and sends number, SKU, quantity, courier and dispatch date; the app adds a missing order, moves it forward, never back, and a change made by hand stays. Cancelled before sending puts the stock back. Data: DB3 biz/<id>/od (encrypted, written only when something changed, read only when the watcher stamp moves). Needs watcher v4.1. New test tools/test_watch.js (run it too before a watcher release). Functions: odTake, odTime, watchPull; watcher odTab, odRows, sendOrders.
v2.27 (31-Dec-2026) - User: "how to go back" on Add a bill. A Back button at the top goes to Balance; nothing is saved. No data change. Function: `V.bill`.

v2.26 (31-Dec-2026) - User: "I don't know what is my total invest this month, quarter, all time; how to add box or any new packet". Balance starts with Money I put in (goods, packing, other, total, came back, still to come back). Add a bill is one form with buttons (goods, box, bubble sheet, tape, bag, paper, new item, other cost). "No bill yet" finds stock and rolls no bill covers; Add all, correct or skip. A box bill sets that product's box cost; a new item is counted once in its month. Expenses is now Cost of orders sold; bills are always shown. Data: `buys` gets `tp`, `pid`, `aid`, `n`; `store.noBuy`; no new reads. Functions: `billT, billG, inRow, noBills, putIn, bfPut, billOpen`, page `V.bill`, ACT `billAdd, billEd, bf*, pkBuy, pkFix`.

v2.25 (31-Dec-2026) - User: "one time I have added, can't it be auto; if I need change I will use the pencil; here and calculator". Packing prices (`store.pku`) fill every product, every order not yet sent and the calculator with its saved items. The pencil on an order or product changes only that line ("changed by you", Use auto); a total typed in the calculator or the product form stays. Sent orders never change. The box is each product's own. On the first open old copies of the prices are replaced once. Data: `pkx`, `pkl` on products, `pkx` on orders, `pka` in calculator items; no new reads. Amazon-only listings keep their own packing box. Pairs with calculator v1.9. Functions: `pkAuto, pkSync, pkSet, pkKeep, pkBack, calPk, calV, calSnap, calSync, csOk, costKv, move`, ACT `cost1, pkBack`.

v2.24 (31-Dec-2026) - User: "serial number and colour coding in Income orders also", "picture missing, stock not showing" (glue stick, only on Amazon), "star animation is okay but Alpha is also animating". Income rows have a coloured number, photo and a green / yellow state. A product that is only on Amazon takes photo, stock and cost from the Amazon listing, and its stock counts in the stock value. In the logo the centre star and "lpha" were one shape; now they are two, so only the star twinkles. No data touched. Functions: `amN, amOnly, balProds, balSum, V.money`, `LOGO`.

v2.23 (31-Dec-2026) - User: "add serial number and colour coding, in Orders page no colour coding, only Meesho, you did not add Amazon and Flipkart". Product rows (Balance and the My products table) have a coloured number and the state on all three sites. Orders: every order, Meesho bags, Packing prices and Add orders has a colour bar, the tabs have their own colour, and the card is split into Customer, Money, You need, Steps. No data touched. Functions: `rNo, siteAll, itOf, balProds, pTable, azRows, subBar, OSC, V.orders, oInfo, oSteps, bagBox, pkRows, paint`.

v2.22 (31-Dec-2026) - User: "Meesho messages, bank account, app log, business details: show or hide, default hide". In Settings these four have Show / Hide and close again when he leaves the page. The Home line about messages not read opens them directly. No data touched. Functions: `fold, V.set, go`, ACT `msgs`. Also the approved colour mockup: every heading is a numbered colour bar, one colour per meaning (to do orange, orders blue, money green, calculator / quick actions purple, GST dates / Settings pink, products teal, buying brown), same colours in the bottom bar and on selected tabs (`paint, pgCol, HC, HM`).

v2.21 (31-Dec-2026) - User: "here put calculator also". The bottom bar has a sixth button, Calculator, between Products and Balance; it stays lit on Saved items too. No data touched. Function: `draw` (nav).

v2.20 (31-Dec-2026) - User: "bubble sheet, tape and Meesho bag are a one-time purchase, how to check per one". In the calculator each packing item has Price paid and Packs how many parcels; one parcel is worked out. The price of bubble sheet, tape, bags and paper is shared: a new one goes to every product with its packing in parts, orders already sent keep theirs. Orders has "Packing prices" with parcels packed, Home says when a roll is nearly finished, and a packing bill can set the price (new bags also join the bag count). Tape is now its own line. Data: `store.pku`, `a.. n.. ptape` in calculator items, `pk n` on buys. Pairs with calculator v1.8. Functions: `pkEach, calPkBox, calIn_, pkSet, pkBuys, pkUsed, pkNear, pkRows, pkAsk, billPk, pkKeep, calSync, csOk`, ACT `pkBuy`. Also: a phone call from a contact with "Meesho" in the name no longer shows as a message "I could not read" (`evOk`, cloud `money_biz.is_biz`); nothing is deleted, old ones are hidden. A saved calculator item shows the photo its product already has, also in the Calculator app (`calOwner, photos, itemPics`, `phOf` on the item; one photo write per item).

v2.19 (31-Dec-2026) - User: "product, box, tape, bag, paper to print, all this should be auto when I list it from the calculator", "if approved it should go to the balance sheet also", "two things, expenses and income". The calculator has one box for each cost of a parcel and "Pieces I have"; the last used costs fill the next item. Approve gives the product its costs and stock. A cost changed on an order or product goes back to the calculator; "Open in calculator" makes an item for an older product. Orders show what the parcel needs. The Balance page is now 1. My products, 2. Income, 3. Expenses with Income - Expenses; GST return, bills and payments are under one button. A stock bill can add to the stock. A live product keeps its SKU on approve. Data: `store.pk`, `pbox pwrap pbag pprn have` in calculator items, `pid n` on buys. Pairs with calculator v1.7. Functions: `calPk, calPkBox, pkSum, pkOf, calIn_, calSnap, calFrom, calSync, pkKeep, csOk, balSum, balProds, V.money, oSteps`, ACT `calOf, cost1, billAdd`.

v2.18 (31-Dec-2026) - User: "which is fixed leave it, which I can change give an edit option". On an order and on the product page, Product, Box, Bubble sheet + tape + printing and Meesho bag each have ✏️; Bank, GST and Invoice stay plain. A change on an order asks if the next orders use it too. "Correct my costs" is replaced by this. Data: `pk` also on orders. Functions: `pkOf, costKv, edB, move`, ACT `cost1`.

v2.17 (31-Dec-2026) - Buyer, invoice, profit and steps on each order; the Balance page.
- User: "I should have my own balance sheet", "invoice details, what is profit, who is been shipped, nothing is showing", "simplify this so it will be easy for the next orders".
- Order cards show who it goes to (name, town, state from the label; the street address is never kept), the invoice, simple sums and 7 steps to tick. 1st / 2nd / 3rd order on Home and on the product page; a tap opens the order.
- Statement is now Balance: month, quarter or all time, with profit, orders and sales, where the bank money goes, GST to pay with dates, principal today, bills (add / correct) and payments.
- "Correct my costs" on a product: product, box, bubble sheet + tape + printing, Meesho bag. A sent order keeps the cost of its day (`o.cst`, `o.pck`).
- Tester text says 240 V; an Amazon name never loses "Pack of 2". Labels in Download are read once more to get the names.
- Data: same encrypted business data, new fields `who, town, cst, pck, step` on orders, `pk` on products, `gst, kind` on buys. No new reads.
- Functions: `labOf, labPut, autoLabels, move, oMoney, oProfit, oInfo, oSteps, oRow, homeOrders, prodOrders, packKv, balP, balSum, balGst, billAsk, V.money, azShort`, ACT `oDet, openO, oStep, costs, balK, balOff, billAdd, billEd, billAll`.

v2.16 (31-Dec-2026) - A label downloaded on the phone now adds itself (user: "it should auto take and update it"). In the My Business app b9, Orders has an Auto labels switch; after one Android file-access approval the app looks in the Download folder every 5 seconds while open and on every return, reads each new PDF with "label" in its name once, and fills the order. With the app closed a notification opens it. The same label is never added twice; an unknown product is asked on the card, not in a pop-up. Data: as v2.15; the list of files already read stays on the phone; one read of the orders before a new label is added. Pairs with app b9. autoLabels, labAuto, labApp, labPut, ACT.labOn.

v2.15 (30-Dec-2026) - After the first two Meesho orders (user: build all four). 1) Add label PDF on the Orders page fills the order: number, product, courier, tracking number, GST and total of the real invoice; the customer's name and address are never kept, only the state. 2) Every order has a send-by day (order day + 1, can be changed) and a reminder on Home; the cloud job alerts the evening before, on the day and when late, until Sent is tapped. 3) Label is late / label ready, also from Meesho's WhatsApp message; a Meesho message the app cannot read is alerted too. 4) Meesho bag count: one off for each parcel sent, warns when low. A message order now gets the right product or asks, before it always took the first one. Data: new fields on orders (due, lab, late, awb, courier, gst, inv, invNo, state, sentAt, noBag), store.bags; no new database reads or writes. The PDF reader (pdf.js, 1.4 MB, js/pdf-3.11.174*) loads only on Add label PDF. Pairs with davan-scraper tools/money_biz.py. labOf, labRead, labPut, labFiles, prodIn, dueOf, bagLeft, bagBox, hotRow, oProfit, oCard, V.orders, applyEvents.

v2.14 (28-Dec-2026) - Open Seller Central showed twice, on the card and again at the bottom (user). The bottom one now shows only when no listing card is there. V.amz, mkPage.

v2.13 (28-Dec-2026) - Removing a product was only at the bottom of Edit price, stock (user could not find it). Now Remove from the app is under Details on all three tabs, as on Amazon; it asks first and says what stays. No new data (del mark on the product, as before). pCard, mkCard, ACT.delP.

v2.12 (28-Dec-2026) - Meesho had no Details button, a tap on the photo or name opened another page (user). Now every card on the Meesho, Amazon and Flipkart tabs has Details, which opens under the card and hides with the same button. Same segments everywhere: Earning on one order, Photos, the form (one sentence, boxes on a tap); Meesho also has pricing, price breakdown and Changes. Items not listed yet show the calculator's estimate for that site. No new data. opn, detBtn, mkEarn, msEarn, msPh, msForm, mpCards, azCards, mkCard, pCard, ACT.azOpen, ACT.msEdit. Also: the general buttons (Add another product, Shared photos ...) are gone from the page of a not-listed product too; they are at the bottom of Products (user).

v2.11 (28-Dec-2026) - Product page was long (user). Changes shows only the newest one, the older ones open on a tap; the Meesho form is one sentence (boxes filled, what is missing, GST, HSN, price, MRP, stock) and its boxes open on a tap. Both closed by default, also when another product is opened. No new data. formSay, PGO, bankCard, V.products, deskLay.

v2.10 (28-Dec-2026) - The page of a listed product had buttons he does not need there (user). Removed on listed items: Check with Meesho, Type the shop page price, Add another product, Add from Meesho form, Shared photos, How to add a catalog, Product list (the general ones stay on the Products page). Packed weight and Take or pick photos stay. Not-listed items unchanged. Also: the price breakdown showed tax 0, and Meesho pricing showed the bank amount rounded up; both now exact. No new data. onMs, pCard, V.products, bankCard, marketCard.

v2.09 (28-Dec-2026) - On a phone, Check as a buyer broke into two lines on the Amazon card. Share and Details now stand side by side, the other two buttons are full width. azCards.

v2.08 (28-Dec-2026) - Amazon cards had different buttons: Share only when Live, Open Seller Central only when not (user). Now every listing with an ASIN has Share, Check as a buyer and Open Seller Central. Share asks first when buyers cannot order yet. No new data. azCards, ACT.azShare.

v2.07 (28-Dec-2026) - Products: two groups on the Meesho, Amazon and Flipkart tabs, Listed on top and Yet to be listed below, each with its count (user). Waiting and blocked items are in Listed, after the live ones. The Meesho list now uses the same 3 across grid. No new data. mkTwo, mkPage, V.products, deskLay.

v2.06 (28-Dec-2026) - Amazon tab showed not-listed items first and every detail open (user). Listed first, then forms being filled, then not listed; each listing is one card with customer price and my profit, the rest behind Details. azCards, mkPage.

v2.05 (28-Dec-2026) - A half-filled Amazon form (only Amazon's SKU) showed as a product of its own (user). Not listed in Products or Home; still on the Amazon page. azReal, mkAll, azRows.

v2.04 (28-Dec-2026) - Bug: once the SKU was typed on a new Amazon form, the product counted as listed (Waiting) and left the laptop list. A form with no ASIN and no status is not a listing. Also: an item showed twice when Amazon gave another SKU; now matched by name too (user). mkStat, mkAll.

v2.03 + watcher v4.0 (28-Dec-2026) - Learn (user): after Fill, boxes he types on Amazon are remembered per product on the laptop and filled next time; shop-wide ones (packer, country, batteries, DG, condition, shipping) fill every product; the box lists empty boxes on the tab; Replace button explained; model, part number, packs added. learn, boxesFor, takeForm, fill.

v2.02 + watcher v3.9 (28-Dec-2026) - The list still showed everything (user): an app copy on the old version kept sending all products. The approved list now has its own place (azl2). Photos also from cloud and Meesho pictures. azPublish, azThumb, loadSheets.

v2.01 + watcher v3.8 (28-Dec-2026) - The watcher list shows only products approved (Ready for Amazon), not changed since and not on Amazon, numbered in the order approved, with a 56 px photo (about 3 KB each in azl) (user). azApproved, azThumb, showFill.

watcher v3.7 (28-Dec-2026) - The Amazon box was fixed in one corner (user): drag it by the bar, − / + makes it small or full, remembered. amazon(), place.

v2.00 (28-Dec-2026) - Add to Amazon no longer asks for what Meesho already has: weight, size, brand (user). azAsk, azSave.

v1.99 + watcher v3.6 (28-Dec-2026) - A drop-down of all products in the watcher (user), with what is missing for each. The app sends it to DB3 biz/<id>/azl (encrypted, a few KB a product, only when it changes; the watcher reads it every 30 s). azPublish, showFill.

watcher v3.5 (28-Dec-2026) - Product image (AI) screen: Fill puts keywords and instructions there (user); on the form, Replace with my details overwrites the AI's text with the app's. aiBoxes, fillAI, fill(x, over).

watcher v3.4 (28-Dec-2026) - On the first Add product screen there was no Fill button (user). Buttons show on every listing screen, say when no sheet is ready, and find Item Name and a few boxes by their title. showFill, byTitle.

v1.98 + watcher v3.3 (28-Dec-2026) - Add to Amazon (user): tap Amazon: Not listed, the Meesho details are turned into Amazon boxes, he fills only price, stock, parcel weight and size, brand, barcode; Ready saves DB3 biz/<id>/azf/<product> (encrypted, a few KB); the watcher shows Fill buttons on listing pages and fills empty boxes, never submits. azBoxes, V.azadd, azReady, fill, setVal.

v1.97 + watcher v3.2 (28-Dec-2026) - Amazon's own "Total fees" and the Revenue Calculator delivery are read by the watcher and used in the profit (user). Bug: the open calculator panel was counted as more listings ("3 listings read"). readList, takeList, azMoney.

v1.96 + Price Calculator v1.6 (28-Dec-2026) - Mockup not-listed-v1 built (user): Products tabs with logos, filter buttons with counts (All, Not listed, Waiting, Live, Blocked, Cannot order, Losing views, Loss), a chip per site on every card, Not listed cards with the calculator's price for that site; part 10 sites are big logo buttons and decide where an item shows. Meesho items are matched to Amazon by SKU. mkAll, mkStat, mkOn2, mkTabs, mkSites, mkCard, mkPage.

v1.95 + Price Calculator v1.5 (28-Dec-2026) - Compare packs on Amazon / Flipkart showed "-" when the price was below the delivery; now every row and the loss amount show (user). calSide.

v1.94 + Price Calculator v1.4 (28-Dec-2026) - In the calculator every Meesho / Amazon / Flipkart word has its small logo inline, letter height (user). mkLogos.

v1.93 (28-Dec-2026) - Meesho product cards have Open Supplier Panel and Check as a buyer, like Amazon (user); the link is asked once. pCard, meeBuyer.

v1.92 + Price Calculator v1.3 (27-Dec-2026) - A logo switch at the top of the calculator (Meesho / Amazon / Flipkart, user): every part uses that site's charges; part 10 has the logos; the Price Calculator app now has parts 10 and 11 too. Saved items keep the site (mkt). inMk, mkFee, mkG, mkSwitch, calForm, calBody.

v1.91 (27-Dec-2026) - Calculator part 10: Meesho, Amazon and Flipkart side by side (same customer price, and the price each needs for the wanted profit), where I sell saved with the item; Save this work is now part 11 (user). calMkt, mkAt, mkNeed, mkForm, mkPick. Saved items gain mkq, mkp, mkw, amsh, fksh, mkon.

v1.90 (27-Dec-2026) - Amazon profit card (user): each listing shows customer price (yellow), every fee, what Amazon pays, profit and the lowest price, without tapping. He types the cost once; packing 15, delivery 65 (estimate) and GST 18 can be changed. Home rows show the profit. azMoney, azEarn, azSet, azPull.

v1.89 (27-Dec-2026) - Amazon listings show two badges (user): Seller (from Seller Central) and Buyer (Live only when Add to Cart was seen; else cannot order / not checked / store is off). azBadges.

v1.88 + watcher v3.1 (27-Dec-2026) - The app said Live while the product page said Currently unavailable (user). Seller Central's Active is not enough: the watcher now also reads our own product page (only when opened, nothing else on amazon.in) into biz/<id>/azb/<ASIN>, and Store Status into azs. Live only when a buyer sees Add to Cart. buyer, readStore, azLive, azState. Data: a few bytes each.

v1.87 + watcher v3.0 (27-Dec-2026) - Bug: the Amazon boxes vanished (user). The watcher removed a saved box when the page showed it empty (loading or closing). Saved boxes are now kept, in the watcher and in the app. takeForm, azPull.

v1.86 (27-Dec-2026) - Bug: Amazon sends ACTIVE in capitals, so an active listing was not treated as live and had no Share. Now shows Live. azCards, azRows.

v1.85 (27-Dec-2026) - Every box in the Amazon "All boxes" list has a serial number (user). azCards.

v1.84 + watcher v2.9 (27-Dec-2026) - The Amazon pages broke the 3-across laptop rule (user): now a .azg grid, each listing as listing / photos / boxes cards. Photos can be added in the app and are copied from Amazon uploads. The inventory reader took the highlights as the name and no status. azCards, azPhoto, readList, addPhotos. Data: up to 4 photos of 400 px in the listing (about 100 KB). Home and the product list show the marketplace logo beside each product, Amazon included. mkLogo, azRows.

v1.83 (27-Dec-2026) - Products has Meesho / Amazon / Flipkart tabs; Amazon cards look like the Meesho cards, the Meesho tab is unchanged. mkTabs, azCard, mkPage, V.products.

v1.82 (27-Dec-2026) - Amazon listings also show on the Products page under "On Amazon", apart from the Meesho products. azCards, V.products.

v1.81 + watcher v2.8 (27-Dec-2026) - Amazon page (with the logo; opens from the Amazon button). The watcher now also runs on sellercentral.amazon.in: it reads the listing form and Manage All Inventory (never types or submits, never reads bank or login boxes) into DB3 biz/<id>/az, azi (a few KB a change; the app reads azi every 6 s like wi). V.amz, azPull, amazon().

v1.80 + app b8 (27-Dec-2026) - The word GIFTS is removed from every logo, only ALPHA (user): animated logo, the logo downloads, web icons and the app icon. The line "Gifts for every occasion" stays. LOGO.

v1.79 + Price Calculator v1.2 (27-Dec-2026) - The name is now the first box in part 1 of the calculator (user: start with what I am planning), typed once; part 10 shows the same name and a tap there goes back up. A name not saved yet is kept with the other boxes. calNmTop, calNm2, calNmIn, calLoad, calForm.

v1.78 + watcher v2.7 (27-Dec-2026) - The line tester showed Live in the app while Meesho's Inventory page had it under Blocked, "under QC" (user): the watcher only knew the catalog list, which said QC Pass. The watcher now also reads the Inventory page (Active, Activation pending, Blocked, Paused) and the app shows Blocked with Meesho's reason; Active there makes it Live again. Uses the same DB3 qc node, written only when a status moves; no new reads. invRows, sendInv, blk, blkBox, stat_, watchPull.

v1.77 + Price Calculator v1.1 (27-Dec-2026) - Saved items had no way to add a photo later, and a calculator photo was kept only small in the database (user: "we use Cloudinary, right"). Now: Add photo / Change photo on every saved item, no new approval; the full photo (up to 3000 px) goes to Cloudinary like the studio photos and shows on the product page; products made from the item without a photo get it. Data: biz pics, p/<id>. picRead, csAddPic, itemPics, hdAdd, cloudPics, calcPull.

v1.76 + Price Calculator v1.0, app c1 (27-Dec-2026) - The calculator is its own web app and APK (user), with its own version, log and self-update: calculator.html, built by tools/build_calc.js from the CALC block here, so the sums are the same. It connects once with the business passkey or a code; an item saved there waits locked in DB3 biz/<id>/cx (stamp cxi) and My Business takes it into Saved items within 10 s of being open, then the approval goes as before. Cost: one tiny read every 10 s while open. calcPull, calcBox. Own history: CHANGELOG-calculator.md.

v1.75 + watcher v2.6 (27-Dec-2026) - A price changed in the calculator and approved again did not reach the filled Meesho form (user): the watcher only filled empty boxes. Now every change in the app is dated (p.chg) and the watcher puts it on the open form, or on a draft opened again, within about 15 seconds; what he typed on Meesho after that stays. A reopened draft no longer writes its old values over newer ones in the app. Reads the small DB3 biz/<id>/s/at every 15 s while a form is open, the whole s only when it moved; no new writes. syncApp, typed, msStamp, chgAt, watchPull.

watcher v2.5 (27-Dec-2026) - Bug in v2.4: only the Meesho Price came, Returns Price, MRP, stock and SKU ID stayed empty (user). Meesho takes the price boxes away for a moment while it works out the breakdown, and the watcher skipped the rest silently. It now waits for them, remembers the 5 boxes, fills whichever is still empty (also on a form where the price is already in), tries a missed one 3 times and names any box left to do. Another price typed by hand keeps Returns Price and MRP out. No new Firebase cost. read, back, autoTable.

watcher v2.4 (27-Dec-2026) - The price boxes stayed empty on the tester (user). The laptop still ran v2.2, which missed Size, and the price table appears only after it. Now, whenever that table shows up empty, the calculator's prices, MRP, stock and SKU ID of the same SKU go in by themselves, once; not with another GST rate, and never over a typed price. An HSN of 8 digits also finds Meesho's 6 digit one. An old watcher shows a red install button (checked every 10 minutes). One read of DB3 biz/<id>/s per form, no new writes. autoTable, sameSku, ways, newer.

v1.74 (27-Dec-2026) - Watcher page (user: highlight the empty boxes, save by itself): an empty box is yellow with an EMPTY tag, and the list on top jumps to it. Typing saves 1.5 s after the last letter and when leaving the page. A wrong number, a used SKU or a price that makes a loss waits, in red, until fixed or saved by hand with Save. Data: DB3 biz/<id>/s, one read + write per pause in typing. wpAuto, wpPut, wpHeld, wpSum, wpMark.

v1.73 + watcher v2.3 (26-Dec-2026) - A Watcher button on every approved saved item and product (user): one page with all 35 Meesho boxes, filled as far as the app knows, maker / origin / packer copied from the newest product; he checks, edits and saves. On Add Single Catalog the watcher lists the saved products and fills the form from exactly that, never from another product. It refuses a form that holds another SKU, goes over missed boxes a second time, waits for the price table after Size, handles tick-box, slow and tap-outside lists, shows Meesho's own list when a choice is not in it, and offers "Use the app's" where the page differs. Never presses Save or Submit. Data: DB3 biz/<id>/s as before (field wr on a product); one read of s per tap and one small read per product photo, no new writes. wpVals, wpSave, wpChip, V.wp; planOf, fillNow, pick, put_, useApp.

v1.72 (26-Dec-2026) - My products: 3 cards in a row on the laptop in place of the full-width table, and on Home it stands below Upcoming (user). Single buttons on a laptop page are one column wide too. pTable, homeList, deskLay.

v1.71 (26-Dec-2026) - New page "My products" (user): number, photo, name, what the customer sees (yellow), my price, my profit, stock; red line for a loss or a price that does not match Meesho. Home shows the first 10 with a button to the page; Products has a button to it too. Table on the laptop, cards on the phone. Reads only what the app has. pTable, plSort, homeList, V.plist, deskLay.

v1.70 (26-Dec-2026) - Laptop: the top of Home (my shop, seller logins, Meesho owes you) stands in one row of 3; v1.69 had left it full width (user's screenshot). deskLay.

v1.69 (26-Dec-2026) - Laptop: every page stands 3 across from 1000 px (user: "all pages make sure in laptop 3 per view"): products, orders, saved items, one product, Statement, Settings, Home; the boxes of Edit product; rows of buttons; the long Meesho form list goes below the cards in 3 columns. A page with only two cards shows two. Phone the same. deskLay, colsFor.

v1.68 (26-Dec-2026) - Laptop: the calculator and a saved item stand in 3 columns side by side, in number order (1-2, 3-5, 6-10); before, one column was nearly empty (user: "3 pages not 2"). From 1000 px wide; the phone is the same. Also in the offline file. calLay, deskLay.

v1.67 (26-Dec-2026) - Full HD photos have "✕ Remove" (asks first; the entry in S.D.pics is marked del, the file stays in Cloudinary and is not added again), and each product in the list has a button to its full page, which only opened by tapping the card (user: "can't delete this one, and this page doesn't show directly"). picGrid, picOff, pCard.

v1.66 + watcher v2.2 (26-Dec-2026) - The bracelet had shaker photos and GST 18 (user's screenshot). Cause: a new Meesho form was written into the last product until its SKU was typed (watcher v1.6, 21:01 to 21:23). Now an empty form or a new photo closes the last product first; unsent data waits in an outbox. GST of the bracelet goes back to 3 once; Edit product shows the photos with ✕ (asks first). The watcher no longer sets packing to 10, and reads the delivery in the price breakdown more loosely (it was never read on the real page; the log keeps the text). retire, newForm, sendOne, send, breakdown, seenFix, phOff.

v1.65 + watcher v2.1 (26-Dec-2026) - A draft on the catalog list was skipped (user's screenshot: Meesho writes "Drafts", the watcher knew only "Draft"), and the closed form's boxes stayed in the panel, so it looked unfinished. Both fixed; each catalog is on its own line. The app matches one left-over draft to the one product waiting for it. qcRows, sendQc, scan, show, watchPull.

v1.64 (26-Dec-2026) - Calculator: "Never go below ₹..." for the chosen pack in no 3 (user: the line was only in the chat): the loss line, the safe price (store.safeProfit, 15) and where my price stands, in red / orange / green; "No loss at" row in no 4. Also on saved items and in the offline file. calFloor, calSide.

watcher v2.0 (26-Dec-2026) - "Fill from my product" (user: "pack of 2 build it"): on the Add Single Catalog form it copies an old product's details into the empty boxes for the chosen pack, with a new SKU and the price of a pack approved in the calculator. Green = filled, orange = he fills (stock, packed weight, a choice that is not in the list, a price made with another GST). Starts only on a tap, has Stop, never presses Save or Submit. Reads DB3 biz/<id>/s once per tap (encrypted), no new writes. unz, plan, pick, put_, fillNow, fillBox.

v1.63 (26-Dec-2026) - Calculator (user: "see there is problem", an empty page with grey numbers that looked typed): a grey number now says "example 10" or "auto 67"; parts 2, 4 and 5 stay hidden until there is a result; a "Start here" line on top; the app keeps the boxes after a refresh (encrypted, on this phone only, localStorage `calc`; no Firebase cost). calShow, calOpen, calKeepState, calLoad.

v1.62 (26-Dec-2026) - The amount the customer pays is marked yellow everywhere (user: only this number with yellow): all calculator parts, saved items, products, Meesho pricing and the offline file. The "Meesho Price" rows are light blue now, so the two are never mixed. hi().

v1.61 (26-Dec-2026) - Calculator: new part 4 "Compare packs side by side" (1 piece and two packs of choice, all steps, the best profit marked), and every part of the page has a serial number and its own colour, with a "Page order" list on top to jump (user asked both). Same numbers on a saved item and in the offline file. The two packs are saved with the item. CSEC, calNo, calIndex, calJump, calSide.

v1.60 (26-Dec-2026) - Calculator: "🔄 Auto price" in the MY SHOP box, and in the pack card after a price is typed (user: give refresh so a typed price can go back to auto). The pack and a typed delivery stay. Also in the offline file. calBack, calBackB.

v1.59 (26-Dec-2026) - Calculator: the "Try my own Meesho price" box is gone (user: remove it), in the app and the offline file. An item saved earlier with its own price keeps it, and shows the box only when that item is changed. calForm.

v1.58 (26-Dec-2026) - Calculator, yellow "Website price on Meesho" box: choose for how many pieces the price is (1 to 12) and see the Meesho Price, the profit and the most to pay the shop right there (user: "show the result here only, dont change any other boxes"). For 1 piece the rest works as before; for 2 or more nothing else changes. Saved with the item, also in the offline file. calYel, calV (otq, seen).

v1.57 (26-Dec-2026) - Calculator explains every number (user: "show calculation in one line, all places, so I know how you got it"): the sum in small letters under each step, an AUTO / TYPED BY YOU mark with the reason on "My price for 1 piece", what "My website price" and "Meesho Price" are, and an "In simple words" box after the tables. Also on saved items, a product's safe price and in the offline file. calF, calLine, calWords, sub.

v1.56 (26-Dec-2026) - Calculator: "What to do now" under the comparison with the other seller (user: "costlier... it should say me what to do now"): lower / raise / keep the price, sell a bigger pack, or the most to pay per piece / leave it, with a button that fills it in. Same numbers as Smart advice. Also on saved items (text only) and in the offline file. calDo, calBest, calUse.

v1.55 (26-Dec-2026) - Calculator: "My price for 1 piece" can be edited in "where the money goes" (6 × 40 = 240) and in the MY SHOP box (user: put 39 or 38 and show the data as soon as typed). It and the website price follow each other; it stays when the pack or the other seller changes (before, the typed price was dropped). Empty the box = the other seller's rate again. Saved with the item, also in the offline file. calEa, calSwap (keeps the keyboard open), calIn, calPack.

v1.54 (26-Dec-2026) - Calculator: weight of 1 piece + empty bag (user: delivery depends on weight). Each pack shows its parcel weight and its own delivery, with a warning at the last piece before 250 g / 500 g / 1 kg. A heavier step takes the real delivery of the user's own product of that weight, else an estimate (+20 / +50, store data shipSteps can change it). "Delivery for my pack" takes the real charge from Meesho. Products get a packed weight (pwt), so the calculator learns by itself. Saved items keep the weights; also in the offline file. calG, calStep, calLearn, calDel, shipFor, calWt, calKnown, ACT.pwt.

v1.53 (26-Dec-2026) - "🟢 MY SHOP, Alpha Gifts" on top of every calculator card with the user's own numbers (1 piece, pack, Meesho form, all packs, saved items, a product's lowest safe price) and in the offline file (user: use it in all places). The name comes from the store data, without "DVG". calName, calTag.

v1.52 (26-Dec-2026) - Calculator pack section (user: no difference between other seller and my shop): an orange OTHER SELLER box and a green MY SHOP box, each with its price per piece, one line that says same / cheaper / costlier / loss, and the steps table titled "My shop: how my price is made". Also on saved items and in the offline file. No data change. calWho, calMe, calVs, calHint, calBody, calForm.

v1.51 (26-Dec-2026) - Every price shows how it is made (user: "Website price 135, how? show all steps in all places"): shop price + packing + GST + Meesho tax + profit = Meesho Price, + delivery = website price. In the 1 piece box and card, both columns of the pack table, each pack of the list, the landing price, saved items, a product's lowest safe price and the offline file, with one line on why it is not a rupee less. Each step is rounded to the paisa so the steps always add up. calParts, calSteps, calWhy, calHow, keepOf, needSet, perPiece.

v1.50 (26-Dec-2026) - The offline calculator now saves too (user: "build that here also"): name, type, SKU, Saved items, Change, Remove, kept on that phone only. Its "Copy for My Business" text is pasted at the bottom of Saved items in the app; pasting twice never doubles an item, a used SKU gets a new number, and everything arrives as Waiting. No new reads. Shared code in the CALC block: skuNew, calBoxes, calBody, calSnap, calPackText, calReadText; app: csPaste.

v1.49 (26-Dec-2026) - Calculator (user: "show per piece cost me how much here only first"): right under the delivery box, "1 piece costs you" = shop + packing + GST + Meesho tax, with the Meesho Price, customer price and profit. Also on a saved item and in the offline file. No data or cost change. calCost, calIn, calForm.

v1.48 + watcher v1.9 (26-Dec-2026) - Safe app + new calculator (user: "due to your bug I need not be in loss"). BUG fixed: the Pricing page's Bank Transfer (what reaches the bank) was written over the set price (110 -> 101); the set price now changes only by the user. Products show the shop page price, profit, "Do not go below", and "Check with Meesho" (customer price + bank amount; more than Rs 1 off = red, no advice). Payments less than expected are marked. Calculator: right tax for every GST, 1 piece first, then packs, other seller's rate, smart advice, all packs; Save with photo / name / one SKU, Saved items, Change, Approve makes the products. MRP now always above the customer price. Data: S.D.calc (merged like products), photos in the same photo path, product fields chk, shopv, shopAt, shopSet, shipE, calcId, calcQ, order exp; no extra reads. The watcher reads the shop page and the new Price breakdown. CALC block, calOne, calPack, calAdvice, csSave, csOk, seenPrice, setFrom, chkOf, safeLines, marketCard; test tools/test_business.js.

v1.47 (26-Dec-2026) - One tap opens the Meesho shop: a "My Meesho shop" button on Home and the logo at the top of every page. The shop link is filled once into the store data (shop, shopSet) and can be changed in Settings; no extra reads. shopBox, shopFix, ACT.shop, head.

v1.46 + watcher v1.8 (26-Dec-2026) - The bracelet showed 184 (a guess) as "Customer sees this"; Meesho says 168. A guess now says "Our estimate" with a button to type Meesho's price; the Price breakdown the watcher reads counts too; bracelet and jar filled once from the user's screenshots. Meesho tax was wrong below GST 18: now worked out as Meesho does. New product field feeH (typed tax), store mCut / mShipGst; no extra reads. The calculator is not changed yet. webOf, meeshoCut, fee, perPiece, earn, profitAt, seenFix, webP; watcher breakdown.

v1.45 (26-Dec-2026) - Products showed only the set price (110), not what the customer sees (166). The card now shows the website price, the set price + delivery, and % off from the website price; from the Pricing page or typed in Edit price, stock, else "about". New fields web, webAt, webSet on the product; no extra reads. webOf, pCard, saveP.

v1.44 (26-Dec-2026) - Calculator: typing the website price fills the Shop price box with the most to pay. calAuto, calIn.

v1.43 (26-Dec-2026) - Calculator says "Your landing price" (most to pay per piece with GST and transport). calcOut.

v1.42 (26-Dec-2026) - Calculator: website price box on top; alone it shows the most to pay at the shop. calcOut, V.calc.

v1.41 (26-Dec-2026) - Calculator: delivery drop-down by item (67 and 75 seen on own listings, 90 and 120 guesses). V.calc.

v1.40 (26-Dec-2026) - Calculator on Home: from the shop price, the Meesho price to set, the website price (highlighted), profit, buy / do not buy, packs. Delivery taken from the Pricing page when seen. V.calc, calcOut, calIn, shipSeen.

v1.39 + watcher v1.7 (26-Dec-2026) - The Pricing page is read (DB3 biz/<id>/pr): price, stock, catalog ID, Meesho's suggestion and Losing Views; each product shows profit at both prices and keep / accept (floor store.minProfit, 20). priceRows, sendPrices, profitAt, marketCard.

v1.38 (24-Dec-2026) - Product photos were huge on a wide screen: now 88 px thumbnails, tap or click to zoom. .ph style.

v1.37 (24-Dec-2026) - Share sends a WhatsApp message with the product name, text, Meesho link and shop link; asks for the link once. shareP.

watcher v1.6 (24-Dec-2026) - On the catalog list the panel showed the last form as Submitted; it now lists each catalog with Live / QC error. show, sendQc.

v1.36 (24-Dec-2026) - Full HD photos on Cloudinary: from the Photos page and the Meesho pictures the watcher finds; shown on the product and in Shared photos on every phone, with download. S.D.pics; cloud name and preset in store (encrypted). Offline uploads wait in IndexedDB. cld, cqAdd, cqRun, cldPut, picGrid, picGet, V.cloud, cldBox.

v1.35 + watcher v1.5 (24-Dec-2026) - The catalog list was not read on the real page: rows found from the File Id text, picture optional, the panel shows what was read; one left-over row and one waiting product are matched. qcRows, sendQc, picOf, watchPull.

v1.34 (24-Dec-2026) - Products turn Live / QC error from the Meesho catalog list (watcher v1.4 sends File Id, status, picture to DB3 biz/<id>/qc). qcRows, sendQc, watchPull, stat_.

watcher v1.3 (24-Dec-2026) - The view of a submitted catalog was not recognised, so no pictures; now copied when it shows the same product name. Such a page no longer drops the current draft. scan.

watcher v1.2 (24-Dec-2026) - A saved catalog keeps its pictures on images.meesho.com: Front Image and the others in the same folder are now copied, in order. grabPics.

watcher v1.1 (24-Dec-2026) - Pictures were missing for a saved draft: now copied from the pictures shown on the Meesho form (upload.meeshosupplyassets.com), not only from files chosen. grabPics.

v1.33 (24-Dec-2026) - Laptop watcher v1.0 (business-watch.user.js, Firefox + Tampermonkey, self-updating; version in business-watch.json): copies the Meesho form, pictures, price breakdown and history; Draft / Submitted; its log reaches bizlog.json. DB3 biz/<id>/w, wp, wi (app reads the small stamp every 5 s). watchPull, watchBox, bankCard, stat_.

v1.32 (24-Dec-2026) - Products: "Add from Meesho form" (two F12 codes to copy, paste the result, product added or updated by SKU) and a numbered "Add Single Catalog" guide. Form boxes numbered, price table included. MSF, msSet, readForm, importForm, V.imp, V.guide.

v1.31 (24-Dec-2026) - Each product has the Meesho form: every box in the panel order with Copy and edit (p.ms), packer filled from the store. Kitchen jar template: GST 18, HSN 70109000. MSF, msVal, listing, msEdit.

v1.30 (24-Dec-2026) - On a laptop the page uses the full width in 2 columns (3 on very wide screens), as My Money does. Phones unchanged. deskLay.

v1.29 (24-Dec-2026) - Fix: a new phone or browser was told to wait while the admin list showed it as Allowed with no Allow button. It now shows Waiting with Allow / Decline. adminBox.

v1.28 (24-Dec-2026) - Refresh button in the top bar. Fix: after a release GitHub can serve the old page for up to 10 minutes and the app kept reloading into it; now it reloads only when the new page is really there, retries every 30 s and checks every minute. checkVer, head.

v1.27 (24-Dec-2026) - Gmail auto-read in Settings, set up like My Money: business-mail-script.js (pasted once) runs business-mail-core.js (self-updating, Meesho / GST only, no OTP mails) into DB3 biz/<box>/in; status ms/<id>, asks mcfg. mailBox, mailNow, ACT.mail*. Pairs with davan-scraper money_biz.move.

v1.26 (24-Dec-2026) - Home no longer shows Bank account and Business details; both stay in Settings. V.home.

v1.25 (24-Dec-2026) - Photos studio (the laptop photo tool on the phone): background removal with the same model, pale shadow clean-up, white 1920 square, size chart form, save to Download/Alpha Gifts/<product>/. Needs app b7; model address in business-photo.json (170 MB once). V.studio, studioPick, noShadow, chartSheet, studioSave.

v1.24 (24-Dec-2026) - Admin controls: Settings > Logins lists every phone with Stop / Allow; a new phone waits for the admin. Stored in the encrypted data (devs, acc, admin). register, access, stopScreen, adminBox.

v1.23 (24-Dec-2026) - The page flashed every 2 minutes: the background refresh redrew the whole screen. It now redraws only when something changed. draw, save, load.

v1.22 (24-Dec-2026) - Business details (with PAN and Meesho email) on Home and Settings, each with Copy, plus Copy all. detailsBox, editStore.

v1.21 (24-Dec-2026) - Purchase amount stays on one line. buyBox.

v1.20 (24-Dec-2026) - "Bought for the shop" on Home: supplier, amount, date, card and order number. The cloud job adds a payment to a saved supplier by itself from the bank or card message. buyBox, merge.

v1.19 (24-Dec-2026) - Bank account box also shows account type, branch address and MICR code. bankRows, editBank.

v1.18 (24-Dec-2026) - Flipkart and Amazon shown beside the Meesho seller login, faded, "Coming soon". A link in their MARKETS row switches them on. marketBox.

v1.17 (24-Dec-2026) - Seller login shows the Meesho logo, on Home and Settings. Flipkart and Amazon can be added as one row each. MARKETS, marketBox.

v1.16 (24-Dec-2026) - "Meesho seller login" was too far down to find; it is now at the top of Home under the search box. home().

v1.15 (24-Dec-2026) - Bank account box on Home and Settings: account name, full account number, IFSC, branch, each with Copy, plus Send and Copy all. Typed in the app, stored only in the encrypted business data. bankBox, bankRows, editBank, bankSend.

v1.14 (24-Dec-2026) - "Meesho seller login" button on Home and in Settings; opens the seller website in the phone browser. MEESHO.

v1.13 (24-Dec-2026) - Animated logo drawn inside the page (header, lock screens, Settings), side dots are now sparkling stars. Settings > Logos: preview and full HD download of the four logos and the animation (biz-logo/). Faster opening: font and unused scripts no longer block, product photos kept on the phone, order data read together. App b6 saves downloads. logoSvg, logoBox, logoShow, download, cachedPhotos.

v1.12 (24-Dec-2026) - App stuck on opening: the passkey box no longer waits for a server question; database calls give up after 20 s with a message. App b5 downloads the page itself, keeps a copy, and installs new APKs at once. isNew, call3.

v1.11 (24-Dec-2026) - The Alpha Gifts logo on top of every page, on the lock screens and as the icon; app b4 uses it as its icon and on the loading screen.

v1.10 (24-Dec-2026) - One line under the GST number on every page: page version, app number, update day and time (v1.10 M3 24/12 7.44am). The line above the header is gone. verLine.

v1.09 (24-Dec-2026) - As in My Money: only version and app number on top; footer with date and credit; on lock, PIN and opening screens these sit under the name. Lock screens no longer show the bottom menu. shortVer, sign.

v1.08 (24-Dec-2026) - Credit line, version, app number and update date and time on top and bottom of every page, lock, PIN and opening screens. App b3: the same on its loading screen, and it also checks for updates in the background. sign, verLine.

v1.07 (24-Dec-2026) - Locks again after 2 minutes away (PIN). Business app b2: face unlock as well as fingerprint. relock.

v1.06 (24-Dec-2026) - Ready for its own database (DB3, biz/<id from passkey>) and its own passkey; switches when DB3 bizOn is true, until then unchanged on DB2. No extra reads on DB2; one small DB3 read per open before the switch. checkNew, lk, rd / put / push.

v1.05 (24-Dec-2026) - Install box downloads the APK (user: no Chrome menu install, wants the APK file). installBox.

v1.04 (24-Dec-2026) - My Business is installed as a web app (user: not Java). Install box on Home and Settings; the APK of v1.03 is no longer offered. installBox.

v1.03 (24-Dec-2026) - Separate app My Business (DavanBusiness.apk b1, business-app-version.json); Davan Money m58 drops the second icon of m57 and can pick photos. PIN can be set on the page (asked once in the new app). pinNew, pinBox, installBox.

v1.02 (24-Dec-2026) - Davan Money app m57 adds a second icon, My Business (BizActivity), with the same saved login; back on Home leaves the app there. ownIcon.

v1.01 (24-Dec-2026) - Own icon (icon-biz-*.png) and an Install box in Settings (in the My Money app it opens Chrome to install). installBox.

v1.00 (24-Dec-2026) - First version, built to the approved "combined" mockup: Home, Orders, Products (with the listing helper and white-square photos), Statement, Settings (app and updates, SMS and notification status, Meesho messages, alerts, GST dates, details, suppliers, jobs, app log). Same lock as My Money. Data encrypted in DB2 mm/biz, mm/bizp (photos), mm/bizev (Meesho messages from davan-scraper tools/money_biz.py). Updates itself from business-version.json. Pairs with money.html v5.47, Davan Money app m55 (reads Meesho SMS / notifications).
