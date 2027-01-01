/* The laptop watcher on a copy of the Meesho Orders page (node tools/test_watch.js). Nothing real is opened: every address is answered here. Must print ALL PASS. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'business-watch.user.js'), 'utf8'), key = crypto.randomBytes(32), b = await chromium.launch(), pg = await b.newPage(), puts = [], errs = []; let bad = 0;
  const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' -> ' + JSON.stringify(x))); };
  const open = d => { const u = Buffer.from(d, 'base64'), c = crypto.createDecipheriv('aes-256-gcm', key, u.subarray(0, 12)); c.setAuthTag(u.subarray(-16)); return JSON.parse(zlib.inflateSync(Buffer.concat([c.update(u.subarray(12, -16)), c.final()])).toString()); };
  const A = '369683488060623556', B = '369889551414909440', row = (no, ship) => `<tr><td><img><p>Glass Spice Shaker Jar, 100 ml</p><p>Order ID: ${no}</p></td><td>${no}_1</td><td>KJ-SHAKER-GRN-P2-01</td><td>1I2B2D7C2B</td><td>1</td><td>Free Size</td><td>${ship ? 'Delhivery' : '31 Dec'}</td></tr>`;
  const head = s => '<tr><th>' + [s ? 'Shipped Products' : 'Product Details', 'Sub-order ID', 'SKU ID', 'Meesho ID', 'Quantity', 'Size', s ? 'Delivery Partner' : 'Dispatch Date/ SLA'].join('</th><th>') + '</th></tr>';
  const page = { pending: '<table>' + head(0) + '</table>', 'ready-to-ship': '<table>' + head(0) + row(A) + '</table>', shipped: '<table>' + head(1) + row(B, 1) + '</table>', cancelled: '<table>' + head(0) + '</table>' };
  await pg.route('**/*', r => r.fulfill({ contentType: 'text/html', body: '<body><div id="app"></div></body>' })); pg.on('pageerror', e => errs.push(e.message));
  await pg.exposeFunction('NET', o => { if (o.method === 'PUT') puts.push([o.url.split('/').pop(), o.data]); return o.method === 'GET' ? '{}' : 'null'; });
  await pg.goto('https://supplier.meesho.com/panel/v3/new/fulfillment/8wict/orders/ready-to-ship');
  const show = (t, wait) => pg.evaluate(([t, h, w]) => { history.pushState({}, '', t); setTimeout(() => { document.getElementById('app').innerHTML = h; }, w); }, [t, page[t], wait || 0]);
  await show('ready-to-ship');
  await pg.evaluate(c => { const M = { setup: c }; window.GM_getValue = (k, d) => k in M ? JSON.parse(JSON.stringify(M[k])) : d; window.GM_setValue = (k, v) => { M[k] = JSON.parse(JSON.stringify(v)); }; window.GM_xmlhttpRequest = o => NET({ method: o.method, url: o.url, data: o.data || '' }).then(t => o.onload && o.onload({ status: 200, responseText: t })); window.CL = 0; addEventListener('click', () => CL++, true); }, Buffer.from(JSON.stringify({ k: key.toString('base64'), b: 'test' })).toString('base64'));
  await pg.evaluate(src);
  const od = () => puts.filter(p => p[0] === 'od.json').map(p => open(JSON.parse(p[1]).d).rows.map(r => r.no.slice(14, 18) + ' ' + r.tab + ' ' + r.sku + ' ' + r.qty + ' ' + r.courier + ' ' + r.due.slice(5)).sort());
  await pg.waitForTimeout(6000); let o = od(); const a1 = '3556 ready-to-ship KJ-SHAKER-GRN-P2-01 1  12-31', b1 = '9440 shipped KJ-SHAKER-GRN-P2-01 1 Delhivery ';
  ok('Ready to Ship: one order, sent once', o.length === 1 && o[0].join() === a1, o);
  await show('shipped', 5000); await pg.waitForTimeout(4500); ok('tab pressed, old rows still there: nothing sent', od().length === 1, od());
  await pg.waitForTimeout(6500); o = od(); ok('Shipped: 9440 shipped, 3556 stays ready', o.length === 2 && o[1].join() === [a1, b1].join(), o);
  await show('ready-to-ship'); await pg.waitForTimeout(5000); await show('pending'); await pg.waitForTimeout(5000); ok('the same again and an empty tab: nothing new sent', od().length === 2, od());
  ok('the app is told (wi), nothing pressed on the page', puts.some(p => p[0] === 'wi.json') && await pg.evaluate(() => CL) === 0, puts.map(p => p[0]));
  ok('no page errors', !errs.length, errs); console.log(bad ? bad + ' FAILED - do not release' : 'ALL PASS'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
