// ==UserScript==
// @name         My Business watcher (Meesho)
// @namespace    https://harshgujjar.github.io/davan-attendance/
// @version      2.2
// @description  Copies the Meesho catalog form into the My Business app while you fill it. Fills empty boxes from an old product only when you tap Fill. Never submits.
// @match        https://supplier.meesho.com/*
// @match        https://www.meesho.com/AlphaGiftsDVG*
// @updateURL    https://harshgujjar.github.io/davan-attendance/business-watch.user.js
// @downloadURL  https://harshgujjar.github.io/davan-attendance/business-watch.user.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app
// @connect      harshgujjar.github.io
// @connect      upload.meeshosupplyassets.com
// @connect      images.meesho.com
// @connect      davan-release.harshgujjar.workers.dev
// @noframes
// ==/UserScript==
(function () {
  'use strict';
  var seen = '', VER = '2.2', DB = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app/biz/', APP = 'https://harshgujjar.github.io/davan-attendance/';
  var F = { gst: 'GST', hsn: 'HSN Code', netw: 'Net Weight', sku: 'Style code/ Product ID', listing: 'Product Name', size: 'Size', price: 'Meesho Price', rprice: 'Returns Price', mrp: 'MRP', stock: 'Inventory', skuid: 'SKU ID', color: 'Color', features: 'Features', generic: 'Generic Name', material: 'Material', qty: 'Net Quantity',
    breadth: 'Product Breadth', height: 'Product Height', length: 'Product Length', unit: 'Product Unit', pweight: 'Product Weight', wunit: 'Product Weight Unit', origin: 'Country of Origin', maker: 'Manufacturer Name', makerAddr: 'Manufacturer Address', makerPin: 'Manufacturer Pincode', packer: 'Packer Name', packerAddr: 'Packer Address',
    packerPin: 'Packer Pincode', importer: 'Importer Name', importerAddr: 'Importer Address', importerPin: 'Importer Pincode', brand: 'Brand', desc: 'Description' };
  var TABLE = ['price', 'rprice', 'mrp', 'stock', 'skuid'], Q = 'input:not([type=hidden]):not([type=file]):not([type=password]):not([type=checkbox]):not([type=radio]),textarea:not([aria-hidden=true]),select';
  var E = GM_getValue('entry', null), dirty = GM_getValue('dirty', false), sending = false, wait = 0, prev = '', descTold = false, els = {}, note = '', min = GM_getValue('min', false);
  function now() { return Date.now(); }
  var LG = GM_getValue('lg', []), lgAt = 0, told = '';
  function lg(t) { LG.push(new Date(now() + 19800000).toISOString().slice(5, 16).replace('T', ' ') + ' watch v' + VER + ' · ' + String(t).slice(0, 300)); LG = LG.slice(-200); GM_setValue('lg', LG); }
  function clean(s) { return String(s || '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\(optional\)|\(gms\)|\(n\)|[\/*%:]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  var BY = {}; Object.keys(F).forEach(function (k) { BY[clean(F[k])] = k; }); BY[clean('Wrong/Defective Returns Price')] = 'rprice'; BY[clean('Enter Description')] = 'desc';
  function onForm() { return /Product, Size and Inventory|Add Product Details|Front Image/.test(document.body.innerText) && !!document.querySelector(Q); }
  function read() {
    var o = {}, bare = [], at = {};
    Array.prototype.forEach.call(document.querySelectorAll(Q), function (el) {
      if (el.closest('#mbw')) return;
      var b = el; while (b.parentElement && b.parentElement !== document.body && b.parentElement.querySelectorAll(Q).length === 1) b = b.parentElement;
      var label = (b.innerText || '').split('\n').map(clean).filter(function (s) { return s && s !== clean(el.value); });
      var key = label.map(function (s) { return BY[s]; }).filter(Boolean)[0] || BY[clean(el.name)] || BY[clean(el.placeholder)];
      var v = String(el.value || '').trim();
      if (key) { o[key] = v; at[key] = el; } else if (!label.length) bare.push(el);
    });
    if (bare.length >= 5) TABLE.forEach(function (k, i) { o[k] = String(bare[i].value || '').trim(); at[k] = bare[i]; });
    els = at; return o;
  }
  function money(re) { var m = re.exec(document.body.innerText); return m ? +m[1].replace(/,/g, '') : null; }
  function breakdown() {
    var settle = money(/Bank settlement amount\s*₹?\s*([\d.,]+)/i); if (settle === null) return null;
    var b = { settle: settle, price: money(/(?:^|\n)\s*(?:Meesho|Selling) price\s*₹?\s*([\d.,]+)/i), commission: money(/Commission fee[^\n]*\s*₹\s*([\d.,]+)/i) || 0, tax: 0, ship: money(/Shipping[\s\S]{0,40}?added\s+separately[^₹\d]{0,40}₹\s*([\d.,]+)/i) };
    if (b.ship === null && told !== 'ship' + settle) { told = 'ship' + settle; var ti = document.body.innerText.search(/Shipping[\s\S]{0,40}separately/i); lg('delivery not read' + (ti < 0 ? ', the line is not on the page' : ': ' + JSON.stringify(document.body.innerText.slice(ti, ti + 90)))); }
    if (b.price !== null) b.tax = Math.round((b.price - b.commission - settle) * 100) / 100; /* v1.8: the label is only "Tax" now */
    b.buyer = b.price !== null && b.ship !== null ? b.price + b.ship : null; return b;
  }
  function hist(s) { lg(s.replace(/(Address|Pincode)[^]*/, '$1 changed')); E.hist.push({ t: now(), s: s }); if (E.hist.length > 150) E.hist.shift(); }
  function fresh() { E = { wid: 'w' + now().toString(36), at: now(), st: 'draft', form: {}, pics: [], picsAt: 0, bank: null, cost: null, pack: null, hist: [] }; descTold = false; }
  /* v2.2: a new, empty form never writes into the last product. What was not sent yet waits in the outbox */
  function retire() { if (E && dirty) { var o = GM_getValue('outbox', []); o.push(E); GM_setValue('outbox', o.slice(-5)); } if (E) lg('new form: ' + (E.form.sku || E.wid) + ' closed'); E = null; dirty = false; GM_setValue('entry', null); GM_setValue('dirty', false); }
  function newForm(o) { return !!(E && E.form.sku && !o.sku && !o.skuid); }
  function keep() { E.at = now(); dirty = true; GM_setValue('entry', E); GM_setValue('dirty', true); show(); }
  /* the catalog list (Single Uploads): each row's File Id, QC status and picture, so the app marks Live / QC error by itself */
  var FID = /\d{10,}\s*-\s*\d+\s*-\s*\d+\s*-\s*[A-Z]{2}/, FIDS = new RegExp(FID.source, 'g'), ST = /QC\s*Pass|QC\s*Error|QC\s*in\s*Progress|Action\s*Required|\bDrafts?\b/i, qcBusy = false, qcTold = '', listNote = '';
  function picOf(r) {
    var i = r.querySelector('img'); if (i && i.src) return i.src;
    var all = r.querySelectorAll('*'); for (var k = 0; k < all.length; k++) { var m = /url\("?([^")]+)/.exec(getComputedStyle(all[k]).backgroundImage || ''); if (m) return m[1]; }
    return '';
  }
  /* a row = the biggest block around one File Id that holds no other File Id */
  function qcRows() {
    var out = [], done = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var hit = FID.exec(n.nodeValue || ''); if (!hit) continue;
      var fid = hit[0].replace(/\s/g, ''); if (done[fid]) continue;
      var r = n.parentElement;
      while (r.parentElement && r.parentElement !== document.body && ((r.parentElement.innerText || '').match(FIDS) || []).length <= 1) { r = r.parentElement; if (/^(TR|LI)$/.test(r.tagName)) break; }
      var text = r.innerText || '', st = ST.exec(text); if (!st) continue;
      var t = text.split(/[\n\t]+/).map(function (s) { return s.trim(); }).filter(Boolean), at = t.findIndex(function (s) { return FID.test(s); });
      done[fid] = 1; out.push({ fid: fid, st: st[0].toLowerCase().replace(/\s+/g, ' ').replace('drafts', 'draft'), cat: at > 0 ? t[at - 1] : '', img: picOf(r) });
    }
    return out;
  }
  async function sendQc() {
    var c = setup(); if (!c || qcBusy) return;
    var page = document.body.innerText; if (!/QC Status|QC Pass/i.test(page)) { listNote = ''; return; }
    var rows = qcRows(), snap = JSON.stringify(rows), ids = (page.match(FIDS) || []).length, seenNow = ids + ':' + rows.length;
    listNote = rows.length ? rows.map(function (r) { return (r.st === 'qc pass' ? '✅ Live' : r.st === 'qc error' ? '❌ QC error' : r.st === 'draft' ? '📝 Draft, not submitted' : r.st === 'action required' ? '⚠️ Action required' : '⏳ ' + r.st.replace('qc', 'QC')) + ' · ' + r.cat; }).join(' | ') + (snap === GM_getValue('qc', '') ? ' · sent ✅' : '') : '⚠️ Catalog list not read (' + ids + ' File Ids seen)';
    if (seenNow !== qcTold) { qcTold = seenNow; lg('list page ' + location.pathname + ': ' + ids + ' file ids, ' + rows.length + ' rows' + (rows.length ? '' : ' ❌')); }
    show(); if (!rows.length || snap === GM_getValue('qc', '')) return;
    qcBusy = true;
    try {
      await req('PUT', DB + c.b + '/qc.json', JSON.stringify({ at: now(), d: await lock({ rows: rows }, c.k) }));
      await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      GM_setValue('qc', snap); qcTold = ''; note = 'Status of ' + rows.length + (rows.length === 1 ? ' catalog' : ' catalogs') + ' sent to the app';
      rows.forEach(function (r) { lg('list: ' + r.st + ' · ' + r.cat + ' · ' + r.img.slice(0, 120)); }); show();
    } catch (e) { lg('❌ list not saved: ' + (e.message || e)); }
    qcBusy = false;
  }
  /* the Pricing page: your price, Meesho's suggested price and the warning, matched to the app by Style ID */
  var prBusy = false, prNote = '';
  function priceRows() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('tr'), function (tr) {
      var t = tr.innerText || '', sku = /Style ID:\s*(\S+)/.exec(t), m = t.match(/₹\s*[\d,.]+/g); if (!sku || !m || m.length < 2) return;
      var n = function (s) { return +String(s).replace(/[^\d.]/g, ''); }, bank = (t.match(/Bank Transfer:\s*₹\s*[\d,.]+/g) || []).map(function (s) { return n(s); });
      var cust = t.replace(/Bank Transfer:\s*₹\s*[\d,.]+/g, '').match(/₹\s*[\d,.]+/g) || [], stock = /Size:[^\n]*\s+(\d+)\s/.exec(t), img = tr.querySelector('img');
      out.push({ sku: sku[1], catalog: (/Catalog ID:\s*(\d+)/.exec(t) || [])[1] || '', stock: stock ? +stock[1] : null, cust: cust[0] ? n(cust[0]) : null, bank: bank[0] || null, rcust: cust[1] ? n(cust[1]) : null, rbank: bank[1] || null,
        insight: (/Losing Views|Losing Orders|Best Priced?/i.exec(t) || [''])[0], img: img ? img.src : '' });
    });
    return out;
  }
  /* prices and shop page travel together, so one never wipes the other */
  async function putPrices(c) { var a = GM_getValue('prRows', { rows: [], at: 0 }), b = GM_getValue('shRows', { rows: [], at: 0 }); await req('PUT', DB + c.b + '/pr.json', JSON.stringify({ at: now(), d: await lock({ rows: a.rows, rowsAt: a.at, shop: b.rows, shopAt: b.at }, c.k) })); }
  /* v1.9: the shop page as customers see it (www.meesho.com): each product's link, name and price */
  function shopRows() {
    var out = [], done = {};
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="/p/"]'), function (a) {
      var code = (/\/p\/(\w+)/.exec(a.getAttribute('href')) || [])[1], t = a.innerText || '', m = /₹\s*([\d,]+)/.exec(t); if (!code || !m || done[code]) return; done[code] = 1;
      out.push({ code: code, price: +m[1].replace(/,/g, ''), name: (t.split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^[₹+\d]/.test(s); })[0] || '').slice(0, 60), url: a.href.split('?')[0] });
    });
    return out;
  }
  var shPrev = '', shBusy = false;
  async function sendShop() {
    var c = setup(); if (!c || shBusy || !/^\/AlphaGiftsDVG/i.test(location.pathname)) return;
    var rows = shopRows(), snap = JSON.stringify(rows), day = new Date(now() + 19800000).toISOString().slice(0, 10); if (!rows.length) { if (told !== 'noshop') { told = 'noshop'; lg('shop page: no products read yet'); } return; }
    if (snap !== shPrev) { shPrev = snap; return; } if (GM_getValue('shSnap', '') === day + snap) return;
    shBusy = true;
    try { GM_setValue('shRows', { rows: rows, at: now() }); await putPrices(c); await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now())); GM_setValue('shSnap', day + snap); lg('shop page: ' + rows.map(function (r) { return r.code + ' ' + r.price; }).join(', ')); } catch (e) { lg('❌ shop prices not saved: ' + (e.message || e)); }
    shBusy = false;
  }
  async function sendPrices() {
    var c = setup(); if (!c || prBusy) return;
    if (!/Recommended[\s\S]{0,20}Customer Price/i.test(document.body.innerText)) { prNote = ''; return; }
    var rows = priceRows(), snap = JSON.stringify(rows);
    prNote = rows.length ? rows.map(function (r) { return r.sku + ' · ₹' + r.bank + (r.rbank ? ' (Meesho suggests ₹' + r.rbank + ')' : ''); }).join(' | ') + (snap === GM_getValue('pr', '') ? ' · sent ✅' : '') : '⚠️ Pricing list not read';
    show(); if (!rows.length || snap === GM_getValue('pr', '')) return;
    prBusy = true;
    try {
      GM_setValue('prRows', { rows: rows, at: now() }); await putPrices(c);
      await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      GM_setValue('pr', snap); lg('pricing: ' + rows.length + ' rows sent'); show();
    } catch (e) { lg('❌ prices not saved: ' + (e.message || e)); }
    prBusy = false;
  }
  function scan() {
    if (FB) return;   /* the boxes are being filled: read them after that */
    var page = document.body.innerText, form = onForm();
    if (/Front Image/.test(page) && told !== 'p' + location.pathname + form) { told = 'p' + location.pathname + form; lg('picture page ' + location.pathname + ' · form ' + form + ' · boxes ' + document.querySelectorAll(Q).length); }
    if (!form) { els = {}; prev = ''; if (/^Price .* saved$/.test(note)) note = ''; if (E && E.form.listing && /Front Image/.test(page) && page.indexOf(E.form.listing.slice(0, 40)) >= 0) grabPics(); show(); return; } /* a catalog shown without boxes */
    var o = read(), snap = JSON.stringify(o);
    if (snap !== prev) { prev = snap; show(); return; } /* wait until typing stops */
    var keys = Object.keys(o).join(' ');
    if (keys !== seen) { seen = keys; lg('form read: ' + Object.keys(o).length + ' boxes [' + keys + ']' + (Object.keys(o).length < 30 ? ' ❌ fewer than expected' : '')); }
    if (newForm(o)) retire();
    var sku = o.sku || o.skuid;
    if (E && ((sku && E.form.sku && sku !== E.form.sku && sku !== E.form.skuid) || E.st === 'submitted' && o.listing && o.listing !== E.form.listing)) retire();
    if (!E) { if (!Object.keys(o).some(function (k) { return o[k]; })) return show(); fresh(); }
    grabPics();
    var changed = 0;
    Object.keys(o).forEach(function (k) {
      var v = o[k], old = E.form[k] || ''; if (v === old || !v) return;
      hist(F[k] + (old ? ' changed: ' + old.slice(0, 40) + ' → ' + v.slice(0, 40) : ' added' + (v.length < 40 ? ': ' + v : '')));
      if (k === 'price' && old) note = 'Price ' + old + ' → ' + v + ' saved';
      E.form[k] = v; changed++;
    });
    var b = breakdown();
    if (b && JSON.stringify(b) !== JSON.stringify(E.bank)) { E.bank = b; hist('Price breakdown: you get ₹' + b.settle + (b.buyer ? ', buyer pays ₹' + b.buyer : '')); changed++; }
    if (changed) keep(); else show();
    if (!descTold && E.form.desc && els.desc && document.activeElement !== els.desc) { descTold = true; popup('All data saved. ' + emptyText()); }
  }
  function emptyText() { var m = Object.keys(els).filter(function (k) { return !els[k].value && !/^(importer|brand|skuid)/.test(k); }).map(function (k) { return F[k]; }); return m.length ? m.length + (m.length === 1 ? ' box' : ' boxes') + ' still empty: ' + m.join(', ') + '.' : 'No box is empty.'; }
  /* ---- send, encrypted with the business key ---- */
  function b64d(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function b64e(u) { var s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function setup() { try { return JSON.parse(atob(GM_getValue('setup', ''))); } catch (e) { return null; } }
  function req(method, url, data) { return new Promise(function (res, rej) { GM_xmlhttpRequest({ method: method, url: url, data: data, timeout: 30000, onload: function (r) { r.status === 200 ? res() : rej(new Error('database said ' + r.status)); }, onerror: function () { rej(new Error('no internet')); }, ontimeout: function () { rej(new Error('too slow')); } }); }); }
  /* zlib "stored" blocks: the app's own format, made without browser streams */
  function zwrap(u8) { var out = [0x78, 0x01], a = 1, b = 0, i, p = 0; do { var n = Math.min(65535, u8.length - p); out.push(p + n >= u8.length ? 1 : 0, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255); for (i = p; i < p + n; i++) { out.push(u8[i]); a = (a + u8[i]) % 65521; b = (b + a) % 65521; } p += n; } while (p < u8.length);
    out.push(b >> 8, b & 255, a >> 8, a & 255); return new Uint8Array(out); }
  async function lock(o, k) { var key = await crypto.subtle.importKey('raw', b64d(k), 'AES-GCM', false, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, zwrap(new TextEncoder().encode(JSON.stringify(o))))), all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12); return b64e(all); }
  /* the log goes into the app's inbox; the cloud job files it where Claude reads it */
  async function sendLog() {
    var c = setup(); if (!c || !LG.length || now() - lgAt < (LG.some(function (l) { return /❌/.test(l); }) ? 20000 : 120000)) return;
    lgAt = now(); var n = LG.length;
    try { await req('POST', DB + c.b + '/in.json', JSON.stringify(await lock({ t: 'log', app: 'biz', who: 'watcher', dev: 'Laptop', lines: LG.slice(0, n) }, c.k))); LG = LG.slice(n); GM_setValue('lg', LG);
      GM_xmlhttpRequest({ method: 'GET', url: 'https://davan-release.harshgujjar.workers.dev/?money=1' }); } catch (e) {}
  }
  async function sendOne(c, e) {
    if (e.picsAt && GM_getValue('picsSent', '') !== e.wid + e.picsAt) { await req('PUT', DB + c.b + '/wp/' + e.wid + '.json', JSON.stringify({ d: await lock({ pics: e.pics }, c.k) })); GM_setValue('picsSent', e.wid + e.picsAt); }
    await req('PUT', DB + c.b + '/w/' + e.wid + '.json', JSON.stringify({ at: e.at, d: await lock(Object.assign({}, e, { pics: [], ver: VER }), c.k) }));
    await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
  }
  async function send() {
    var c = setup(), out = GM_getValue('outbox', []); if (!dirty && !out.length || sending || !c || now() < wait) return;
    sending = true; var e = E, stamp = E && E.at;
    try {
      while (out.length) { await sendOne(c, out[0]); out = GM_getValue('outbox', []).slice(1); GM_setValue('outbox', out); }
      if (dirty && e && e === E) { await sendOne(c, JSON.parse(JSON.stringify(e))); if (E === e && E.at === stamp) { dirty = false; GM_setValue('dirty', false); GM_setValue('savedAt', now()); } }
    } catch (er) { wait = now() + 10000; note = '⚠️ Not saved yet: ' + (er.message || er) + '. Trying again.'; lg('❌ not saved: ' + (er.message || er)); }
    sending = false; show();
  }
  /* ---- v2.0: fill the form from an old product. Only on a tap, only empty boxes, never Save or Submit ---- */
  var FB = false, FP = null, FR = null, STOP = false, NUM = ['price', 'rprice', 'mrp'];
  var PF = ['gst', 'hsn', 'sku', 'listing', 'size', 'price', 'rprice', 'mrp', 'stock', 'material', 'maker', 'desc'];
  var ORDER = ['size', 'gst', 'hsn', 'netw', 'sku', 'listing', 'price', 'rprice', 'mrp', 'stock', 'skuid', 'color', 'features', 'generic', 'material', 'qty', 'breadth', 'height', 'length', 'unit', 'pweight', 'wunit', 'origin', 'maker', 'makerAddr', 'makerPin', 'packer', 'packerAddr', 'packerPin', 'importer', 'importerAddr', 'importerPin', 'brand', 'desc'];
  /* the app's data is zlib packed; opened here without browser streams, like zwrap */
  function unz(u) {
    var p = 2, bb = 0, bn = 0, out = [], LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], DB_ = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    function bits(n) { while (bn < n) { bb |= u[p++] << bn; bn += 8; } var v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; }
    function tree(len) { var c = new Array(16).fill(0), o = [0, 0], y = [], i; len.forEach(function (l) { c[l]++; }); c[0] = 0; for (i = 1; i < 15; i++) o[i + 1] = o[i] + c[i]; len.forEach(function (l, k) { if (l) y[o[l]++] = k; }); return { c: c, y: y }; }
    function sym(t) { var code = 0, first = 0, idx = 0; for (var l = 1; l < 16; l++) { code |= bits(1); var n = t.c[l]; if (code - n < first) return t.y[idx + code - first]; idx += n; first = (first + n) << 1; code <<= 1; } throw new Error('data not readable'); }
    for (var last = 0; !last;) {
      last = bits(1); var ty = bits(2), lt, dt, i;
      if (ty === 0) { bb = 0; bn = 0; var n = u[p] | u[p + 1] << 8; p += 4; while (n--) out.push(u[p++]); continue; }
      if (ty === 1) { lt = []; for (i = 0; i < 288; i++) lt.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(lt); dt = tree(new Array(30).fill(5)); }
      else if (ty === 2) { var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Array(19).fill(0), L = []; for (i = 0; i < hc; i++) cl[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); var ct = tree(cl);
        while (L.length < hl + hd) { var y = sym(ct), q; if (y < 16) { L.push(y); continue; } var pv = y === 16 ? L[L.length - 1] : 0; q = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7); while (q--) L.push(pv); }
        lt = tree(L.slice(0, hl)); dt = tree(L.slice(hl)); }
      else throw new Error('data not readable');
      for (;;) { var x = sym(lt); if (x === 256) break; if (x < 256) { out.push(x); continue; } x -= 257; var len = LB[x] + bits(x < 8 || x === 28 ? 0 : (x >> 2) - 1), d = sym(dt), far = DB_[d] + bits(d < 4 ? 0 : (d >> 1) - 1); while (len--) out.push(out[out.length - far]); }
    }
    return new Uint8Array(out);
  }
  function getJ(url) { return new Promise(function (res, rej) { GM_xmlhttpRequest({ method: 'GET', url: url, timeout: 30000, onload: function (r) { try { r.status === 200 ? res(JSON.parse(r.responseText)) : rej(new Error('database said ' + r.status)); } catch (e) { rej(e); } }, onerror: function () { rej(new Error('no internet')); }, ontimeout: function () { rej(new Error('too slow')); } }); }); }
  async function open_(d, k) { var b = b64d(d), key = await crypto.subtle.importKey('raw', b64d(k), 'AES-GCM', false, ['decrypt']); return JSON.parse(new TextDecoder().decode(unz(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))))); }
  function has(x) { return x !== undefined && x !== null && String(x).trim() !== ''; }
  function formOf(p) { var o = {}; ORDER.forEach(function (k) { var v = PF.indexOf(k) >= 0 ? p[k] : (p.ms || {})[k]; if (has(v)) o[k] = String(v).trim(); }); return o; }
  function packIn(o) { var m = /pack\s*of\s*(\d+)/i.exec((o.qty || '') + ' ' + (o.listing || '')); return m ? +m[1] : +o.qty || 1; }
  function skuP(k, n) { k = k.replace(/-P\d+(?=-|$)/, ''); return n === 1 ? k : /-\d+$/.test(k) ? k.replace(/-(\d+)$/, '-P' + n + '-$1') : k + '-P' + n; }
  /* src = the old product, n = pieces in the new pack, t = the approved product with the new price (or none). Gives the boxes and what he must do himself */
  function plan(src, n, t, all) {
    var o = formOf(src), was = packIn(o), same = was === n, ask = {}, num = function (k, w) { var x = parseFloat(o[k]); return x > 0 ? String(Math.round(x / was * n * 100) / 100) : w; };
    delete o.stock; ask.stock = 'how many you have'; NUM.concat(['sku', 'skuid']).forEach(function (k) { delete o[k]; });
    if (!same) {
      var pk = 'Pack of ' + n, re = /pack\s*of\s*\d+/i, un = n === 1 ? '1 piece' : n + ' pieces';
      if (o.listing) o.listing = re.test(o.listing) ? o.listing.replace(re, pk) : o.listing + ', ' + pk;
      if (o.qty) o.qty = o.qty.replace(/\d+/, n);
      if (o.desc) { var d = o.desc.replace(/pack\s*of\s*\d+/gi, pk).replace(new RegExp('\\b' + was + '\\s*pieces?\\b', 'gi'), un); o.desc = d === o.desc ? o.desc + ' ' + pk + '.' : d; }
      if (o.pweight) o.pweight = num('pweight', o.pweight);
      delete o.netw; ask.netw = 'weigh the packed parcel';
    } else if (!o.netw) ask.netw = 'weigh the packed parcel';
    if (t) { NUM.forEach(function (k) { if (has(t[k])) o[k] = String(t[k]); });
      if (has(t.gst) && has(o.gst) && parseFloat(t.gst) !== parseFloat(o.gst)) { NUM.forEach(function (k) { delete o[k]; ask[k] = 'the calculator used GST ' + t.gst + '%, the old product has ' + o.gst + '%. Fix it in the calculator first'; }); } }
    NUM.forEach(function (k) { if (!o[k] && !ask[k]) ask[k] = 'approve the pack in the calculator, or type it'; });
    var used = all.map(function (p) { return String(p.sku || '').toUpperCase(); }), sk = t && t.sku;
    if (!sk) { sk = skuP(String(src.sku || ''), n); for (var i = 2, z = sk; used.indexOf(sk.toUpperCase()) >= 0; i++) sk = z + '-' + i; }
    if (sk) { o.sku = sk; o.skuid = sk; } else { ask.sku = ask.skuid = 'a new SKU'; }
    return { o: o, ask: ask };
  }
  function zz(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function same_(a, b) { a = clean(a); b = clean(b); return a === b || (a !== '' && b !== '' && !isNaN(+a) && +a === +b); }
  function gstSame(a, b) { return same_(String(a).replace(/%/g, ''), String(b).replace(/%/g, '')); }
  function seen_(el) { var r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; }
  function fire(el, t) { el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0 })); }
  /* the only place that presses anything; a Save, Submit, Next or Delete button is never pressed */
  function press(el) { var b = el.closest('button,[role=button]') || el; if (/submit|save|next|delete|discard|remove|logout/i.test((b.tagName === 'BUTTON' ? b.innerText : '') || '')) return; ['pointerdown', 'mousedown', 'mouseup', 'click'].forEach(function (t) { fire(el, t); }); }
  function type_(el, v) { var P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function esc_(el) { [el, document.activeElement, document.querySelector('[role=listbox],[role=menu]')].forEach(function (x) { if (x && !x.closest('#mbw')) x.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); });
    Array.prototype.forEach.call(document.querySelectorAll('[class*=MuiBackdrop]'), function (x) { if (seen_(x) && x.closest('[role=presentation]') && x.closest('[role=presentation]').querySelector('[role=listbox],[role=menu]')) fire(x, 'click'); }); }
  function listy(el) { return el.readOnly || el.getAttribute('aria-hidden') === 'true' || el.getAttribute('role') === 'combobox' || el.hasAttribute('aria-haspopup') || el.hasAttribute('aria-autocomplete') || !!(el.parentElement && el.parentElement.closest('[role=combobox],[aria-haspopup=listbox],[class*=MuiSelect],[class*=MuiAutocomplete]')); }
  function leaves(v) { return Array.prototype.filter.call(document.querySelectorAll('[role=option],li,label,p,span,div'), function (x) { return !x.closest('#mbw') && x.textContent.length < 200 && gstSame(x.textContent, v) && seen_(x) && !Array.prototype.some.call(x.children, function (c) { return gstSame(c.textContent, v); }); }); }
  async function pick(el, k, v) {
    var before = leaves(v), boxes = Array.prototype.slice.call(document.querySelectorAll('input')), t = el;
    if (!seen_(el) || el.getAttribute('aria-hidden') === 'true') { var w = el.parentElement; t = (w && w.querySelector('[role=combobox],[role=button],[aria-haspopup]')) || w || el; }
    t.scrollIntoView({ block: 'center' }); if (t.focus) t.focus(); press(t);
    for (var i = 0, typed = false; i < 14 && !STOP; i++) {
      await zz(150);
      var hit = leaves(v).filter(function (x) { return before.indexOf(x) < 0 && !x.contains(el); }), opt = hit.filter(function (x) { return x.closest('[role=option],[role=menuitem],[role=listbox],li'); })[0] || hit[0];
      if (opt) { press(opt.closest('[role=option],[role=menuitem],li') || opt); await zz(250);
        if (!gstSame((read(), els[k] || el).value, v)) { var ok = Array.prototype.filter.call(document.querySelectorAll('button'), function (b) { return /^(apply|done|ok)$/i.test((b.innerText || '').trim()) && seen_(b) && !b.closest('#mbw'); })[0]; if (ok) { press(ok); await zz(250); } }
        break; }
      if (!typed && i >= 2) { typed = true; var sb = Array.prototype.filter.call(document.querySelectorAll('input'), function (b) { return boxes.indexOf(b) < 0 && seen_(b) && !b.readOnly && /^(text|search|)$/.test(b.type); })[0] || (seen_(el) && !el.readOnly && el.getAttribute('aria-hidden') !== 'true' ? el : null); if (sb) { sb.focus(); type_(sb, v); } }
    }
    read(); var now_ = els[k] || el, good = gstSame(now_.value, v); if (!good) { esc_(now_); await zz(150); if (!listy(now_) || !now_.readOnly) { if (now_.value && !now_.readOnly && now_.getAttribute('aria-hidden') !== 'true') type_(now_, ''); } }
    if (now_.blur) now_.blur(); return good;
  }
  async function put_(k, v) {
    read(); var el = els[k]; if (!el) return 'no'; if (String(el.value || '').trim()) return gstSame(el.value, v) ? 'ok' : 'kept';
    if (el.disabled) return 'ask';
    if (el.tagName === 'SELECT') { var op = Array.prototype.filter.call(el.options, function (x) { return gstSame(x.text, v) || gstSame(x.value, v); })[0]; if (!op) return 'ask'; type_(el, op.value); await zz(120); return el.value === op.value ? 'ok' : 'ask'; }
    if (listy(el)) return (await pick(el, k, v)) ? 'ok' : 'ask';
    el.scrollIntoView({ block: 'center' }); el.focus(); type_(el, v); await zz(160); el.blur(); el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); await zz(160);
    read(); el = els[k] || el; if (same_(el.value, v)) return 'ok';
    return !el.value && (await pick(el, k, v)) ? 'ok' : 'ask';
  }
  function mark(k, c) { var el = els[k]; if (!el) return; var t = seen_(el) ? el : el.parentElement; if (t) { t.style.outline = '3px solid ' + c; t.style.outlineOffset = '2px'; } }
  async function fillNow(src, n, t) {
    if (FB) return; if (!onForm()) return popup('Open Add Single Catalog first.', 1);
    FB = true; STOP = false; var o0 = read(), pl = plan(src, n, t, FP), res = { ok: [], ask: [], kept: [] }, path = location.pathname;
    /* an earlier catalog must not get this one's boxes */
    if (newForm(o0)) retire();
    if (!E) fresh(); lg('fill: ' + (src.sku || src.name) + ' → pack of ' + n + (t ? ' · price from ' + t.sku : ''));
    try {
      for (var i = 0; i < ORDER.length && !STOP; i++) { var k = ORDER[i]; if (location.pathname !== path || !onForm()) { STOP = true; break; }
        FR = { now: F[k], n: i + 1 }; fillBox(); read();
        if (pl.ask[k]) { if (els[k] && !els[k].value) { res.ask.push([k, pl.ask[k]]); mark(k, '#F79009'); } continue; }
        if (!pl.o[k]) { if (els[k] && !els[k].value && !/^(importer|brand)/.test(k)) { res.ask.push([k, 'not in the old product']); mark(k, '#F79009'); } continue; }
        var x = await put_(k, pl.o[k]); if (x === 'no') continue; read(); if (x === 'ok') { res.ok.push(k); mark(k, '#12B76A'); } else if (x === 'kept') res.kept.push(k); else { res.ask.push([k, 'write ' + pl.o[k].slice(0, 60)]); mark(k, '#F79009'); if (k === 'size') await zz(200); } }
      /* a later box can clear an earlier one: look once more at the end */
      await zz(300); read(); res.ok = res.ok.filter(function (k) { if (els[k] && gstSame(els[k].value, pl.o[k])) return true; res.ask.push([k, 'write ' + pl.o[k].slice(0, 60)]); mark(k, '#F79009'); return false; });
      var c = t || (has(src.cost) ? { cost: src.cost / packIn(formOf(src)) * n, pack: src.pack } : null); if (c && c.cost) E.cost = c.cost; if (c && c.pack != null) E.pack = c.pack;
      hist('Filled from ' + (src.name || src.sku)); lg('fill done: ' + res.ok.length + ' ok, to do [' + res.ask.map(function (a) { return a[0]; }).join(' ') + ']' + (res.kept.length ? ', kept [' + res.kept.join(' ') + ']' : '') + (STOP ? ' · stopped' : ''));
    } catch (e) { lg('❌ fill: ' + (e.message || e)); note = '⚠️ Filling stopped: ' + (e.message || e); }
    FB = false; FR = { res: res, stop: STOP }; prev = ''; fillBox(); show();
  }
  var FS = { a: 0, n: 2, t: '' };
  async function fillOpen() {
    var c = setup(); if (!c) return; FR = { load: 1 }; fillBox();
    try { var j = await getJ(DB + c.b + '/s.json'), D = await open_(j.d, c.k); FP = (D.products || []).filter(function (p) { return !p.del; }); FR = { ask: 1 }; } catch (e) { lg('❌ fill list: ' + (e.message || e)); FR = { err: e.message || String(e) }; }
    fillBox();
  }
  function srcs() { return FP.filter(function (p) { return Object.keys(formOf(p)).length >= 12; }).sort(function (a, b) { return (b.live ? 1 : 0) - (a.live ? 1 : 0); }); }
  function news() { return FP.filter(function (p) { return !p.live && p.status !== 'submitted' && p.price && p.calcId; }); }
  function fillBox() {
    var w = $('w'), on = setup() && onForm(), sig = JSON.stringify([on, FR, FB, FS, FP ? FP.length : 0]); if (w.getAttribute('data-s') === sig) return; w.setAttribute('data-s', sig); if (!on) { w.innerHTML = ''; return; }
    var B = function (id, t, y) { return '<button id="' + id + '" style="width:100%;margin:6px 0' + (y ? ';background:#fff;color:#111;border:1px solid #999' : '') + '">' + t + '</button>'; }, h = '';
    if (FB) h = '<p><b>✍️ Filling ' + (FR ? FR.n + ' of ' + ORDER.length + '</b><br>' + esc(FR.now || '') : '</b>') + '<br>Please do not touch the page.</p>' + B('fx', 'Stop', 1);
    else if (!FR) h = B('fo', '✍️ Fill from my product');
    else if (FR.load) h = '<p>Reading your products…</p>';
    else if (FR.err) h = '<p>⚠️ ' + esc(FR.err) + '</p>' + B('fo', 'Try again');
    else if (FR.ask) { var A = srcs(), N = news(); if (!A[FS.a]) FS.a = 0;
      h = !A.length ? '<p>No product with a filled Meesho form is in the app yet.</p>' + B('fc', 'Close', 1) : '<p><b>Copy the details from</b><select id="fa">' + A.map(function (p, i) { return '<option value="' + i + '"' + (i === FS.a ? ' selected' : '') + '>' + esc(p.name + (p.sku ? ' · ' + p.sku : '')) + '</option>'; }).join('') + '</select></p><p><b>Pieces in the new pack</b><select id="fn">' + [1, 2, 3, 4, 5, 6, 10, 12].map(function (i) { return '<option' + (i === FS.n ? ' selected' : '') + '>' + i + '</option>'; }).join('') + '</select></p><p><b>New price from</b><select id="ft"><option value="">I will type the price</option>' + N.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === FS.t ? ' selected' : '') + '>' + esc(p.name + ' · ₹' + p.price) + '</option>'; }).join('') + '</select>' + (N.length ? '' : '<small>No new price yet: save the pack in the calculator and approve it.</small>') + '</p>' + B('fg', 'Fill now') + B('fc', 'Cancel', 1); }
    else if (FR.res) { var q = FR.res; h = '<p><b>' + (FR.stop ? '⏹ Stopped. ' : '') + '🟢 Filled ' + q.ok.length + '</b>' + (q.kept.length ? '<br>Left as you typed: ' + esc(q.kept.map(function (k) { return F[k]; }).join(', ')) : '') + '</p>' + (q.ask.length ? '<p><b>🟠 You fill ' + q.ask.length + ':</b></p>' + q.ask.map(function (a) { return '<div class="l j" data-k="' + a[0] + '" style="display:block"><b>' + F[a[0]] + '</b><br><small>' + esc(a[1]) + '</small></div>'; }).join('') : '') + '<p>Add the photo, check every box, then submit it yourself.</p>' + B('fo', 'Fill again', 1) + B('fc', 'Close', 1); }
    w.innerHTML = h; var on_ = function (i, f, ev) { if ($(i)) $(i)[ev || 'onclick'] = f; };
    on_('fo', fillOpen); on_('fc', function () { FR = null; fillBox(); }); on_('fx', function () { STOP = true; });
    on_('fa', function () { FS.a = +this.value; }, 'onchange'); on_('fn', function () { FS.n = +this.value; }, 'onchange'); on_('ft', function () { FS.t = this.value; var t = FP.filter(function (p) { return p.id === FS.t; })[0]; if (t && t.calcQ) { FS.n = t.calcQ; } fillBox(); }, 'onchange');
    on_('fg', function () { var t = FP.filter(function (p) { return p.id === FS.t; })[0] || null, n = FS.n; if (t && t.calcQ && t.calcQ !== n) return popup('This price is for a pack of ' + t.calcQ + '. Choose the same number of pieces.', 1); fillNow(srcs()[FS.a], n, t); });
    Array.prototype.forEach.call(w.querySelectorAll('.j'), function (l) { l.onclick = function () { read(); var el = els[l.getAttribute('data-k')]; if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } }; });
  }
  /* ---- pictures: a small copy of each file you choose ---- */
  function addPics(files) {
    Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); }).forEach(function (f) {
      var r = new FileReader(); r.onload = function () { var img = new Image(); img.onload = function () {
        var k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); var url = c.toDataURL('image/jpeg', 0.8);
        if (!E) fresh(); if (E.pics.indexOf(url) >= 0) return; E.pics.push(url); E.pics = E.pics.slice(-4); E.picsAt = now(); hist('Picture added'); keep();
      }; img.src = r.result; }; r.readAsDataURL(f);
    });
  }
  /* the pictures Meesho already holds for this catalog (drafts and listed ones too). New uploads are on the upload server; saved ones are on
     images.meesho.com in the same folder as the "Front Image". Meesho's sample pictures are left out */
  var queue = Promise.resolve();
  function grabPics() {
    if (!E) return;
    var imgs = Array.prototype.slice.call(document.images), folder = function (u) { return u.replace(/[^\/]*$/, ''); };
    var front = imgs.filter(function (i) { var p = i.parentElement && i.parentElement.parentElement; return /^https:\/\/images\.meesho\.com\/images\/products\//.test(i.src) && p && /^\s*Front Image/.test(p.innerText || ''); })[0];
    imgs.forEach(function (i) {
      var u = i.src; if (!(/^https:\/\/upload\.meeshosupplyassets\.com\/cataloging\//.test(u) || front && folder(u) === folder(front.src)) || (E.purls || []).indexOf(u) >= 0) return;
      if (!E.purls) { E.purls = []; E.pics = []; } E.purls.push(u); /* they replace the copies taken from the file box */
      queue = queue.then(function () { return new Promise(function (done) {
        GM_xmlhttpRequest({ method: 'GET', url: u, responseType: 'blob', timeout: 30000,
          onload: function (r) { if (r.status === 200) addPics([new Blob([r.response], { type: 'image/jpeg' })]); else lg('❌ picture not copied: ' + r.status); setTimeout(done, 400); },
          onerror: function () { lg('❌ picture not copied: blocked or no internet'); done(); }, ontimeout: done });
      }); });
    });
  }
  if (location.hostname === 'www.meesho.com') { setInterval(function () { sendShop(); sendLog(); }, 2500); return; }   /* the shop page: read only, no panel */
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.type === 'file') { if (newForm(onForm() ? read() : {})) retire(); addPics(ev.target.files); } }, true);
  document.addEventListener('drop', function (ev) { if (ev.dataTransfer && ev.dataTransfer.files.length) { if (newForm(onForm() ? read() : {})) retire(); addPics(ev.dataTransfer.files); } }, true);
  /* ---- Save and Go Back / Submit Catalog ---- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button'); if (!b || !E) return; var t = clean(b.innerText);
    if (t === 'save and go back') { prev = JSON.stringify(read()); scan(); E.st = 'draft'; hist('Saved as draft'); keep(); send(); }
    if (t === 'submit catalog') {
      prev = JSON.stringify(read()); scan(); hist('Submit pressed'); keep(); var n = 0, id = E.wid;
      var iv = setInterval(function () {
        if (!E || E.wid !== id) return clearInterval(iv);
        if (!onForm()) { clearInterval(iv); E.st = 'submitted'; hist('Submitted'); keep(); send().then(function () { popup(dirty ? 'Submitted. Not saved to the app yet, I will keep trying.' : 'All data is saved. You can check it in the app.'); }); }
        else if (++n > 40) clearInterval(iv);
      }, 1500);
    }
  }, true);
  /* ---- floating panel ---- */
  var host = document.createElement('div'); host.id = 'mbw'; var sr = host.attachShadow({ mode: 'open' }); var pos = GM_getValue('pos', { r: 14, b: 14 });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  sr.innerHTML = '<style>#p{position:fixed;z-index:2147483647;width:290px;background:#fff;color:#111;border:1px solid #ccc;border-radius:14px;box-shadow:0 8px 28px #0004;font:13px system-ui,sans-serif;overflow:hidden}#h{background:#0E0F12;color:#fff;padding:9px 12px;cursor:move;display:flex;justify-content:space-between;user-select:none}#x{cursor:pointer;padding:0 6px}#c{padding:8px 12px;max-height:55vh;overflow:auto}.l{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid #eee;cursor:pointer}.l span:last-child{color:#555;max-width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}input,textarea,select{width:100%;box-sizing:border-box;margin:4px 0;padding:6px}button{background:#0E0F12;color:#fff;border:0;border-radius:99px;padding:7px 14px;cursor:pointer}#m{position:fixed;z-index:2147483647;left:50%;top:40%;transform:translate(-50%,-50%);width:340px;background:#fff;color:#111;border-radius:16px;box-shadow:0 12px 60px #0007;padding:18px;font:14px system-ui,sans-serif;display:none;text-align:center}</style><div id="p"><div id="h"><b>My Business v' + VER + '</b><span id="x">—</span></div><div id="c"><div id="w"></div><div id="s"></div><div id="f"></div></div></div><div id="m"><p id="mt"></p><button id="ok">OK</button></div>';
  var $ = function (i) { return sr.getElementById(i); };
  function place() { var p = $('p'); p.style.right = pos.r + 'px'; p.style.bottom = pos.b + 'px'; p.style.width = min ? '190px' : '290px'; $('c').style.display = min ? 'none' : ''; }
  function popup(t, bad) { $('mt').textContent = (bad ? '⚠️ ' : '✅ ') + t; $('m').style.display = 'block'; }
  function show() {
    fillBox();
    var s = $('s'); if (!setup()) { if (!$('code')) { s.innerHTML = '<p>Paste the setup code from the app (Settings → Laptop watcher).</p><input id="code" type="password"><button id="go">Connect</button>'; $('go').onclick = function () { GM_setValue('setup', $('code').value.trim()); if (!setup()) { GM_setValue('setup', ''); $('code').value = ''; $('code').placeholder = 'That code is not right'; return; } s.innerHTML = ''; show(); }; } return; }
    var html = '', g = E ? E.form : {};
    var onList = listNote || prNote;
    html += '<p><b>' + (prNote ? 'My prices' : listNote ? 'My catalogs' : onForm() ? 'Watching' : /Front Image/.test(document.body.innerText) ? 'Copying pictures' : 'Open a catalog form') + '</b>' + (E && !onList ? ' · ' + (E.st === 'submitted' ? '⏳ Submitted' : '📝 Draft') + '<br>' + (dirty ? '⏳ saving' : '✅ saved ' + new Date(GM_getValue('savedAt', E.at)).toLocaleTimeString()) : '') + '</p>' + (onList ? '<p><b>' + esc(onList).split(' | ').join('<br>') + '</b></p>' : '') + (note ? '<p>' + esc(note) + '</p>' : '');
    if (E && E.bank && !onList) { var b = E.bank, stale = g.price && b.price !== null && +g.price !== b.price, gst = +g.gst || 0;
      html += stale ? '<p>⚠️ Check price breakdown again for ₹' + esc(g.price) + '</p>' : '<p>You get ₹' + b.settle + (b.buyer ? ' · buyer pays ₹' + b.buyer : '') + (E.cost ? '<br>Profit about ₹' + Math.round(b.settle - (b.price || +g.price) * gst / (100 + gst) - E.cost - (E.pack == null ? 10 : E.pack)) : '') + '</p>'; }
    Object.keys(els).forEach(function (k) { var v = els[k].value; html += '<div class="l" data-k="' + k + '"><span>' + (!v ? '⚠️' : g[k] === String(v).trim() && !dirty ? '✅' : '⏳') + ' ' + F[k] + '</span><span>' + esc(v || 'empty') + '</span></div>'; });
    s.innerHTML = html;
    if (onList) $('f').innerHTML = ''; else if (E && !$('cost')) { $('f').innerHTML = '<label>Your cost per piece, ₹<input id="cost" type="number"></label>'; $('cost').value = E.cost || ''; $('cost').onchange = function () { E.cost = +this.value || null; hist('Cost: ' + this.value); keep(); }; }
    if (E && $('cost') && sr.activeElement !== $('cost')) $('cost').value = E.cost || '';
    Array.prototype.forEach.call(sr.querySelectorAll('.l'), function (l) { l.onclick = function () { var el = els[l.getAttribute('data-k')]; if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } }; });
  }
  $('ok').onclick = function () { $('m').style.display = 'none'; };
  $('x').onclick = function () { min = !min; GM_setValue('min', min); place(); };
  $('h').onmousedown = function (d) { if (d.target.id === 'x') return; var sx = d.clientX, sy = d.clientY, r = pos.r, b = pos.b;
    function mv(m) { pos = { r: Math.max(0, Math.min(innerWidth - 100, r - (m.clientX - sx))), b: Math.max(0, Math.min(innerHeight - 40, b - (m.clientY - sy))) }; place(); }
    function up() { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); GM_setValue('pos', pos); }
    addEventListener('mousemove', mv); addEventListener('mouseup', up); d.preventDefault(); };
  document.body.appendChild(host); place(); show(); lg('started on ' + location.pathname);
  setInterval(function () { try { scan(); } catch (e) { note = '⚠️ ' + e.message; lg('❌ ' + e.message); show(); } send(); sendQc(); sendPrices(); sendLog(); }, 1200);
  /* a newer watcher is out: say so (Tampermonkey also updates it by itself, usually within a day) */
  GM_xmlhttpRequest({ method: 'GET', url: APP + 'business-watch.json?t=' + now(), onload: function (r) { try { var v = JSON.parse(r.responseText).ver; if (v !== VER) { note = 'New watcher v' + v + ': click the link in the app to update.'; show(); } } catch (e) {} } });
})();
