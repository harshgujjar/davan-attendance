// ==UserScript==
// @name         My Business watcher (Meesho)
// @namespace    https://harshgujjar.github.io/davan-attendance/
// @version      1.9
// @description  Copies the Meesho catalog form into the My Business app while you fill it. Reads only; never types, fills or submits.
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
  var seen = '', VER = '1.9', DB = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app/biz/', APP = 'https://harshgujjar.github.io/davan-attendance/';
  var F = { gst: 'GST', hsn: 'HSN Code', netw: 'Net Weight', sku: 'Style code/ Product ID', listing: 'Product Name', size: 'Size', price: 'Meesho Price', rprice: 'Returns Price', mrp: 'MRP', stock: 'Inventory', skuid: 'SKU ID', color: 'Color', features: 'Features', generic: 'Generic Name', material: 'Material', qty: 'Net Quantity',
    breadth: 'Product Breadth', height: 'Product Height', length: 'Product Length', unit: 'Product Unit', pweight: 'Product Weight', wunit: 'Product Weight Unit', origin: 'Country of Origin', maker: 'Manufacturer Name', makerAddr: 'Manufacturer Address', makerPin: 'Manufacturer Pincode', packer: 'Packer Name', packerAddr: 'Packer Address',
    packerPin: 'Packer Pincode', importer: 'Importer Name', importerAddr: 'Importer Address', importerPin: 'Importer Pincode', brand: 'Brand', desc: 'Description' };
  var TABLE = ['price', 'rprice', 'mrp', 'stock', 'skuid'], Q = 'input:not([type=hidden]):not([type=file]):not([type=password]):not([type=checkbox]):not([type=radio]),textarea,select';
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
    var b = { settle: settle, price: money(/(?:^|\n)\s*(?:Meesho|Selling) price\s*₹?\s*([\d.,]+)/i), commission: money(/Commission fee[^\n]*\s*₹\s*([\d.,]+)/i) || 0, tax: 0, ship: money(/Shipping \(added separately\)\s*₹\s*([\d.,]+)/i) };
    if (b.price !== null) b.tax = Math.round((b.price - b.commission - settle) * 100) / 100; /* v1.8: the label is only "Tax" now */
    b.buyer = b.price !== null && b.ship !== null ? b.price + b.ship : null; return b;
  }
  function hist(s) { lg(s.replace(/(Address|Pincode)[^]*/, '$1 changed')); E.hist.push({ t: now(), s: s }); if (E.hist.length > 150) E.hist.shift(); }
  function fresh() { E = { wid: 'w' + now().toString(36), at: now(), st: 'draft', form: {}, pics: [], picsAt: 0, bank: null, cost: null, pack: 10, hist: [] }; descTold = false; }
  function keep() { E.at = now(); dirty = true; GM_setValue('entry', E); GM_setValue('dirty', true); show(); }
  /* the catalog list (Single Uploads): each row's File Id, QC status and picture, so the app marks Live / QC error by itself */
  var FID = /\d{10,}\s*-\s*\d+\s*-\s*\d+\s*-\s*[A-Z]{2}/, FIDS = new RegExp(FID.source, 'g'), ST = /QC\s*Pass|QC\s*Error|QC\s*in\s*Progress|Action\s*Required|\bDraft\b/i, qcBusy = false, qcTold = '', listNote = '';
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
      done[fid] = 1; out.push({ fid: fid, st: st[0].toLowerCase().replace(/\s+/g, ' '), cat: at > 0 ? t[at - 1] : '', img: picOf(r) });
    }
    return out;
  }
  async function sendQc() {
    var c = setup(); if (!c || qcBusy) return;
    var page = document.body.innerText; if (!/QC Status|QC Pass/i.test(page)) { listNote = ''; return; }
    var rows = qcRows(), snap = JSON.stringify(rows), ids = (page.match(FIDS) || []).length, seenNow = ids + ':' + rows.length;
    listNote = rows.length ? rows.map(function (r) { return (r.st === 'qc pass' ? '✅ Live' : r.st === 'qc error' ? '❌ QC error' : r.st.replace('qc', 'QC')) + ' · ' + r.cat; }).join(' | ') + (snap === GM_getValue('qc', '') ? ' · sent ✅' : '') : '⚠️ Catalog list not read (' + ids + ' File Ids seen)';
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
    var page = document.body.innerText, form = onForm();
    if (/Front Image/.test(page) && told !== 'p' + location.pathname + form) { told = 'p' + location.pathname + form; lg('picture page ' + location.pathname + ' · form ' + form + ' · boxes ' + document.querySelectorAll(Q).length); }
    if (!form) { if (E && E.form.listing && /Front Image/.test(page) && page.indexOf(E.form.listing.slice(0, 40)) >= 0) grabPics(); show(); return; } /* a catalog shown without boxes */
    var o = read(), snap = JSON.stringify(o);
    if (snap !== prev) { prev = snap; show(); return; } /* wait until typing stops */
    var keys = Object.keys(o).join(' ');
    if (keys !== seen) { seen = keys; lg('form read: ' + Object.keys(o).length + ' boxes [' + keys + ']' + (Object.keys(o).length < 30 ? ' ❌ fewer than expected' : '')); }
    var sku = o.sku || o.skuid;
    if (E && ((sku && E.form.sku && sku !== E.form.sku && sku !== E.form.skuid) || E.st === 'submitted' && o.listing && o.listing !== E.form.listing)) E = null;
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
  async function send() {
    var c = setup(); if (!dirty || sending || !c || !E || now() < wait) return;
    sending = true; var stamp = E.at;
    try {
      if (E.picsAt && GM_getValue('picsSent', '') !== E.wid + E.picsAt) { await req('PUT', DB + c.b + '/wp/' + E.wid + '.json', JSON.stringify({ d: await lock({ pics: E.pics }, c.k) })); GM_setValue('picsSent', E.wid + E.picsAt); }
      await req('PUT', DB + c.b + '/w/' + E.wid + '.json', JSON.stringify({ at: stamp, d: await lock(Object.assign({}, E, { pics: [], ver: VER }), c.k) }));
      await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      if (E.at === stamp) { dirty = false; GM_setValue('dirty', false); GM_setValue('savedAt', now()); }
    } catch (e) { wait = now() + 10000; note = '⚠️ Not saved yet: ' + (e.message || e) + '. Trying again.'; lg('❌ not saved: ' + (e.message || e)); }
    sending = false; show();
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
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.type === 'file') addPics(ev.target.files); }, true);
  document.addEventListener('drop', function (ev) { if (ev.dataTransfer) addPics(ev.dataTransfer.files); }, true);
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
  sr.innerHTML = '<style>#p{position:fixed;z-index:2147483647;width:290px;background:#fff;color:#111;border:1px solid #ccc;border-radius:14px;box-shadow:0 8px 28px #0004;font:13px system-ui,sans-serif;overflow:hidden}#h{background:#0E0F12;color:#fff;padding:9px 12px;cursor:move;display:flex;justify-content:space-between;user-select:none}#x{cursor:pointer;padding:0 6px}#c{padding:8px 12px;max-height:55vh;overflow:auto}.l{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid #eee;cursor:pointer}.l span:last-child{color:#555;max-width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}input,textarea{width:100%;box-sizing:border-box;margin:4px 0;padding:6px}button{background:#0E0F12;color:#fff;border:0;border-radius:99px;padding:7px 14px;cursor:pointer}#m{position:fixed;z-index:2147483647;left:50%;top:40%;transform:translate(-50%,-50%);width:340px;background:#fff;color:#111;border-radius:16px;box-shadow:0 12px 60px #0007;padding:18px;font:14px system-ui,sans-serif;display:none;text-align:center}</style><div id="p"><div id="h"><b>My Business v' + VER + '</b><span id="x">—</span></div><div id="c"><div id="s"></div><div id="f"></div></div></div><div id="m"><p id="mt"></p><button id="ok">OK</button></div>';
  var $ = function (i) { return sr.getElementById(i); };
  function place() { var p = $('p'); p.style.right = pos.r + 'px'; p.style.bottom = pos.b + 'px'; p.style.width = min ? '190px' : '290px'; $('c').style.display = min ? 'none' : ''; }
  function popup(t) { $('mt').textContent = '✅ ' + t; $('m').style.display = 'block'; }
  function show() {
    var s = $('s'); if (!setup()) { if (!$('code')) { s.innerHTML = '<p>Paste the setup code from the app (Settings → Laptop watcher).</p><input id="code" type="password"><button id="go">Connect</button>'; $('go').onclick = function () { GM_setValue('setup', $('code').value.trim()); if (!setup()) { GM_setValue('setup', ''); $('code').value = ''; $('code').placeholder = 'That code is not right'; return; } s.innerHTML = ''; show(); }; } return; }
    var html = '', g = E ? E.form : {};
    var onList = listNote || prNote;
    html += '<p><b>' + (prNote ? 'My prices' : listNote ? 'My catalogs' : onForm() ? 'Watching' : /Front Image/.test(document.body.innerText) ? 'Copying pictures' : 'Open a catalog form') + '</b>' + (E && !onList ? ' · ' + (E.st === 'submitted' ? '⏳ Submitted' : '📝 Draft') + '<br>' + (dirty ? '⏳ saving' : '✅ saved ' + new Date(GM_getValue('savedAt', E.at)).toLocaleTimeString()) : '') + '</p>' + (onList ? '<p><b>' + esc(onList) + '</b></p>' : '') + (note ? '<p>' + esc(note) + '</p>' : '');
    if (E && E.bank && !onList) { var b = E.bank, stale = g.price && b.price !== null && +g.price !== b.price, gst = +g.gst || 0;
      html += stale ? '<p>⚠️ Check price breakdown again for ₹' + esc(g.price) + '</p>' : '<p>You get ₹' + b.settle + (b.buyer ? ' · buyer pays ₹' + b.buyer : '') + (E.cost ? '<br>Profit about ₹' + Math.round(b.settle - (b.price || +g.price) * gst / (100 + gst) - E.cost - E.pack) : '') + '</p>'; }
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
