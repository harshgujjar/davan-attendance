/* 🔍 My Money Advisor - the rules (money.html v1.57+). ONE file used by the app AND by the 5-year back-test
   (davan-scraper tools/advisor_bt.js), so what was tested is exactly what the app shows.
   Standard published formulas only (as in TA-Lib / pandas-ta): SMA, EMA, Wilder RSI / ATR / ADX, MACD 12-26-9.
   Score 0-100 from fixed rules (no AI). Company numbers (Screener.in) are a safety check on top: they can only hold a 🟢 back.
   Limits (numbers, words for the cut-offs) can be changed from data: money-advisor.json "cfg" (ADV.cfg is merged with it). */
(function (G) {
  var ADV = {};
  ADV.ver = 3; /* v2 = score from trend + momentum (back-test 08-Dec-2026); v3 = no fixed target: stop or 6 months (25-Dec-2026) */
  ADV.cfg = { buy: { g: 80, y: 85, r: 95 }, avoid: 50, keep: 40, atrStop: 4, stopMin: 6, stopMax: 20, rr: 2, hold: 126, costPct: 0.65, sellTgt: 0 /* 1 = sell at the target again */, judgeN: 30 /* finished picks before My record is judged */,
    w: { t200: 10, t50x: 10, t50: 5, t200r: 5, adx: 10, rs12: 15, rs6: 15, rs3: 10, hl: 10, vol: 10 } };

  function sma(a, p) { var o = new Array(a.length), s = 0; for (var i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; o[i] = i >= p - 1 ? s / p : null; } return o; }
  function ema(a, p) { var o = new Array(a.length), k = 2 / (p + 1), e = null; for (var i = 0; i < a.length; i++) { if (a[i] == null) { o[i] = null; continue; } e = e == null ? a[i] : a[i] * k + e * (1 - k); o[i] = e; } return o; }
  function wilder(a, p) { var o = new Array(a.length), s = 0, v = null; for (var i = 0; i < a.length; i++) { if (i < p) { s += a[i]; o[i] = null; if (i === p - 1) { v = s / p; o[i] = v; } } else { v = (v * (p - 1) + a[i]) / p; o[i] = v; } } return o; }

  /* Indian shares only: a price that OPENS more than 35% below the last close and stays there is a split / bonus / demerger the price source did
     not correct (the exchange does not let a share open that low by itself) - older prices are scaled so it is not read as a crash.
     Real crashes fall during the day (Yes Bank 06-Mar-2020) and are kept. */
  ADV.clean = function (b) {
    if (!b || !b.o || !b.c) return b; var f = 1, any = 0, n = b.c.length, x = null;
    for (var i = n - 1; i >= 0; i--) {
      if (f !== 1) { if (!x) { x = { d: b.d, v: b.v }; ['o', 'h', 'l', 'c'].forEach(function (k) { x[k] = b[k].slice(); }); }
        ['o', 'h', 'l', 'c'].forEach(function (k) { if (x[k][i] != null) x[k][i] = x[k][i] * f; }); }
      if (i && b.o[i] > 0 && b.c[i - 1] > 0 && b.o[i] / b.c[i - 1] < 0.65 && Math.abs(b.c[i] / b.o[i] - 1) < 0.15) { f *= b.o[i] / b.c[i - 1]; any = Math.max(any, b.c[i - 1] / b.o[i]); }
    }
    if (!x) return b; x.adj = any; return x;
  };
  /* all indicator lines for one share: bars = { d, o, h, l, c, v } (oldest first) */
  ADV.series = function (b) {
    var n = b.c.length, c = b.c, h = b.h.map(function (x, i) { return x == null ? c[i] : x; }), l = b.l.map(function (x, i) { return x == null ? c[i] : x; }), v = b.v || [];
    var tr = [], up = [], dn = [], pdm = [], mdm = [];
    for (var i = 0; i < n; i++) {
      var pc = i ? c[i - 1] : c[i];
      tr.push(Math.max(h[i] - l[i], Math.abs(h[i] - pc), Math.abs(l[i] - pc)));
      var ch = i ? c[i] - c[i - 1] : 0; up.push(ch > 0 ? ch : 0); dn.push(ch < 0 ? -ch : 0);
      var um = i ? h[i] - h[i - 1] : 0, dm = i ? l[i - 1] - l[i] : 0;
      pdm.push(um > dm && um > 0 ? um : 0); mdm.push(dm > um && dm > 0 ? dm : 0);
    }
    var au = wilder(up, 14), ad = wilder(dn, 14), atr = wilder(tr, 14), sp = wilder(pdm, 14), sm = wilder(mdm, 14);
    var rsi = au.map(function (x, i) { return x == null ? null : ad[i] === 0 ? 100 : 100 - 100 / (1 + x / ad[i]); });
    var pdi = sp.map(function (x, i) { return x == null || !atr[i] ? null : 100 * x / atr[i]; }), mdi = sm.map(function (x, i) { return x == null || !atr[i] ? null : 100 * x / atr[i]; });
    var dx = pdi.map(function (x, i) { return x == null ? 0 : (x + mdi[i]) ? 100 * Math.abs(x - mdi[i]) / (x + mdi[i]) : 0; }), adxR = wilder(dx.slice(14), 14), adx = new Array(14).fill(null).concat(adxR);
    var e12 = ema(c, 12), e26 = ema(c, 26), macd = c.map(function (x, i) { return i >= 25 ? e12[i] - e26[i] : null; }), sig = ema(macd, 9);
    var vu = [], vd = [];
    for (i = 0; i < n; i++) { vu.push(up[i] > 0 ? (v[i] || 0) : 0); vd.push(dn[i] > 0 ? (v[i] || 0) : 0); }
    return { n: n, d: b.d, o: b.o, h: h, l: l, c: c, v: v, s20: sma(c, 20), s50: sma(c, 50), s200: sma(c, 200), rsi: rsi, atr: atr, adx: adx, pdi: pdi, mdi: mdi, macd: macd, sig: sig, vu: sma(vu, 50), vd: sma(vd, 50) };
  };
  function maxOf(a, i0, i1) { var m = -Infinity; for (var i = Math.max(0, i0); i <= i1; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a, i0, i1) { var m = Infinity; for (var i = Math.max(0, i0); i <= i1; i++) if (a[i] < m) m = a[i]; return m; }
  function worstFall(c, i0, i1) { var pk = -Infinity, w = 0; for (var i = Math.max(0, i0); i <= i1; i++) { if (c[i] > pk) pk = c[i]; var f = (pk - c[i]) / pk; if (f > w) w = f; } return w * 100; }
  ADV.rs = function (x) { var v = ADV.round(x); return v == null ? '—' : '₹' + v.toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  ADV.round = function (x) { return x == null ? null : x >= 1000 ? Math.round(x) : x >= 100 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100; };

  /* the price check on day i. ix = the market index series (ADV.series) + ixPos = { date: position } for "beats the market" */
  ADV.tech = function (S, i, ix, ixPos) {
    if (i == null) i = S.n - 1;
    if (i < 210 || S.s200[i] == null || S.atr[i] == null) return { score: null, short: true, n: S.n };
    var c = S.c[i], s50 = S.s50[i], s200 = S.s200[i], rsi = S.rsi[i], atr = S.atr[i], P = [], sc = 0, W = ADV.cfg.w;
    /* pts = points won (of max); max 0 = shown for information only (tested: it did not help pick winners) */
    function add(k, pts, max, txt, good) { sc += pts; P.push({ k: k, p: pts, m: max, ok: max ? (pts >= max * 0.99 ? 1 : pts > 0 ? 0 : -1) : good, t: txt }); }
    /* trend 40 */
    add('t200', c > s200 ? W.t200 : 0, W.t200, c > s200 ? 'Above its 200-day average (long trend up)' : 'Below its 200-day average (long trend down)');
    add('t50x', s50 > s200 ? W.t50x : 0, W.t50x, s50 > s200 ? '50-day average above 200-day (healthy)' : '50-day average below 200-day (weak)');
    add('t50', c > s50 ? W.t50 : 0, W.t50, c > s50 ? 'Above its 50-day average' : 'Below its 50-day average (short trend down)');
    var rise = S.s200[i - 20] != null && s200 > S.s200[i - 20];
    add('t200r', rise ? W.t200r : 0, W.t200r, rise ? '200-day average is rising' : '200-day average is falling');
    var adx = S.adx[i], adxOk = adx != null && adx > 20 && S.pdi[i] > S.mdi[i];
    add('adx', adxOk ? W.adx : 0, W.adx, adxOk ? 'Buyers in control (ADX ' + Math.round(adx) + ')' : (adx != null && S.mdi[i] > S.pdi[i] && adx > 20 ? 'Sellers in control (ADX ' + Math.round(adx) + ')' : 'No clear direction (ADX ' + Math.round(adx || 0) + ')'));
    /* momentum 40: beats the market over 12 / 6 / 3 months */
    var r3 = (c / S.c[i - 63] - 1) * 100, r6 = (c / S.c[i - 126] - 1) * 100, r12 = i >= 250 ? (c / S.c[i - 250] - 1) * 100 : null, x3 = null, x6 = null, x12 = null;
    if (ix && ixPos) { var j = ixPos[S.d[i]]; if (j == null) { for (var k = 1; k < 6 && j == null; k++) j = ixPos[S.d[i - k]]; } if (j != null && j >= 126) { x3 = (ix.c[j] / ix.c[j - 63] - 1) * 100; x6 = (ix.c[j] / ix.c[j - 126] - 1) * 100; if (j >= 250) x12 = (ix.c[j] / ix.c[j - 250] - 1) * 100; } }
    var b6 = x6 == null ? r6 > 0 : r6 > x6, b3 = x3 == null ? r3 > 0 : r3 > x3, b12 = r12 == null ? b6 : x12 == null ? r12 > 0 : r12 > x12;
    var mk = function (r, x, lab) { return (r >= 0 ? 'Up ' : 'Down ') + Math.abs(r).toFixed(0) + '% in ' + lab + (x != null ? (r > x ? ', better than the market (' : ', worse than the market (') + (x >= 0 ? '+' : '') + x.toFixed(0) + '%)' : ''); };
    add('rs12', b12 ? W.rs12 : 0, W.rs12, r12 == null ? 'Less than a year of prices' : mk(r12, x12, '12 months'));
    add('rs6', b6 ? W.rs6 : 0, W.rs6, mk(r6, x6, '6 months'));
    add('rs3', b3 ? W.rs3 : 0, W.rs3, mk(r3, x3, '3 months'));
    /* buyers 20 */
    var lowNow = minOf(S.l, i - 19, i), lowBefore = minOf(S.l, i - 59, i - 20), hl = lowNow > lowBefore;
    add('hl', hl ? W.hl : 0, W.hl, hl ? 'Making higher lows' : 'Made a lower low recently');
    var vr = S.vd[i] ? S.vu[i] / S.vd[i] : null;
    add('vol', vr == null ? W.vol / 2 : vr > 1.1 ? W.vol : vr > 0.9 ? W.vol / 2 : 0, W.vol, vr == null ? 'No volume data' : vr > 1.1 ? 'More buying than selling volume' : vr > 0.9 ? 'Buying and selling volume even' : 'More selling than buying volume');
    /* information only */
    var h52 = maxOf(S.c, i - 251, i), l52 = minOf(S.c, i - 251, i), off = (h52 - c) / h52 * 100, ap = atr / c * 100, dd = worstFall(S.c, i - 251, i);
    add('rsi', 0, 0, 'RSI ' + Math.round(rsi) + (rsi > 80 ? ': very hot, may pause or dip' : rsi > 70 ? ': strong, getting hot' : rsi >= 50 ? ': steady strength' : rsi >= 40 ? ': soft' : rsi >= 30 ? ': weak' : ': very weak / oversold'), rsi > 80 || rsi < 40 ? -1 : rsi >= 50 ? 1 : 0);
    add('h52', 0, 0, off < 0.5 ? 'At its 52-week high' : Math.round(off) + '% below its 52-week high (' + ADV.round(h52) + ')', off <= 10 ? 1 : off <= 25 ? 0 : -1);
    add('atr', 0, 0, 'Moves about ' + ap.toFixed(1) + '% a day' + (ap < 2 ? ' (calm)' : ap < 4 ? '' : ' (very jumpy)'), ap < 4 ? 1 : 0);
    add('dd', 0, 0, 'Worst fall in the last year: −' + dd.toFixed(0) + '%', dd < 30 ? 1 : dd < 45 ? 0 : -1);
    /* plan: stop, target, buy range */
    var cf = ADV.cfg, sd = Math.min(Math.max(cf.atrStop * atr, c * cf.stopMin / 100), c * cf.stopMax / 100), stop = c - sd, tgt = c + cf.rr * sd;
    var trend = c > s200 && s50 > s200 ? 'up' : c < s200 && s50 < s200 ? 'down' : 'side';
    return { score: sc, parts: P, i: i, d: S.d[i], c: c, s20: S.s20[i], s50: s50, s200: s200, rsi: rsi, atr: atr, atrPct: ap, h52: h52, l52: l52, off52: off, dd: dd, r3: r3, r6: r6, r12: r12, x3: x3, x6: x6, x12: x12,
      stop: stop, stopPct: sd / c * 100, tgt: tgt, tgtPct: cf.rr * sd / c * 100, lo: c - 0.5 * atr, hi: c + 0.25 * atr, trend: trend, hi20: maxOf(S.h, i - 19, i), dip: Math.max(s50, c - 1.5 * atr) };
  };

  /* market mood from the index: 🟢 strong / 🟡 cautious / 🔴 weak (+ VIX when given) */
  ADV.mood = function (ix, vix) {
    var i = ix.n - 1, c = ix.c[i], s50 = ix.s50[i], s200 = ix.s200[i];
    if (s200 == null) return { m: 'y', t: 'not enough history' };
    var m = c > s200 && s50 > s200 ? 'g' : c < s200 && s50 < s200 ? 'r' : 'y', bits = [];
    bits.push(c > s200 ? 'above its 200-day average' : 'below its 200-day average');
    bits.push(c > s50 ? 'above 50-day' : 'below 50-day');
    var v = vix && vix.c.length ? vix.c[vix.c.length - 1] : null;
    if (v != null) { bits.push('fear index ' + v.toFixed(1) + (v > 25 ? ' (high)' : v > 18 ? ' (a bit high)' : ' (calm)')); if (v > 25 && m === 'g') m = 'y'; }
    return { m: m, c: c, s50: s50, s200: s200, vix: v, t: bits.join(' · '), r6: ix.n > 126 ? (c / ix.c[i - 126] - 1) * 100 : null };
  };
  ADV.moodAt = function (ix, j) { if (j == null || ix.s200[j] == null) return 'y'; var c = ix.c[j]; return c > ix.s200[j] && ix.s50[j] > ix.s200[j] ? 'g' : c < ix.s200[j] && ix.s50[j] < ix.s200[j] ? 'r' : 'y'; };
  ADV.thr = function (m) { var b = ADV.cfg.buy; return m === 'r' ? b.r : m === 'y' ? b.y : b.g; };

  /* company numbers (worker f= / Screener.in) -> 3 answers: business good & growing? safe? price fair? */
  ADV.fund = function (f) {
    if (!f || f._err || !f.mcap) return null;
    var Q = [], g = f.salesG || {}, pg = f.profitG || {}, qp = f.qProfit || [], loss = qp.filter(function (x) { return x < 0; }).length;
    function q(k, s, t) { Q.push({ k: k, s: s, t: t }); }
    var s3 = g['3y'], p3 = pg['3y'], pt = pg.ttm, roe = f.roe, a1 = [], s1 = 1;
    if (s3 != null) a1.push('sales ' + (s3 >= 0 ? '+' : '') + s3 + '% a year (3 yrs)'); if (p3 != null) a1.push('profit ' + (p3 >= 0 ? '+' : '') + p3 + '% a year'); if (pt != null) a1.push('last 12 months profit ' + (pt >= 0 ? '+' : '') + pt + '%');
    if (roe != null) a1.push('ROE ' + roe + '%');
    if ((p3 != null && p3 < 0) || (pt != null && pt < -20) || (roe != null && roe < 8)) s1 = -1; else if ((s3 != null && s3 < 8) || (p3 != null && p3 < 10) || (pt != null && pt < 0) || (roe != null && roe < 12)) s1 = 0;
    q('grow', s1, (s1 > 0 ? 'Business growing well' : s1 < 0 ? (roe != null && roe < 8 ? 'Profit weak' : 'Profit falling') : 'Growth is slow or mixed') + (a1.length ? ': ' + a1.join(', ') : ''));
    var s2 = 1, a2 = [];
    if (!f.fin && f.de != null) { a2.push(f.de < 0.05 ? 'almost no debt' : 'debt ' + f.de + '× of own money'); if (f.de > 1) s2 = -1; else if (f.de > 0.5) s2 = 0; }
    if (f.fin) a2.push('bank / finance company (debt is normal)');
    if (qp.length) { a2.push(loss ? loss + ' loss quarter' + (loss > 1 ? 's' : '') + ' in the last ' + qp.length : 'profit every quarter (last ' + qp.length + ')'); if (loss >= 2) s2 = -1; else if (loss === 1 && s2 > 0) s2 = 0; }
    if (f.promChg != null && f.promChg <= -5 && f.prom > 0) { a2.push('promoters sold ' + Math.abs(f.promChg) + '% in a year'); if (s2 > 0) s2 = 0; }
    var oi = (f.cons || []).filter(function (x) { return /other income/i.test(x); })[0];
    if (oi) { a2.push('profit includes one-off other income'); if (s2 > 0) s2 = 0; }
    q('safe', s2, (s2 > 0 ? 'Safe' : s2 < 0 ? 'Risky' : 'Some risk') + (a2.length ? ': ' + a2.join(', ') : ''));
    var pe = f.pe, mp = f.medPE, s3q, t3;
    if (pe == null || pe <= 0) { s3q = -1; t3 = 'No P/E - the company made a loss'; }
    else if (mp) { var r = pe / mp; s3q = r <= 1.1 ? 1 : r <= 1.5 ? 0 : -1; t3 = (s3q > 0 ? 'Price fair' : s3q < 0 ? 'Price costly' : 'Price a bit costly') + ': P/E ' + pe + ' vs its usual ' + mp + ' (5-year middle)'; if (pe > 80 && s3q > -1) { s3q = -1; t3 = 'Price costly: P/E ' + pe + ' is very high (its usual ' + mp + ')'; } }
    else { s3q = pe <= 25 ? 1 : pe <= 45 ? 0 : -1; t3 = (s3q > 0 ? 'Price fair' : s3q < 0 ? 'Price costly' : 'Price a bit costly') + ': P/E ' + pe; }
    q('fair', s3q, t3);
    return { q: Q, bad: Q.filter(function (x) { return x.s < 0; }).length, good: Q.filter(function (x) { return x.s > 0; }).length };
  };

  /* how a 🟢 share is sold (v3: the 5-year test did better without a fixed target) */
  ADV.sellTxt = function (T) { return ADV.cfg.sellTgt ? ' · target ' + ADV.rs(T.tgt) + ' (+' + T.tgtPct.toFixed(0) + '%) in up to 6 months' : ' · no fixed target: let it rise, sell at the stop or after 6 months'; };

  /* the answer: 🟢 buy / 🟡 wait / 🔴 avoid + what to do */
  ADV.verdict = function (T, F, mood, held) {
    if (!T || T.score == null) return { v: 'na', t: 'Not enough price history yet (needs about 10 months)' };
    var m = mood || 'g', thr = ADV.thr(m), s = T.score, bad = F ? F.bad : 0, v = s >= thr && bad === 0 ? 'buy' : s < ADV.cfg.avoid || bad >= 3 ? 'avoid' : 'wait', r = ADV.round, todo, why = [];
    if (s >= thr && bad) why.push('price looks good, but the company check has a ❌');
    if (s >= ADV.cfg.buy.g && s < thr) why.push('score is good, but the market is ' + (m === 'r' ? 'weak' : 'cautious') + ', so it needs ' + thr);
    if (v === 'buy') todo = (held ? 'Can add · b' : 'B') + 'uy ' + ADV.rs(T.lo) + ' – ' + ADV.rs(T.hi) + ' · stop ' + ADV.rs(T.stop) + ' (−' + T.stopPct.toFixed(0) + '%)' + ADV.sellTxt(T);
    else if (v === 'wait') {
      /* gap 1 (08-Dec-2026): always a price or an event to watch, never a bare score */
      var w = [], trig;
      if (T.c < T.s200) { trig = T.s200; w.push('it closes above ' + ADV.rs(T.s200) + ' (200-day, the long trend turning up)'); }
      else if (T.c < T.s50) { trig = T.s50; w.push('it closes above ' + ADV.rs(T.s50) + ' (50-day)'); }
      else if (T.rsi > 75) { trig = T.dip; w.push('a dip to about ' + ADV.rs(T.dip) + ' (it is too hot now)'); }
      else if (T.c < T.hi20 * 0.99) { trig = T.hi20; w.push('it closes above its recent high ' + ADV.rs(T.hi20) + ' (buyers back), or buy a dip near ' + ADV.rs(T.dip) + ' (50-day / support)'); }
      else { trig = T.dip; w.push('a dip to about ' + ADV.rs(T.dip) + ' (50-day / support) - it has run up without enough strength behind it'); }
      if (F && F.q[0].s < 0) w.push('the next results show profit growth');
      todo = (held ? "Hold, don't add" : "Don't buy yet") + ' · wait till ' + w.join(' and ') + ' · stop ' + ADV.rs(T.stop);
    } else {
      trig = T.c < T.s200 ? T.s200 : T.c < T.s50 ? T.s50 : Math.max(T.hi20, T.c);
      todo = held ? "Don't add · weak now · protect it: sell if it closes below " + ADV.rs(T.stop) + (T.c < T.s200 ? ' · it turns healthy again above ' + ADV.rs(T.s200) + ' (200-day)' : '') : "Don't buy · weak now" + (T.c < T.s200 ? ' · look again when it closes above ' + ADV.rs(T.s200) + ' (200-day)' : '');
    }
    /* gap 2: a target on 🟡 / 🔴 too, clearly "if" - same formula as 🟢 (trigger price + 2 × the stop distance), the 52-week high as the first step */
    var tgtIf = null;
    if (v !== 'buy' && trig) { var sd = T.c - T.stop, b2 = trig + ADV.cfg.rr * sd, a2 = T.h52 > trig * 1.02 ? Math.min(T.h52, b2) : b2, hi2 = Math.max(T.h52 > trig * 1.02 ? T.h52 : b2, b2), one = Math.abs(hi2 - a2) / a2 < 0.03, pc = function (x) { var q = (x / T.c - 1) * 100; return (q >= 0 ? '+' : '') + q.toFixed(0) + '%'; };
      tgtIf = { at: trig, lo: a2, hi: hi2, t: 'If it recovers (' + (trig > T.c * 1.005 ? 'closes above ' + ADV.rs(trig) : trig < T.c * 0.995 ? 'after a dip to ' + ADV.rs(trig) : 'from here') + '): ' + (one ? ADV.rs(b2) : ADV.rs(a2) + ' – ' + ADV.rs(hi2)) + ' in about 6 months (' + (one ? pc(b2) : pc(a2) + ' to ' + pc(hi2)) + ' from now) - only if that happens' }; }
    return { v: v, s: s, thr: thr, todo: todo, why: why, tgtIf: tgtIf };
  };
  /* ---------- 📩 friend's tips (Stocks1 "CASE STUDY", pasted / shared from WhatsApp) - v1.58 ---------- */
  var TIPF = [['no', /^case\s*study\b/i], ['ipe', /^industry\s*p\s*\/?\s*e/i], ['ind', /^(industry|sector)\b/i], ['co', /^(company|stock|name|scrip)\b/i], ['mcap', /^(market|m)\s*cap/i],
    ['px', /^(trading|cmp|current\s*(market\s*)?price|ltp)\b/i], ['life', /^(life\s*time|all\s*time)\s*high/i], ['yhl', /^(year|yearly|52\s*w(ee)?k|1\s*y(ea)?r)\s*(high|h\b)/i], ['de', /^(debt\s*(2|to|\/)?\s*equity|d\s*\/\s*e\b)/i],
    ['bv', /^book\s*value/i], ['pledge', /^pledg(e|ed|ing)?\b/i], ['cf', /^cash\s*flow/i], ['dy', /^div(idend)?\.?\s*yield/i], ['ev', /^ev\s*\/?\s*ebitda/i], ['roce', /^roce/i], ['roe', /^roe/i], ['peg', /^peg/i],
    ['pe', /^(stock\s*)?p\s*\/?\s*e\b(?!g)/i], ['sg', /^sales\s*growth|^revenue\s*growth/i], ['sales', /^(sales|revenue)\b/i], ['pg', /^profit\s*growth/i], ['profit', /^(net\s*)?profit\b/i], ['res', /^reserves/i],
    ['cagr', /^cagr/i], ['cwip', /^cwip/i], ['why', /^reasons?\s*(to|for)\s*invest/i], ['risk', /^(key\s*)?risks?\b/i], ['peers', /^peers?\b/i], ['candle', /^candle/i], ['mkt', /^market\s*analysis/i],
    ['strat', /^investment\s*strategy|^allocation/i], ['method', /^method/i], ['exit', /^(exit|target)/i], ['dur', /^(duration|time\s*frame|holding\s*period|period)/i], ['view', /^(general\s*view|view|verdict)/i]];
  ADV.TIPL = { no: 'Case study', co: 'Company', ind: 'Industry', mcap: 'Market cap', px: 'Trading at', life: 'Lifetime high', yhl: 'Year high / low', de: 'Debt to equity', bv: 'Book value', pledge: 'Pledge',
    cf: 'Cash flow', dy: 'Dividend yield', ev: 'EV / EBITDA', roce: 'ROCE', roe: 'ROE', ipe: 'Industry P/E', peg: 'PEG', pe: 'P/E', sg: 'Sales growth', sales: 'Sales', pg: 'Profit growth', profit: 'Profit',
    res: 'Reserves', cagr: 'CAGR', cwip: 'CWIP', why: 'Reasons to invest', risk: 'Key risks', peers: 'Peers', candle: 'Candlestick pattern', mkt: 'Market analysis', strat: 'Investment strategy',
    method: 'Method', exit: 'Exit (target)', dur: 'Duration', view: 'General view' };
  var LONG = { why: 1, risk: 1, peers: 1, candle: 1, mkt: 1, strat: 1, method: 1, view: 1 };
  ADV.num = function (v) { if (v == null) return null; var s = String(v).replace(/,/g, ''), m = s.match(/-?\d+(\.\d+)?/); if (!m) return null; var n = +m[0]; if (/\d\s*(l|lakh|lac)\s*(cr|crore)/i.test(s)) n *= 1e5; else if (/\d\s*(k)\s*(cr|crore)/i.test(s)) n *= 1e3; return n; };
  ADV.fd = function (d) { var m = String(d).match(/(\d{4})-(\d\d)-(\d\d)/); return m ? (+m[3]) + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+m[2] - 1] + ' ' + m[1] : String(d); };
  ADV.nums = function (v) { return (String(v || '').replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number); };
  ADV.tipParse = function (raw) {
    var f = {}, cur = null;
    String(raw || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var l = line.replace(/[*_~`]/g, '').replace(/^[\s•\-–—>•▪️◾️🔹🔸👉✅☑️✔️📌⭐️➡️‍️\d.)]*(?=[A-Za-z])/u, '').trim();
      if (!l) return;
      var hit = null, listed = /^[\s*_]*\d{1,2}[.)]\s/.test(line);
      for (var i = 0; i < TIPF.length && !hit && !(listed && cur && LONG[cur]); i++) { var m = l.match(TIPF[i][1]); if (m) hit = [TIPF[i][0], m[0]]; }
      if (hit && hit[0] === 'pe' && !/^(stock\s*)?p\s*\/?\s*e\s*(ratio)?\s*[:\-–=@]?\s*[-\d₹(]/i.test(l)) hit = null;   /* "PE" must be a field with a number, not a word in a sentence */
      if (hit && cur && LONG[cur] && !/[:\-–=@]/.test(l.slice(hit[1].length, hit[1].length + 25)) && l.length > hit[1].length + 30) hit = null;   /* a sentence inside reasons / risks */
      if (hit) {
        var v = l.slice(hit[1].length).replace(/^[^:\-–=@\w₹(]*?(ratio|of portfolio|\(.*?\))?\s*/i, '').replace(/^[\s:\-–=@]+/, '').trim();
        if (hit[0] === 'yhl') v = v.replace(/^\s*\/?\s*low\s*[:\-–=@]*\s*/i, '');
        if (hit[0] === 'no') v = v.replace(/^(no\.?|number|#)\s*[:\-–=]*\s*/i, '');
        (f[hit[0]] = f[hit[0]] || []).push(v); cur = hit[0];
      } else if (cur && LONG[cur]) { var a = f[cur]; a[a.length - 1] = (a[a.length - 1] ? a[a.length - 1] + '\n' : '') + l; }
      else if (cur) { var b = f[cur]; if (!b[b.length - 1]) b[b.length - 1] = l; }
    });
    var g = function (k) { return f[k] ? f[k][0] : ''; }, ex = ADV.nums(g('exit')), du = String(g('dur')), dn = ADV.nums(du), mo = dn.length ? Math.max.apply(null, dn) * (/year|yr/i.test(du) ? 12 : /week/i.test(du) ? 0.25 : /day/i.test(du) ? 1 / 30 : 1) : 12;
    return { f: f, raw: String(raw || '').slice(0, 8000), no: (g('no').match(/\d+/) || [''])[0], co: g('co').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s*(ltd\.?|limited)\s*$/i, '').trim(), px: ADV.num(g('px')), tgt: ex.length ? ex[0] : null, tgt2: ex.length > 1 ? ex[1] : null,
      months: Math.max(1, Math.min(60, Math.round(mo) || 12)), view: g('view').split('\n')[0].trim(), n: Object.keys(f).length };
  };
  /* check every number the tip wrote against Screener.in + the price history. ctx = { S (ADV.series), f (company numbers), d (tip date) } */
  ADV.tipCheck = function (T, ctx) {
    var f = ctx.f || {}, S = ctx.S, rows = [], miss = [], F = T.f, g = function (k) { return F[k] ? F[k][0] : null; }, r = ADV.round;
    var i = null; if (S) for (var k = 0; k < S.n; k++) if (S.d[k] <= ctx.d) i = k;
    var pxD = i != null ? S.c[i] : null, pxNow = S ? S.c[S.n - 1] : f.p, kk = pxD && pxNow ? pxD / pxNow : 1;
    var near = function (a, b, pct, abs) { return a != null && b != null && (Math.abs(a - b) <= (abs || 0) || Math.abs(a - b) <= Math.abs(b) * pct / 100); };
    function row(key, real, ok, note) { if (g(key) == null) return; rows.push({ k: key, l: ADV.TIPL[key], tip: String(g(key)).split('\n')[0].slice(0, 60), real: real, s: ok == null ? 0 : ok ? 1 : -1, n: note || '' }); }
    var tp = ADV.num(g('px'));
    if (g('px') != null) { var lo = i != null ? S.l[i] : null, hi = i != null ? S.h[i] : null; row('px', pxD != null ? ADV.rs(pxD) + ' close on ' + ADV.fd(S.d[i]) : 'no price', pxD != null ? near(tp, pxD, 3) || (tp >= lo * 0.995 && tp <= hi * 1.005) : null, pxD != null && lo != null ? 'day range ' + ADV.rs(lo) + ' – ' + ADV.rs(hi) : ''); }
    if (f.mcap) row('mcap', '₹' + Math.round(f.mcap * kk).toLocaleString('en-IN') + ' Cr', near(ADV.num(g('mcap')), f.mcap * kk, 10));
    if (g('yhl') != null && i != null) { var yy = ADV.nums(g('yhl')), H = -Infinity, L = Infinity, Hc = -Infinity, Lc = Infinity; for (var q = Math.max(0, i - 251); q <= i; q++) { H = Math.max(H, S.h[q]); L = Math.min(L, S.l[q]); Hc = Math.max(Hc, S.c[q]); Lc = Math.min(Lc, S.c[q]); }
      var okH = yy[0] != null && (near(yy[0], H, 3) || near(yy[0], Hc, 3)), okL = yy[1] == null || near(yy[1], L, 3) || near(yy[1], Lc, 3); row('yhl', ADV.rs(H) + ' / ' + ADV.rs(L) + ' (closing ' + ADV.rs(Hc) + ' / ' + ADV.rs(Lc) + ')' + (S.n < 250 ? ', listed less than a year' : ''), okH && okL); }
    if (g('life') != null) row('life', 'not checked', null, 'needs more than 2 years of prices');
    if (f.de != null && !f.fin) row('de', String(f.de), near(ADV.num(g('de')), f.de, 20, 0.1));
    if (f.bv != null) { var bvp = /%/.test(g('bv') || ''); row('bv', ADV.rs(f.bv) + ' a share (price / book ' + (pxNow / f.bv).toFixed(1) + ')', bvp ? false : near(ADV.num(g('bv')), f.bv, 10), bvp ? 'written as %, but book value is ₹ per share' : ''); }
    if (f.dy != null) row('dy', f.dy + '%', near(ADV.num(g('dy')), f.dy / kk, 25, 0.3));
    if (f.roce != null) row('roce', f.roce + '%', near(ADV.num(g('roce')), f.roce, 15, 1.5));
    if (f.roe != null) row('roe', f.roe + '%', near(ADV.num(g('roe')), f.roe, 15, 1.5));
    if (f.pe != null) row('pe', String(r(f.pe * kk)) + (f.medPE ? ' (its usual ' + f.medPE + ')' : ''), near(ADV.num(g('pe')), f.pe * kk, 15));
    var iv = []; String(T.raw || '').replace(/,/g, '').replace(/industry\s*p\s*\/?\s*e\W{0,6}?(\d+(\.\d+)?)/gi, function (m0, n1) { iv.push(+n1); return m0; });
    if (!iv.length && F.ipe) iv = F.ipe.map(ADV.num).filter(function (x) { return x != null; });
    if (F.ipe) { var two = iv.some(function (x) { return Math.abs(x - iv[0]) > 0.5; }); row('ipe', two ? 'written two ways: ' + iv.join(' and ') : 'not checked', two ? false : null, two ? 'the same field has two different numbers' : 'no free source for the industry P/E'); }
    var gr = function (key, G, Y, Q) { var t = ADV.num(g(key)); if (t == null) return;
      if (Y == null && Q && Q.length >= 5 && Q[Q.length - 5] <= 0) { row(key, 'cannot compare', null, 'the same quarter a year ago was a loss, so a % rise means little'); return; } var c = [[Y, 'last quarter vs a year before'], [G && G.ttm, 'last 12 months'], [G && G['3y'], '3 years a year'], [G && G['5y'], '5 years a year']].filter(function (x) { return x[0] != null; }), m = c.filter(function (x) { return Math.abs(x[0] - t) <= 3; })[0];
      row(key, m ? m[0] + '% (' + m[1] + ')' : c.map(function (x) { return x[0] + '% ' + x[1]; }).slice(0, 2).join(', '), c.length ? !!m : null); };
    gr('sg', f.salesG, f.qYoY && f.qYoY.sales, f.qSales); gr('pg', f.profitG, f.qYoY && f.qYoY.profit, f.qProfit);
    var amt = function (key, Q, Y, TT) { var t = ADV.num(g(key)); if (t == null) return; var c = [[Q && Q[Q.length - 1], 'last quarter'], [TT, 'last 12 months'], [Y && Y[Y.length - 1], 'last year']].filter(function (x) { return x[0] != null; }), m = c.filter(function (x) { return near(t, x[0], 10, 1); })[0];
      row(key, m ? '₹' + Math.round(m[0]).toLocaleString('en-IN') + ' Cr (' + m[1] + ')' : c.map(function (x) { return '₹' + Math.round(x[0]).toLocaleString('en-IN') + ' Cr ' + x[1]; }).slice(0, 2).join(', '), c.length ? !!m : null); };
    amt('sales', f.qSales, f.ySales, f.ttmSales); amt('profit', f.qProfit, f.yProfit, f.ttmProfit);
    if (f.reserves != null) row('res', '₹' + Math.round(f.reserves).toLocaleString('en-IN') + ' Cr', near(ADV.num(g('res')), f.reserves, 10));
    ['pledge', 'cf', 'ev', 'peg', 'cagr', 'cwip'].forEach(function (key) { row(key, 'not checked', null, 'no free source'); });
    /* what the tip missed or got wrong */
    var why = String(g('why') || ''), risk = String(g('risk') || '') + ' ' + String(g('mkt') || '');
    if (/below\s*(the\s*)?(50|200|dma|moving)/i.test(why)) miss.push([-1, '"Below the 50 / 200-day average" is listed as a reason to invest - it means the price trend is DOWN (a warning, not a reason)']);
    var oi = (f.cons || []).filter(function (x) { return /other income/i.test(x); })[0];
    if (oi && !/other income|one.?off|exceptional|non.?recurring/i.test(risk + why)) miss.push([-1, 'Profit includes one-off other income (Screener.in: ' + oi.replace(/\.$/, '') + ') - not in the tip\'s risks']);
    var ls = (f.qProfit || []).filter(function (x) { return x < 0; }).length; if (ls && !/loss/i.test(risk)) miss.push([-1, ls + ' loss quarter' + (ls > 1 ? 's' : '') + ' in the last ' + (f.qProfit || []).length + ' - not in the risks']);
    if (f.promChg != null && f.promChg <= -3 && f.prom > 0 && !/promoter/i.test(risk)) miss.push([0, 'Promoters cut their holding by ' + Math.abs(f.promChg) + '% in a year - not mentioned']);
    if (f.pe != null && f.medPE && f.pe > f.medPE * 1.5 && !/(costly|expensive|high\s*p\/?e|valuation)/i.test(risk)) miss.push([0, 'P/E ' + r(f.pe) + ' is well above its usual ' + f.medPE + ' - valuation risk not mentioned']);
    if (T.tgt && pxNow && f.mcap && f.ttmProfit != null) {
      var up = (T.tgt / pxNow - 1) * 100, need = f.mcap * T.tgt / pxNow, pe = f.medPE && f.medPE < 60 ? f.medPE : (ADV.num(g('ipe')) || 15), np = need / pe, x = f.ttmProfit > 0 ? np / f.ttmProfit : null;
      miss.push([x == null ? -1 : x > 3 ? -1 : x > 1.5 ? 0 : 1, 'Target ' + ADV.rs(T.tgt) + ' = ' + (up >= 0 ? '+' : '') + up.toFixed(0) + '% from now. At a P/E of ' + r(pe) + ' the company must earn about ₹' + Math.round(np).toLocaleString('en-IN') + ' Cr a year' + (x != null ? ' (last 12 months ₹' + Math.round(f.ttmProfit).toLocaleString('en-IN') + ' Cr, ' + x.toFixed(1) + '×)' + (x > 3 ? ' - very optimistic' : x > 1.5 ? ' - needs strong growth' : ' - reachable') : ' - it made a loss in the last 12 months')]);
    }
    var bad = rows.filter(function (x) { return x.s < 0; }).length, good = rows.filter(function (x) { return x.s > 0; }).length;
    return { rows: rows, miss: miss, good: good, bad: bad, pxD: pxD, i: i };
  };
  /* how a saved tip did: from the tip-day price (TRADING @, else that day's close) to the target within its duration */
  ADV.tipResult = function (T, S, d) {
    if (!S) return null; var i = null; for (var k = 0; k < S.n; k++) if (S.d[k] <= d) i = k; if (i == null) return null;
    var p0 = T.px || S.c[i], end = new Date(d + 'T12:00:00Z'); end.setUTCDate(end.getUTCDate() + Math.round(T.months * 30.44)); var e = end.toISOString().slice(0, 10), hit = null, mx = 0;
    for (k = i + 1; k < S.n && S.d[k] <= e; k++) { if (S.h[k] > mx) mx = S.h[k]; if (!hit && T.tgt && S.h[k] >= T.tgt) hit = S.d[k]; }
    var now = S.c[S.n - 1], done = e < S.d[S.n - 1];
    return { p0: p0, now: now, chg: (now / p0 - 1) * 100, hit: hit, done: done, end: e, best: mx, res: hit ? 'hit' : done ? 'miss' : 'open', prog: T.tgt ? Math.max(0, Math.min(100, (now - p0) / (T.tgt - p0) * 100)) : null };
  };
  ADV.label = { buy: '🟢 GOOD TO BUY NOW', wait: '🟡 WAIT', avoid: '🔴 AVOID', na: '⚪ NOT ENOUGH DATA' };
  ADV.datePos = function (S) { var o = {}; for (var i = 0; i < S.n; i++) o[S.d[i]] = i; return o; };

  if (typeof module !== 'undefined' && module.exports) module.exports = ADV; else G.ADV = ADV;
})(typeof window !== 'undefined' ? window : this);
