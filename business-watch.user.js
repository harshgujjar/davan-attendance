// ==UserScript==
// @name         My Business watcher (Meesho)
// @namespace    https://harshgujjar.github.io/davan-attendance/
// @version      5.1
// @description  Copies the Meesho catalog form, the Meesho orders and the Amazon listing pages into the My Business app. Fills the form from the product you saved in the app, only when you tap it. Never submits.
// @match        https://supplier.meesho.com/*
// @match        https://sellercentral.amazon.in/*
// @match        https://www.amazon.in/*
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
  var NEST = typeof MBW_IN !== 'undefined';
  /* two copies on one laptop (put in by hand and by PC Doctor): only one runs. A copy that has the setup code goes first, one without it waits and steps back. */
  var D0 = document.documentElement; function claim() { if (D0.getAttribute('data-mbw')) return; D0.setAttribute('data-mbw', '1'); boot(); }
  if (NEST) main(); else if (GM_getValue('setup', '')) claim(); else setTimeout(claim, 1200);
  /* v4.2 (user: "when I open it, it should be ready and up to date"): on every page the newest watcher is asked for first and run from our own site. Tampermonkey itself looks
     only after the browser was open for an hour. No internet, or the page does not allow it: the last saved copy, else this one. Only the newer number ever runs. */
  function boot() {
    var A = 'https://harshgujjar.github.io/davan-attendance/', ME = '5.1', over = false;
    function num(v) { var p = String(v || '').split('.'); return (+p[0] || 0) * 1000 + (+p[1] || 0); }
    function get(u, ms, cb) { var d = 0, f = function (t) { if (!d) { d = 1; cb(t); } }; setTimeout(function () { f(''); }, ms + 500); try { GM_xmlhttpRequest({ method: 'GET', url: u, timeout: ms, onload: function (r) { f(r.status === 200 ? r.responseText : ''); }, onerror: function () { f(''); }, ontimeout: function () { f(''); } }); } catch (e) { f(''); } }
    function good(c) { return c && num(c.v) > num(ME) && String(c.s).indexOf("VER = '" + c.v + "'") > 0 && /^\/\/ ==UserScript==/.test(c.s); }
    function go(c) { if (over) return; over = true; var fn = null; if (good(c)) try { fn = new Function('GM_getValue', 'GM_setValue', 'GM_xmlhttpRequest', 'MBW_IN', c.s); } catch (e) { fn = null; } if (fn) fn(GM_getValue, GM_setValue, GM_xmlhttpRequest, 1); else main(); }
    var old = GM_getValue('code', null);
    get(A + 'business-watch.json?t=' + Date.now(), 5000, function (t) { var v = ''; try { v = String(JSON.parse(t).ver || ''); } catch (e) {}
      if (!v) return go(old); if (num(v) <= num(ME)) return go(null); if (old && old.v === v && good(old)) return go(old);
      get(A + 'business-watch.user.js?v=' + v, 9000, function (s) { var c = { v: v, s: s }; if (good(c)) { GM_setValue('code', c); go(c); } else go(old); }); });
  }
  function main() {
  var seen = '', VER = '5.1', DB = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app/biz/', APP = 'https://harshgujjar.github.io/davan-attendance/';
  var F = { gst: 'GST', hsn: 'HSN Code', netw: 'Net Weight', sku: 'Style code/ Product ID', listing: 'Product Name', size: 'Size', price: 'Meesho Price', rprice: 'Returns Price', mrp: 'MRP', stock: 'Inventory', skuid: 'SKU ID', color: 'Color', features: 'Features', generic: 'Generic Name', material: 'Material', qty: 'Net Quantity',
    breadth: 'Product Breadth', height: 'Product Height', length: 'Product Length', unit: 'Product Unit', pweight: 'Product Weight', wunit: 'Product Weight Unit', origin: 'Country of Origin', maker: 'Manufacturer Name', makerAddr: 'Manufacturer Address', makerPin: 'Manufacturer Pincode', packer: 'Packer Name', packerAddr: 'Packer Address',
    packerPin: 'Packer Pincode', importer: 'Importer Name', importerAddr: 'Importer Address', importerPin: 'Importer Pincode', brand: 'Brand', desc: 'Description' };
  var TABLE = ['price', 'rprice', 'mrp', 'stock', 'skuid'], Q = 'input:not([type=hidden]):not([type=file]):not([type=password]):not([type=checkbox]):not([type=radio]),textarea:not([aria-hidden=true]),select';
  var E = GM_getValue('entry', null), dirty = GM_getValue('dirty', false), sending = false, wait = 0, prev = '', descTold = false, els = {}, note = '', min = GM_getValue('min', false);
  function now() { return Date.now(); }
  var LG = GM_getValue('lg', []), lgAt = 0, told = '';
  function lg(t) { LG.push(new Date(now() + 19800000).toISOString().slice(5, 16).replace('T', ' ') + ' watch v' + VER + ' · ' + String(t).slice(0, 300)); LG = LG.slice(-200); GM_setValue('lg', LG); }
  if (location.hostname === 'sellercentral.amazon.in') { amazon(); return; }
  if (location.hostname === 'www.amazon.in') { buyer(); return; }
/* ---- v3.1: can a buyer really order? Read only on OUR OWN product pages, only when he opens one. Nothing else on amazon.in is read. ---- */
  function buyer() {
    var m = /\/(?:dp|gp\/product)\/(B0[A-Z0-9]{8})/.exec(location.pathname), own = GM_getValue('amz', {}), done = '';
    if (!m || !setup() || !Object.keys(own).some(function (id) { return own[id].asin === m[1]; })) return;
    setInterval(async function () {
      var el = document.getElementById('availability') || document.getElementById('outOfStock'), cart = document.getElementById('add-to-cart-button') || document.getElementById('buy-now-button');
      var buy = el && /currently unavailable/i.test(el.textContent) || document.getElementById('outOfStock') ? 'no' : cart ? 'yes' : '';
      if (!buy || buy === done) return; done = buy; var c = setup();
      try { await req('PUT', DB + c.b + '/azb/' + m[1] + '.json', JSON.stringify({ at: now(), buy: buy })); await req('PUT', DB + c.b + '/azi.json', JSON.stringify(now())); lg('amazon buyer page: ' + m[1] + ' ' + buy); }
      catch (e) { done = ''; lg('❌ buyer page not saved: ' + (e.message || e)); }
      sendLog();
    }, 2500);
  }
  /* ---- v2.8: Amazon Seller Central. Reads only what is on the screen (the listing form and the inventory list). It never types, taps or submits. ---- */
  function amazon() {
    var IT = GM_getValue('amz', {}), OUT = GM_getValue('amzOut', {}), CUR = GM_getValue('amzCur', ''), last = '', busy = false, hold = 0, said = '';
    var box = document.createElement('div'), r = box.attachShadow({ mode: 'open' });
    /* v3.7: drag it by the black bar, − makes it small, + opens it; place and size are remembered */
    r.innerHTML = '<div id="p" style="position:fixed;z-index:2147483647;background:#fff;color:#111;border:1px solid #ccc;border-radius:14px;box-shadow:0 8px 28px #0004;font:13px system-ui,sans-serif;overflow:hidden"><div id="h" style="background:#0E0F12;color:#fff;padding:8px 12px;cursor:move;display:flex;justify-content:space-between;align-items:center;gap:8px;user-select:none;touch-action:none"><span><b>My Business · Amazon</b> <small>v' + VER + '</small></span><span id="x" title="Small or full" style="cursor:pointer;padding:0 6px;font-weight:700;font-size:18px">−</span></div><div id="c" style="padding:8px 12px 10px;max-height:78vh;overflow:auto"><div id="s"></div></div></div>';
    var s = r.getElementById('s'), pos = GM_getValue('azPos', { r: 12, b: 12 }), small = GM_getValue('azMin', false);
    function place() { var p = r.getElementById('p'); pos.r = Math.max(0, Math.min(Math.max(0, innerWidth - 120), pos.r)); p.style.width = small ? '215px' : '300px'; var cc = r.getElementById('c'); cc.style.display = small ? 'none' : ''; cc.style.maxHeight = Math.max(80, innerHeight - 80) + 'px'; var hh = p.offsetHeight || 40; pos.b = Math.max(0, Math.min(Math.max(0, innerHeight - hh - 6), pos.b)); p.style.right = pos.r + 'px'; p.style.bottom = pos.b + 'px'; r.getElementById('x').textContent = small ? '+' : '−'; }
    r.getElementById('x').onclick = function () { small = !small; GM_setValue('azMin', small); place(); };
    r.getElementById('h').onpointerdown = function (d) { if (d.target.id === 'x') return; var sx = d.clientX, sy = d.clientY, x = pos.r, y = pos.b;
      function mv(m) { pos = { r: x - (m.clientX - sx), b: y - (m.clientY - sy) }; place(); }
      function up() { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); GM_setValue('azPos', pos); }
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); d.preventDefault(); };
    place(); addEventListener('resize', place); var ph = 0; setInterval(function () { var h = r.getElementById('p').offsetHeight; if (h !== ph) { ph = h; place(); } }, 400);
    function status(t) { if (t !== said) { said = t; s.textContent = t; } }
    function ask() { if (r.getElementById('code')) return; said = ''; s.innerHTML = '<div>Paste the setup code from the app (Settings → Laptop watcher).</div><input id="code" type="password" style="width:100%;box-sizing:border-box;margin:6px 0;padding:6px"><button id="go">Connect</button>';
      r.getElementById('go').onclick = function () { GM_setValue('setup', r.getElementById('code').value.trim()); if (!setup()) { GM_setValue('setup', ''); r.getElementById('code').value = ''; return; } s.textContent = 'Connected'; }; }
    /* every element, also inside Amazon's own components */
    function walk(root, f) { var n = root.querySelectorAll('*'); for (var i = 0; i < n.length; i++) { if (n[i] === box) continue; f(n[i]); if (n[i].shadowRoot) walk(n[i].shadowRoot, f); } }
    function valOf(el) { var v; try { v = (el.wrappedJSObject || el).value; } catch (e) {} if (v === undefined || v === null || v === '') v = el.getAttribute('value'); if ((v === null || v === '') && el.shadowRoot) { var i = el.shadowRoot.querySelector('input,textarea,select'); if (i) v = i.value; } return v === null || v === undefined ? '' : String(v).trim(); }
    /* only listing boxes (name-0-value, offers): bank, login and search boxes are never read */
    var LISTING = /-\d+-|^medeaForm|^(item_name|contribution_sku|brand|product_description|bullet_point)/, NEVER = /password|otp|bank|account|ifsc|card_?number|pan_?number/i;
    function readForm() {
      var o = {};
      walk(document, function (el) {
        var tag = el.tagName.toLowerCase(), name = el.getAttribute('name') || (/^fulfillment_availability#1\.quantity$/.test(el.id) ? 'fulfillment_availability-0-quantity' : ''); if (!name || !LISTING.test(name) || NEVER.test(name)) return;
        if (!/^(input|textarea|select|kat-input|kat-textarea|kat-dropdown|kat-predictive-input|kat-radiobutton)$/.test(tag)) return;
        var type = el.getAttribute('type'); if (type === 'hidden' || type === 'password' || type === 'file') return;
        var k = name.replace(/^medeaForm-/, '');
        if (tag === 'kat-radiobutton' || type === 'radio' || type === 'checkbox') { if (el.checked || el.hasAttribute('checked')) o[k] = valOf(el); return; }
        var v = valOf(el); if (v || !(k in o)) o[k] = v.slice(0, 2000);
      });
      return o;
    }
    function lines() { var L = []; (function go(n) { if (n === box) return; if (n.nodeType === 3) { var t = n.textContent.trim(); if (t) L.push(t); return; } if (/^(SCRIPT|STYLE|OPTION|SELECT)$/.test(n.nodeName)) return; if (n.shadowRoot) go(n.shadowRoot); for (var c = n.firstChild; c; c = c.nextSibling) go(c); })(document.body); return L; }
    var STAT = /^(Active|Inactive|Missing Offer|Incomplete|Search Suppressed|Out of Stock|Detail Page Removed|Blocked|Pending additional checks|Under Review|Inactive \(.*\))$/i;
    var SKIP = /^(Add missing offer details|Listing status|Your listing is|We are reviewing|Recently created|Product Type|No image)/i;
    function readList() {
      var L = lines(), rows = [], from = 0;
      for (var i = 0; i < L.length; i++) {
        if (!/^ASIN\b/.test(L[i])) continue;
        var a = /\bB0[A-Z0-9]{8}\b/.exec(L.slice(i, i + 3).join(' ')); if (!a) continue;
        var row = { asin: a[0], sku: '', title: '', status: '' }, j, m;
        for (j = i; j < Math.min(L.length, i + 6); j++) if (/^SKU\b/.test(L[j])) { m = L[j].replace(/^SKU\s*:?\s*/, '') || L[j + 1] || ''; row.sku = m.trim(); break; }
        /* the name comes first in the row, the highlights and description after it: take the first long line, not the longest */
        for (j = Math.max(from, i - 6); j < i; j++) if (L[j].length > 20 && !SKIP.test(L[j]) && !STAT.test(L[j])) { row.title = L[j].split(' | ')[0].trim(); break; }
        /* v3.2: on the real page the name is one text piece per word, and the long line after it is the highlights: join the words before it */
        var z0 = j < i ? j : i, words = []; for (var w = z0 - 1; w >= from && !/\s/.test(L[w]) && !STAT.test(L[w]); w--) words.unshift(L[w]); if (words.length >= 3) row.title = words.join(' ').split(' | ')[0].trim();
        for (j = i - 1; j >= Math.max(from, i - 25) && !row.status; j--) if (STAT.test(L[j])) row.status = L[j];
        for (j = i + 1; j < Math.min(L.length, i + 12) && !row.status && !/^ASIN\b/.test(L[j]); j++) { m = /^Listing status\s*:?\s*(.*)$/i.exec(L[j]); if (m) row.status = (m[1] || L[j + 1] || '').trim(); }
        /* v3.2: Amazon's own fees of this row ("Total fees", GST inside) */
        for (j = i + 1; j < L.length && !/^ASIN\b/.test(L[j]); j++) if (/^Total fees$/i.test(L[j])) { m = money_(L[j + 1]); if (m !== null) row.fees = { total: m }; break; }
        from = i + 1;
        /* the same product can show twice (the Revenue Calculator panel): one row for one ASIN, and only rows of the list have a SKU */
        var was = rows.filter(function (r) { return r.asin === row.asin; })[0];
        if (was) { if (row.fees) was.fees = Object.assign({}, was.fees, row.fees); } else if (row.sku) rows.push(row);
      }
      /* the Revenue Calculator panel, when open: the delivery Amazon works out (National / Regional / Local) */
      var ship = {}, at = -1;
      for (var k = 0; k < L.length; k++) { var z = /^\((National|Regional|Local)\)$/i.exec(L[k]), v = z && money_(L[k + 1]); if (z && v !== null) { ship[z[1].toLowerCase()] = v; if (at < 0) at = k; } }
      if (at > 0) for (var b = at; b >= 0; b--) { var q = /\bB0[A-Z0-9]{8}\b/.exec(L[b]); if (q) { rows.forEach(function (r) { if (r.asin === q[0]) r.fees = Object.assign({}, r.fees, ship); }); break; } }
      return rows;
    }
    function money_(t) { var m = /^₹\s*([\d,]+(?:\.\d+)?)$/.exec(String(t || '').trim()); return m ? +m[1].replace(/,/g, '') : null; }
    var norm = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30); };
    function find(x) { return Object.keys(IT).filter(function (id) { var p = IT[id]; return x.asin && p.asin === x.asin || x.sku && p.sku === x.sku || x.title && norm(p.title) === norm(x.title); })[0]; }
    function mark(id) { IT[id].at = now(); OUT[id] = IT[id].at; CUR = id; GM_setValue('amz', IT); GM_setValue('amzOut', OUT); GM_setValue('amzCur', CUR); }
    /* v4.0 (user: "learn"): after Fill is tapped for a product, every box he types or changes is remembered for that product and filled next time.
       Boxes that are the same for every product of the shop (packer, country, batteries, dangerous goods, condition, shipping) fill all products. */
    var COMMON = /^(packer_contact_information|country_of_origin|batteries_required|supplier_declared_dg_hz_regulation|condition_type|fulfillment_availability-\d+-fulfillment_channel_code)/;
    function learn(o) {
      var f = GM_getValue('amzFor', null); if (!f || now() - f.at > 3 * 3600000) return 0;
      var sku = o['contribution_sku-0-value']; if (sku && f.sku && sku !== f.sku) return 0;
      var L = GM_getValue('amzLearn', {}), C = GM_getValue('amzCommon', {}), W = GM_getValue('amzLearnAt', {}), when = W[f.id] || (W[f.id] = {}), mine = L[f.id] || (L[f.id] = {}), n = 0;
      Object.keys(o).forEach(function (k) { var v = o[k]; if (!v) return; if (mine[k] !== v) { mine[k] = v; when[k] = now(); n++; } if (COMMON.test(k)) C[k] = v; });
      if (n) { GM_setValue('amzLearn', L); GM_setValue('amzLearnAt', W); GM_setValue('amzCommon', C); lg('amazon learned ' + n + ' boxes'); }
      return Object.keys(mine).length;
    }
    function nice(k) { var t = k.replace(/\[[^\]]*\]/g, '').replace(/-\d+(?=-|$)/g, '').replace(/-(value|string_value|decimal_value|value_with_tax|schedule)/g, '').replace(/^rtip_/, '').replace(/purchasable_offer-?/, '').replace(/[^A-Za-z]+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); }
    /* the boxes to fill: the app's sheet, then what he taught for this product, then the shop's common ones */
    /* v4.5: texts written for one product (amazon-text.json, by SKU). They win over the app's sheet; what he typed on Amazon himself still wins over them. */
    GM_xmlhttpRequest({ method: 'GET', url: APP + 'amazon-text.json?t=' + now(), onload: function (z) { try { GM_setValue('amzText', JSON.parse(z.responseText)); } catch (e) {} } });
    /* v4.8 (user: "I have already given this data in Meesho"): the size, weight and ml of the product (x.f) go into every box that asks for them, whatever Amazon calls it. Parcel boxes have their own numbers. */
    function factFor(k, F) {
      var x = String(k).toLowerCase().replace(/-\d+(?=-|$)/g, ''), m; if (!F || /package|maximum|minimum|shipping|audience|cord|cable|handle|recommend|count|number/.test(x)) return '';
      if (/weight/.test(x)) m = [F.wt, 'grams']; else if (/capacity|volume/.test(x)) m = [F.ml, 'milliliters']; else if (/^size(-value)?$/.test(x)) m = [F.ml ? F.ml + ' ml' : '', ''];
      else { var t = /(length|width|height|depth)(-(value|unit|string_value|decimal_value|unit-value))?$/.exec(x); m = t ? [F[{ length: 'l', width: 'w', height: 'h', depth: 'w' }[t[1]]], 'centimeters'] : null; }
      if (!m || !m[0]) return ''; return /unit(-value)?$/.test(x) ? m[1] : String(m[0]);
    }
    function boxesFor(x) {
      var at = {}, L = [], mine = GM_getValue('amzLearn', {})[x.id] || {}, C = GM_getValue('amzCommon', {}), T = x.s === 2 ? {} : GM_getValue('amzText', {})[x.sku] || {}, app = {}, when = GM_getValue('amzLearnAt', {})[x.id] || {};   /* s 2 (v2.30) = the approved Amazon sheet: it has everything; only what he typed on Amazon after approving wins over it */
      x.boxes.forEach(function (b) { at[b[0]] = L.length; L.push(b.slice()); app[b[0]] = b[2]; });
      Object.keys(T).forEach(function (k) { if (k in at) L[at[k]][2] = T[k]; else { at[k] = L.length; L.push([k, nice(k), T[k]]); } });
      Object.keys(mine).forEach(function (k) { if (k in T && mine[k] === app[k]) return; if (x.s === 2 && k in at && !((when[k] || 0) > (x.at || 0))) return; if (k in at) L[at[k]][2] = mine[k]; else { at[k] = L.length; L.push([k, nice(k), mine[k]]); } });
      Object.keys(C).forEach(function (k) { if (x.s === 2 && /^country_of_origin/.test(k)) return; if (!(k in at)) { at[k] = L.length; L.push([k, nice(k), C[k]]); } });
      if (x.f) Object.keys(readForm()).forEach(function (k) { if (k in at) return; var v = factFor(k, x.f); if (v) { at[k] = L.length; L.push([k, nice(k), v]); } });
      /* v5.1: the long form names the price boxes without [audience=ALL] */
      L.slice().forEach(function (b) { var k = b[0].replace('[audience=ALL]', ''); if (k !== b[0] && !(k in at)) { at[k] = L.length; L.push([k, b[1], b[2]]); } });
      return L;
    }
    /* ---- v4.3 (user: "highlight what is not filled; filled: show the data; not filled: show empty"): every box of this tab as one line with Amazon's own title ---- */
    var NAMES = { title_differentiation: 'Item Highlight', brand: 'Brand Name', externally_assigned_product_identifier: 'External Product ID', item_name: 'Item Name', recommended_browse_nodes: 'Recommended Browse Nodes', contribution_sku: 'SKU', product_description: 'Product Description', bullet_point: 'Bullet Point', external_product_information: 'HSN Code', item_type_name: 'Item Type Name', included_components: 'Included Components' };
    var FTAG = /^(input|textarea|select|kat-input|kat-textarea|kat-dropdown|kat-predictive-input|kat-radiobutton)$/, SWT = /^(kat-toggle|kat-switch|kat-checkbox)$/, NOT = /^this product does(?: not|n['’]t) have an? (.+?)\.?$/i, SIDE = /(unit|type|language_tag|marketplace_id)(-value)?$/i;
    function sr_(e) { try { return e.shadowRoot || e.openOrClosedShadowRoot || null; } catch (x) { return null; } }
    function isSw(e) { var t = e.tagName.toLowerCase(); return SWT.test(t) || t.indexOf('-') > 0 && /toggle|switch/.test(t) || e.getAttribute('role') === 'switch' || e.tagName === 'INPUT' && e.getAttribute('type') === 'checkbox'; }
    function swOn(e) { var c; try { c = (e.wrappedJSObject || e).checked; } catch (x) {} if (c === true) return true; var a = e.getAttribute('checked'); if (c === undefined && a !== null && a !== 'false' || e.getAttribute('aria-checked') === 'true') return true; var i = (sr_(e) || e).querySelector('input,[role=switch],[role=checkbox]'); return !!(i && (i.checked === true || i.getAttribute('aria-checked') === 'true')); }
    function swPress(e) { e.click(); setTimeout(function () { if (swOn(e)) return; var i = (sr_(e) || e).querySelector('input,button,[role=switch],[role=checkbox],label'); if (i) i.click(); }, 500); }
    function showOf(el) { var v = valOf(el), i, L; if (!v) return ''; if (/^\d{6,}$/.test(v)) { var w = /[^\n>]{3,60}(?: > [^\n>]{2,60})+/.exec(((sr_(el) || el).textContent || '') + '\n' + [].map.call((sr_(el) || el).querySelectorAll('input'), function (q) { return q.value; }).join('\n')); if (w) return w[0].trim(); } try { if (el.tagName === 'SELECT') return el.selectedOptions[0].textContent.trim() || v; L = JSON.parse(el.getAttribute('options') || 'null'); i = L && L.filter(function (x) { return String(x.value) === v; })[0]; if (i) return String(i.name || i.label || v); } catch (e) {} i = sr_(el) && sr_(el).querySelector('input'); return i && i.value && i.value.trim() || v; }
    function formRows() {
      var R = [], T = [], cur = null, title = '', req = false, sw = null, swAt = 0, n = 0, wait = null, keys = {}, star = {}, same = {};
      function row(t, q) { cur = { t: t, req: q, k: [], sw: null }; R.push(cur); return cur; }
      function label(t) { var m = NOT.exec(t); if (!m) return; var w = sw && n - swAt < 14 ? sw : null, x = cur || row(title || m[1], req); if (x.sw) return; x.what = m[1]; if (w) { x.sw = w; sw = null; } else { wait = x; } }
      function text(t) {
        n++; if (t === T[T.length - 1] && t !== '*') return; if (/^\*/.test(t) && t.length > 1 || T[T.length - 1] === '*' && t !== '*') star[t.replace(/^\*\s*/, '')] = 1; if (/\S\s*\*$/.test(t)) star[t.replace(/\s*\*$/, '')] = 1;
        var m = /^(?:\*\s*)?(.*?)\s*(?:Feedback|Report an issue)$/.exec(t);
        if (m) { var i = T.length - 1, st = /^\*/.test(t), ti = m[1]; if (!ti) { while (i >= 0 && T[i] === '*') { st = true; i--; } ti = T[i] || ''; i--; } if (/^\*/.test(ti) || T[i] === '*') st = true; title = ti.replace(/^\*\s*/, '').replace(/\s*\*$/, ''); req = st; cur = null; sw = null; wait = null; return; }
        label(t); T.push(t); if (T.length > 6) T.shift();
      }
      (function go(e, inSw) {
        if (e === box) return; if (e.nodeType === 3) { var t = e.textContent.replace(/\s+/g, ' ').trim(); if (t) text(t); return; }
        if (e.nodeType === 1) {
          var tag = e.tagName.toLowerCase(); if (/^(script|style|option|noscript|template)$/.test(tag)) return; n++; if (e.getAttribute('data-testid') === 'requiredFieldLabel') text('*');   /* v5.1: Amazon draws the star of a needed box, it is not in the text */
          if (!inSw && isSw(e)) { inSw = true; if (wait) { wait.sw = e; wait = null; } else { sw = e; swAt = n; } var la = e.getAttribute('label') || e.getAttribute('aria-label'); if (la) label(la.trim()); }
          else if (/^kat-(label|link|button|text|tooltip|heading)/.test(tag)) { var ta = (e.getAttribute('text') || e.getAttribute('label') || '').replace(/\s+/g, ' ').trim(); if (ta) text(ta); }
          var name = e.getAttribute('name'), type = e.getAttribute('type');
          if (name && FTAG.test(tag) && LISTING.test(name) && !NEVER.test(name) && !/^(hidden|password|file|checkbox)$/.test(type || '') && !/audience(?!=ALL)|language_tag|marketplace_id/.test(name)) {
            var k = name.replace(/^medeaForm-/, ''), ra = tag === 'kat-radiobutton' || type === 'radio', on = ra && (e.checked || e.hasAttribute('checked')), v = ra ? on ? e.getAttribute('label') || valOf(e) : '' : showOf(e);
            if (keys[k]) { if (v && !keys[k].v) keys[k].v = v; } else { if (!title) cur = same[k.split('-')[0]] || null; var x = cur || row(title || NAMES[k.split('-')[0]] || nice(k), title ? req : !!star[NAMES[k.split('-')[0]]]); if (!title) same[k.split('-')[0]] = cur; keys[k] = { k: k, el: e, v: v }; x.k.push(keys[k]); if (e.hasAttribute('required') || e.getAttribute('aria-required') === 'true') x.req = true; }
          }
          if (tag === 'select') return; if (sr_(e)) go(sr_(e), inSw);
        }
        for (var c = e.firstChild; c; c = c.nextSibling) go(c, inSw);
      })(document.body, false);
      return R.filter(function (x) { return x.k.length || x.sw; }).map(function (x) {
        var main = x.k.filter(function (b) { return !SIDE.test(b.k); }); if (!main.length) main = x.k; var f = main.filter(function (b) { return b.v; });
        x.off = !!(x.sw && swOn(x.sw)); x.st = x.off || main.length && f.length === main.length ? 2 : f.length ? 1 : 0; x.main = main;
        x.say = x.off ? 'No ' + x.what + ' (switch on)' : f.length ? f.map(function (b) { var u = x.k.filter(function (y) { return y !== b && y.v && SIDE.test(y.k) && y.k.split('-').slice(0, -1).join('-').indexOf(b.k.split('-').slice(0, -1).join('-')) === 0; })[0]; return b.v + (u && /unit/i.test(u.k) ? ' ' + u.v : ''); }).join(' · ').slice(0, 90) + (x.st === 1 ? ' (' + f.length + ' of ' + main.length + ')' : '') : 'EMPTY'; return x;
      });
    }
    /* the brand box had no switch beside it: log how Amazon built that row (names of parts only), so it can be corrected without asking him */
    function diag(el, re) {
      var p = el, q, n = 0, out = ''; while ((q = p.parentNode || p.host) && q !== document.body && n++ < 14) { p = q; if ((re || /does not have a brand/i).test(all_(p))) break; }
      (function go(e, d) { if (e.nodeType === 3) { var t = e.textContent.trim(); if (t) out += '"' + t.slice(0, 40) + '"'; return; } if (e.nodeType === 1) { if (/^(script|style|svg|path)$/i.test(e.tagName)) return; out += '<' + e.tagName.toLowerCase() + [].map.call(e.attributes, function (a) { return /^(class|style|d|data-.*|options)$/.test(a.name) ? '' : ' ' + a.name + '=' + a.value.slice(0, 40); }).join('') + '>'; } if (sr_(e)) { out += '#'; go(sr_(e), d + 1); } for (var c = e.firstChild; c; c = c.nextSibling) go(c, d + 1); })(p.nodeType === 11 ? p : p, 0);
      for (var i = 0; i < Math.min(out.length, 2800); i += 280) lg('amazon row ' + (i / 280 + 1) + ': ' + out.slice(i, i + 280));
    }
    function all_(e) { var t = ''; (function go(x) { if (x.nodeType === 3) t += x.textContent + ' '; if (x.nodeType === 1) t += (x.getAttribute('label') || '') + ' '; if (sr_(x)) go(sr_(x)); for (var c = x.firstChild; c; c = c.nextSibling) go(c); })(e); return t; }
    /* v4.7 (user: "per label tell me why you have not filled") */
    function whyEmpty(k, t) {
      var x = (k.replace(/[_\-\d]+/g, ' ') + ' ' + t).toLowerCase(), L = [[/importer/, 'Only for imported goods. Leave it empty if yours are not.'], [/country|origin|manufacturer|\bbrand\b|packer/, 'Read it from the packet. I never guess it.'], [/model name/, 'No model name in your app. Type a short one, or leave it empty.'],
        [/warrant|certif|complian|regulat|specification|fssai|\bbis\b|expir|shelf life|\bdate\b|\byear\b|\bage\b/, 'Only if it is printed on the packet.'], [/volt|watt|current|power|batter|electric|\bplug\b|amper/, 'Only for electric goods. Leave it empty if yours are not.'],
        [/weight/, 'Weigh it and type it. I never guess a weight.'], [/dimension|length|width|height|depth|diameter|thick|capacity|volume|\bsize\b/, 'Measure it and type it. I never guess a size.'], [/colou?r map/, 'Choose the nearest colour in Amazon’s list.'], [/colou?r/, 'No colour in your app. Use the colour in your photo.'], [/price|cost/, 'Your decision. I never guess a price.'], [/number of|count|quantity|pieces/, 'Count it and type it.']];
      for (var i = 0; i < L.length; i++) if (L[i][0].test(x)) return L[i][1];
      if (/\?\s*$|dishwasher|microwave/.test(x)) return 'Your details do not say. AI does not guess this. Choose it only if you are sure.';
      return 'Your app has no answer for this. Type it, or leave it empty if it does not fit.';
    }
    var TRIED = {};
    function whyRow(x, want, picked) {
      var b = x.main.filter(function (y) { return !y.v; })[0]; if (!b) return ''; var w = want[b.k], t = TRIED[location.pathname + b.k];
      if (!picked) return 'Pick your product above first.';
      if (!w) return whyEmpty(b.k, x.t); var has = '“' + String(w[2]).slice(0, 40) + '”';
      return !t ? 'Your app has ' + has + '. Tap Fill.' : t === 'list' ? 'Your app says ' + has + ', but that is not in Amazon’s list. Pick the nearest one.' : 'Your app has ' + has + ', but Amazon’s box did not take it. Type it here.';
    }
    /* the choices of a list box: [value, words] */
    function optsOf(el) {
      if (el.tagName === 'SELECT') return [].map.call(el.options, function (q) { return [q.value, q.textContent.trim()]; }); var o = null;
      try { o = JSON.parse(el.getAttribute('options') || 'null'); } catch (e) {} if (!o) try { var q = (el.wrappedJSObject || el).options; o = q && JSON.parse(JSON.stringify(q)); } catch (e) {}
      if (Array.isArray(o) && o.length) return o.map(function (z) { return [String(z.value), String(z.name || z.label || z.value)]; });
      var k = el.querySelectorAll ? el.querySelectorAll('kat-option') : []; return k.length ? [].map.call(k, function (z) { return [z.getAttribute('value') || '', z.textContent.trim()]; }) : null;
    }
    function pickOpt(el, v) { if (!/^(select|kat-dropdown)$/i.test(el.tagName)) return v; var O = optsOf(el); if (!O) return v; var n = function (z) { return String(z).toLowerCase().replace(/metre/g, 'meter').replace(/litre/g, 'liter').replace(/colour/g, 'color').replace(/\bgrey\b/g, 'gray').replace(/[^a-z0-9.]+/g, '').replace(/^true$/, 'yes').replace(/^false$/, 'no'); }, h = O.filter(function (z) { return z[0] && z[0] === v; })[0] || O.filter(function (z) { return z[0] && (n(z[0]) === n(v) || n(z[1]) === n(v)); })[0]; return h ? h[0] : null; }
    /* v4.9: a Yes / No (or any round) choice: by its value or by its words */
    function raIs(el, v) { var n = function (z) { return String(z == null ? '' : z).toLowerCase().replace(/[^a-z0-9.]+/g, '').replace(/^true$/, 'yes').replace(/^false$/, 'no'); }, lb = el.closest && el.closest('label') || el.id && el.getRootNode().querySelector('label[for="' + CSS.escape(el.id) + '"]'); return [el.getAttribute('value'), el.getAttribute('label'), el.textContent, lb && lb.textContent].some(function (z) { return z && n(z) && n(z) === n(v); }); }
    function tellEmpty() { var x = SHEETS.filter(function (y) { return y.id === GM_getValue('amzPick', ''); })[0], w = {}; if (!x) return; boxesFor(x).forEach(function (b) { w[b[0]] = b; }); var t = formRows().filter(function (y) { return y.st < 2; }).map(function (y) { var b = y.main.filter(function (q) { return !q.v; })[0]; return b ? y.t + ' [' + b.k + ']' + (w[b.k] ? ' HAS DATA' + (TRIED[location.pathname + b.k] === 'list' ? ' not in list' : '') : '') : ''; }).filter(Boolean).join('; '); for (var i = 0; i < Math.min(t.length, 2400); i += 300) lg('amazon still empty: ' + t.slice(i, i + 300)); }
    var lsig = '', OL = [], swTold = '';
    function drawList() {
      var R = formRows(), xp = SHEETS.filter(function (y) { return y.id === GM_getValue('amzPick', ''); })[0], want = {}; if (xp) boxesFor(xp).forEach(function (b) { want[b[0]] = b; }); R.forEach(function (x) { x.why = x.st < 2 ? whyRow(x, want, xp) : ''; }); var sig = JSON.stringify(R.map(function (x) { return [x.t, x.req, x.st, x.say, x.why]; }));
      var red = []; R.forEach(function (x) { if (x.st < 2) x.main.forEach(function (b) { if (!b.v) red.push([sr_(b.el) && sr_(b.el).querySelector('input,textarea,select,[role=button],[role=combobox]') || b.el, x.req ? '3px solid #D92D20' : '2px dashed #F79009']); }); });
      OL.forEach(function (e) { if (!red.some(function (y) { return y[0] === e; })) e.style.outline = ''; }); red.forEach(function (y) { if (!y[0].style.outline) { y[0].style.outline = y[1]; y[0].style.outlineOffset = '2px'; } }); OL = red.map(function (y) { return y[0]; });
      var tell = R.filter(function (x) { return x.what; }).map(function (x) { return x.t + ': ' + (x.sw ? x.sw.cloneNode(false).outerHTML.slice(0, 120) : 'switch not found ❌'); }).join(' | '); if (tell && tell !== swTold) { swTold = tell; lg('amazon switches: ' + tell); }
      var br = R.filter(function (x) { return x.main[0] && /^brand-/.test(x.main[0].k); })[0]; if (br && !br.sw && !GM_getValue('azDiag4', 0)) { GM_setValue('azDiag4', 1); diag(br.main[0].el); }
      if (sig === lsig) return; lsig = sig; var top = lbox.firstChild && lbox.lastChild.scrollTop || 0; lbox.innerHTML = ''; if (!R.length) return;
      var el = function (tag, css, t) { var e = document.createElement(tag); e.style.cssText = css; if (t) e.textContent = t; return e; }, full = R.filter(function (x) { return x.st === 2; }).length;
      lbox.appendChild(el('div', 'margin-top:8px;padding:7px 10px;border-radius:10px;font-weight:700;color:#fff;background:' + (full === R.length ? '#1E7B3A' : '#B42318'), 'This tab: ' + full + ' of ' + R.length + ' filled' + (full === R.length ? ' ✅' : '')));
      var list = el('div', 'margin-top:5px;max-height:34vh;overflow:auto;border:1px solid #ddd;border-radius:10px'); lbox.appendChild(list);
      R.slice().sort(function (a, b) { var w = function (x) { return x.st === 2 ? 2 : x.req ? 0 : 1; }; return w(a) - w(b); }).forEach(function (x) {
        var c = x.st === 2 ? ['#E7F6EC', '#1E7B3A', '🟢'] : x.req ? ['#FEE4E2', '#B42318', '🔴'] : ['#FEF3E2', '#B54708', '🟠'], d = el('div', 'padding:6px 9px;border-bottom:1px solid #fff;cursor:pointer;color:#111;background:' + c[0]);
        d.setAttribute('data-box', x.t); d.appendChild(el('b', 'display:block', c[2] + ' ' + x.t + (x.req ? ' *' : ''))); d.appendChild(el('span', 'display:block;padding-left:20px;word-break:break-word;color:' + c[1] + (x.st ? '' : ';font-weight:800'), x.say)); if (x.why) d.appendChild(el('span', 'display:block;padding-left:20px;font-size:11.5px;line-height:1.3;color:#555', x.why));
        d.onclick = function () { var b = x.main.filter(function (y) { return !y.v; })[0] || x.main[0], e = b ? b.el : x.sw; if (!e) return; e.scrollIntoView({ block: 'center' }); try { e.focus(); } catch (er) {} }; list.appendChild(d);
      });
      list.scrollTop = top; lbox.appendChild(el('div', 'margin-top:4px;font-size:11.5px;color:#666', '🔴 Amazon needs it (*) · 🟠 optional · 🟢 filled. Tap a line to go to its box.'));
    }
    function seeTab(p, id, sku, changed) {
      /* v4.6: which boxes each Amazon tab has (name, title, needed), for the sheet in the app; also the product he picked */
      var f = GM_getValue('amzFor', null), tab = location.pathname.split('/').filter(Boolean).pop() || '', pg = p.pg || (p.pg = {}), mine = pg[tab] || [], was = JSON.stringify([mine, p.pid]), cur = [];
      if (/^[a-z_]{4,40}$/.test(tab)) { formRows().forEach(function (w) { w.k.forEach(function (b, i) { if (b.k.length > 120) return; var e = [b.k, String(w.main.length > 1 && w.main.indexOf(b) > 0 ? w.t + ' ' + (w.main.indexOf(b) + 1) : w.t).slice(0, 60), w.req && w.main[0] === b ? 1 : 0], h = mine.filter(function (y) { return y[0] === b.k; })[0]; if (h) { h[1] = e[1]; h[2] = e[2]; } else if (mine.length < 120) mine.push(e); cur.push(b.k); }); }); mine.sort(function (a, b) { var i = cur.indexOf(a[0]), j = cur.indexOf(b[0]); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); }); if (mine.length) pg[tab] = mine; }   /* v4.9: in the order of Amazon's form */
      if (f && now() - f.at < 3 * 3600000 && (!sku || !f.sku || sku === f.sku)) p.pid = f.id;
      if (JSON.stringify([mine, p.pid]) !== was) { if (!changed) mark(id); lg('amazon tab ' + tab + ': ' + mine.length + ' boxes known'); }
    }
    function takeForm(o) {
      var known = learn(o);
      var u = new URLSearchParams(location.search), asin = (/\bB0[A-Z0-9]{8}\b/.exec(location.href) || [''])[0], title = o['item_name-0-value'] || '', sku = o['contribution_sku-0-value'] || u.get('sku') || '';
      var id = find({ asin: asin, sku: sku, title: title }), cur = IT[CUR];
      if (!id) id = cur && !(title && cur.title && norm(title) !== norm(cur.title)) && !(sku && cur.sku && sku !== cur.sku) && !(asin && cur.asin && asin !== cur.asin) && now() - cur.at < 6 * 3600000 ? CUR : 'z' + now().toString(36);
      var p = IT[id] || (IT[id] = { id: id, f: {} }), changed = 0;
      /* v3.0: a saved box is never removed: Amazon shows the boxes empty while the page loads or closes */
      Object.keys(o).forEach(function (k) { if (o[k] && p.f[k] !== o[k]) { p.f[k] = o[k]; changed++; } });
      if (title) p.title = title; if (sku) p.sku = sku; if (asin) p.asin = asin;
      seeTab(p, id, sku, changed);
      if (changed) { mark(id); lg('amazon form: ' + Object.keys(p.f).length + ' boxes saved'); }
      status((p.title || 'New product').slice(0, 40) + ' · ' + Object.keys(p.f).length + ' boxes saved' + (known ? ' · ' + known + ' learned' : ''));
    }
    function takeList(rows) {
      var n = 0;
      rows.forEach(function (x) { var id = find(x) || x.asin, p = IT[id] || (IT[id] = { id: id, f: {} }), before = [p.asin, p.sku, p.title, p.status, JSON.stringify(p.fees || {})].join('|');
        p.asin = x.asin; if (x.sku) p.sku = x.sku; if (x.title && !p.f['item_name-0-value']) p.title = x.title; if (x.status) p.status = x.status; if (x.fees) p.fees = Object.assign({}, p.fees, x.fees);
        if ([p.asin, p.sku, p.title, p.status, JSON.stringify(p.fees || {})].join('|') !== before) { mark(id); n++; } });
      if (n) lg('amazon list: ' + n + ' of ' + rows.length + ' changed');
      status(rows.length + (rows.length === 1 ? ' listing read' : ' listings read'));
    }
    /* v2.9: photos. Those dropped or chosen on Amazon's page are copied small, for the app */
    function addPhotos(files) {
      var p = IT[CUR]; if (!p || !files) return;
      Array.prototype.slice.call(files, 0, 4).forEach(function (f) { if (!/^image\//.test(f.type)) return; createImageBitmap(f).then(function (m) {
        var z = Math.min(1, 400 / Math.max(m.width, m.height)), c = document.createElement('canvas'); c.width = Math.round(m.width * z); c.height = Math.round(m.height * z); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0, c.width, c.height);
        var u = c.toDataURL('image/jpeg', 0.75); p.pics = p.pics || []; if (p.pics.length < 4 && p.pics.indexOf(u) < 0) { p.pics.push(u); mark(CUR); lg('amazon photo saved'); } }).catch(function (e) { lg('❌ amazon photo: ' + e.message); }); });
    }
    document.addEventListener('drop', function (e) { if (e.dataTransfer) addPhotos(e.dataTransfer.files); }, true);
    var seenIn = new WeakSet();
    function watchFiles() { walk(document, function (el) { if (el.tagName === 'INPUT' && el.type === 'file' && !seenIn.has(el)) { seenIn.add(el); el.addEventListener('change', function () { addPhotos(el.files); }, true); } }); }
    function pagePhotos() {
      var p = IT[CUR]; if (!p) return; var got = [];
      walk(document, function (el) { if (el.tagName === 'IMG' && /media-amazon\.com\/images\/I\//.test(el.src) && el.naturalWidth > 60 && got.indexOf(el.src) < 0) got.push(el.src); });
      if (got.length && !(p.pics || []).length) { p.pics = got.slice(0, 4); mark(CUR); }
    }
    async function push() {
      var c = setup(), ids = Object.keys(OUT); if (!c || !ids.length || busy || now() < hold) return; busy = true;
      try {
        for (var i = 0; i < ids.length; i++) { var id = ids[i], at = OUT[id]; await req('PUT', DB + c.b + '/az/' + id + '.json', JSON.stringify({ at: at, d: await lock(IT[id], c.k) })); if (OUT[id] === at) delete OUT[id]; GM_setValue('amzOut', OUT); }
        await req('PUT', DB + c.b + '/azi.json', JSON.stringify(now()));
      } catch (e) { hold = now() + 15000; status('⚠️ Not saved yet: ' + (e.message || e)); lg('❌ amazon not saved: ' + (e.message || e)); }
      busy = false;
    }
    var storeSaid = '';
    async function readStore() {
      var L = lines(), i = L.indexOf('Store Status'), c = setup(); if (i < 0 || !c) return;
      var j = L.indexOf('India', i), v = j > 0 ? L[j + 1] : '';
      if (!/^(Active|Inactive)$/i.test(v) || v === storeSaid) return; storeSaid = v;
      try { await req('PUT', DB + c.b + '/azs.json', JSON.stringify({ at: now(), on: /^active$/i.test(v) })); await req('PUT', DB + c.b + '/azi.json', JSON.stringify(now())); lg('amazon store: ' + v); } catch (e) { storeSaid = ''; }
    }
    /* v3.3: fill the listing form from the sheet made in the app (Add to Amazon). Only on a tap, only empty boxes, never a button on Amazon's page. */
    var got2 = false, SHEETS = [], fbox = document.createElement('div'), lbox = document.createElement('div'), sheetAt = 0; s.parentNode.appendChild(fbox); s.parentNode.appendChild(lbox);
    async function loadSheets() {
      var c = setup(); if (!c || now() - sheetAt < 30000) return; sheetAt = now();
      try { var all = await getJ(DB + c.b + '/azl2.json'); got2 = !!(all && all.d); SHEETS = all && all.d ? (await open_(all.d, c.k)) : []; showFill(); } catch (e) { lg('❌ amazon product list: ' + e.message); }
    }
    var fsaid = '';
    function showFill() {
      /* v3.8: only the products approved in the app, numbered, each with its small photo. Tap one, then Fill. */
      var ai = aiBoxes().length, on = /\/(abis|listing|product-search|interactive)\b|workflow/.test(location.pathname) || Object.keys(readForm()).length > 0, pick = GM_getValue('amzPick', ''), sig = on + '|' + ai + '|' + pick + '|' + SHEETS.map(function (x) { return x.id + x.name + (x.img || '').length; }).join() + got2;
      if (sig === fsaid) return; fsaid = sig; fbox.innerHTML = ''; if (!on) return;
      var el = function (tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; };
      if (!SHEETS.length) { fbox.appendChild(el('div', 'margin-top:6px;color:#B42318', got2 ? 'Nothing to fill. In My Business tap Add to Amazon, then Approve for Amazon.' : 'Refresh My Business on your phone (v2.02 or newer), then wait half a minute.')); return; }
      var list = el('div', 'margin-top:6px;max-height:190px;overflow:auto;border:1px solid #ddd;border-radius:10px'); fbox.appendChild(list);
      SHEETS.forEach(function (y, i) {
        var row = el('div', 'display:flex;align-items:center;gap:7px;padding:5px 8px;cursor:pointer;border-bottom:1px solid #eee;font:600 12.5px system-ui;color:#111;background:' + (y.id === pick ? '#E7F6EC' : '#fff'));
        row.setAttribute('data-row', y.id); row.appendChild(el('b', 'min-width:16px', (i + 1) + '.'));
        if (/^(data:image\/|https:\/\/)/.test(y.img || '')) { var m = el('img', 'width:28px;height:28px;border-radius:6px;object-fit:cover;flex:none'); m.src = y.img; m.alt = ''; row.appendChild(m); } else row.appendChild(el('span', 'width:28px;text-align:center;flex:none', '📷'));
        row.appendChild(el('span', 'min-width:0;line-height:1.25', String(y.name).slice(0, 40)));
        row.onclick = function () { GM_setValue('amzPick', y.id); showFill(); }; list.appendChild(row);
      });
      var x = SHEETS.filter(function (y) { return y.id === pick; })[0]; if (!x) return;
      var add = function (t, f, css) { var b = el('button', 'display:block;width:100%;margin-top:6px;border-radius:99px;padding:8px;font:600 12.5px system-ui;cursor:pointer;' + css, t); b.onclick = f; fbox.appendChild(b); };
      add('Fill: ' + String(x.name).slice(0, 30), function () { if (!fillAI(x)) fill(x); }, 'border:0;background:#0E0F12;color:#fff');
      if (!ai) add('Replace typed text with my app data', function () { fill(x, true); }, 'border:1px solid #0E0F12;background:#fff;color:#0E0F12');
      fbox.appendChild(el('div', 'margin-top:6px;font-size:11.5px;color:#666', 'Tap Fill once. The other tabs then fill when you open them. Only empty boxes are filled. Replace also changes boxes that already have text, such as Amazon AI text.'));
    }
    /* a box without a known name is found by its title on the page: the first box after the exact title */
    var TITLES = { 'title_differentiation-0-value': 'Item Highlight', 'item_name-0-value': 'Item Name', 'brand-0-value': 'Brand Name', 'product_description-0-value': 'Product Description', 'manufacturer-0-value': 'Manufacturer', 'material-0-value': 'Material', 'color-0-value': 'Color', 'number_of_items-0-value': 'Number of Items', 'item_package_quantity-0-value': 'Item Package Quantity' };
    function byTitle(title) {
      var all = []; walk(document, function (el) { all.push(el); });
      for (var i = 0; i < all.length; i++) {
        if (String(all[i].textContent || '').replace(/^[\s*]+/, '').replace(/\s*Feedback\s*$/, '').trim() !== title || all[i].children.length > 2) continue;
        for (var j = i + 1; j < Math.min(all.length, i + 40); j++) { var t = all[j].tagName; if (t === 'TEXTAREA' || t === 'INPUT' && /^(text|number|)$/.test(all[j].getAttribute('type') || '')) return all[j]; }
      }
      return null;
    }
    /* v3.5: the Product image screen (AI): its two boxes are known by their grey example text */
    function aiBoxes() { var L = []; walk(document, function (el) { if (el.tagName === 'TEXTAREA') { var h = el.getAttribute('placeholder') || ''; if (/up to 100 words/i.test(h)) L[0] = el; else if (/^Example: Professional tone/i.test(h)) L[1] = el; } }); return L; }
    function fillAI(x) {
      var B = aiBoxes(); if (!B.length) return false; var get = function (k) { var b = x.boxes.filter(function (y) { return y[0] === k; })[0]; return b ? b[2] : ''; };
      var words = (get('item_name-0-value') + '. ' + get('product_description-0-value')).split(/\s+/).filter(Boolean).slice(0, 100).join(' ');
      if (B[0] && !B[0].value) setVal(B[0], words);
      if (B[1] && !B[1].value) setVal(B[1], 'Simple, clear English. Use only the facts given. Do not add strength, safety, guarantee, weight or size claims. No offers or price words.');
      status('Both boxes filled. Add your photos, then tap Generate yourself.'); said = ''; lg('amazon fill: product image screen'); return true;
    }
    /* v5.0: the way a person types, so that Amazon keeps the text and not only shows it: go into the box, type, tell the part itself WITH the value, leave the box.
       The old way told Amazon "changed" without the value: the text stood there, but the form still counted the box as empty (red). */
    function setVal(el, v, stay) {
      var tag = el.tagName.toLowerCase(), inner = /^(input|textarea|select)$/.test(tag) ? el : el.shadowRoot && el.shadowRoot.querySelector('input,textarea');
      var ev = function (t, n, comp) { t.dispatchEvent(new Event(n, { bubbles: true, composed: comp })); }, put = function (z) { var P = inner.tagName === 'TEXTAREA' ? HTMLTextAreaElement : inner.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement; try { Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(inner, z); } catch (e) { inner.value = z; } ev(inner, 'input', true); };
      if (inner) { try { inner.focus({ preventScroll: true }); } catch (e) {} if (inner.tagName !== 'SELECT' && inner.value === v && v.length > 1) put(v.slice(0, -1)); put(v); ev(inner, 'change', inner === el); }
      if (inner !== el) { try { (el.wrappedJSObject || el).value = v; } catch (e) {} el.setAttribute('value', v); hostChange(el, v); }
      if (!stay) leave(el, inner);
    }
    function leave(el, inner) { var t = inner || el; try { t.blur(); } catch (e) {} if (document.activeElement !== el) { t.dispatchEvent(new FocusEvent('blur', { composed: true })); t.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true })); } }
    /* Amazon's own parts carry the value in the event. In Firefox that object must be made by the page itself, else the page may not read it (Tampermonkey has no cloneInto; tested in real Firefox). */
    function hostChange(el, v) { var d = { value: v }, E = null; try { if (el.wrappedJSObject) d = window.wrappedJSObject.JSON.parse(JSON.stringify(d)); E = new CustomEvent('change', { bubbles: true, composed: true, detail: d }); } catch (e) {} el.dispatchEvent(E || new Event('change', { bubbles: true, composed: true })); }
    function sameTx(a, b) { var n = function (z) { return String(z == null ? '' : z).toLowerCase().replace(/colour/g, 'color').replace(/\bgrey\b/g, 'gray').replace(/[^a-z0-9.]+/g, ''); }; return !!n(a) && n(a) === n(b); }
    /* boxes that open a list while you type (Item Type Name, Color, Color Map): type, wait for the list, press the line that is exactly the same. No such line: the text stays as typed. One box after the other. */
    var PQ = [], PB = false;
    function isPred(el) { var i = el.tagName === 'INPUT' ? el : el.shadowRoot && el.shadowRoot.querySelector('input'); return el.tagName === 'KAT-PREDICTIVE-INPUT' || !!i && (i.getAttribute('role') === 'combobox' || i.hasAttribute('aria-autocomplete') && i.getAttribute('aria-autocomplete') !== 'none'); }
    function optLines(el) { var L = [], root = el.shadowRoot || el.parentElement || el; (function go(r) { [].forEach.call(r.querySelectorAll('*'), function (q) { if (/^(kat-option|li)$/i.test(q.tagName) || q.getAttribute('role') === 'option' || /(^|[\s_-])option([\s_-]|$)/.test(String(q.getAttribute('class') || '') + ' ' + (q.getAttribute('part') || ''))) { var b = q.getBoundingClientRect(); if (b.width > 0 && b.height > 0) L.push(q); } if (q.shadowRoot) go(q.shadowRoot); }); })(root); return L; }
    function pred(el, v, k) { PQ.push([el, v, k]); if (!PB) nextPred(); }
    function nextPred() {
      var x = PQ.shift(); if (!x) { PB = false; return; } PB = true; var el = x[0], v = x[1], k = x[2], n = 0, inner = el.tagName === 'INPUT' ? el : el.shadowRoot && el.shadowRoot.querySelector('input');
      try { setVal(el, v, true); if (inner) ['keydown', 'keyup'].forEach(function (t) { inner.dispatchEvent(new KeyboardEvent(t, { key: v.slice(-1), bubbles: true, composed: true })); }); } catch (e) { lg('❌ amazon list box: ' + e.message); }
      (function look() {
        var L = el.isConnected ? optLines(el) : [], hit = L.filter(function (q) { return sameTx(q.getAttribute('label') || q.textContent, v) || sameTx(q.getAttribute('value'), v); }); hit = hit[hit.length - 1];
        if (!hit && n++ < 12 && el.isConnected) return setTimeout(look, 150);
        if (hit) { ['mousedown', 'mouseup'].forEach(function (t) { hit.dispatchEvent(new MouseEvent(t, { bubbles: true, composed: true, cancelable: true })); }); hit.click(); } else if (L.length) TRIED[location.pathname + k] = 'list';
        lg('amazon list box ' + k + ': ' + (hit ? 'picked' : L.length ? L.length + ' lines, none the same: ' + L.slice(0, 6).map(function (q) { return (q.getAttribute('label') || q.textContent || '').trim().slice(0, 30); }).join(' / ') : 'no list, text typed'));
        setTimeout(function () { leave(el, inner); setTimeout(nextPred, 120); }, 150);
      })();
    }
    /* what Amazon marks red, with its words: into the log once per change, so it can be corrected without asking him */
    var errTold = '', rowTold = '';
    function tellErrors() {
      var L = []; walk(document, function (el) { var n = el.getAttribute('name'); if (!n || !FTAG.test(el.tagName.toLowerCase())) return; var i = el.shadowRoot && el.shadowRoot.querySelector('input,textarea,select'), st = el.getAttribute('state') || ''; if (/error|invalid/i.test(st) || el.getAttribute('aria-invalid') === 'true' || i && i.getAttribute('aria-invalid') === 'true') L.push(n.replace(/^medeaForm-/, '') + (valOf(el) ? ' (has text)' : '') + ': ' + (el.getAttribute('state-label') || el.getAttribute('error-message') || '').slice(0, 90)); });
      var t = L.join('; '); if (t === errTold) return; errTold = t; if (!t) return lg('amazon errors: none'); for (var q = 0; q < Math.min(t.length, 1800); q += 300) lg('amazon errors ' + L.length + ': ' + t.slice(q, q + 300));
    }
    /* v4.5: Amazon shows one bullet box first. Its "Add more" (the first one after the last bullet box) is pressed until there is a box for each bullet of this product. Nothing else is pressed. */
    function moreBullets(x, over, n) {
      var need = boxesFor(x).filter(function (b) { return /^bullet_point-\d+-value$/.test(b[0]); }).length, have = 0, seenB = {}, btn = null, seen = false, other = false;
      walk(document, function (e) {
        var nm = (e.getAttribute('name') || '').replace(/^medeaForm-/, ''), t = e.tagName.toLowerCase();
        if (/^bullet_point-\d+-value$/.test(nm)) { if (!seenB[nm]) { seenB[nm] = 1; have++; } seen = true; btn = null; other = false; return; }
        if (seen && nm && FTAG.test(t) && LISTING.test(nm) && !/language_tag|marketplace_id/.test(nm)) other = true;
        if (seen && !other && !btn && /^(button|a|kat-button|kat-link)$/.test(t) && /^\W*add (more|another)\b/i.test((e.getAttribute('label') || e.textContent || '').trim())) btn = e;
      });
      if (!have || have >= need) return; if (!btn) { lg('❌ amazon bullets: "Add more" not found, ' + have + ' of ' + need); return; }
      if (n >= 6) { lg('❌ amazon bullets: "Add more" made no box, ' + have + ' of ' + need); return; }
      btn.click(); setTimeout(function () { fill(x, over, n + 1, true); }, 700);
    }
    function fill(x, over, n, self) {
      var boxes = boxesFor(x), want = {}, done = [], kept = 0, nolist = 0; boxes.forEach(function (b) { want[b[0]] = b; });
      /* a barcode needs its kind beside it; a kind without a number is left alone */
      var EX = 'externally_assigned_product_identifier-0-', bar = want[EX + 'value'] ? String(want[EX + 'value'][2]).replace(/\D/g, '') : ''; if (!bar) { delete want[EX + 'type']; delete want[EX + 'type-value']; } else if (!want[EX + 'type']) want[EX + 'type'] = [EX + 'type', 'Barcode kind', { 12: 'upc', 14: 'gtin' }[bar.length] || 'ean'];
      var f0 = GM_getValue('amzFor', null); GM_setValue('amzFor', { id: x.id, sku: x.sku || '', at: now(), ok: self || n ? f0 && f0.ok || 0 : now(), d: self || n ? f0 && f0.d || '' : draft() }); AUTO[x.id + location.pathname] = 1;
      var els = []; walk(document, function (el) { var n = el.getAttribute('name'), tag = el.tagName.toLowerCase(); if (n && /^(input|textarea|select|kat-input|kat-textarea|kat-dropdown|kat-predictive-input|kat-radiobutton)$/.test(tag) && want[n.replace(/^medeaForm-/, '')] && el.getAttribute('type') !== 'hidden') els.push(el); });
      els.forEach(function (el) { var k = el.getAttribute('name').replace(/^medeaForm-/, ''); if (done.indexOf(k) >= 0) return; var type = el.getAttribute('type'); if (el.tagName === 'KAT-RADIOBUTTON' || type === 'radio' || type === 'checkbox') { var on_ = function (e) { return e.checked || e.hasAttribute('checked'); }, G = els.filter(function (e) { return e.getAttribute('name') === el.getAttribute('name'); }), hit = G.filter(function (e) { return raIs(e, want[k][2]); })[0]; done.push(k); if (G.some(on_) && (!over || hit && on_(hit))) { kept++; return; } if (hit) { hit.click(); TRIED[location.pathname + k] = 1; } else { TRIED[location.pathname + k] = 'list'; nolist++; } return; } if (!over && valOf(el)) { kept++; done.push(k); if (!self && !n && !/^(select|kat-dropdown)$/i.test(el.tagName) && valOf(el) === String(want[k][2]).trim()) { if (isPred(el)) pred(el, valOf(el), k); else setVal(el, valOf(el)); } return; } TRIED[location.pathname + k] = 1; var pv = pickOpt(el, want[k][2]); if (pv === null) { TRIED[location.pathname + k] = 'list'; done.push(k); nolist++; return; } if (isPred(el)) pred(el, String(pv), k); else setVal(el, pv); done.push(k); });
      boxes.forEach(function (b) { if (done.indexOf(b[0]) >= 0 || !TITLES[b[0]]) return; var el = byTitle(TITLES[b[0]]); if (!el) return; if (el.value && !over) kept++; else setVal(el, b[2]); done.push(b[0]); });
      /* v4.3: no brand / no barcode in the app: turn on Amazon's own "does not have" switch, only when that box is empty */
      formRows().forEach(function (w) { if (!w.sw || w.st || w.off) return; var br = /brand/i.test(w.what), id = /product id|barcode/i.test(w.what); if (br && !want['brand-0-value'] || id && !bar) { swPress(w.sw); done.push('sw:' + w.what); lg('amazon switch on: ' + w.what); } });
      var here = done.length - nolist, left = boxes.filter(function (b) { return done.indexOf(b[0]) < 0; }).length;
      status((here - kept) + ' boxes filled, ' + kept + ' already had a value. ' + left + ' are on other tabs or must be typed. Check them, then Submit yourself.'); said = ''; lg('amazon fill: ' + (here - kept) + ' filled, ' + kept + ' kept, ' + left + ' not on this page');
      moreBullets(x, over, n || 0); clearTimeout(tellT); tellT = setTimeout(function () { try { tellEmpty(); tellErrors(); } catch (e) {} var t0 = ''; walk(document, function (e) { if (!t0 && /^(medeaForm-)?item_type_name-0-value$/.test(e.getAttribute('name') || '')) t0 = e; }); if (t0 && !rowTold) { rowTold = 1; diag(t0, /item type name/i); } }, 9000);
    }
    /* v4.6: after one tap on Fill, the other tabs of the same form fill when they are opened: once per tab, only empty boxes. Another form or another product needs a tap. */
    var AUTO = {}, tellT = 0;
    function draft() { var m = []; new URLSearchParams(location.search).forEach(function (v, k) { if (/draft|listing|submission|workflow|sku|asin/i.test(k) && v) m.push(k + '=' + v); }); return m.sort().join('&'); }
    function auto(o) {
      var f = GM_getValue('amzFor', null), pick = GM_getValue('amzPick', ''), x = SHEETS.filter(function (y) { return y.id === pick; })[0]; if (!f || !x || x.s !== 2 || f.id !== x.id || !f.ok || !/workflow|\/abis\//.test(location.pathname)) return;
      var key = x.id + location.pathname, d = draft(), same = f.d && d ? f.d === d : now() - f.ok < 45 * 60000; if (AUTO[key] || !same || now() - f.ok > 3 * 3600000) return;
      var has = function (k) { var b = x.boxes.filter(function (y) { return y[0] === k; })[0]; return b ? b[2] : ''; }, nm = o['item_name-0-value'], sk = o['contribution_sku-0-value'];
      AUTO[key] = 1; if (nm && has('item_name-0-value') && norm(nm) !== norm(has('item_name-0-value')) || sk && has('contribution_sku-0-value') && sk !== has('contribution_sku-0-value')) { lg('amazon auto fill: another product is open, not filled'); return; }
      lg('amazon auto fill: ' + location.pathname.split('/').pop()); fill(x, false, 0, true);
    }
    function tick() {
      try {
        if (!setup()) return ask();
        var o = readForm(), rows = Object.keys(o).length ? [] : readList(), snap = JSON.stringify([location.href, o, rows]);
        if (snap !== last) { last = snap; return; }   /* wait until the page and the typing are still */
        watchFiles(); if (Object.keys(o).length) auto(o);
        if (Object.keys(o).filter(function (k) { return o[k]; }).length) { takeForm(o); pagePhotos(); } else if (Object.keys(o).length) { var fa = GM_getValue('amzFor', null), cu = IT[CUR]; if (cu && fa && cu.pid === fa.id && now() - fa.at < 3 * 3600000) seeTab(cu, CUR, '', 0); status('This tab is empty. Tap Fill.'); } else if (rows.length) takeList(rows); else status('Open Add product or Manage All Inventory');
      } catch (e) { status('⚠️ ' + e.message); lg('❌ amazon: ' + e.message); }
    }
    document.body.appendChild(box); lg('started on amazon ' + location.pathname);
    setInterval(function () { tick(); if (setup()) try { drawList(); } catch (e) { if (lsig !== 'x') { lsig = 'x'; lg('❌ amazon list: ' + e.message); } } readStore(); loadSheets(); showFill(); push(); sendLog(); }, 1500);
    GM_xmlhttpRequest({ method: 'GET', url: APP + 'business-watch.json?t=' + now(), onload: function (x) { try { var v = JSON.parse(x.responseText).ver; if (v && v !== VER) { var a = document.createElement('a'); a.href = APP + 'business-watch.user.js?v=' + encodeURIComponent(v); a.target = '_blank'; a.textContent = 'Old watcher. Tap to install v' + v + ', then refresh.'; a.style.cssText = 'display:block;color:#B42318;font-weight:700;margin-top:6px'; s.parentNode.appendChild(a); } } catch (e) {} } });
  }
  function clean(s) { return String(s || '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\(optional\)|\(gms\)|\(n\)|[\/*%:]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  var BY = {}; Object.keys(F).forEach(function (k) { BY[clean(F[k])] = k; }); BY[clean('Wrong/Defective Returns Price')] = 'rprice'; BY[clean('Enter Description')] = 'desc';
  function onForm() { return /Product, Size and Inventory|Add Product Details|Front Image/.test(document.body.innerText) && !!document.querySelector(Q); }
  var LT = [];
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
    /* the 5 price boxes have no name of their own. v2.5: Meesho writes words beside the price while it works out the breakdown, so the
       same 5 boxes are remembered, or the row of 5 around a nameless box is taken */
    var five = LT.length === 5 && LT.every(function (x) { return x.isConnected; }) ? LT : bare.length >= 5 ? bare.slice(0, 5) : null;
    if (!five && bare.length >= 3) { var up = bare[0]; while (up && up !== document.body && up.querySelectorAll(Q).length < 5) up = up.parentElement; var row = up && up !== document.body ? Array.prototype.slice.call(up.querySelectorAll(Q)) : []; if (row.length === 5 && !Object.keys(at).some(function (k) { return row.indexOf(at[k]) >= 0; })) five = row; }
    if (five) { LT = five; TABLE.forEach(function (k, i) { o[k] = String(five[i].value || '').trim(); at[k] = five[i]; }); }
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
  /* v2.7: the Inventory page. The catalog list can say QC Pass while the product is Blocked here, so this page has the last word.
     Only the chosen catalog's rows are on the page, so each SKU is remembered with its tab, the reason and the time */
  var INVT = { active: '✅ Active', activation_pending: '⏳ Activation pending', blocked: '⛔ Blocked', paused: '⏸ Paused' };
  function invRows() {
    var on = Object.keys(INVT).filter(function (k) { var b = document.getElementById('tab-' + k); return b && b.getAttribute('aria-selected') === 'true'; })[0]; if (!on || !document.getElementById('tab-blocked')) return null;
    var why = -1, sub = '', total = 0, subs = [];
    if (on === 'blocked') { total = +(/\((\d+)\)/.exec(document.getElementById('tab-blocked').innerText) || [])[1] || 0;
      ['duplicate', 'poor_quality', 'verification_failed', 'account_paused', 'late_dispatch', 'others'].forEach(function (k) { var b = document.getElementById('tab-' + k), t = b && b.innerText || '', n = +(/\((\d+)\)/.exec(t) || [])[1] || 0, w = t.replace(/\(\d+\)/, '').trim(); if (b && b.getAttribute('aria-selected') === 'true') sub = w; if (n) subs.push([w, n]); });
      if (!sub && subs.length === 1 && subs[0][1] === total) sub = subs[0][0]; }
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('table'), function (tb) {
      why = Array.prototype.findIndex.call(tb.querySelectorAll('th'), function (h) { return /^Reason/i.test((h.innerText || '').trim()); });
      Array.prototype.forEach.call(tb.querySelectorAll('tr'), function (tr) { var t = tr.innerText || '', st = /Style ID:\s*(\S+)/.exec(t), sk = /SKU:\s*(\S+)/.exec(t), td = tr.querySelectorAll('td'); if (!st && !sk) return;
        out.push({ sku: (st || sk)[1], skuid: (sk || st)[1], tab: on, sub: sub, why: on === 'blocked' && why >= 0 && td[why] ? (td[why].innerText || '').trim().replace(/\s+/g, ' ').slice(0, 300) : '' }); });
    });
    return out;
  }
  async function sendInv(c, rows) {
    var old = GM_getValue('inv', {}), all = Object.assign({}, old), moved = [];
    rows.forEach(function (x) { var k = x.skuid, o = old[k]; if (o && o.tab === x.tab && o.why === x.why && (o.sub === x.sub || !x.sub)) return; all[k] = Object.assign({}, x, { at: now() }); moved.push(x); });
    listNote = rows.length ? rows.map(function (x) { return INVT[x.tab] + ' · ' + x.sku + (x.why ? ' · ' + x.why : ''); }).join(' | ') + (moved.length ? '' : ' · sent ✅') : 'Inventory: open a catalog on the left';
    show(); if (!moved.length) return;
    qcBusy = true;
    try {
      await req('PUT', DB + c.b + '/qc.json', JSON.stringify({ at: now(), d: await lock({ rows: JSON.parse(GM_getValue('qc', '') || '[]'), inv: all }, c.k) }));
      await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      GM_setValue('inv', all); note = 'Status sent to the app'; moved.forEach(function (x) { lg('inventory: ' + x.tab + ' · ' + x.sku + (x.sub ? ' · ' + x.sub : '') + (x.why ? ' · ' + x.why : '')); }); show();
    } catch (e) { lg('❌ inventory not saved: ' + (e.message || e)); }
    qcBusy = false;
  }
  async function sendQc() {
    var c = setup(); if (!c || qcBusy) return;
    var iv = invRows(); if (iv) return sendInv(c, iv);
    var page = document.body.innerText; if (!/QC Status|QC Pass/i.test(page)) { listNote = ''; return; }
    var rows = qcRows(), snap = JSON.stringify(rows), ids = (page.match(FIDS) || []).length, seenNow = ids + ':' + rows.length;
    listNote = rows.length ? rows.map(function (r) { return (r.st === 'qc pass' ? '✅ Live' : r.st === 'qc error' ? '❌ QC error' : r.st === 'draft' ? '📝 Draft, not submitted' : r.st === 'action required' ? '⚠️ Action required' : '⏳ ' + r.st.replace('qc', 'QC')) + ' · ' + r.cat; }).join(' | ') + (snap === GM_getValue('qc', '') ? ' · sent ✅' : '') : '⚠️ Catalog list not read (' + ids + ' File Ids seen)';
    if (seenNow !== qcTold) { qcTold = seenNow; lg('list page ' + location.pathname + ': ' + ids + ' file ids, ' + rows.length + ' rows' + (rows.length ? '' : ' ❌')); }
    show(); if (!rows.length || snap === GM_getValue('qc', '')) return;
    qcBusy = true;
    try {
      await req('PUT', DB + c.b + '/qc.json', JSON.stringify({ at: now(), d: await lock({ rows: rows, inv: GM_getValue('inv', {}) }, c.k) }));
      await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      GM_setValue('qc', snap); qcTold = ''; note = 'Status of ' + rows.length + (rows.length === 1 ? ' catalog' : ' catalogs') + ' sent to the app';
      rows.forEach(function (r) { lg('list: ' + r.st + ' · ' + r.cat + ' · ' + r.img.slice(0, 120)); }); show();
    } catch (e) { lg('❌ list not saved: ' + (e.message || e)); }
    qcBusy = false;
  }
  /* ---- v4.1 (user: "it's shipped, my app should update by itself"): the Meesho Orders page, tab by tab. Read only: nothing is pressed here. ---- */
  var odNote = '', odBusy = false, odS = { path: '', snap: '', n: 0, t: 0 }, odLast = { tab: '', ids: '' }, odTold = '', ODT = { pending: 'Pending', 'ready-to-ship': 'Ready to Ship', shipped: 'Shipped', cancelled: 'Cancelled', 'on-hold': 'On Hold' };
  function odTab() { var m = /\/orders\/([a-z-]+)/i.exec(location.pathname), k = m ? m[1].toLowerCase().replace(/_/g, '-').replace(/^canceled$/, 'cancelled') : ''; return ODT[k] ? k : ''; }
  function odDay(t) { var m = /(\d{1,2})(?:st|nd|rd|th)?[\s\/-]+([A-Z][a-z]{2})/i.exec(t || ''), i = m ? ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[2].toLowerCase()) : -1; if (i < 0) return ''; var d = new Date(), y = d.getFullYear() + (i - d.getMonth() > 6 ? -1 : i - d.getMonth() < -6 ? 1 : 0); return y + '-' + ('0' + (i + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2); }
  function odRows() {
    var out = [], done = {}, tx = function (e) { return (e.innerText || '').replace(/\s+/g, ' ').trim(); }, L = Array.prototype.slice.call(document.querySelectorAll('tr,[role=row]')).filter(function (r) { return /\d{15,20}_\d+/.test(r.innerText || ''); });
    L.filter(function (r) { return !L.some(function (q) { return q !== r && r.contains(q); }); }).forEach(function (r) {
      var all = tx(r), ids = all.match(/\d{15,20}_\d+/g) || [], cell = Array.prototype.slice.call(r.querySelectorAll('td,[role=cell],[role=gridcell]')), tb = r.closest('table,[role=table],[role=grid]'), th = tb ? Array.prototype.slice.call(tb.querySelectorAll('th,[role=columnheader]')).map(tx) : [];
      var col = function (re) { var i = th.length === cell.length ? th.findIndex(function (h) { return re.test(h); }) : -1; return i < 0 ? '' : tx(cell[i]); };
      if (ids.length !== 1 || done[ids[0]]) return; done[ids[0]] = 1; var rest = all.replace(/\d{9,}(_\d+)?/g, ' '), sku = col(/^sku/i) || (/\b[A-Z0-9]{2,}(?:-[A-Z0-9]+){2,}\b/.exec(rest) || [])[0] || '', q = +(/^\d{1,3}$/.exec(col(/^(quantity|qty)/i)) || [])[0] || 0;
      if (!q) cell.forEach(function (c) { if (!q && /^\d{1,2}$/.test(tx(c))) q = +tx(c); });
      out.push({ no: ids[0], sku: sku.split(' ')[0].slice(0, 60), qty: q, courier: (/delhivery|valmo|shadowfax|xpress ?bees|ecom express|ekart|dtdc|blue ?dart|india post/i.exec(col(/partner|courier/i) || all) || [])[0] || '', due: odDay(col(/dispatch|sla|ship by/i)) });
    });
    return out;
  }
  async function sendOrders() {
    var c = setup(), tab = odTab(); if (!tab || !c) { if (odNote) { odNote = ''; show(); } odS.path = ''; return; } if (odBusy) return;
    var rows = odRows(), ids = rows.map(function (r) { return r.no; }).sort().join(), snap = JSON.stringify(rows), heads = Array.prototype.map.call(document.querySelectorAll('th,[role=columnheader]'), function (h) { return (h.innerText || '').trim(); }).join(' | ');
    if (odS.path !== tab) odS = { path: tab, snap: snap, n: 0, t: now() }; else if (odS.snap !== snap) { odS.snap = snap; odS.n = 0; } else odS.n++;
    /* right after a tab is pressed the old rows can still be on the screen: wait until they are still, belong to this tab, and differ from the last tab */
    if (odS.n < 2 || /^Shipped/i.test(heads) !== (tab === 'shipped') && now() - odS.t < 20000 || ids && ids === odLast.ids && odLast.tab !== tab && now() - odS.t < 15000) return;
    if (tab === 'shipped' ? heads && !/^Shipped/i.test(heads) : /^Shipped/i.test(heads)) return;
    odLast = { tab: tab, ids: ids }; var sum = tab + ':' + rows.length + heads; if (sum !== odTold) { odTold = sum; lg('orders page ' + tab + ': ' + rows.length + ' rows [' + heads.slice(0, 160) + ']' + (!rows.length && /\d{15,20}_\d+/.test(document.body.innerText) ? ' ❌ numbers seen but not read' : '')); }
    var all = GM_getValue('od', {}), moved = rows.filter(function (r) { var o = all[r.no]; return !o || o.tab !== tab || o.sku !== r.sku || o.qty !== r.qty || (r.due && o.due !== r.due) || (r.courier && o.courier !== r.courier); });
    var say = rows.length ? rows.map(function (r) { return ODT[tab] + ' · …' + r.no.split('_')[0].slice(-4) + (r.sku ? ' · ' + r.sku : ''); }).join(' | ') + (moved.length ? '' : ' · sent ✅') : ODT[tab] + ': no orders here'; if (say !== odNote) { odNote = say; show(); }
    if (!moved.length || now() < wait) return; odBusy = true;
    try {
      all = Object.assign({}, all); moved.forEach(function (r) { var o = all[r.no] || {}; all[r.no] = Object.assign({}, o, r, { tab: tab, at: o.tab === tab ? o.at : now(), due: r.due || o.due || '', courier: r.courier || o.courier || '' }); });
      var keep = Object.keys(all).sort(function (a, b) { return all[b].at - all[a].at; }).slice(0, 300), cut = {}; keep.forEach(function (k) { cut[k] = all[k]; });
      await req('PUT', DB + c.b + '/od.json', JSON.stringify({ at: now(), d: await lock({ rows: keep.map(function (k) { return cut[k]; }) }, c.k) })); await req('PUT', DB + c.b + '/wi.json', JSON.stringify(now()));
      GM_setValue('od', cut); note = moved.length + (moved.length === 1 ? ' order' : ' orders') + ' sent to the app'; moved.forEach(function (r) { lg('order …' + r.no.split('_')[0].slice(-4) + ': ' + tab + ' · ' + r.sku + ' × ' + r.qty + (r.due ? ' · by ' + r.due : '') + (r.courier ? ' · ' + r.courier : '')); }); show();
    } catch (e) { wait = now() + 10000; lg('❌ orders not saved: ' + (e.message || e)); }
    odBusy = false;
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
    if (!form) { els = {}; prev = ''; if (/^(Price .* saved$|✅ (Changed|From))/.test(note)) note = ''; if (E && E.form.listing && /Front Image/.test(page) && page.indexOf(E.form.listing.slice(0, 40)) >= 0) grabPics(); show(); return; } /* a catalog shown without boxes */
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
      if (old && !same_(v, SET[k]) && !(E.ty && now() - E.ty[k] < 60000)) typed(k);
      if (k === 'price' && old && !same_(v, SET[k])) note = 'Price ' + old + ' → ' + v + ' saved';
      E.form[k] = v; changed++;
    });
    var b = breakdown();
    if (b && JSON.stringify(b) !== JSON.stringify(E.bank)) { E.bank = b; hist('Price breakdown: you get ₹' + b.settle + (b.buyer ? ', buyer pays ₹' + b.buyer : '')); changed++; }
    if (changed) keep(); else show();
    syncApp(); autoTable();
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
  /* the same choice is written differently in different categories: "Pack Of 2" or "2", "G" or "Gm" */
  function ways(k, v) { v = String(v).trim(); var L = [v], add = function (a) { a.forEach(function (x) { if (!L.some(function (y) { return gstSame(x, y); })) L.push(x); }); }, m;
    if (k === 'qty' && (m = /(\d+)/.exec(v))) add(['Pack Of ' + m[1], m[1], 'Set Of ' + m[1]]);
    if (k === 'hsn' && (m = /^(\d{6})(\d\d)?$/.exec(v))) add([m[1], m[1] + '00']);   /* Meesho often lists only the first 6 digits */
    if (k === 'size' && /^(free|one)\b/i.test(v)) add(['Free Size', 'Free', 'One Size']);
    if (k === 'unit' && /^c/i.test(v)) add(['Cm', 'cms', 'Centimeter', 'Centimeters']);
    if (k === 'wunit' && /^g/i.test(v)) add(['G', 'Gm', 'Gms', 'Gram', 'Grams']);
    return L; }
  function any_(a, vs) { return vs.some(function (v) { return gstSame(a, v); }); }
  var INLIST = '[role=option],[role=menuitem],[role=listbox],[role=menu],[role=presentation],[role=dialog],li', LISTS = {};
  function leaves(vs) { return Array.prototype.filter.call(document.querySelectorAll('[role=option],li,label,p,span,div'), function (x) { return !x.closest('#mbw') && x.textContent.length < 200 && any_(x.textContent, vs) && seen_(x) && !Array.prototype.some.call(x.children, function (c) { return any_(c.textContent, vs); }); }); }
  function words() { return Array.prototype.filter.call(document.querySelectorAll('[role=option],li,label,p,span,div,button'), function (x) { return !Array.prototype.some.call(x.children, function (c) { return c.textContent.trim(); }) && !x.closest('#mbw') && x.textContent.trim() && x.textContent.length < 60 && seen_(x); }); }
  /* a tap beside an open list: some lists take the choice only then */
  function out_() { var b = Array.prototype.filter.call(document.querySelectorAll('[class*=MuiBackdrop]'), seen_).pop() || document.body; ['mousedown', 'mouseup', 'click'].forEach(function (t) { fire(b, t); }); }
  async function pick(el, k, v, force) {
    var vs = ways(k, v), before = leaves(vs), old = words(), boxes = Array.prototype.slice.call(document.querySelectorAll('input')), t = el, set = function () { read(); return any_((els[k] || el).value, vs); }, html = '', nth = 0;
    if (!seen_(el) || el.getAttribute('aria-hidden') === 'true') { var w = el.parentElement; t = (w && w.querySelector('[role=combobox],[role=button],[aria-haspopup]')) || w || el; }
    t.scrollIntoView({ block: 'center' }); if (t.focus) t.focus(); press(t);
    for (var i = 0; i < (k === 'size' ? 24 : 16) && !STOP; i++) {
      await zz(150);
      var hit = leaves(vs).filter(function (x) { return before.indexOf(x) < 0 && !x.contains(el); }), inn = hit.filter(function (x) { return x.closest(INLIST); }), opt = null;
      vs.forEach(function (y, n) { if (!opt) opt = inn.filter(function (x) { return gstSame(x.textContent, y); })[0] || (n ? null : hit.filter(function (x) { return gstSame(x.textContent, y); })[0]); });
      if (nth === 0) { var nw = words().filter(function (x) { return old.indexOf(x) < 0; }).map(function (x) { return x.textContent.trim(); }).filter(function (x, n, a) { return a.indexOf(x) === n && !/^(apply|done|ok|clear|clear all|cancel|search|select all|select)$/i.test(x) && x.length > 0 && !/^[\u200B*]+$/.test(x); }); if (nw.length) LISTS[k] = nw.slice(0, 40); }
      if (opt) {
        var line = opt.closest('[role=option],[role=menuitem],li') || opt; html = (line.parentElement || line).outerHTML.replace(/ (class|style|d)="[^"]*"/g, ''); press(line); await zz(250);
        if (!set()) { /* a tick box beside the words */
          var row = line; for (var up = 0; up < 3 && row && !row.querySelector('input[type=checkbox],input[type=radio]'); up++) row = row.parentElement;
          var cb = row && row.querySelectorAll('input[type=checkbox],input[type=radio]'); if (cb && cb.length === 1 && !cb[0].checked && line.isConnected) { cb[0].click(); await zz(250); } }
        if (!set()) { var ok = Array.prototype.filter.call(document.querySelectorAll('button,[role=button]'), function (b) { return /^(apply|done|ok|confirm)$/i.test((b.innerText || '').trim()) && seen_(b) && !b.closest('#mbw'); })[0]; if (ok) { press(ok); await zz(300); } }
        if (!set()) { out_(); await zz(300); }
        break; }
      if (i >= 2 && (i - 2) % 5 === 0 && nth < vs.length) { var sb = Array.prototype.filter.call(document.querySelectorAll('input'), function (b) { return boxes.indexOf(b) < 0 && seen_(b) && !b.readOnly && /^(text|search|)$/.test(b.type); })[0] || (seen_(el) && !el.readOnly && el.getAttribute('aria-hidden') !== 'true' ? el : null); if (sb) { sb.focus(); type_(sb, vs[nth]); } nth++; }
    }
    var good = set(), now_ = els[k] || el; if (!good) { lg('not chosen: ' + F[k] + ' · want ' + v + ' · list [' + (LISTS[k] || []).slice(0, 20).join(', ') + ']'); if (html) lg('list code ' + k + ': ' + html);
      esc_(now_); await zz(150); if (!force && (!listy(now_) || !now_.readOnly)) { if (now_.value && !now_.readOnly && now_.getAttribute('aria-hidden') !== 'true') type_(now_, ''); } }
    if (now_.blur) now_.blur(); return good;
  }
  /* force = he tapped "Use": put the app's value over what stands there */
  async function put_(k, v, force) {
    read(); var el = els[k], vs = ways(k, v); if (!el) return 'no'; if (String(el.value || '').trim()) { if (any_(el.value, vs)) return 'ok'; if (!force) return 'kept'; }
    if (el.disabled) return 'ask';
    if (el.tagName === 'SELECT') { var op = Array.prototype.filter.call(el.options, function (x) { return any_(x.text, vs) || any_(x.value, vs); })[0]; if (!op) { LISTS[k] = Array.prototype.map.call(el.options, function (x) { return x.text; }).filter(Boolean).slice(0, 40); return 'ask'; } type_(el, op.value); await zz(120); return el.value === op.value ? 'ok' : 'ask'; }
    if (listy(el)) return (await pick(el, k, v, force)) ? 'ok' : 'ask';
    for (var i = 0; i < vs.length; i++) {
      el.scrollIntoView({ block: 'center' }); el.focus(); type_(el, vs[i]); await zz(160); el.blur(); el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); await zz(160);
      read(); el = els[k] || el; if (any_(el.value, [vs[i]])) return 'ok'; if (el.value) break; }
    return !el.value && (await pick(el, k, v, force)) ? 'ok' : 'ask';
  }
  function mark(k, c) { var el = els[k]; if (!el) return; var t = seen_(el) ? el : el.parentElement; if (t) { t.style.outline = '3px solid ' + c; t.style.outlineOffset = '2px'; } }
  /* v2.3: the product exactly as he saved it on the app's Watcher page. Nothing comes from another product */
  var OPT = /^(importer|brand|features)/;
  function planOf(p) { var o = formOf(p), ask = {}; if (!o.skuid && o.sku) o.skuid = o.sku; if (!(+o.stock > 0)) delete o.stock; ORDER.forEach(function (k) { if (!o[k] && !OPT.test(k)) ask[k] = 'empty in the app'; }); return { o: o, ask: ask }; }
  function readyList() { return FP.filter(function (p) { return p.wr && !p.live && p.status !== 'submitted'; }).sort(function (a, b) { return b.wr - a.wr; }); }
  function whyNot(k, v) { var L = LISTS[k]; return 'write ' + v.slice(0, 60) + (L && L.length ? '. Not in Meesho\'s list: ' + L.slice(0, 8).join(', ') + (L.length > 8 ? ' …' : '') : ''); }
  async function fillNow(pl, name, c, id) {
    if (FB) return; if (!onForm()) return popup('Open Add Single Catalog first.', 1);
    var o0 = read(), has0 = o0.sku || o0.skuid;
    if (id && has0 && pl.o.sku && ![o0.sku, o0.skuid].some(function (x) { return x && sameSku(x, pl.o.sku); })) return popup('This form already has ' + has0 + ' in it. Open a new Add Single Catalog for ' + name + '.', 1);
    FB = true; STOP = false; LISTS = {}; var st = {}, res = { ok: [], ask: [], kept: [], gone: [], id: id, name: name }, path = location.pathname;
    /* an earlier catalog must not get this one's boxes */
    if (newForm(o0)) retire();
    if (!E) fresh(); lg('fill: ' + name + (id ? ' (saved in the app)' : '') + ' · ' + Object.keys(pl.o).length + ' values');
    var here = function () { if (location.pathname !== path || !onForm()) STOP = true; return !STOP; };
    var one = async function (k, i) {
      FR = { now: F[k], n: i + 1 }; fillBox(); read(); if (!els[k] && pl.o[k] && TABLE.indexOf(k) >= 0 && st.size === 'ok') await back(k); if (!els[k]) { st[k] = 'no'; return; }
      if (!pl.o[k]) { st[k] = els[k].value ? 'his' : 'empty'; return; }
      try { st[k] = await put_(k, pl.o[k]); } catch (e) { st[k] = 'ask'; lg('❌ box ' + F[k] + ': ' + (e.message || e)); }
      if (k === 'size' && st[k] === 'ok') for (var w = 0; w < 20 && !els.price && !STOP; w++) { await zz(150); read(); } /* the price table comes only after the size */
    };
    try {
      for (var i = 0; i < ORDER.length && here(); i++) await one(ORDER[i], i);
      /* a later box can clear an earlier one, and a slow list can be missed: go over those once more */
      if (!STOP) { await zz(300); read(); for (i = 0; i < ORDER.length && here(); i++) { var k = ORDER[i]; if (pl.o[k] && (st[k] === 'ask' || st[k] === 'ok' && !(els[k] && any_(els[k].value, ways(k, pl.o[k]))) || st[k] === 'no' && els[k])) await one(k, i); } }
      await zz(300);
    } catch (e) { lg('❌ fill: ' + (e.message || e)); note = '⚠️ Filling stopped: ' + (e.message || e); }
    read();
    ORDER.forEach(function (k) { var el = els[k], v = pl.o[k], s_ = st[k]; if (s_ === undefined) return;
      if (!el) { if (v || pl.ask[k]) res.gone.push(k); return; }
      if (v && any_(el.value, ways(k, v))) { res.ok.push(k); mark(k, '#12B76A'); }
      else if (el.value && v) { res.kept.push([k, String(el.value).slice(0, 60), v]); mark(k, '#2E90FA'); }
      else if (!el.value && (v || !OPT.test(k))) { res.ask.push([k, v ? whyNot(k, v) : pl.ask[k] || 'not in the old product']); mark(k, '#F79009'); } });
    if (c && c.cost) E.cost = c.cost; if (c && c.pack != null) E.pack = c.pack;
    hist('Filled from ' + name); lg('fill done: ' + res.ok.length + ' ok, to do [' + res.ask.map(function (a) { return a[0]; }).join(' ') + ']' + (res.kept.length ? ', kept [' + res.kept.map(function (a) { return a[0]; }).join(' ') + ']' : '') + (res.gone.length ? ', not on the page [' + res.gone.join(' ') + ']' : '') + (STOP ? ' · stopped' : ''));
    FB = false; FR = { res: res, stop: STOP }; prev = ''; fillBox(); show();
  }
  /* v2.0 wrote "...-01-2" when the SKU was already in the app: still the same product */
  function sameSku(a, b) { a = String(a).trim().toUpperCase(); b = String(b).trim().toUpperCase(); var x = /^(.*-\d\d)-\d$/; return a === b || a.replace(x, '$1') === b || b.replace(x, '$1') === a; }
  /* after a price Meesho takes the price boxes away for a moment: wait until they are back, at most 8 s */
  async function back(k) { for (var w = 0; w < 54 && !STOP; w++) { read(); if (els[k] && !els[k].disabled) return true; await zz(150); } return false; }
  /* v2.4 / v2.5: the price boxes come only after the Size is chosen. Whenever one of them stands empty, the calculator's value of this SKU goes in by
     itself. A box he typed or emptied himself is left alone (TD), a box that did not take the value is tried 3 times */
  /* v2.6: what he changed in My Business later than on Meesho replaces the value on the form by itself (also on a draft opened again).
     p.chg[k] = when a box was changed in the app, TY = when he typed it here. The newer one wins. Each change of the app is put in once */
  var TY = GM_getValue('typed', {}), DONE = GM_getValue('synced', {}), SET = {}, SN = 0, SAT = '', lastKey = 0;
  function small(o) { var L = Object.keys(o); if (L.length > 600) L.sort(function (a, b) { return o[a] - o[b]; }).slice(0, L.length - 400).forEach(function (k) { delete o[k]; }); return o; }
  function typed(k) { if (!E) return; var t = now(); E.ty = E.ty || {}; E.ty[k] = t; TY[E.wid + '|' + k] = t; var s_ = E.form.sku || els.sku && els.sku.value; if (s_) TY[String(s_).trim().toUpperCase() + '|' + k] = t; GM_setValue('typed', small(TY)); }
  document.addEventListener('input', function (ev) { if (!ev.isTrusted || FB) return; lastKey = now(); Object.keys(els).forEach(function (k) { if (els[k] === ev.target) typed(k); }); }, true);
  async function syncApp() {
    var c = setup(), sku = els.sku && els.sku.value.trim() || els.skuid && els.skuid.value.trim(); if (!c || FB || TB || !E || !sku || now() < SN || now() - lastKey < 4000) return;
    TB = true; SN = now() + 15000; var path = location.pathname, p, D;
    try { var at = await getJ(DB + c.b + '/s/at.json'), mark_ = at + '|' + sku + '|' + E.wid; if (mark_ === SAT) { TB = false; return; }
      var j = await getJ(DB + c.b + '/s.json'); D = await open_(j.d, c.k); var L = (D.products || []).filter(function (x) { return !x.del && x.sku; }); p = L.filter(function (x) { return x.sku.toUpperCase() === sku.toUpperCase(); })[0] || L.filter(function (x) { return sameSku(x.sku, sku); })[0]; TP = null; SAT = mark_; }
    catch (e) { TB = false; lg('❌ app not read: ' + (e.message || e)); return; }
    TB = false; read(); if (!p || FB || location.pathname !== path || !onForm()) return;
    var o = planOf(p).o, cal = (D.calc || []).filter(function (x) { return x.id === p.calcId && !x.del && x.st === 1; })[0], K = sku.toUpperCase() + '|';
    var when = function (k) { return Math.max((p.chg || {})[k] || 0, cal && NUM.indexOf(k) >= 0 ? cal.at || 0 : 0); }, his = function (k) { return Math.max(TY[K + k] || 0, TY[E.wid + '|' + k] || 0); };
    var todo = ORDER.filter(function (k) { return k !== 'sku' && k !== 'skuid' && els[k] && o[k] && !any_(els[k].value, ways(k, o[k])) && when(k) > his(k) && DONE[K + k] !== when(k); });
    if (todo.some(function (k) { return NUM.indexOf(k) >= 0; }) && els.gst && !gstSame(els.gst.value, p.gst) && todo.indexOf('gst') < 0) { note = '⚠️ Prices not changed: the calculator used GST ' + p.gst + '%, this form has ' + els.gst.value + '.'; lg('sync: GST differs'); todo = todo.filter(function (k) { return NUM.indexOf(k) < 0; }); }
    if (!todo.length) return show();
    FB = true; STOP = false; var FR0 = FR, was = {}, ok = [], no = [];
    todo.forEach(function (k) { was[k] = String(els[k].value || '').trim(); });
    try { for (var turn = 0; turn < 2; turn++) for (var i = 0; i < todo.length && !STOP && location.pathname === path; i++) { var k = todo[i]; FR = { now: F[k] + ' changed in My Business', n: i + 1, of: todo.length }; fillBox();
      if (!(await back(k))) continue; if (any_(els[k].value, ways(k, o[k]))) continue; SET[k] = o[k]; await put_(k, o[k], true); } if (todo.length) await back(todo[todo.length - 1]); await zz(300); } catch (e) { lg('❌ sync: ' + (e.message || e)); }
    read(); todo.forEach(function (k) { DONE[K + k] = when(k); if (els[k] && any_(els[k].value, ways(k, o[k]))) { ok.push(k); mark(k, '#12B76A'); } else { no.push(k); mark(k, '#F79009'); } }); GM_setValue('synced', small(DONE));
    FB = false; FR = FR0; if (FR && FR.res) { FR.res.kept = FR.res.kept.filter(function (a) { return ok.indexOf(a[0]) < 0; }); FR.res.ask = FR.res.ask.filter(function (a) { return ok.indexOf(a[0]) < 0; }); FR.t = now(); }
    if (p.cost) E.cost = p.cost; if (p.pack != null) E.pack = p.pack;
    note = (ok.length ? '✅ Changed from My Business: ' + ok.map(function (k) { return F[k] + ' ' + (was[k] ? was[k].slice(0, 30) + ' → ' : '') + o[k].slice(0, 30); }).join(', ') + '. Check, then save or submit it.' : '') + (no.length ? ' ⚠️ Change it yourself: ' + no.map(function (k) { return F[k] + ' ' + o[k].slice(0, 40); }).join(', ') : '');
    lg('changed from the app: ok [' + ok.join(' ') + '] not [' + no.join(' ') + ']'); prev = ''; fillBox(); show();
  }
  var TD = {}, TB = false, TN = 0, TP = null;
  async function autoTable() {
    var c = setup(), val = function (k) { return els[k] ? String(els[k].value || '').trim() : ''; }, sku = val('sku') || val('skuid'), g = val('gst');
    if (!c || FB || TB || !E || !sku || !g || !els.price || !els.mrp || now() < TN) return;
    var key = E.wid + '|' + sku + '|' + g, tries = function (k) { return TD[key + k] || 0; };
    TABLE.forEach(function (k) { if (val(k)) TD[key + k] = 9; });
    var todo = TABLE.filter(function (k) { return els[k] && !val(k) && tries(k) < 3; }); if (!todo.length || TABLE.some(function (k) { return els[k] && els[k] === document.activeElement; })) return;
    var path = location.pathname; TB = true;
    if (!TP || TP.key !== key || now() - TP.at > 60000) {
      try { var j = await getJ(DB + c.b + '/s.json'), D = await open_(j.d, c.k), L = (D.products || []).filter(function (x) { return !x.del && x.price && x.sku; }); TP = { key: key, at: now(), p: L.filter(function (x) { return x.sku.toUpperCase() === sku.toUpperCase(); })[0] || L.filter(function (x) { return sameSku(x.sku, sku); })[0] || null }; }
      catch (e) { TB = false; TN = now() + 15000; lg('❌ prices not read: ' + (e.message || e)); return; } }
    TB = false; var p = TP.p, stop = function (t) { TABLE.forEach(function (k) { TD[key + k] = 9; }); note = t; lg(t); show(); };
    read(); if (FB || location.pathname !== path || !els.price) return;
    if (!p) return stop('No price in the app for ' + sku + '. Save it in the calculator and approve it.');
    if (!gstSame(p.gst, g)) return stop('⚠️ Prices not filled: the calculator used GST ' + p.gst + '%, this form has ' + g + '.');
    var o = planOf(p).o, own = val('price') && !same_(val('price'), o.price); o.skuid = sku;
    if (own) { note = 'The price here is ' + val('price') + ', the app has ' + o.price + '. Returns Price and MRP are left to you.'; ['rprice', 'mrp'].forEach(function (k) { TD[key + k] = 9; }); }
    todo = todo.filter(function (k) { return tries(k) < 3; }); FB = true; STOP = false; var ok = [], no = [], FR0 = FR;
    try { for (var i = 0; i < todo.length && !STOP && location.pathname === path; i++) { var k = todo[i]; FR = { now: F[k] + ' from the calculator', n: i + 1, of: todo.length }; fillBox();
      if (!o[k]) { TD[key + k] = 9; no.push(k); if (await back(k)) mark(k, '#F79009'); continue; }
      TD[key + k] = tries(k) + 1; if (!(await back(k))) { no.push(k); continue; } if (val(k)) continue;
      if ((await put_(k, o[k])) === 'ok') { ok.push(k); mark(k, '#12B76A'); } else { no.push(k); mark(k, '#F79009'); } }
      /* Meesho can bring the boxes back empty: look once more, an empty one is done again at the next look */
      if (ok.length) { await back(ok[ok.length - 1]); ok = ok.filter(function (k) { if (val(k)) { TD[key + k] = 9; return true; } no.push(k); return false; }); }
    } catch (e) { lg('❌ prices: ' + (e.message || e)); }
    var stopped = STOP; if (stopped) todo.forEach(function (k) { TD[key + k] = 9; });
    FB = false; FR = FR0; if (FR && FR.res) { var R = FR.res; TABLE.forEach(function (k) { if (val(k) && same_(val(k), o[k]) && R.ok.indexOf(k) < 0) R.ok.push(k); }); R.gone = R.gone.filter(function (k) { return TABLE.indexOf(k) < 0; }); R.ask = R.ask.filter(function (a) { return TABLE.indexOf(a[0]) < 0; }).concat(TABLE.filter(function (k) { return !val(k); }).map(function (k) { return [k, o[k] ? 'write ' + o[k] : 'empty in the app']; })); FR.t = now(); }
    if (p.cost) E.cost = p.cost; if (p.pack != null) E.pack = p.pack;
    var got = TABLE.filter(function (k) { return val(k) && same_(val(k), o[k]); }), left = TABLE.filter(function (k) { return !val(k); });
    if (!own) note = (got.length ? '✅ From the calculator: ' + got.map(function (k) { return F[k] + ' ' + o[k]; }).join(', ') : '') + (left.length ? '. You fill: ' + left.map(function (k) { return F[k] + (o[k] ? ' ' + o[k] : ''); }).join(', ') : '');
    lg('prices from the app: ok [' + ok.join(' ') + '] not yet [' + no.join(' ') + ']' + (stopped ? ' · stopped' : '')); prev = ''; fillBox(); show();
  }
  /* "Use": the box on Meesho has something else than the app */
  async function useApp(i) {
    var r = FR && FR.res, a = r && r.kept[i]; if (!a || FB) return; FB = true; STOP = false; var ok = false;
    try { ok = (await put_(a[0], a[2], true)) === 'ok'; } catch (e) { lg('❌ use ' + a[0] + ': ' + (e.message || e)); }
    FB = false; prev = ''; if (ok) { r.kept.splice(i, 1); r.ok.push(a[0]); mark(a[0], '#12B76A'); } else popup('Could not change ' + F[a[0]] + '. Write it yourself: ' + a[2], 1);
    lg('use the app value: ' + a[0] + (ok ? ' ok' : ' ❌')); FR = { res: r, stop: FR.stop, t: now() }; fillBox(); show();
  }
  var FS = { a: 0, n: 2, t: '' };
  var PIC = {};
  async function fillOpen(again) {
    var c = setup(); if (!c || FB) return; FR = { load: 1 }; fillBox();
    try { var j = await getJ(DB + c.b + '/s.json'), D = await open_(j.d, c.k); FP = (D.products || []).filter(function (p) { return !p.del; }); FR = { ask: 1 }; } catch (e) { lg('❌ fill list: ' + (e.message || e)); FR = { err: 'The products could not be read. ' + (e.message || String(e)) }; }
    var L = FR.ask ? readyList() : [], p = typeof again === 'string' && L.filter(function (x) { return x.id === again; })[0]; if (p) return fillSaved(p); fillBox();
    for (var i = 0; i < L.length && i < 8; i++) if (L[i].ph && !PIC[L[i].id + L[i].ph]) try { var v = await getJ(DB + c.b + '/p/' + L[i].id + '.json'); PIC[L[i].id + L[i].ph] = v && ((await open_(v, c.k)).imgs || [])[0] || 'x'; fillBox(); } catch (e) { PIC[L[i].id + L[i].ph] = 'x'; }
  }
  function fillSaved(p) { return fillNow(planOf(p), p.name || p.sku, { cost: p.cost, pack: p.pack }, p.id).then(function () { if (!FB && FR && !FR.res) { FR = { ask: 1 }; fillBox(); } }); }
  function srcs() { return FP.filter(function (p) { return Object.keys(formOf(p)).length >= 12; }).sort(function (a, b) { return (b.live ? 1 : 0) - (a.live ? 1 : 0); }); }
  function news() { return FP.filter(function (p) { return !p.live && p.status !== 'submitted' && p.price && p.calcId; }); }
  function fillBox() {
    var w = $('w'), on = setup() && onForm(), sig = JSON.stringify([on, FR, FB, FS, FP ? FP.length : 0, Object.keys(PIC).length]); if (w.getAttribute('data-s') === sig) return; w.setAttribute('data-s', sig); if (!on) { w.innerHTML = ''; return; }
    var B = function (id, t, y) { return '<button id="' + id + '" style="width:100%;margin:6px 0' + (y ? ';background:#fff;color:#111;border:1px solid #999' : '') + '">' + t + '</button>'; }, h = '';
    if (FB) h = '<p><b>✍️ Filling ' + (FR ? FR.n + ' of ' + (FR.of || ORDER.length) + '</b><br>' + esc(FR.now || '') : '</b>') + '<br>Please do not touch the page.</p>' + B('fx', 'Stop', 1);
    else if (!FR) h = B('fo', '✍️ Fill from my product');
    else if (FR.load) h = '<p>Reading your products…</p>';
    else if (FR.err) h = '<p>⚠️ ' + esc(FR.err) + '</p>' + B('fo', 'Try again');
    else if (FR.ask) { var R = readyList();
      h = (R.length ? '<p><b>Which product is this form for?</b></p>' + R.map(function (p) { var pl = planOf(p), n = Object.keys(pl.ask).length, im = PIC[p.id + p.ph];
        return '<div class="rp" data-id="' + esc(p.id) + '" role="button" tabindex="0" style="display:flex;gap:8px;align-items:center;border:1px solid #ccc;border-radius:12px;padding:8px;margin:6px 0;cursor:pointer">' + (im && im !== 'x' ? '<img src="' + esc(im) + '" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px;flex:none">' : '') + '<span style="min-width:0"><b>' + esc(p.name || p.sku) + '</b><br><small>' + esc(p.sku || '') + ' · ₹' + esc(p.price || '?') + (p.cat ? '<br>' + esc(p.cat) : '') + '<br>' + (n ? '🟠 ' + n + (n === 1 ? ' box' : ' boxes') + ' empty in the app' : '✅ Ready') + '</small></span></div>'; }).join('') : '<p>No product is saved for the watcher yet. In My Business tap the <b>Watcher</b> chip of a product, check the boxes and tap Save.</p>') +
        B('fo', 'Read the app again', 1) + B('fold', 'Copy from an old product', 1) + B('fc', 'Close', 1); }
    else if (FR.old) { var A = srcs(), N = news(); if (!A[FS.a]) FS.a = 0;
      h = !A.length ? '<p>No product with a filled Meesho form is in the app yet.</p>' + B('fc', 'Close', 1) : '<p><b>Copy the details from</b><select id="fa">' + A.map(function (p, i) { return '<option value="' + i + '"' + (i === FS.a ? ' selected' : '') + '>' + esc(p.name + (p.sku ? ' · ' + p.sku : '')) + '</option>'; }).join('') + '</select></p><p><b>Pieces in the new pack</b><select id="fn">' + [1, 2, 3, 4, 5, 6, 10, 12].map(function (i) { return '<option' + (i === FS.n ? ' selected' : '') + '>' + i + '</option>'; }).join('') + '</select></p><p><b>New price from</b><select id="ft"><option value="">I will type the price</option>' + N.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === FS.t ? ' selected' : '') + '>' + esc(p.name + ' · ₹' + p.price) + '</option>'; }).join('') + '</select>' + (N.length ? '' : '<small>No new price yet: save the pack in the calculator and approve it.</small>') + '</p>' + B('fg', 'Fill now') + B('fc', 'Cancel', 1); }
    else if (FR.res) { var q = FR.res, row = function (a, t) { return '<div class="l j" data-k="' + a[0] + '" style="display:block"><b>' + F[a[0]] + '</b><br><small>' + t + '</small></div>'; };
      h = '<p><b>' + (FR.stop ? '⏹ Stopped. ' : '') + '🟢 Filled ' + q.ok.length + '</b></p>' + (q.ask.length ? '<p><b>🟠 You fill ' + q.ask.length + ':</b></p>' + q.ask.map(function (a) { return row(a, esc(a[1])); }).join('') : '') +
        (q.kept.length ? '<p><b>🔵 Different from the app, left as it is:</b></p>' + q.kept.map(function (a, i) { return row(a, 'Here: ' + esc(a[1]) + '<br>App: ' + esc(a[2].slice(0, 60))) + '<button class="us" data-i="' + i + '" style="margin:4px 0">Use the app\'s</button>'; }).join('') : '') +
        (q.gone.length ? (q.gone.indexOf('price') >= 0 ? '<p>⚠️ The price boxes are not on the page yet. Choose the <b>Size</b>, then tap Fill the rest.</p>' : '<p><small>Not on this Meesho form: ' + esc(q.gone.map(function (k) { return F[k]; }).join(', ')) + '</small></p>') : '') +
        '<p>Add the photo and check every box. You can change any box here, the app gets it too. Then submit it yourself.</p>' + B(q.id ? 'fr' : 'fo', q.id ? 'Fill the rest' : 'Fill again', 1) + B('fc', 'Close', 1); }
    w.innerHTML = h; var on_ = function (i, f, ev) { if ($(i)) $(i)[ev || 'onclick'] = f; };
    on_('fo', function () { fillOpen(); }); on_('fr', function () { fillOpen(FR.res.id); }); on_('fold', function () { FR = { old: 1 }; fillBox(); }); on_('fc', function () { FR = null; fillBox(); }); on_('fx', function () { STOP = true; });
    on_('fa', function () { FS.a = +this.value; }, 'onchange'); on_('fn', function () { FS.n = +this.value; }, 'onchange'); on_('ft', function () { FS.t = this.value; var t = FP.filter(function (p) { return p.id === FS.t; })[0]; if (t && t.calcQ) { FS.n = t.calcQ; } fillBox(); }, 'onchange');
    on_('fg', function () { var t = FP.filter(function (p) { return p.id === FS.t; })[0] || null, n = FS.n; if (t && t.calcQ && t.calcQ !== n) return popup('This price is for a pack of ' + t.calcQ + '. Choose the same number of pieces.', 1); var src = srcs()[FS.a]; fillNow(plan(src, n, t, FP), src.name || src.sku, t || (has(src.cost) ? { cost: src.cost / packIn(formOf(src)) * n, pack: src.pack } : null)); });
    Array.prototype.forEach.call(w.querySelectorAll('.rp'), function (l) { l.onclick = function () { var p = FP.filter(function (x) { return x.id === l.getAttribute('data-id'); })[0]; if (p) fillSaved(p); }; });
    Array.prototype.forEach.call(w.querySelectorAll('.us'), function (l) { l.onclick = function () { useApp(+l.getAttribute('data-i')); }; });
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
  sr.innerHTML = '<style>#p{position:fixed;z-index:2147483647;width:290px;background:#fff;color:#111;border:1px solid #ccc;border-radius:14px;box-shadow:0 8px 28px #0004;font:13px system-ui,sans-serif;overflow:hidden}#h{background:#0E0F12;color:#fff;padding:9px 12px;cursor:move;display:flex;justify-content:space-between;user-select:none}#x{cursor:pointer;padding:0 6px}#c{padding:8px 12px;max-height:55vh;overflow:auto}.l{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid #eee;cursor:pointer}.l span:last-child{color:#555;max-width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}input,textarea,select{width:100%;box-sizing:border-box;margin:4px 0;padding:6px}button{background:#0E0F12;color:#fff;border:0;border-radius:99px;padding:7px 14px;cursor:pointer}#m{position:fixed;z-index:2147483647;left:50%;top:40%;transform:translate(-50%,-50%);width:340px;background:#fff;color:#111;border-radius:16px;box-shadow:0 12px 60px #0007;padding:18px;font:14px system-ui,sans-serif;display:none;text-align:center}</style><div id="p"><div id="h"><b>My Business v' + VER + '</b><span id="x">—</span></div><div id="c"><div id="u"></div><div id="w"></div><div id="s"></div><div id="f"></div></div></div><div id="m"><p id="mt"></p><button id="ok">OK</button></div>';
  var $ = function (i) { return sr.getElementById(i); };
  function place() { var p = $('p'); p.style.right = pos.r + 'px'; p.style.bottom = pos.b + 'px'; p.style.width = min ? '190px' : '290px'; $('c').style.display = min ? 'none' : ''; }
  function popup(t, bad) { $('mt').textContent = (bad ? '⚠️ ' : '✅ ') + t; $('m').style.display = 'block'; }
  var NEWV = '';
  function show() {
    fillBox(); $('u').innerHTML = NEWV ? (function () { try { if (sessionStorage.getItem('mbwR') !== NEWV) return true; return !!new Function('return 1')(); } catch (e) { return false; } })() ? '<a href="' + esc(location.href) + '" id="nv" style="display:block;background:#B54708;color:#fff;border-radius:10px;padding:9px 12px;margin-bottom:8px;font-weight:700;text-decoration:none">🔄 New watcher v' + esc(NEWV) + ' is ready. Tap to refresh this page.</a>' : '<a href="' + APP + 'business-watch.user.js?v=' + esc(NEWV) + '" target="_blank" style="display:block;background:#B42318;color:#fff;border-radius:10px;padding:9px 12px;margin-bottom:8px;font-weight:700;text-decoration:none">Old watcher. Tap here to install v' + esc(NEWV) + ', then refresh this page.</a>' : ''; if ($('nv')) $('nv').onclick = function (e) { e.preventDefault(); try { sessionStorage.setItem('mbwR', NEWV); } catch (x) {} location.reload(); };
    var s = $('s'); if (!setup()) { if (!$('code')) { s.innerHTML = '<p>Paste the setup code from the app (Settings → Laptop watcher).</p><input id="code" type="password"><button id="go">Connect</button>'; $('go').onclick = function () { GM_setValue('setup', $('code').value.trim()); if (!setup()) { GM_setValue('setup', ''); $('code').value = ''; $('code').placeholder = 'That code is not right'; return; } s.innerHTML = ''; show(); }; } return; }
    var html = '', g = E ? E.form : {};
    var onList = odNote || listNote || prNote;
    html += '<p><b>' + (odNote ? 'My orders' : prNote ? 'My prices' : listNote ? 'My catalogs' : onForm() ? 'Watching' : /Front Image/.test(document.body.innerText) ? 'Copying pictures' : 'Open a catalog form') + '</b>' + (E && !onList ? ' · ' + (E.st === 'submitted' ? '⏳ Submitted' : '📝 Draft') + '<br>' + (dirty ? '⏳ saving' : '✅ saved ' + new Date(GM_getValue('savedAt', E.at)).toLocaleTimeString()) : '') + '</p>' + (onList ? '<p><b>' + esc(onList).split(' | ').join('<br>') + '</b></p>' : '') + (note ? '<p>' + esc(note) + '</p>' : '');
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
  setInterval(function () { try { scan(); } catch (e) { note = '⚠️ ' + e.message; lg('❌ ' + e.message); show(); } send(); sendQc(); sendPrices(); sendOrders(); sendLog(); }, 1200);
  /* a newer watcher is out: a button that installs it (Tampermonkey also updates by itself, but often a day later) */
  function newer() { GM_xmlhttpRequest({ method: 'GET', url: APP + 'business-watch.json?t=' + now(), onload: function (r) { try { var v = JSON.parse(r.responseText).ver; if (v && v !== VER) { NEWV = v; show(); } } catch (e) {} } }); }
  newer(); setInterval(newer, 600000);
  }
})();
