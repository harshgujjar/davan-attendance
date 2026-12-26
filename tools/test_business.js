/* My Business: run before EVERY release (node tools/test_business.js). It must print ALL PASS, or nothing is published.
   Opens business.html from this folder in a phone-size browser with empty test data; the database is blocked, nothing real is touched. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const shots = process.argv[2], root = path.join(__dirname, '..');
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 }), errs = []; let bad = 0, dlg = [];
  const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' -> ' + JSON.stringify(x))); };
  pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => { const a = dlg.length ? dlg.shift() : true; a === true ? d.accept() : a === false ? d.dismiss() : d.accept(a); });
  await pg.route(u => !/^(localhost|127)/.test(new URL(u).hostname), r => r.abort());
  await pg.goto('http://localhost:' + srv.address().port + '/business.html'); await pg.waitForTimeout(600);
  await pg.evaluate(() => { window.save = () => draw(); window.put = async () => {}; window.enc = async x => JSON.stringify(x); window.access = () => 'ok'; S.D = blank(); S.key = 1; S.open = true; go('home'); });
  /* 1. the real Meesho price breakdowns, to the paisa */
  const real = [[110, 58, 3, 9.43], [115, 75, 18, 0.97], [115, 74, 18, 0.96], [109, 65, 0, 11.87, 0.1]]   /* the last one is a store without GSTIN: 0.1% */;
  for (const [p, s, g, t, m] of real) { const c = await pg.evaluate(a => { S.D.store.mCut = a[3]; const c = Math.round(meeshoCut(a[0], a[1], a[2]) * 100) / 100; delete S.D.store.mCut; return c; }, [p, s, g, m]); ok(`Meesho tax ${p}+${s} GST ${g} = ${t}`, c === t, c); }
  const sf = await pg.evaluate(() => [setFrom(168, 101, 3), setFrom(190, 115, 18)]); ok('bank amount never read as the set price', sf[0] === 110 && sf[1] === 115, sf);
  const nd = await pg.evaluate(() => { let w = []; for (const g of [0, 3, 5, 12, 18, 28, 40]) for (const c of [10, 40, 60, 360]) for (const k of [0, 15, 25, 150]) { const s = needSet(c, 10, 74, g, k); if (keepOf(s, 74, g, c, 10) < k - 1e-6 || keepOf(s - 1, 74, g, c, 10) >= k) w.push([g, c, k, s]); } return w; }); ok('needed price is right at every GST', !nd.length, nd);
  /* 2. his two products: old damage repaired, profit, lowest price, shop page price */
  const two = await pg.evaluate(() => { const mk = o => Object.assign({ id: uid(), live: true, stock: 5, pack: 15, u: 1, hist: [] }, o);
    S.D.products = [mk({ name: 'Beaded cuff', sku: 'A1', price: 101, gst: 3, cost: 40, hist: [{ t: 1, s: 'Price on Meesho: 110 → 101' }] }), mk({ name: 'Shaker jar', sku: 'A2', price: 115, gst: 18, cost: 60, web: 190, webAt: 1798279020000, webSet: 115 })];
    const ch = seenFix(), again = seenFix(); return { ch, again, l: prods().map(p => [p.price, webOf(p).v, p.shopv, Math.round(perPiece(p) * 100) / 100, chkOf(p).ok, pCard(p).replace(/<[^>]+>/g, ' ')]) }; });
  ok('bracelet price put back to 110', two.l[0][0] === 110 && two.ch && !two.again, two); ok('bracelet profit 42.37', two.l[0][3] === 42.37, two.l[0]); ok('jar profit 21.49', two.l[1][3] === 21.49, two.l[1]);
  ok('shop page price shown big, seller page small', /₹166/.test(two.l[0][5]) && /Seller page ₹168/.test(two.l[0][5]) && two.l[0][4] && two.l[1][4], two.l[0][5]); ok('lowest safe price shown', /Do not go below ₹\d+/.test(two.l[0][5]) && /Do not go below ₹10\d/.test(two.l[1][5]), two.l[1][5]);
  await pg.evaluate(() => go('products')); if (shots) await pg.screenshot({ path: shots + '/a-products.png', fullPage: true });
  const lossy = await pg.evaluate(() => { const p = Object.assign({}, prods()[1], { price: 80, chk: null }); return safeLines(p); }); ok('a price under the safe price is red', /Too low/.test(lossy) && /Loss of/.test(lossy), lossy);
  const mk = await pg.evaluate(() => { const p = Object.assign({}, prods()[0], { market: { cust: 168, bank: 101, rcust: 152, rbank: 85, at: Date.now(), insight: 'Losing Views' } }); const a = marketCard(p), c = marketCard(Object.assign({}, p, { cost: 0 })), d = marketCard(Object.assign({}, p, { cost: 75 })); return [a, c, d].map(x => x.replace(/<[^>]+>/g, ' ')); });
  ok('Meesho suggestion: advice only with a shop price', /You can accept/.test(mk[0]) && /No advice/.test(mk[1]) && /Do not accept/.test(mk[2]), mk);
  /* 3. calculator: typed as he types it */
  await pg.evaluate(() => { CAL = {}; go('calc'); }); const val = i => pg.inputValue('#c_' + i), txt = s => pg.locator(s).innerText();
  await pg.fill('#c_other', '200'); const land = +(await val('cost')); ok('landing price fills by itself', land > 0 && (await txt('#cx1')).includes('or less'), land);
  await pg.fill('#c_other', ''); await pg.fill('#c_cost', '10'); await pg.fill('#c_ship', '67'); await pg.selectOption('#c_gst', '3');
  await pg.selectOption('#c_oq', '3'); await pg.fill('#c_op', '120'); await pg.selectOption('#c_pq', '6'); ok('6 at the 3 for 120 rate = 240', await val('pw') === '240', await val('pw'));
  let t = await txt('#cx2'); ok('advice and table', /Smart advice/.test(t) && /Sell as a pack/.test(t), t.slice(0, 200)); ok('1 piece stays first', (await txt('#v')).indexOf('For 1 piece') < (await txt('#v')).toLowerCase().indexOf('for a pack') || /for 1 piece/i.test(await txt('#v')), 0);
  await pg.fill('#c_pw', '260'); const c1 = await txt('#cxc'); ok('typed price: landing the same, extra profit', /Extra profit/.test(c1) && (c1.match(/₹60/g) || []).length === 2, c1);
  await pg.selectOption('#c_pq', '4'); ok('new pack takes the rate again', await val('pw') === '160', await val('pw')); await pg.selectOption('#c_pq', '6');
  if (shots) await pg.screenshot({ path: shots + '/b-calc.png', fullPage: true });
  const pc = await pg.evaluate(() => calCost(Object.assign(calV({ cost: 40, want: 10, gst: 3, pack: 15, ship: 58 }))).replace(/<[^>]+>/g, ' ')); ok('1 piece costs: 66.48 for the 40 bracelet at 10 profit', /₹66\.48/.test(pc) && /₹77/.test(pc) && /₹135/.test(pc) && /₹10\.52/.test(pc), pc);
  /* 4. save, change, approve, product */
  await pg.click('[data-a=csSave]'); ok('no name, no save', await pg.evaluate(() => calcs().length) === 0); await pg.selectOption('#s_ty', 'Bracelet'); await pg.fill('#s_n', 'Beaded cuff'); ok('SKU made', await val2('s_sku') === 'BR-BEADED-CUFF-01', await val2('s_sku'));
  async function val2(i) { return pg.inputValue('#' + i); }
  const before = await txt('#cx2'); await pg.click('[data-a=csSave]'); await pg.waitForTimeout(100); let pageT = await txt('#v'); const keyb = before.split('\n').filter(x => /₹/.test(x)); ok('saved page shows the same numbers', keyb.every(l => pageT.includes(l)), keyb.filter(l => !pageT.includes(l)));
  if (shots) await pg.screenshot({ path: shots + '/c-saved.png', fullPage: true });
  await pg.click('[data-a=csEdit]'); await pg.fill('#c_cost', '12'); await pg.click('[data-a=csSave]'); await pg.waitForTimeout(100); ok('change keeps one item, same SKU', await pg.evaluate(() => calcs().length === 1 && calcs()[0].sku === 'BR-BEADED-CUFF-01' && calcs()[0].b.cost === '12'));
  await pg.click('[data-a=csPick][data-x="1"]'); await pg.click('[data-a=csOk]'); await pg.waitForTimeout(200);
  const pr = await pg.evaluate(() => prods().filter(p => p.calcId).map(p => [p.sku, p.price, p.rprice, p.mrp > webOf(p).v, p.cost, p.gst, p.live, !!p.cat, Math.round((perPiece(p) - calFor(calV(calcs()[0].b), p.calcQ).keep) * 100)])); ok('approve makes both products', pr.length === 2 && pr[0][0] === 'BR-BEADED-CUFF-01' && pr[1][0] === 'BR-BEADED-CUFF-P6-01' && pr[1][4] === 72 && pr.every(p => p[2] === p[1] - 10 && p[3] && !p[6] && p[7] && p[8] === 0), pr);
  await pg.evaluate(() => go('products')); ok('product asks for the Meesho check', /Check with Meesho before you submit/.test(await txt('#v')));
  const chk = async (c, k) => { dlg = [String(c), String(k), true]; await pg.evaluate(() => ACT.chkP(prods().filter(p => p.calcQ === 6)[0].id)); await pg.waitForTimeout(60); return txt('#v'); };
  const q6 = pr[1][1], net = await pg.evaluate(s => s - meeshoCut(s, 67, 3), q6); ok('wrong bank amount: do not submit', /Do not submit/.test(await chk(q6 + 67, (net - 9).toFixed(2)))); const good = await chk(q6 + 67, net.toFixed(2)); ok('right bank amount: same as Meesho', /Same as Meesho/.test(good) && !/Do not submit/.test(good));
  await pg.evaluate(() => go('saved')); if (shots) await pg.screenshot({ path: shots + '/d-list.png', fullPage: true });
  await pg.evaluate(() => { const x = calcs()[0]; ACT.csEdit(x.id); }); await pg.fill('#c_cost', '15'); await pg.click('[data-a=csSave]'); await pg.waitForTimeout(80); await pg.click('[data-a=csOk]'); await pg.waitForTimeout(150); ok('approve again updates, never doubles', await pg.evaluate(() => { const l = prods().filter(p => p.calcId); return l.length === 2 && l[1].cost === 90; }));
  dlg = [false]; const n0 = await pg.evaluate(() => prods().length); await pg.evaluate(() => { CS = {}; CAL = { cost: '100', other: '', pq: '2', pw: '150', gst: 3, ship: 67 }; go('calc'); }); await pg.fill('#s_n', 'Loss item'); await pg.click('[data-a=csSave]'); await pg.waitForTimeout(80); ok('loss warning on the saved item', /is a loss of/.test(await txt('#v'))); await pg.click('[data-a=csOk]'); await pg.waitForTimeout(80); ok('a loss is not approved without a yes', await pg.evaluate(() => prods().length) === n0);
  const ps = await pg.evaluate(() => { const o = [{ id: 'cofftest1', n: 'Jar <b>x</b>', ty: 'Kitchen jar', sku: 'BR-BEADED-CUFF-01', b: calV({ cost: 60, ship: 75 }), at: 5 }], t = 'hello ' + calPackText(o), n = calcs().length; const go1 = () => { go('saved'); $('cpt').value = t; ACT.csPaste(); }; go1(); go1(); $('cpt').value = 'junk'; ACT.csPaste(); const x = calc1('cofftest1'); return [calcs().length - n, x.sku, x.st, calFor(calV(x.b), 1).keep === calFor(calV({ cost: 60, ship: 75 }), 1).keep, $('v').innerHTML.includes('<b>x</b>')]; });
  ok('paste from the offline file: once, new SKU, waiting', ps[0] === 1 && ps[1] === 'KT-JAR-BXB-01' && ps[2] === 0 && ps[3] && !ps[4], ps);
  /* 5. merge between phones, payments, old data */
  ok('two phones: saved items join', await pg.evaluate(() => { const a = blank(), b = blank(); a.calc = [{ id: 'x', u: 1, n: 'a' }]; b.calc = [{ id: 'x', u: 2, n: 'b' }, { id: 'y', u: 1 }]; delete a.pics; const m = merge(a, b).calc; return m.length === 2 && m[0].n === 'b'; }));
  ok('sideways: nothing wider than the phone', await pg.evaluate(() => ['calc', 'saved', 'products', 'home', 'orders'].every(p => { go(p); return document.documentElement.scrollWidth <= innerWidth; })));
  ok('no page errors', !errs.length, errs); console.log(bad ? bad + ' FAILED - do not release' : 'ALL PASS'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
