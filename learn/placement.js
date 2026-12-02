/* Davan 🎯 Placement (v1, 18-Oct-2026) - one file shared by the student app (student_portal.html) and the staff app (index.html).
   Content: learn/bank.json (tracks -> levels -> lesson cards + questions, words, tips, Japanese words, speaking lines).
   Data (bank.db = DB4 lessonplan-archive now; change bank.json "db" to move to DB5, no app build):
     <root>/prog/<ID> {n, c, r, xp, st, ld, d, lv:{track:n}, best:{track_n:%}, sp}      one small row per learner
     <root>/log/<ID>/<push> {t, k, tr, l, s, of}                                          one row per finished practice / test / speak
     <root>/qs/<qid> {n, ok, p0..p3}   <root>/stats/<date>/{act/<ID>, q/<qid>/...}        counters (.sv increment)
     <root>/hide/<qid> true   <root>/qx/<qid> {q,o,a,e}                                     Super Admin: hide / edit a question
     v5 (19-Oct-2026): prog also keeps wk {w: Monday, x} (this week's XP, weekly league), mo / pm {m: 'YYYY-MM', x} (monthly top 10),
     bs = best streak (badges); the widgets add sat {d, s} (Saturday challenge) and h = 1 (hostel student).
   PLC.open(el, {id, name, cls, role:'stu'|'stf', course:'BCA'|'BBA'|'BCOM'|'', preview:false, sa:false,
     avatar(p, size) -> photo HTML for a learner p = {id, n, r} (tap = zoom), afterDraw() -> fill in late photos})
   preview = Super Admin looking at someone else: their real data is shown, nothing is written (user, 18-Oct). */
(function () {
  const VER = 3;   // v5 code (19-Oct): league, badges, paths, photos, certificate QR   // bank cache key (content unchanged); v4 code = history mode (o.hist) for the student app
  const S = { bank: null, prog: null, o: null, el: null, v: 'home', a: {}, tok: null, tokExp: 0, hide: {}, qx: {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ist = (d) => new Date((d || Date.now()) + 330 * 60000).toISOString().slice(0, 10);
  const dayNo = () => Math.floor((Date.now() + 330 * 60000) / 864e5) - 20454;   // 0 on 1-Jan-2026
  const key = s => String(s || '').toUpperCase().replace(/[.#$\[\]\/\s]+/g, '_');
  const SA_ID = 'STF_HARSHA';

  // ── database (anonymous auth, REST) ──
  async function tok() {
    if (S.tok && Date.now() < S.tokExp) return S.tok;
    const k = 'plc_tok_' + S.bank.db.key.slice(-6);
    try { const c = JSON.parse(sessionStorage.getItem(k) || 'null'); if (c && c.exp > Date.now()) { S.tok = c.t; S.tokExp = c.exp; return S.tok; } } catch (e) {}
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + S.bank.db.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
    const j = await r.json(); S.tok = j.idToken; S.tokExp = Date.now() + 50 * 60000;
    try { sessionStorage.setItem(k, JSON.stringify({ t: S.tok, exp: S.tokExp })); } catch (e) {}
    return S.tok;
  }
  const url = (p, q) => S.bank.db.url + '/' + S.bank.db.root + '/' + p + '.json?' + (q ? q + '&' : '');
  async function get(p, q) { const r = await fetch(url(p, q) + 'auth=' + await tok()); if (!r.ok) throw new Error('read ' + r.status); return r.json(); }
  async function put(m, p, v) {
    if (S.o && S.o.preview) return;   // preview: never write someone else's record
    try { await fetch(url(p, 'print=silent') + 'auth=' + await tok(), { method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }); } catch (e) { console.warn('[plc]', e.message); }
  }
  const inc = { '.sv': { increment: 1 } };

  // ── bank ──
  async function loadBank() {
    if (S.bank) return;
    const ck = 'plc_bank_v' + VER;
    const base0 = ((document.querySelector('script[src*="learn/placement.js"]') || {}).src || '').replace(/placement\.js.*$/, '');
    const BANK_MIN = await fetch(base0 + 'bank-v.txt?t=' + Math.floor(Date.now() / 6e5)).then(r => r.ok ? r.text() : '0').then(t => +t || 0).catch(() => 0);   // v18: learn/bank-v.txt > cached bank v = fetch again
    try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && c.day === ist() && +(c.b || {}).v >= BANK_MIN) S.bank = c.b; } catch (e) {}   // v18: a newer bank (learn/bank.json v) is fetched again the same day
    if (!S.bank) {
      const base = (document.querySelector('script[src*="learn/placement.js"]') || {}).src || '';
      const r = await fetch(base.replace(/placement\.js.*$/, 'bank.json') + '?d=' + ist() + '.' + BANK_MIN);
      S.bank = await r.json();
      try { localStorage.setItem(ck, JSON.stringify({ day: ist(), b: S.bank })); } catch (e) {}
    }
    /* v11.94 (user, 22-Oct-2026): the daily English word (same file + same day index as the widgets' 7:50 word) shown under the Placement word */
    try { const dk = 'plc_dw'; const c = JSON.parse(localStorage.getItem(dk) || 'null'); if (c && c.day === ist()) S.dw = c.w; else {
      const base = (document.querySelector('script[src*="learn/placement.js"]') || {}).src || '';
      const j = await (await fetch(base.replace(/learn\/placement\.js.*$/, 'daily-words.json') + '?d=' + ist())).json(); const a = j.words || [];
      S.dw = a.length ? a[((dayNo() * 2) % a.length + a.length) % a.length] : null; localStorage.setItem(dk, JSON.stringify({ day: ist(), w: S.dw })); } } catch (e) {}
    try { const [h, x] = await Promise.all([get('hide'), get('qx')]); S.hide = h || {}; S.qx = x || {}; } catch (e) {}
  }
  const tracks = () => S.bank.tracks.filter(t => t.g !== 'tech' || !S.o.course || t.course === S.o.course || S.o.role === 'stf');
  const track = id => S.bank.tracks.find(t => t.id === id);
  const qOf = q => Object.assign({}, q, S.qx[q.id] || {});
  const qsOf = (t, l) => {
    if (l.pro) { const all = []; t.levels.filter(x => !x.pro).forEach(x => (x.qs || []).forEach(q => { if (!S.hide[q.id]) all.push(Object.assign({ tag: x.tag, lvn: x.name }, qOf(q))); })); return all.sort(() => Math.random() - .5).slice(0, 12); }
    return (l.qs || []).filter(q => !S.hide[q.id]).map(q => Object.assign({ lvn: l.name }, qOf(q)));
  };
  const allApt = () => { const o = []; S.bank.tracks.filter(t => t.g === 'apt').forEach(t => t.levels.filter(l => !l.pro).forEach(l => qsOf(t, l).forEach(q => o.push(Object.assign({ tr: t.id, tag: l.tag }, q))))); return o; };
  const today = () => { const n = dayNo(), b = S.bank, ap = allApt(); return { word: b.words[n % b.words.length], q: ap.length ? ap[(n * 7) % ap.length] : null, jp: b.jp[n % b.jp.length], tip: b.tips[n % b.tips.length] }; };

  // ── progress ──
  const P = () => S.prog || (S.prog = {});
  const lv = id => (P().lv || {})[id] || 0;
  function ready() {
    const a = (lv('quant') + lv('reason') + lv('verbal')) / 30 * 40, e = lv('english') / 10 * 30;
    const tt = S.bank.tracks.find(t => t.g === 'tech' && t.course === S.o.course); const t = tt ? lv(tt.id) / 10 * 30 : 0;
    return { all: Math.round(a + e + t), a: Math.round(a), e: Math.round(e), t: Math.round(t) };
  }
  function touch(xp) {
    const p = P(), d = ist(), y = ist(Date.now() - 864e5);
    if (p.ld !== d) { p.st = p.ld === y ? (p.st || 0) + 1 : 1; p.d = (p.d || 0) + 1; p.ld = d; }
    const wk = wkKey(), mo = ist().slice(0, 7);   // v5: weekly league + monthly top 10 + best streak
    p.wk = p.wk && p.wk.w === wk ? { w: wk, x: (p.wk.x || 0) + (xp || 0) } : { w: wk, x: xp || 0 };
    if (!p.mo || p.mo.m !== mo) { if (p.mo) p.pm = p.mo; p.mo = { m: mo, x: 0 }; } p.mo.x += xp || 0; p.bs = Math.max(p.bs || 0, p.st || 0);
    if (!p.fd) p.fd = d;   // v10: first day (Super Admin: new learners)
    p.xp = (p.xp || 0) + (xp || 0); p.n = S.o.name; p.c = S.o.cls || ''; p.r = S.o.role; p.rs = ready().all;
    put('PATCH', 'prog/' + S.o.id, p);
    put('PATCH', 'stats/' + d + '/act', { [S.o.id]: 1 });
  }
  function log(k, tr, l, s, of) { put('POST', 'log/' + S.o.id, { t: Date.now(), k, tr, l, s, of }); }
  function stat(q, pick) {
    const v = { n: inc }; if (pick === q.a) v.ok = inc; v['p' + pick] = inc;
    put('PATCH', 'qs/' + q.id, v);
  }

  // ── speech ──
  function say(text, lang) {
    try { const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'en-IN'; u.rate = lang === 'ja-JP' ? 0.8 : 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { alert('Voice is not available on this phone'); }
  }
  function listen(lang, done) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { done(null, 'Speaking practice needs Chrome on Android'); return; }
    const r = new R(); r.lang = lang || 'en-IN'; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => done(e.results[0][0].transcript); r.onerror = e => done(null, e.error === 'not-allowed' ? 'Allow the microphone to practise speaking' : 'Did not hear you - try again'); r.start();
  }
  function compare(target, heard) {
    const n = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
    const t = n(target), h = new Set(n(heard || '')); let ok = 0;
    const words = target.split(/\s+/).map(w => { const good = h.has(n(w)[0] || ''); if (good) ok++; return { w, good }; });
    return { pct: Math.round(ok * 100 / Math.max(1, t.length)), words };
  }

  // ── styles ──
  const CSS = `.plc{--pk:#FDE8D4;--cr:#FFFAF2;--ye:#FFF1C4;--li:#EEE6FB;--gr:#E3F5E6;--ro:#FDE2E4;--wa:#DFF1FB;--ink:#1F1A15;--br:#5C3D05;--mu:#6B5F55;--btn:#FFE08A;
  font-family:'DM Sans',system-ui,sans-serif;color:var(--ink);background:var(--pk);border-radius:20px;padding:16px 14px 76px;max-width:560px;margin:0 auto;position:relative}
  .plc *{box-sizing:border-box}.plc .bb,.plc h2{font-family:'Bebas Neue',sans-serif;letter-spacing:1px;margin:0;line-height:1;font-weight:400}.plc h2{font-size:34px}
  .plc .k{border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink);border-radius:20px;padding:14px;background:var(--cr);margin:12px 0}
  .plc .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.plc .g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .plc .b{border:2px solid var(--ink);box-shadow:3px 3px 0 var(--ink);background:var(--btn);color:var(--br);border-radius:14px;padding:10px 14px;font:800 14px 'DM Sans',system-ui,sans-serif;cursor:pointer}
  .plc .b:active,.plc .tr:active,.plc .tile:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}.plc .b.dk{background:var(--ink);color:var(--btn)}.plc .b.w{background:var(--cr)}
  .plc .pill{display:inline-block;border:1.5px solid var(--ink);border-radius:99px;padding:4px 11px;font-size:12px;font-weight:800;background:var(--ye)}
  .plc .chip{border:2px solid var(--ink);border-radius:99px;padding:8px 14px;font:800 13px 'DM Sans',sans-serif;cursor:pointer;background:var(--cr);color:var(--ink);flex-shrink:0}.plc .chip.on{background:#f0a500}
  .plc .mu{color:var(--mu);font-size:13px}.plc .kick{font-size:11px;font-weight:800;letter-spacing:.08em}
  .plc .big{font-family:'Bebas Neue',sans-serif;font-size:64px;line-height:.9}.plc .bar{height:10px;border:1.5px solid var(--ink);border-radius:8px;background:#fff;overflow:hidden}.plc .bar i{display:block;height:100%;background:linear-gradient(90deg,#f0a500,#ff6b3d)}
  .plc .tr{border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink);border-radius:20px;padding:14px;cursor:pointer;color:var(--ink);text-align:left;font-family:inherit;display:flex;flex-direction:column;gap:4px;position:relative}
  .plc .tile{border:2px solid var(--ink);box-shadow:3px 3px 0 var(--ink);border-radius:20px;background:var(--cr);min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;font-family:inherit;color:var(--ink)}
  .plc .opt{display:block;width:100%;text-align:left;margin:8px 0;padding:14px;font-size:16px;font-weight:700;border:2px solid var(--ink);border-radius:16px;background:var(--cr);box-shadow:3px 3px 0 var(--ink);cursor:pointer;font-family:inherit;color:var(--ink)}
  .plc .ok{background:linear-gradient(135deg,#22c55e,#14b8a6)!important}.plc .no{background:linear-gradient(135deg,#ef4444,#ec4899)!important;color:#fff!important}.plc .pv{background:#1F1A15;color:#FFE08A;border-radius:12px;padding:8px 12px;font-weight:800;margin-bottom:8px}
  .plc table{width:100%;border-collapse:collapse;font-size:13px}.plc td,.plc th{padding:6px;border-bottom:1px solid #e8d2b8;text-align:left}.plc tr.sel{background:var(--ye)}
  .plc .lv{width:56px;height:56px;border-radius:50%;border:2px solid var(--ink);box-shadow:3px 3px 0 var(--ink);display:flex;align-items:center;justify-content:center;font:400 24px 'Bebas Neue',sans-serif;cursor:pointer;flex-shrink:0}
  .plc .av{width:48px;height:48px;border-radius:50%;padding:3px;background:conic-gradient(#f0a500,#ff6b3d,#ec4899,#8b5cf6,#3b82f6,#f0a500)}.plc .av div{width:42px;height:42px;border-radius:50%;background:#FFF1C4;display:flex;align-items:center;justify-content:center;font-weight:800}
  .plc .nav{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-around;padding:10px 6px 12px;background:var(--cr);border-top:2px solid var(--ink);border-radius:0 0 20px 20px}
  .plc .nav button{border:0;background:none;font:800 11px 'DM Sans',sans-serif;color:var(--mu);display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer}.plc .nav button span{font-size:20px}.plc .nav .on{color:#c47f00}
  @keyframes plcFl{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(1.18) rotate(4deg)}}@keyframes plcGl{0%,100%{box-shadow:4px 4px 0 #1F1A15}50%{box-shadow:4px 4px 0 #1F1A15,0 0 26px 2px rgba(240,165,0,.45)}}
  @keyframes plcPu{0%,100%{box-shadow:3px 3px 0 #1F1A15,0 0 0 0 rgba(240,165,0,.6)}50%{box-shadow:3px 3px 0 #1F1A15,0 0 0 12px rgba(240,165,0,0)}}@keyframes plcPop{0%{transform:scale(.7);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}
  @keyframes plcWv{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
  .plc .flame{display:inline-block;animation:plcFl 1.2s ease-in-out infinite}.plc .glow{animation:plcGl 2.4s ease-in-out infinite}.plc .now{animation:plcPu 1.6s ease-out infinite}.plc .pop{animation:plcPop .35s ease-out}
  .plc .wv{display:inline-block;width:5px;height:30px;border-radius:3px;background:#ec4899;animation:plcWv .9s ease-in-out infinite;margin:0 2px}`;
  function css() {
    if (document.getElementById('plc-css')) return;
    const s = document.createElement('style'); s.id = 'plc-css'; s.textContent = CSS; document.head.appendChild(s);
    if (!document.querySelector('link[href*="Bebas+Neue"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600;700;800&display=swap'; document.head.appendChild(l); }
  }
  const GRAD = { gold: 'linear-gradient(135deg,#f0a500,#ff6b3d 55%,#ec4899)', apt: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', eng: 'linear-gradient(135deg,#ec4899,#8b5cf6)', tech: 'linear-gradient(135deg,#22c55e,#14b8a6)', jp: 'linear-gradient(135deg,#ef4444,#ec4899)', blue: 'linear-gradient(135deg,#3b82f6,#8b5cf6 60%,#ec4899)' };
  const GROUP = { apt: ['quant', 'reason', 'verbal'] };
  const nav = (on) => `<div class="nav">${[['home', '🎯', 'Placement'], ['mocks', '📝', 'Mocks'], ['speak', '🎤', 'Speak'], ['cert', '🏅', 'Certificates']].map(([v, e, t]) => `<button class="${on === v ? 'on' : ''}" onclick="PLC.go('${v}')"><span>${e}</span>${t}</button>`).join('')}</div>`;
  const hdr = (title, right) => `<div class="row" style="margin-bottom:6px"><button class="b w" style="padding:8px 12px" onclick="PLC.go('${homeV()}')">←</button><h2 style="flex:1">${title}</h2>${right || ''}</div>`;

  // ── views ──
  function go(v, a) { S.v = v; S.a = a || {}; draw(); try { S.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
  function draw() {
    const h = { home, qpast, track: trackV, lesson, quiz, speak, jp: jpV, cert, report, qbank, fb: fbV, rep: repV, gate: () => gate0() + (S.o.hist ? lockedList() : ''), mocks, hhome, hlog, hsol, hlevel, htips, hpick }[S.v] || (S.o.hist ? hhome : home);
    // v4 (user, 18-Oct): no big preview banner - a small 👀 ↩ chip (back to me) and 🏠 (the app's home) on the Placement home only
    const top = S.v !== 'home' || (!S.o.onHome && !S.o.preview) ? '' : '<div class="row" style="gap:6px;margin-bottom:6px">' +
      (S.o.onHome ? '<button class="b w" style="padding:6px 12px" title="Home" onclick="PLC.home()">🏠</button>' : '') +
      (S.o.preview && S.back ? '<button class="b w" style="padding:6px 12px" title="Back to me" onclick="PLC.me()">👀 ↩</button>' : '') + '</div>';
    S.el.innerHTML = '<div class="plc">' + top + h() + '</div>';
    try { if (S.o.afterDraw) S.o.afterDraw(); } catch (e) {}   // v5: late photos (the app's own photo helpers)
  }
  const homeV = () => S.o.hist ? 'hhome' : 'home';
  const back = (v, a) => `<button class="b w" onclick="PLC.go('${v || homeV()}'${a ? ',' + esc(JSON.stringify(a)) : ''})">←</button>`;

  function home() {
    const p = P(), r = ready(), t = today(), w = t.word, q = t.q, done = (p.qd === ist()), first = (S.o.name || '').split(' ')[0];
    const ini = (S.o.name || '?').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
    const mk = S.bank.mocks || [], co = mk.find(m => m.id === S.a.co) || mk[0];
    const tt = S.bank.tracks.find(x => x.g === 'tech' && x.course === S.o.course) || S.bank.tracks.find(x => x.g === 'tech');
    const card = (g, emoji, name, sub, go, extra) => `<button class="tr" style="background:${GRAD[g]}" onclick="${go}">${extra || ''}<span style="font-size:28px">${emoji}</span><span class="bb" style="font-size:26px">${name}</span><span style="font-size:12px;font-weight:800">${sub}</span></button>`;
    let qh = '';
    if (q) {
      const pick = S.a.qod, short = q.o.every(o => o.length <= 12);
      qh = `<div class="k"><div class="row" style="justify-content:space-between"><span class="kick" style="color:#1A5C8A">🧠 QUESTION OF THE DAY</span><span class="pill" style="background:#cfe0ff">🏷 ${esc(q.tag || '')}</span></div>
        <div style="font-weight:700;font-size:17px;margin:10px 0">${esc(q.q)}</div>` +
        (done && pick == null ? qShow(q) :
        `<div class="${short ? 'g2' : ''}">` + q.o.map((o, i) => { const c = pick != null ? (i === q.a ? 'ok' : i === pick ? 'no' : '') : '';
          return short ? `<button class="tile ${c}" onclick="PLC.qod(${i})"><span class="kick">${'ABCD'[i]}</span><span class="bb" style="font-size:30px">${esc(o)}</span></button>` : `<button class="opt ${c}" onclick="PLC.qod(${i})">${esc(o)}</button>`; }).join('') + '</div>' +
        (pick != null ? `<div class="k pop" style="margin-bottom:0;background:${pick === q.a ? 'var(--gr)' : 'var(--ro)'}"><b>${pick === q.a ? '🎉 NAILED IT · +20 XP' : '😅 SO CLOSE · it’s ' + esc(q.o[q.a])}</b>${howH(q)}</div>` : '')) + (done || pick != null ? pastBtn() : '') + '</div>';
    }
    const tips = S.bank.tips, cats = [...new Set(tips.map(x => x.c))], ci = S.a.tc || tips[dayNo() % tips.length].c, tip = tips.filter(x => x.c === ci)[dayNo() % tips.filter(x => x.c === ci).length];
    if (S.act == null) { S.act = 0; get('stats/' + ist() + '/act', 'shallow=true').then(v => { S.act = v ? Object.keys(v).length : 0; if (S.v === 'home') draw(); }).catch(() => {}); }
    return `<div class="row" style="justify-content:space-between"><div class="row">${face(me(), 52)}<div><div class="mu">Hey ${esc(first)} 👋</div><div class="bb" style="font-size:38px">PLACEMENT</div></div></div>
        <span class="pill" style="font-size:16px;padding:7px 14px;background:#FFF1C4;box-shadow:3px 3px 0 #1F1A15"><span class="flame">🔥</span> ${p.st || 0}</span></div>
      <div class="k glow" style="background:${GRAD.gold};display:flex;gap:12px;align-items:center"><div style="flex:1"><div class="kick">YOUR READY SCORE</div><div class="big">${r.all}<span style="font-size:26px">/100</span></div><div style="font-weight:800;font-size:13px">⚡ ${p.xp || 0} XP · ${p.d || 0} days practised</div></div>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:800">${[['🧠 APT', r.a, 40], ['🗣 ENG', r.e, 30], ['💻 TECH', r.t, 30]].map(([a, b, c]) => `<span style="background:#1F1A15;color:#f0a500;padding:7px 10px;border-radius:10px">${a}<br>${b}/${c}</span>`).join('')}</div></div>
      ${co ? `<div class="kick" style="color:var(--mu);margin-top:6px">PREPARE FOR 🎯</div><div class="row" style="flex-wrap:nowrap;overflow-x:auto;padding:8px 2px">${mk.map(m => `<button class="chip ${m === co ? 'on' : ''}" onclick="PLC.go('home',{co:'${m.id}'})">${esc(m.name.replace(/ pattern mock$/, ''))}</button>`).join('')}</div>
        <button class="k" style="width:100%;text-align:left;cursor:pointer;display:flex;gap:10px;align-items:center;font-family:inherit;color:var(--ink);margin-top:4px" onclick="PLC.mock('${co.id}')"><span style="font-size:24px">📝</span><span style="flex:1"><b>${esc(co.name)} · ${co.min} min</b><br><span class="mu">${co.sec.map(x => esc(x[0])).join(' · ')} · same timing as the real test${(p.mk || {})[co.id] != null ? ' · best ' + p.mk[co.id] + '%' : ''}</span></span><b style="color:#c47f00">Start →</b></button>` : ''}
      <div class="g2">${card('apt', '🧠', 'APTITUDE', `Quant L${lv('quant') + 1} · Reasoning L${lv('reason') + 1} · Verbal L${lv('verbal') + 1}`, "PLC.go('track',{t:'quant'})")}
        ${card('eng', '🗣️', 'ENGLISH', `Level ${Math.min(10, lv('english') + 1)} · speak 🎤`, "PLC.go('track',{t:'english'})")}
        ${tt ? card('tech', '💻', 'TECHNICAL', `${esc(tt.course === 'BCOM' ? 'BCom' : tt.course)} · Level ${Math.min(10, lv(tt.id) + 1)}`, `PLC.go('track',{t:'${tt.id}'})`) : ''}
        ${card('jp', '🇯🇵', 'JAPANESE', `Japan jobs · JLPT N5 · L${Math.min(10, lv('japanese') + 1)}`, "PLC.go('jp')", '<span class="pill" style="position:absolute;top:10px;right:10px;background:#1F1A15;color:#f0a500;border-color:#1F1A15">NEW</span>')}</div>
      <div class="k" style="background:var(--li);display:flex;align-items:center;gap:12px"><div style="flex:1"><div class="kick" style="color:#5B3E96">💬 PLACEMENT WORD</div><div class="bb" style="font-size:30px;margin-top:4px">${esc(w.w.toUpperCase())}</div><div class="mu" style="color:var(--ink)">${esc(w.m)} · <b>${esc(w.kn)}</b></div><div class="mu" style="font-style:italic">"${esc(w.ex)}"</div></div>
        <button class="b" style="width:52px;height:52px;border-radius:50%;padding:0;background:#8b5cf6;font-size:20px" onclick="PLC.say(${esc(JSON.stringify(w.w + '. ' + w.ex))})">🔊</button></div>
      ${S.dw ? `<div class="k" style="background:var(--ye);display:flex;align-items:center;gap:12px"><div style="flex:1"><div class="kick" style="color:#8A5A00">📖 WORD OF THE DAY</div><div class="bb" style="font-size:30px;margin-top:4px">${esc(S.dw.w.toUpperCase())}</div><div class="mu">${esc(S.dw.p)} · ${esc(S.dw.pk)}</div><div class="mu" style="color:var(--ink)">${esc(S.dw.m)} · <b>${esc(S.dw.mk)}</b></div><div class="mu" style="font-style:italic">"${esc(S.dw.e)}"</div><div class="mu">${esc(S.dw.ek)}</div></div>
        <button class="b" style="width:52px;height:52px;border-radius:50%;padding:0;background:#f0a500;font-size:20px" onclick="PLC.say(${esc(JSON.stringify(S.dw.w + '. ' + S.dw.m + '. ' + S.dw.e))})">🔊</button></div>` : ''}
      ${qh}
      <div class="row" style="margin:6px 0"><span style="display:flex"><span style="width:24px;height:24px;border-radius:50%;background:#3b82f6;border:2px solid #FDE8D4"></span><span style="width:24px;height:24px;border-radius:50%;background:#ec4899;border:2px solid #FDE8D4;margin-left:-8px"></span><span style="width:24px;height:24px;border-radius:50%;background:#22c55e;border:2px solid #FDE8D4;margin-left:-8px"></span></span>
        <span class="mu"><b style="color:var(--ink)">${Math.max(1, S.act || 0)} ${Math.max(1, S.act || 0) === 1 ? 'learner' : 'learners'}</b> practising today · keep your 🔥 streak</span></div>
      <div class="row"><button class="b" onclick="PLC.go('rep')">📊 My report card</button></div>
      ${S.o.sa ? `<div class="row"><button class="b dk" onclick="PLC.go('report')">📊 Report</button><button class="b dk" onclick="PLC.go('qbank')">📚 Question bank</button><button class="b dk" onclick="PLC.go('fb')">💬 Feedback</button></div>` : ''}
      <div class="row" style="justify-content:space-between;margin-top:14px"><span class="bb" style="font-size:28px">💡 PLACEMENT TIPS</span><span class="mu">new tip every day</span></div>
      <div class="row" style="margin-top:8px">${cats.map(c => `<button class="chip ${c === ci ? 'on' : ''}" style="${c === ci ? 'background:#22c55e' : ''}" onclick="PLC.go('home',{tc:'${esc(c)}',co:'${co ? co.id : ''}'})">${esc(c)}</button>`).join('')}</div>
      <div class="k" style="background:linear-gradient(135deg,rgba(34,197,94,.22),rgba(59,130,246,.16))"><div class="kick" style="color:#1E7B3A">📄 ${esc(ci.toUpperCase())}</div><div style="font-weight:800;font-size:18px;margin:6px 0">${esc(tip.t)}</div><div style="line-height:1.55">${esc(tip.b)}</div><div class="mu" style="margin-top:4px">${esc(tip.kn)}</div>
        <div class="row" style="margin-top:10px"><button class="b w" onclick="PLC.say(${esc(JSON.stringify(tip.t + '. ' + tip.b))})">🔊 Listen</button></div></div>` + nav('home');
  }
  function trackV() {
    const t = track(S.a.t), n = lv(t.id), g = t.g, grp = g === 'apt' ? GROUP.apt.map(track) : g === 'tech' && S.o.role === 'stf' ? S.bank.tracks.filter(x => x.g === 'tech') : [t];
    const cur = Math.min(t.levels.length, n + 1), sel = S.a.sel || cur, best = P().best || {}, stars = Object.keys(best).filter(k => k.startsWith(t.id + '_')).length;
    const title = g === 'apt' ? '🧠 APTITUDE' : t.emoji + ' ' + esc(t.name.toUpperCase());
    const nodes = t.levels.map((l, i) => { const st = l.n <= n ? 'done' : l.n === n + 1 ? 'now' : 'lock', off = [0, 70, 120, 70, 0, 70, 120, 70, 0, 60][i % 10];
      const bg = l.pro ? 'linear-gradient(135deg,#f0a500,#ec4899)' : st === 'done' ? GRAD.tech : st === 'now' ? 'linear-gradient(135deg,#f0a500,#ff6b3d)' : '#FFF1C4';
      return `<div class="row" style="padding-left:${off}px;margin:6px 0;flex-wrap:nowrap"><button class="lv ${st === 'now' ? 'now' : ''}" style="background:${bg};${l.n === sel ? 'outline:3px solid #1F1A15;outline-offset:3px' : ''}" onclick="PLC.go('track',{t:'${t.id}',sel:${l.n}})">${l.pro ? '👑' : st === 'done' ? '✓' : st === 'lock' ? '🔒' : l.n}</button>
        <div><div style="font-weight:800;font-size:14px">${esc(l.name)}</div><div class="mu">${st === 'done' ? '⭐ ' + (best[t.id + '_' + l.n] || '') + '%' : st === 'now' ? 'you are here 👇' : l.pro ? 'gold certificate 🏅' : 'locked'}</div></div></div>`; }).join('');
    const L = t.levels.find(x => x.n === sel), ss = sel <= n ? 'done' : sel === n + 1 ? 'now' : 'lock';
    return hdr(title, `<span class="pill">⭐ ${stars}</span>`) +
      (grp.length > 1 ? `<div class="row" style="background:var(--cr);border:2px solid var(--ink);border-radius:14px;padding:4px;flex-wrap:nowrap">${grp.map(x => `<button class="b ${x.id === t.id ? 'dk' : 'w'}" style="flex:1;box-shadow:none;border:0;padding:8px 4px" onclick="PLC.go('track',{t:'${x.id}'})">${esc(x.name)}</button>`).join('')}</div>` : '') +
      `<div style="padding:8px 4px">${nodes}</div>
      <div class="k" style="background:var(--cr)"><div class="row" style="justify-content:space-between"><span class="bb" style="font-size:26px">LEVEL ${L.pro ? 'PRO' : L.n} · ${esc(L.name.toUpperCase())}</span><span class="mu">${ss === 'done' ? 'done ✓' : ss === 'now' ? 'in progress' : 'locked'}</span></div>
        <div style="font-size:12px;font-weight:800;color:#c47f00;margin:4px 0 10px">🏷 ${esc(L.tag)}</div>
        <div class="g2" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${[['📖 LEARN', `${L.cards.length} cards`, 'var(--gr)'], ['✍️ PRACTICE', L.pro ? '12 mixed' : `${(L.qs || []).length} Qs`, 'var(--ye)'], ['🏁 TEST', `pass ${Math.round(S.bank.pass * 100)}%`, 'var(--li)']].map(([a, b, c]) => `<div style="background:${c};border:1.5px solid var(--ink);border-radius:14px;padding:10px"><div class="kick">${a}</div><div style="font-weight:700;font-size:13px">${b}</div></div>`).join('')}</div>
        ${ss === 'lock' ? `<div class="mu" style="margin-top:10px">🔒 Finish level ${cur} first</div>` : `<div class="row" style="margin-top:12px"><button class="b w" onclick="PLC.go('lesson',{t:'${t.id}',l:${L.n},i:0})">📖 Learn</button><button class="b w" onclick="PLC.start('${t.id}',${L.n},'prac')">✍️ Practice</button><button class="b dk" style="flex:1" onclick="PLC.start('${t.id}',${L.n},'test')">🏁 Take the test →</button></div>`}</div>
      <div class="mu">🥉 bronze at level 2 · 🥈 silver at level 5 · 👑 gold when you pass the PRO test</div>`;
  }
  function lesson() {
    const t = track(S.a.t), l = t.levels.find(x => x.n === S.a.l), i = S.a.i || 0, c = l.cards[i], kn = S.a.kn;
    const nav2 = (j, k) => `PLC.go('lesson',{t:'${t.id}',l:${l.n},i:${j},kn:${k}})`;
    return `<div class="row" style="flex-wrap:nowrap;gap:5px">${l.cards.map((_, k) => `<div style="flex:1;height:5px;border-radius:4px;background:${k <= i ? '#1F1A15' : '#E8D2B8'}"></div>`).join('')}</div>
      <div class="row" style="margin:12px 0;flex-wrap:nowrap"><div style="width:40px;height:40px;border-radius:50%;background:${GRAD[t.g]};border:2px solid #1F1A15;display:flex;align-items:center;justify-content:center;font-size:20px">${t.emoji}</div>
        <div style="flex:1"><div style="font-weight:800;font-size:14px">${esc(l.name)} · Level ${l.n}</div><div class="mu">🏷 ${esc(l.tag)}</div></div>
        <div style="display:flex;border:2px solid var(--ink);border-radius:99px;overflow:hidden"><button class="b" style="border:0;box-shadow:none;border-radius:0;padding:6px 10px;${kn ? 'background:var(--cr)' : ''}" onclick="${nav2(i, false)}">EN</button><button class="b" style="border:0;box-shadow:none;border-radius:0;padding:6px 10px;${kn ? '' : 'background:var(--cr)'}" onclick="${nav2(i, true)}">ಕನ್ನಡ</button></div>
        <button class="b w" style="padding:6px 10px" onclick="PLC.go('track',{t:'${t.id}',sel:${l.n}})">✕</button></div>
      <div class="k pop" style="min-height:340px;position:relative;overflow:hidden"><div style="position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(240,165,0,.4),rgba(240,165,0,0) 70%)"></div>
        <div style="font-size:44px">${t.emoji}</div><h2 style="font-size:36px;margin:8px 0">${esc(c.t)}</h2><p style="font-size:17px;line-height:1.55;white-space:pre-line">${esc(c.b)}</p>
        <div class="k" style="background:${GRAD.gold};font-weight:800;font-size:18px;white-space:pre-line">${esc(c.box)}</div>${kn ? `<p style="font-size:18px;font-weight:800">${esc(c.kn)}</p>` : ''}
        <button class="b w" onclick="PLC.say(${esc(JSON.stringify(c.t + '. ' + c.b + '. ' + c.box))})">🔊 Read it to me</button></div>
      <div class="row" style="flex-wrap:nowrap">${i > 0 ? `<button class="b w" onclick="${nav2(i - 1, !!kn)}">←</button>` : ''}
        ${i < l.cards.length - 1 ? `<button class="b dk" style="flex:1;padding:15px" onclick="${nav2(i + 1, !!kn)}">Next card →</button>` : `<button class="b" style="flex:1;padding:15px;background:${GRAD.gold}" onclick="PLC.start('${t.id}',${l.n},'prac')">Got it! Start practice 💪</button>`}</div>`;
  }
  function start(tid, n, mode) {
    const t = track(tid), l = t.levels.find(x => x.n === n), qs = qsOf(t, l).map(q => { const ord = q.o.map((_, i) => i).sort(() => Math.random() - .5); return Object.assign({}, q, { ord }); });
    S.quiz = { t: tid, n, mode, qs, i: 0, ok: 0, pick: null, t0: Date.now(), tag: l.tag }; go('quiz');
  }
  function quiz() {
    const z = S.quiz;
    if (z.i >= z.qs.length && z.mode === 'mock') return mockResult();
    if (z.i >= z.qs.length) {
      const pct = Math.round(z.ok * 100 / z.qs.length), pass = z.mode === 'test' && pct >= S.bank.pass * 100;
      return `<div class="k pop" style="text-align:center;background:${pass ? GRAD.tech : z.mode === 'test' ? 'var(--ro)' : GRAD.gold}"><div class="kick">${z.mode === 'test' ? 'TEST RESULT' : 'PRACTICE DONE'}</div><div class="big" style="font-size:80px">${pct}%</div>
        <div class="bb" style="font-size:26px">${pass ? '🎉 LEVEL ' + z.n + ' CLEARED · +50 XP' : z.mode === 'test' ? '😅 NEED ' + Math.round(S.bank.pass * 100) + '% · PRACTISE AND TRY AGAIN' : z.ok + ' OF ' + z.qs.length + ' RIGHT 💪'}</div></div>
        <div class="row"><button class="b w" onclick="PLC.go('track',{t:'${z.t}'})">← Levels</button><button class="b" onclick="PLC.start('${z.t}',${z.n},'${z.mode}')">↺ Again</button>${z.mode === 'prac' ? `<button class="b dk" style="flex:1" onclick="PLC.start('${z.t}',${z.n},'test')">🏁 Take the test</button>` : ''}</div>`;
    }
    const q = z.qs[z.i], pk = z.pick, fb = z.mode === 'prac' && pk != null, short = q.o.every(o => o.length <= 12);
    const cls = i => fb ? (i === q.a ? 'ok' : i === pk ? 'no' : '') : (pk === i ? 'ok' : '');
    return `<div class="row" style="flex-wrap:nowrap"><button class="b w" style="padding:6px 10px" onclick="PLC.go('${z.mode === 'mock' ? 'mocks' : 'track'}',{t:'${z.t}'})">✕</button><div class="bar" style="flex:1"><i style="width:${Math.round(z.i * 100 / z.qs.length)}%"></i></div><b>${z.i + 1}/${z.qs.length}</b>${z.end ? '<span class="pill" id="plc-timer" style="background:#ffc9c9">⏱</span>' : ''}</div>
      <div class="row" style="margin:10px 0"><span class="pill" style="background:#3b82f6;color:#fff;border-color:#1F1A15">🏷 ${esc(q.tag || z.tag)}</span><span class="pill">${z.mode === 'test' ? '🏁 Test' : z.mode === 'mock' ? '📝 ' + esc(q.sec) : '✍️ Practice'}</span></div>
      <div class="k" style="font-size:19px;font-weight:700;line-height:1.45">${esc(q.q)}</div>
      ${short ? `<div class="g2">${q.ord.map(i => `<button class="tile ${cls(i)}" onclick="PLC.pick(${i})"><span class="kick">${'ABCD'[q.ord.indexOf(i)]}</span><span class="bb" style="font-size:32px">${esc(q.o[i])}</span><span style="font-size:18px">${cls(i) === 'ok' && pk != null ? '✅' : cls(i) === 'no' ? '❌' : ''}</span></button>`).join('')}</div>`
        : q.ord.map(i => `<button class="opt ${cls(i)}" onclick="PLC.pick(${i})">${esc(q.o[i])}</button>`).join('')}
      ${fb ? `<div class="k pop" style="background:${pk === q.a ? GRAD.tech : 'var(--ro)'}"><div class="bb" style="font-size:26px">${pk === q.a ? 'NAILED IT 🎉 +10 XP' : 'SO CLOSE 😅 IT’S ' + esc(q.o[q.a])}</div><div style="margin-top:4px">${esc(q.e)}</div></div>` : ''}
      ${pk != null ? `<button class="b dk" style="width:100%;padding:15px" onclick="PLC.next()">Next →</button>` : ''}`;
  }
  function pick(i) {
    const z = S.quiz, q = z.qs[z.i]; if (z.pick != null) return;
    z.pick = i; if (i === q.a) z.ok++; stat(q, i);
    if (z.wrong && i !== q.a) z.wrong.push(q.lvn || '');
    if (z.secOk && i === q.a) z.secOk[q.sec] = (z.secOk[q.sec] || 0) + 1;
    if (z.mode === 'test' || z.mode === 'mock') return next();
    draw();
  }
  function next() {
    const z = S.quiz; z.i++; z.pick = null;
    if (z.i >= z.qs.length && z.mode === 'mock') { if (!z.saved) { z.saved = 1; clearInterval(S.tick); const pct = Math.round(z.ok * 100 / z.qs.length), p = P(); p.mk = p.mk || {}; p.mk[z.t] = Math.max(p.mk[z.t] || 0, pct); touch(z.ok * 2); log('mock', z.t, 0, z.ok, z.qs.length); } return draw(); }
    if (z.i >= z.qs.length) {
      const pct = Math.round(z.ok * 100 / z.qs.length), p = P(); p.best = p.best || {}; const bk = z.t + '_' + z.n;
      p.best[bk] = Math.max(p.best[bk] || 0, pct); p.lv = p.lv || {};
      let xp = z.ok * (z.mode === 'prac' ? 10 : 5);
      if (z.mode === 'test' && pct >= S.bank.pass * 100 && lv(z.t) < z.n) { p.lv[z.t] = z.n; p.lu = ist(); xp += 50; }   // v10: lu = last level-up day
      const tt = S.bank.tracks.find(x => x.id === z.t), ex = tt && tt.g === 'tech' && tt.course !== (S.o.course || 'BCA');   // v10: another course = Explore, knowledge XP only
      if (ex) { p.kx = (p.kx || 0) + xp; delete p.lu; touch(0); } else touch(xp); log(z.mode, z.t, z.n, z.ok, z.qs.length);
    }
    draw();
  }
  function mocks() {
    const p = P();
    return hdr('📝 MOCK TESTS') + `<div class="mu">${esc(S.bank.mockNote || '')}</div>` +
      (S.bank.mocks || []).map((m, i) => `<div class="k" style="background:${i % 2 ? 'var(--cr)' : 'var(--ye)'}"><div class="row" style="justify-content:space-between"><span class="bb" style="font-size:24px">${esc(m.name.toUpperCase())}</span><span class="pill" style="background:#ffc9c9">⏱ ${m.min} min</span></div>
        <div class="mu" style="margin:6px 0">${m.sec.map(x => esc(x[0]) + ' ' + x[2]).join(' · ')} questions${(p.mk || {})[m.id] != null ? ' · <b>your best ' + p.mk[m.id] + '%</b>' : ''}</div>
        <button class="b dk" onclick="PLC.mock('${m.id}')">Start →</button></div>`).join('') + nav('mocks');
  }
  function mock(id) {
    const m = S.bank.mocks.find(x => x.id === id), qs = [];
    m.sec.forEach(([nm, tid, n]) => { const t = track(tid), pool = []; t.levels.filter(l => !l.pro).forEach(l => (l.qs || []).forEach(q => { if (!S.hide[q.id]) pool.push(Object.assign({ tag: l.tag, lvn: t.name + ' · ' + l.name, sec: nm }, qOf(q))); }));
      pool.sort(() => Math.random() - .5).slice(0, n).forEach(q => qs.push(q)); });
    qs.forEach(q => { q.ord = q.o.map((_, i) => i).sort(() => Math.random() - .5); });
    S.quiz = { t: id, n: 0, mode: 'mock', qs, i: 0, ok: 0, pick: null, t0: Date.now(), tag: m.name, end: Date.now() + m.min * 60000, wrong: [], secOk: {}, m };
    clearInterval(S.tick); S.tick = setInterval(() => { const z = S.quiz; if (!z || z.mode !== 'mock' || z.i >= z.qs.length) return clearInterval(S.tick);
      const left = Math.max(0, z.end - Date.now()), el = document.getElementById('plc-timer'); if (el) el.textContent = '⏱ ' + Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0');
      if (!left) { z.i = z.qs.length - 1; z.pick = null; next(); } }, 1000);
    go('quiz');
  }
  function mockResult() {
    const z = S.quiz, m = z.m, pct = Math.round(z.ok * 100 / z.qs.length), weak = {};
    z.wrong.forEach(w => { if (w) weak[w] = (weak[w] || 0) + 1; });
    const wk = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 3), best = (P().mk || {})[m.id];
    return `<div class="row"><button class="b w" style="padding:6px 10px" onclick="PLC.go('mocks')">✕</button><span class="mu" style="font-weight:800">📝 ${esc(m.name)} · ${m.min} min</span></div>
      <div class="k pop" style="text-align:center;background:${GRAD.blue}"><div class="kick">YOUR SCORE</div><div class="big" style="font-size:84px">${pct}%</div><div style="font-weight:800">${z.ok} of ${z.qs.length} right · ${Math.max(1, Math.round((Date.now() - z.t0) / 60000))} min${best != null && best > pct ? ' · best ' + best + '%' : ''}</div>
        <span class="pill" style="margin-top:8px;background:rgba(31,26,21,.75);color:#FFE08A;border-color:#1F1A15">Your target: 70% ${pct >= 70 ? '✅ reached' : '· ' + (70 - pct) + '% to go'}</span></div>
      <div class="bb" style="font-size:24px;margin-top:6px">SECTIONS</div>
      ${m.sec.map(([nm, , n]) => { const ok = z.secOk[nm] || 0, p = Math.round(ok * 100 / n), c = p >= 65 ? '#1E7B3A' : p >= 50 ? '#9A5B00' : '#B3261E'; return `<div class="k" style="margin:8px 0"><div class="row" style="justify-content:space-between"><b>${esc(nm)}</b><b style="color:${c}">${ok} / ${n}</b></div><div class="bar" style="margin-top:6px"><i style="width:${p}%;background:${c}"></i></div></div>`; }).join('')}
      ${wk.length ? `<div class="k" style="background:var(--ye)"><div class="kick" style="color:#9A5B00">😬 FIX THESE ${wk.length} FIRST</div><div style="margin-top:4px">${wk.map(([w, c]) => esc(w) + ' (' + c + ' wrong)').join(' · ')}</div></div>` : ''}
      <div class="row"><button class="b w" onclick="PLC.go('mocks')">← Mock tests</button><button class="b" style="flex:1;background:${GRAD.gold}" onclick="PLC.mock('${m.id}')">↺ Try again 💪</button></div>`;
  }
  function gate0() {
    const w = today().word;
    return `<div class="k glow" style="background:${GRAD.gold}"><div class="bb" style="font-size:40px">🎯 PLACEMENT</div><div style="font-weight:800;font-size:17px;margin:8px 0">Get ready for campus drives: English, Aptitude (TCS NQT · Infosys · Wipro · Accenture · AMCAT pattern), Technical for your course and 🇯🇵 Japanese.</div>
      <div style="font-weight:700">Levels 1 → 10 · company mock tests · speaking practice · certificates for your resume</div></div>
      <div class="k"><div class="bb" style="font-size:26px">🔓 UNLOCK IT IN 2 MINUTES</div>
        <div style="margin:10px 0;line-height:2;font-size:15px">1️⃣ Install the <b>Davan widget</b> on your home screen<br>2️⃣ Swipe to its 🎯 <b>Placement</b> page<br>3️⃣ Answer today's <b>Question of the day</b> on the widget<br>4️⃣ Come back here - everything opens 🎉</div>
        <div class="row"><button class="b dk" onclick="PLC.install()">📲 Install the widget</button><button class="b w" onclick="PLC.recheck()">✅ I answered - check again</button></div></div>
      <div class="k" style="background:var(--li)"><div class="kick" style="color:#5B3E96">✨ TODAY'S WORD (a taste)</div><div class="bb" style="font-size:30px;margin-top:4px">${esc(w.w.toUpperCase())}</div><div>${esc(w.m)} · <b>${esc(w.kn)}</b></div></div>`;
  }
  // v17: step-by-step answer (bank "h") + 📅 past 14 days
  const howH = q => (q.h && q.h.length ? q.h.map((x, i) => `<div>${q.h.length > 1 ? (i + 1) + '. ' : ''}${esc(x)}</div>`).join('') : `<div>${esc(q.e || '')}</div>`);
  const pastBtn = () => `<button class="b w" style="width:100%;margin-top:10px" onclick="PLC.go('qpast')">📅 Past questions & answers</button>`;
  function qpast() {
    const ap = allApt(); if (!ap.length) return hdr('📅 PAST QUESTIONS');
    let h = hdr('📅 PAST QUESTIONS') + '<div class="mu" style="margin-bottom:8px">The question of the day from the last 14 days, with the answer and how to get it. Tap a question to open it.</div>';
    const op = S.a.op == null ? 1 : S.a.op;
    for (let ago = 1; ago <= 14; ago++) { const q = ap[(((dayNo() - ago) * 7) % ap.length + ap.length) % ap.length], on = op === ago;
      const dt = new Date(Date.now() - ago * 864e5).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' });
      h += `<div class="k" style="cursor:pointer;${on ? 'background:var(--gr)' : ''}" onclick="PLC.go('qpast',{op:${on ? 0 : ago}})"><div class="row" style="justify-content:space-between"><span class="kick" style="color:#1A5C8A">${ago === 1 ? 'YESTERDAY · ' : ''}${esc(dt.toUpperCase())}</span><span class="pill" style="background:#cfe0ff">🏷 ${esc(q.tag || '')}</span></div><div style="font-weight:700;font-size:16px;margin:8px 0">${esc(q.q)}</div>` +
        (on ? `<div class="bb" style="font-size:24px">✅ ${esc(q.o[q.a].toUpperCase())}</div>${howH(q)}` : '<div class="mu"><b style="color:#1A5C8A">👀 Tap to see the answer</b></div>') + '</div>'; }
    return h;
  }
  // v16 (user, 01-Dec): tap the answered card to see the right answer + why (pick kept in this browser only - plc_qp)
  function qShow(q) {
    let mine = -1; try { const v = localStorage.getItem('plc_qp') || '', k = ist() + ':' + q.id + ':'; if (v.startsWith(k)) mine = +v.slice(k.length); } catch (e) {}
    const on = !!S.qs, short = q.o.every(o => o.length <= 12), pk = mine >= 0 ? mine : q.a;
    return `<div class="mu" style="cursor:pointer" onclick="PLC.qs()">✅ Answered today · a new one tomorrow<br><b style="color:#1A5C8A">${on ? '🙈 Hide the answer' : '👀 Tap to see the answer'}</b></div>` + (!on ? '' :
      `<div class="${short ? 'g2' : ''}" style="margin-top:8px">` + q.o.map((o, i) => { const c = i === q.a ? 'ok' : i === pk ? 'no' : '';
        return short ? `<button class="tile ${c}" onclick="PLC.qs()"><span class="kick">${'ABCD'[i]}</span><span class="bb" style="font-size:30px">${esc(o)}</span></button>` : `<button class="opt ${c}" onclick="PLC.qs()">${esc(o)}</button>`; }).join('') + '</div>' +
      `<div class="k pop" style="margin-bottom:0;background:var(--gr)"><b>✅ ANSWER · ${esc(q.o[q.a].toUpperCase())}</b>${howH(q)}${mine < 0 ? '' : `<div class="mu">${mine === q.a ? 'You got it right 🎉' : 'You picked ' + esc(q.o[mine])}</div>`}</div>`);
  }
  function qod(i) {
    const q = today().q, p = P(); if (S.a.qod != null || p.qd === ist()) return;
    S.a.qod = i; p.qd = ist(); try { localStorage.setItem('plc_qp', ist() + ':' + q.id + ':' + i); } catch (e) {} stat(q, i); put('PATCH', 'stats/' + ist() + '/q/' + q.id, { n: inc, ['p' + i]: inc }); touch(i === q.a ? 20 : 5); log('qod', q.tr, 0, i === q.a ? 1 : 0, 1); draw();
  }
  function speak() {
    const L = S.bank.speak, i = (S.a.i == null ? dayNo() : S.a.i) % L.length, s = L[i], r = S.a.res;
    return hdr('🗣️ SPEAKING', '<span class="pill" style="background:#ec4899;color:#fff;border-color:#1F1A15">🏷 HR interview</span>') +
      `<div class="k"><div class="kick" style="color:#ec4899">🎧 LISTEN, THEN SAY IT · ${i + 1}/${L.length}</div><div style="font-size:21px;font-weight:700;margin:10px 0;line-height:1.4">${esc(s.s)}</div><div class="mu">${esc(s.kn)}</div>
        <div class="row" style="margin-top:10px"><button class="b" style="background:#ec4899;color:#fff" onclick="PLC.say(${esc(JSON.stringify(s.s))})">🔊 Listen</button><button class="b w" onclick="PLC.slow(${esc(JSON.stringify(s.s))})">🐢 Slow</button></div></div>
      ${r ? `<div class="k pop">${r.err ? esc(r.err) : `<div class="row" style="justify-content:space-between"><span class="kick" style="color:var(--mu)">WHAT THE PHONE HEARD</span><span class="bb" style="font-size:40px;color:${r.pct >= 70 ? '#1E7B3A' : '#B3261E'}">${r.pct}% ${r.pct >= 70 ? '🔥' : ''}</span></div>
        <div style="font-size:18px;font-weight:700;line-height:1.9">${r.words.map(w => `<span style="padding:2px 7px;border-radius:8px;${w.good ? 'color:#1E7B3A' : 'background:#ef4444;color:#fff'}">${esc(w.w)}</span>`).join(' ')}</div><div class="mu">Heard: "${esc(r.heard)}"</div>`}</div>` : ''}
      <div style="text-align:center;margin:20px 0">${r ? '' : '<div style="height:34px">' + [0, 1, 2, 3, 4].map(k => `<span class="wv" style="animation-delay:${k * .15}s"></span>`).join('') + '</div>'}
        <button class="b" style="width:100px;height:100px;border-radius:50%;font-size:42px;background:${r && !r.err && r.pct >= 70 ? GRAD.tech : GRAD.eng};box-shadow:3px 3px 0 #1F1A15,0 0 34px rgba(236,72,153,.45)" onclick="PLC.mic(${i})">🎤</button><div class="mu" style="margin-top:10px;font-weight:700">${r ? 'Tap to try again' : 'Tap and say it 🎙️'}</div></div>
      <div class="row"><button class="b w" onclick="PLC.go('speak',{i:${(i + L.length - 1) % L.length}})">‹ Previous</button><button class="b w" style="flex:1" onclick="PLC.go('speak',{i:${(i + 1) % L.length}})">Next sentence ›</button></div>` + nav('speak');
  }
  function mic(i) {
    const s = S.bank.speak[i];
    listen('en-IN', (heard, err) => { if (err) { S.a = { i, res: { err } }; return draw(); }
      const c = compare(s.s, heard); S.a = { i, res: Object.assign({ heard }, c) };
      const p = P(); p.sp = (p.sp || 0) + 1; touch(c.pct >= 70 ? 15 : 5); log('speak', 'english', 0, c.pct, 100); draw(); });
  }
  function jpV() {
    const L = S.bank.jp, i = (S.a.i == null ? dayNo() : S.a.i) % L.length, w = L[i], open = S.a.open, t = track('japanese'), n = lv('japanese');
    return hdr('🇯🇵 JAPANESE', '<span class="pill" style="background:#ef4444;color:#fff;border-color:#1F1A15">JLPT N5 path</span>') +
      `<button class="k" style="width:100%;min-height:270px;background:${GRAD.jp};cursor:pointer;text-align:center;font-family:inherit;color:#fff" onclick="PLC.go('jp',{i:${i},open:${!open}})">
        <div style="font-size:66px;font-weight:800">${esc(w.j)}</div>${open ? `<div style="font-size:22px;font-weight:800">${esc(w.r)} · ${esc(w.ks)}</div><div style="font-size:18px;font-weight:800;background:rgba(31,26,21,.35);border-radius:12px;padding:6px 12px;display:inline-block;margin:8px 0">ಕನ್ನಡ: ${esc(w.kn)}</div><div style="font-weight:700">English: ${esc(w.en)}</div>` : '<div style="font-weight:800;margin-top:8px">tap to flip 🔄</div>'}</button>
      <div class="row"><button class="b w" onclick="PLC.say(${esc(JSON.stringify(w.j))},'ja-JP')">🔊 Hear it</button><button class="b dk" style="flex:1" onclick="PLC.go('jp',{i:${(i + 1) % L.length}})">Next →</button></div>
      <div class="k"><div class="kick" style="color:#c47f00">YOUR PATH TO N5 🗾</div>${t.levels.map(l => { const st = l.n <= n ? 'done' : l.n === n + 1 ? 'now' : 'lock';
        return `<div class="row" style="margin-top:8px;cursor:pointer" onclick="PLC.go('track',{t:'japanese',sel:${l.n}})"><span class="lv" style="width:30px;height:30px;font-size:14px;box-shadow:none;background:${st === 'done' ? '#22c55e' : st === 'now' ? '#f0a500' : '#FFF1C4'}">${st === 'done' ? '✓' : st === 'now' ? '⚡' : '🔒'}</span><span style="flex:1;font-weight:700">${esc(l.name)}</span><span class="mu">${st === 'done' ? 'done' : st === 'now' ? 'start →' : 'locked'}</span></div>`; }).join('')}</div>
      <div class="k" style="background:var(--ye);font-size:14px;line-height:1.5">ಅ-ಕ-ಸ <b>Kannada helps:</b> Japanese letters are sounds, like ಕ, ಸ, ಮ - so every word is also shown in Kannada letters. 💼 <b>Why Japanese?</b> Japan is hiring skilled workers from India, and many IT companies have Japanese clients.</div>`;
  }
  function cert() {
    const p = P(), have = tracks().map(t => ({ t, n: lv(t.id) })).filter(x => x.n >= 2);
    const tier = n => n >= 10 ? ['👑 GOLD · PRO', '#f0a500'] : n >= 5 ? ['🥈 SILVER', '#9aa4b2'] : ['🥉 BRONZE', '#c47f3a'];
    const c = S.a.c != null ? have.find(x => x.t.id === S.a.c) : null;
    if (c) { const [nm, col] = tier(c.n), id = 'DVP-' + key(S.o.id).slice(-8) + '-' + c.t.id.toUpperCase() + '-' + c.n;
      return `<div class="row">${back('cert')}<button class="b" onclick="window.print()">⬇ Save PDF / print</button></div>
        <div class="k" style="text-align:center;border:6px double ${col};background:#fffaf2"><div style="font-weight:800;letter-spacing:1px"><span style="color:#2B2A84">DA</span><span style="color:#D3262E">V</span><span style="color:#2B2A84">AN</span> · PLACEMENT</div>
        <div style="font-family:Georgia,serif;font-size:26px;color:#5C3D05;margin:8px 0">Certificate of Achievement</div><div class="mu">This is to certify that</div><div style="font-family:Georgia,serif;font-size:28px">${esc(S.o.name)}</div><div class="mu">${esc(S.o.cls || '')}</div>
        <p style="font-size:15px">has completed level ${c.n} of <b>${esc(c.t.name)}</b> on Davan Placement.</p><span class="pill" style="background:${col}">${nm}</span><div class="mu" style="margin-top:10px">${ist()} · ID ${id}</div>
        <div style="margin-top:10px">${qrSvg(vurl(c), 120)}</div><div class="mu" style="font-size:11px">Scan to verify</div></div>` + certShare(c, nm, id); }
    return `<div class="row">${back()}<h2>🏅 CERTIFICATES</h2></div>` + (have.length ? have.map(x => `<button class="tr k" style="width:100%;background:var(--ye)" onclick="PLC.go('cert',{c:'${x.t.id}'})">${tier(x.n)[0]} · ${esc(x.t.name)} · level ${x.n}</button>`).join('') : '<div class="k">Clear level 2 of any track to earn your first 🥉 certificate.</div>') + `<div class="k mu">Add them to your resume and LinkedIn (Licences &amp; certifications).</div>`;
  }

  // ── v9 (user, 23-Oct-2026: "build the report card" - mockup v4 part 2): 📊 MY REPORT = graphics + a written report made by code from the
  // student's own numbers (same rules as the widgets' PlcRep.java) + 🔊 Read. Reads: prog of the same role (rank, class average, college
  // averages per level / mock - cached 30 min), log/<ID> last 300 rows (questions per day), coach/<ID> (the AI coach note the Cloudflare
  // worker writes every Sunday for Ready 70+).
  const TRN = { quant: 'Quant', reason: 'Reasoning', verbal: 'Verbal', english: 'English', japanese: 'Japanese', bca: 'BCA Technical', bba: 'BBA Technical', bcom: 'BCom Technical' };
  // v12 (user, 23-Oct-2026: "the voice should say BCA 5th sem A section"): Davan-BCA-Sem5-SecA -> BCA 5th semester, section A
  const clsName = c => { const m = /-([A-Za-z]+)-Sem(\d)-Sec([A-Z])$/.exec(String(c || '')); if (!m) return String(c || ''); const n = +m[2], k = m[1].toUpperCase() === 'BCOM' ? 'BCom' : m[1].toUpperCase(); return k + ' ' + n + (['th', 'st', 'nd', 'rd'][n] || 'th') + ' semester, section ' + m[3]; };
  function repLoad(id) {
    const role = (S.o.role === 'stf' ? 'stf' : 'stu');
    if (S.rep && S.rep.id === id && Date.now() - S.rep.at < 30 * 60000) return;
    S.rep = { id, at: Date.now(), busy: true };
    Promise.all([get('prog', 'orderBy=%22r%22&equalTo=%22' + role + '%22').catch(() => ({})), get('log/' + id, 'orderBy=%22$key%22&limitToLast=300').catch(() => ({})), get('coach/' + id).catch(() => null)])
      .then(([pr, lg, co]) => { S.rep = { id, at: Date.now(), peers: Object.entries(pr || {}).map(([k, v]) => Object.assign({ id: k }, v)), log: Object.values(lg || {}), coach: co }; draw(); })
      .catch(() => { S.rep = { id, at: Date.now(), peers: [], log: [], coach: null }; draw(); });
  }
  function repData() {
    const p = P(), r = ready(), me = S.o.id, R = S.rep || {}, peers = (R.peers || []).filter(x => (x.xp || 0) > 0);
    const rsOf = x => x.id === me ? r.all : (x.rs || 0), n = Math.max(peers.length, 1), rank = 1 + peers.filter(x => x.id !== me && rsOf(x) > r.all).length;
    const cls = peers.filter(x => x.c && x.c === p.c), clsAvg = cls.length ? Math.round(cls.reduce((a, x) => a + rsOf(x), 0) / cls.length) : null;
    const avgOf = (fn) => { const v = peers.map(fn).filter(x => typeof x === 'number'); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const tt = (S.bank.tracks.find(t => t.g === 'tech' && t.course === S.o.course) || {}).id || '';
    const parts = [], full = [], top = [];
    // 1 where you stand
    parts.push(['Where you stand', 'Your Ready score is ' + r.all + ' out of 100. ' + (peers.length > 1 ? 'That makes you number ' + rank + ' of ' + peers.length + (S.o.role === 'stf' ? ' staff learners. ' : ' students in the college. ') : '') +
      'You have ' + (p.xp || 0) + ' XP from ' + (p.d || 0) + (p.d === 1 ? ' day' : ' days') + ' of practice' + ((p.st || 0) > 1 ? ', and you have practised ' + p.st + ' days in a row.' : '.')]);
    // 2 going well
    if (r.e >= 30) full.push('English is complete: 30 out of 30.'); if (tt && r.t >= 30) full.push((TRN[tt] || 'Technical') + ' is complete: 30 out of 30.');
    ['quant', 'reason', 'verbal'].forEach(t => { if (lv(t) >= 10) top.push(TRN[t]); });
    if (top.length) full.push('In ' + top.join(' and ') + ' you reached level 10, the top level.');
    const mk = p.mk || {}, mb = Object.entries(mk).sort((a, b) => b[1] - a[1])[0];
    if (mb) { const m = (S.bank.mocks || []).find(x => x.id === mb[0]), ca = avgOf(x => (x.mk || {})[mb[0]]); full.push('Your best ' + (m ? m.name : 'mock') + ' score is ' + mb[1] + '%' + (ca != null && peers.length > 2 ? ', while the college average on that mock is ' + ca + '%.' : '.')); }
    parts.push(['What is going well', full.length ? full.join(' ') : 'You have made a start. Every level you clear adds to your Ready score, so the first test is the most important step.']);
    // 3 holding back
    const comp = [['Aptitude', r.a, 40, ['quant', 'reason', 'verbal']], ['English', r.e, 30, ['english']], ['Technical', r.t, 30, tt ? [tt] : []]].filter(c => c[3].length).sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
    if (comp && comp[1] < comp[2]) {
      const low = comp[3].map(t => [t, lv(t)]).sort((a, b) => a[1] - b[1]), lowL = low.filter(x => x[1] < 10);
      let t = comp[0] + ' gives you only ' + comp[1] + ' of ' + comp[2] + ' points, because ' + lowL.map(x => TRN[x[0]] + ' is at level ' + x[1]).join(' and ') + '.';
      const w = lowL[0], avg = w ? avgOf(x => (x.best || {})[w[0] + '_' + (w[1] + 1)]) : null;
      if (w && avg != null && avg < 65 && peers.length > 2) t += ' ' + TRN[w[0]] + ' level ' + (w[1] + 1) + ' is one of the hardest tests in the college right now: the average score is ' + avg + '%, so read the lesson cards before the test.';
      parts.push(['What is holding you back', t]);
    } else parts.push(['What is holding you back', 'Nothing in the main tracks - every part of your Ready score is full. Keep it fresh with the mock tests and the Saturday challenge.']);
    // 4 compare
    if (clsAvg != null && cls.length > 1) parts.push(['How you compare', 'The average Ready score in ' + clsName(p.c) + ' is ' + clsAvg + '. Yours is ' + r.all + (clsAvg > 0 && r.all >= clsAvg * 2 ? ', about ' + Math.round(r.all / clsAvg) + ' times your class average.' : r.all >= clsAvg ? ', above your class average.' : ', ' + (clsAvg - r.all) + ' points below your class average - a few levels will change that.')]);
    // 5 next
    const left = ['quant', 'reason', 'verbal', 'english'].concat(tt ? [tt] : []).reduce((a, t) => a + Math.max(0, 10 - lv(t)), 0);
    parts.push(['What to do next', left ? (comp && comp[1] < comp[2] ? 'Clear the next levels in ' + comp[3].filter(t => lv(t) < 10).map(t => TRN[t]).join(' and ') + '. ' : '') + left + ' levels are left to 👑 Pro level. At 2 levels a day that is about ' + Math.ceil(left / 2) + (Math.ceil(left / 2) === 1 ? ' day.' : ' days.') + ' Then the Saturday Challenge and, later, the live AI interview open for you.'
      : 'You have cleared every level - you are at 👑 Pro level. Keep sharp with the mock tests and the Saturday challenge.']);
    // questions per day (last 7 days) + % right
    const days = []; for (let i = 6; i >= 0; i--) days.push(ist(Date.now() - i * 864e5));
    const per = {}; (R.log || []).forEach(x => { const d = ist(x.t); if (!days.includes(d)) return; per[d] = per[d] || { q: 0, ok: 0 }; per[d].q += x.of || 0; per[d].ok += x.s || 0; });
    return { r, rank, n: peers.length, clsAvg, parts, days, per };
  }
  function repV() {
    repLoad(S.o.id); const R = S.rep || {};
    if (R.busy) return `<div class="row">${back()}<h2>📊 MY REPORT</h2></div><div class="mu" style="margin-top:12px">Making your report…</div>`;
    const d = repData(), p = P(), mx = Math.max(1, ...d.days.map(x => (d.per[x] || {}).q || 0));
    S.repSay = d.parts.map(x => x[0] + '. ' + x[1]).join(' ') + (R.coach && R.coach.text ? ' Your coach says: ' + R.coach.text : '');
    const bar = (lbl, v, of, g) => `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><span style="width:104px;font-weight:800;font-size:13px">${lbl}</span><div class="bar" style="flex:1"><i style="width:${Math.min(100, Math.round(v * 100 / of))}%;${g ? 'background:linear-gradient(90deg,#22c55e,#14b8a6)' : ''}"></i></div><b style="font-size:12px;margin-left:6px">${v}/${of}</b></div>`;
    return `<div class="row" style="flex-wrap:nowrap">${back()}<div style="flex:1;min-width:0"><div class="mu">${esc(S.o.name || '')}${p.c ? ' · ' + esc(p.c) : ''}</div><h2>📊 MY REPORT</h2></div><button class="b dk" onclick="PLC.repRead(this)">🔊 Read</button></div>
      <div class="k" style="background:${GRAD.gold};display:flex;gap:12px;align-items:center"><div style="width:92px;height:92px;border-radius:50%;background:conic-gradient(#1F1A15 0 ${d.r.all}%,rgba(255,255,255,.55) ${d.r.all}% 100%);display:flex;align-items:center;justify-content:center;flex:0 0 auto"><div style="width:68px;height:68px;border-radius:50%;background:var(--cr);display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="bb" style="font-size:34px">${d.r.all}</span><span style="font-size:10px;font-weight:800">/ 100</span></div></div>
        <div style="font-weight:700">${d.n > 1 ? '#' + d.rank + ' of ' + d.n + '<br>' : ''}${p.xp || 0} XP · ${p.d || 0} days<br>🔥 ${p.st || 0}-day streak</div></div>
      <div class="k"><div class="kick">📅 QUESTIONS PER DAY · LAST 7 DAYS</div><div style="display:flex;gap:6px;align-items:flex-end;height:110px;margin-top:10px">${d.days.map(x => { const v = d.per[x] || { q: 0, ok: 0 }; return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;justify-content:flex-end;height:100%"><span style="font-size:10px;font-weight:800">${v.q ? Math.round(v.ok * 100 / v.q) + '%' : ''}</span><div style="width:100%;height:${Math.max(3, Math.round(v.q * 70 / mx))}px;border:1.5px solid var(--ink);border-radius:6px;background:${v.q ? 'linear-gradient(180deg,#f0a500,#ff6b3d)' : '#fff'}"></div><span style="font-size:10px" class="mu">${new Date(x + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })}</span></div>`; }).join('')}</div><div class="mu" style="margin-top:4px">bar = questions answered · number = % right</div></div>
      <div class="k"><div class="kick">💪 WHERE YOUR SCORE COMES FROM</div>${bar('🧠 Aptitude', d.r.a, 40, d.r.a >= 40)}${bar('🗣 English', d.r.e, 30, d.r.e >= 30)}${bar('💻 Technical', d.r.t, 30, d.r.t >= 30)}${d.clsAvg != null ? `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><span style="width:104px;font-weight:800;font-size:13px">You vs class</span><div class="bar" style="flex:1"><i style="width:${d.r.all}%"></i></div><b style="font-size:12px;margin-left:6px">${d.r.all} vs ${d.clsAvg}</b></div>` : ''}</div>
      <div class="k"><div class="kick">📝 YOUR REPORT, IN WORDS · 🔊 tap Read to hear it</div>${d.parts.map(x => `<div style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-top:12px">${esc(x[0])}</div><div style="margin-top:4px">${esc(x[1])}</div>`).join('')}</div>
      ${fbMonthCard()}
      ${R.coach && R.coach.text ? `<div class="k" style="background:var(--li)"><div class="kick">✨ YOUR AI COACH SAYS · ${esc(new Date(R.coach.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))}</div><div style="margin-top:6px;white-space:pre-wrap">${esc(R.coach.text)}</div></div>` : (d.r.all >= 70 ? `<div class="k" style="background:var(--li)"><div class="kick">✨ YOUR AI COACH</div><div class="mu" style="margin-top:4px">Your personal coach note comes on Sunday evening.</div></div>` : '')}`;
  }
  // v13 (S4 leftovers): once a month the report card asks "is the college helping your placement?" - also in the browser app (backup for
  // students without the widget). Same record as the widgets: learn/fb/<ID>/<time> {m: 'month', tap, why, txt, app: 'web'}; prog.fbm = the month.
  const FBM_WHY = { yes: ['This Placement training', 'My teachers', 'Mock tests', 'Daily practice'], bit: ['More mock tests', 'Company visits and drives', 'Interview practice', 'Spoken English classes'] };
  function fbMonthCard() {
    const mo = ist().slice(0, 7); if (S.o.preview || P().fbm === mo) return '';
    const a = S.fbm || {}; if (a.sent) return `<div class="k" style="background:var(--li)"><div class="kick">🙏 THANK YOU</div><div>+10 XP · your words help us make Placement better.</div></div>`;
    const tapB = (k, l) => `<button class="chip ${a.tap === k ? 'on' : ''}" onclick="PLC.fbm('tap','${k}')">${l}</button>`;
    return `<div class="k" style="background:var(--li)"><div class="kick">💬 IS DAVAN COLLEGE HELPING YOUR PLACEMENT?</div>
      <div class="row" style="margin-top:8px">${tapB('yes', '👍 Yes')}${tapB('bit', '🙂 A bit')}${tapB('no', '👎 Not really')}</div>
      ${a.tap ? `<div style="font-weight:700;margin-top:10px">💬 ${a.tap === 'yes' ? 'What helps you most?' : 'What should the college do more?'}</div><div class="row" style="margin-top:6px">${FBM_WHY[a.tap === 'yes' ? 'yes' : 'bit'].map(w => `<button class="chip ${a.why === w ? 'on' : ''}" onclick="PLC.fbm('why',${esc(JSON.stringify(w))})">${esc(w)}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input id="plc-fbm-t" placeholder="Say more (optional)" style="flex:1;min-width:0;border:2px solid var(--ink);border-radius:14px;padding:10px;font:600 14px 'DM Sans',sans-serif"><button class="b dk" onclick="PLC.fbm('send')">Send</button></div>` : ''}
      <div class="mu" style="margin-top:6px">+10 XP · once a month</div></div>`;
  }
  function fbm(k, v) {
    S.fbm = S.fbm || { key: String(Date.now()) }; const a = S.fbm, mo = ist().slice(0, 7);
    if (k === 'tap') { const first = !a.tap; a.tap = v; if (first) { P().fbm = mo; touch(10); } }
    else if (k === 'why') a.why = v;
    else if (k === 'send') { const t = ((document.getElementById('plc-fbm-t') || {}).value || '').trim().slice(0, 600); if (t) a.txt = t; a.sent = 1; }
    put('PUT', 'fb/' + S.o.id + '/' + a.key, { t: +a.key, m: 'month', tap: a.tap || '', why: a.why || '', txt: a.txt || '', app: 'web' });
    draw();
  }
  function repRead(b) {   // v12: read without emoji, PRO said as the word Pro
    try { if (speechSynthesis.speaking) { speechSynthesis.cancel(); if (b) b.textContent = '🔊 Read'; return; }
      const u = new SpeechSynthesisUtterance(String(S.repSay || '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '').replace(/PRO/g, 'Pro')); u.lang = 'en-IN'; u.rate = .95; u.onend = () => { if (b) b.textContent = '🔊 Read'; }; speechSynthesis.speak(u); if (b) b.textContent = '⏹ Stop'; } catch (e) {}
  }
  // ── v8 (user, 23-Oct-2026: "build the Placement AI feedback"): Super Admin 💬 Feedback - the one-tap answers from the widgets
  // (DB4 learn/fb/<ID>/<time> {t, m: lvl|mock|stuck, tr, l, pct, tap, why, txt, app}) + an AI summary (S.o.ai = the staff app's aiAsk),
  // saved to learn/fb_sum {at, text, n} so it shows without asking the AI again.
  const FB_TAP = { easy: '😴 too easy', right: '👍 just right', hard: '😵 too hard', real: '😀 felt real', bit: '🙂 a bit', no: '😕 not really', much: '🚀 much more ready', same: '😐 the same', yes: '👍 yes' };
  const FB_M = { lvl: 'Level test', mock: 'Mock test', stuck: '3rd failed try', sat: 'Saturday challenge', r70: 'Reached Ready 70', month: 'Monthly: is the college helping?' };
  function fbRows() { const out = []; Object.entries(S.fb || {}).forEach(([id, x]) => Object.values(x || {}).forEach(r => { if (r && r.t) out.push(Object.assign({ id }, r)); })); return out.sort((a, b) => b.t - a.t); }
  function fbV() {
    if (!S.fb) { Promise.all([get('fb'), get('fb_sum'), loadAll()]).then(([f, sm]) => { S.fb = f || {}; S.fbSum = sm || null; draw(); }).catch(e => { S.el.innerHTML = '<div class="plc">Could not read: ' + esc(e.message) + '</div>'; }); return '<div>Loading…</div>'; }
    const rows = fbRows(), tday = rows.filter(r => new Date(r.t + 5.5 * 3600e3).toISOString().slice(0, 10) === new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10)).length;
    const tal = {}; rows.forEach(r => { const k = (FB_M[r.m] || r.m) + (r.m === 'mock' ? '' : ' · ' + (r.tr || '')); tal[k] = tal[k] || {}; tal[k][r.tap] = (tal[k][r.tap] || 0) + 1; });
    const why = {}; rows.forEach(r => { if (r.why) why[r.why] = (why[r.why] || 0) + 1; });
    const words = rows.filter(r => r.txt), nm = r => ((S.all || {})[r.id] || {}).n || r.id, cl = r => ((S.all || {})[r.id] || {}).c || '';
    S.fbText = ['Placement feedback ' + new Date().toLocaleDateString('en-IN'), 'answers ' + rows.length + ' · words ' + words.length,
      ...Object.entries(tal).map(([k, v]) => k + ': ' + Object.entries(v).map(([t, n]) => (FB_TAP[t] || t) + ' ' + n).join(', ')),
      'why: ' + Object.entries(why).sort((a, b) => b[1] - a[1]).map(([w, n]) => w + ' ' + n).join(', '),
      ...words.slice(0, 60).map(r => '- ' + nm(r) + ' (' + cl(r) + ', ' + (FB_M[r.m] || r.m) + ' ' + (r.tr || '') + (r.l ? ' L' + r.l : '') + ', ' + (FB_TAP[r.tap] || r.tap || '') + '): ' + r.txt)].join('\n');
    const sm = S.fbSum;
    return `<div class="row">${back()}<h2>💬 FEEDBACK</h2><span class="pill" style="background:#ffc9c9">Super Admin only</span><button class="b w" onclick="PLC.fbReload()">⟳</button><button class="b w" onclick="PLC.fbCopy(this)">📋 Copy</button></div>
      <div class="g2" style="margin-top:10px"><div class="k" style="margin:0;text-align:center"><div class="big" style="font-size:44px">${rows.length}</div><div class="kick">ANSWERS</div></div>
        <div class="k" style="margin:0;text-align:center"><div class="big" style="font-size:44px">${tday}</div><div class="kick">TODAY</div></div></div>
      <div class="k" style="background:var(--li)"><div class="kick">✨ WHAT STUDENTS SAY · AI SUMMARY</div>
        <div id="plc-fbsum" style="white-space:pre-wrap;margin-top:6px;font-size:14px">${sm && sm.text ? esc(sm.text) + '<div class="mu" style="margin-top:6px">' + esc(new Date(sm.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })) + ' · from ' + (sm.n || 0) + ' answers</div>' : '<span class="mu">No summary yet.</span>'}</div>
        ${S.o.ai ? `<div class="row" style="margin-top:8px"><button class="b dk" id="plc-fbai" onclick="PLC.fbAi()">✨ Sum up with AI</button><span class="mu">uses 1 AI answer</span></div>` : ''}</div>
      <div class="k"><div class="kick">👆 ONE-TAP ANSWERS</div>${Object.keys(tal).length ? Object.entries(tal).map(([k, v]) => `<div style="margin-top:8px"><b>${esc(k)}</b><div class="row" style="margin-top:4px">${Object.entries(v).map(([t, n]) => `<span class="pill">${esc(FB_TAP[t] || t)} · ${n}</span>`).join('')}</div></div>`).join('') : '<div class="mu">Nobody has answered yet. Answers come from the widgets after a level test or a mock.</div>'}</div>
      ${Object.keys(why).length ? `<div class="k"><div class="kick">🤔 WHY</div><div class="row" style="margin-top:6px">${Object.entries(why).sort((a, b) => b[1] - a[1]).map(([w, n]) => `<span class="pill" style="background:var(--cr)">${esc(w)} · ${n}</span>`).join('')}</div></div>` : ''}
      <div class="k"><div class="kick">✍️ IN THEIR OWN WORDS · ${words.length}</div>${words.slice(0, 100).map(r => `<div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:8px;margin-top:10px">${face({ id: r.id, n: nm(r), r: r.app === 'stf' ? 'stf' : 'stu' }, 32)}<div style="min-width:0"><b>${esc(nm(r))}</b> <span class="mu">${esc(cl(r))}</span><div>${esc(r.txt)}</div>${r.ai ? `<div style="margin-top:3px;color:#6b4ea3">✨ ${esc(r.ai)}</div>` : ''}<div class="mu">${esc((FB_M[r.m] || r.m) + ' · ' + (r.tr || '') + (r.l ? ' L' + r.l : '') + ' · ' + (FB_TAP[r.tap] || r.tap || '') + (r.why ? ' · ' + r.why : '') + ' · ' + new Date(r.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }))}</div></div></div>`).join('') || '<div class="mu" style="margin-top:6px">No written answers yet.</div>'}</div>`;
  }
  async function fbAi() {
    const b = document.getElementById('plc-fbai'), box = document.getElementById('plc-fbsum'); if (!S.o.ai || !box) return;
    if (!fbRows().length) { box.textContent = 'No answers yet - nothing to sum up.'; return; }
    if (b) b.disabled = true; box.textContent = '🤖 Reading the answers…';
    try {
      const r = await S.o.ai('These are students\' feedback answers about the Placement training in our college app (one-tap answers, reasons and their own words):\n\n' + S.fbText.slice(0, 7000),
        { system: 'You help the head of Davan College, Davangere understand student feedback on placement training. Write plain, short English. Give: 1) what helps students most, 2) what is hard or confusing (with the level / track), 3) what they want next, 4) one or two quotes. Use only what is in the answers; never invent numbers.', max: 700, task: 'plc_fb_sum' });
      if (!r.ok) { box.textContent = '⚠ ' + r.msg; return; }
      S.fbSum = { at: Date.now(), text: r.text, n: fbRows().length }; await put('PUT', 'fb_sum', S.fbSum); draw();
    } catch (e) { box.textContent = '⚠ ' + e.message; } finally { if (b) b.disabled = false; }
  }
  // ── Super Admin: report + question bank ──
  async function loadAll() { if (!S.all || Date.now() - S.allAt > 120000) { S.all = (await get('prog')) || {}; S.allAt = Date.now(); S.qs = (await get('qs')) || {}; S.st = (await get('stats/' + ist())) || {}; } }
  function report() {
    if (!S.all) { loadAll().then(draw).catch(e => { S.el.innerHTML = '<div class="plc">Could not read: ' + esc(e.message) + '</div>'; }); return '<div>Loading…</div>'; }
    const f = S.a.f || 'stu', min = S.a.min || 0, d7 = ist(Date.now() - 7 * 864e5);
    const rows = Object.entries(S.all).map(([id, p]) => Object.assign({ id }, p)).filter(p => (f === 'all' || p.r === f || (f === 'BCA' || f === 'BBA' || f === 'BCOM') && p.r === 'stu' && String(p.c).toUpperCase().replace(/[.\s]/g, '').includes(f)) && (p.rs || 0) >= min).sort((a, b) => (b.rs || 0) - (a.rs || 0) || (b.xp || 0) - (a.xp || 0));
    const all = Object.values(S.all), act = Object.keys(S.st.act || {}).length, wk = all.filter(p => (p.ld || '') >= d7).length, t = today(), qs = (S.st.q || {})[t.q ? t.q.id : ''] || {};
    const cls = {}; all.filter(p => p.r === 'stu').forEach(p => { cls[p.c] = (cls[p.c] || 0) + 1; });
    const sel = S.a.sel && S.all[S.a.sel];
    return `<div class="row">${back()}<h2>📊 PLACEMENT REPORT</h2><span class="pill" style="background:#ffc9c9">Super Admin only</span><button class="b w" onclick="PLC.reload()">⟳</button></div>
      <div class="g2" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['ACTIVE TODAY', act], ['THIS WEEK', wk], ['LEARNERS', all.length], ['LEVELS CLEARED', all.reduce((s, p) => s + Object.values(p.lv || {}).reduce((a, b) => a + b, 0), 0)]].map(([a, b]) => `<div class="k" style="margin:0"><div class="kick">${a}</div><div class="big" style="font-size:40px">${b}</div></div>`).join('')}</div>
      ${(() => { if (S.flags === undefined) { S.flags = null; get('flag').then(f => { S.flags = f || {}; draw(); }).catch(() => { S.flags = {}; }); }   // v11: 🚩 PRO checks (S6 anti-cheat)
        const fl = []; Object.entries(S.flags || {}).forEach(([id, x]) => Object.values(x || {}).forEach(r => fl.push(Object.assign({ id }, r)))); fl.sort((a, b) => b.t - a.t);
        return fl.length ? `<div class="k" style="background:#ffe1e1"><div class="kick">🚩 PRO CHECKS · ${fl.length}</div><div class="mu">A PRO try with 3+ very fast answers (under 2 s) or leaving the app. Nothing is blocked - talk to the student if it repeats.</div>${fl.slice(0, 30).map(r => `<div class="row" style="flex-wrap:nowrap;gap:8px;margin-top:8px">${face({ id: r.id, n: r.n || r.id, r: 'stu' }, 28)}<div style="min-width:0"><b>${esc(r.n || r.id)}</b> <span class="mu">${esc((r.tr || '') + ' PRO ' + (r.k || '') + ' · ' + (r.pct || 0) + '% · fast ' + (r.fast || 0) + ' · left the app ' + (r.away || 0) + ' · ' + (r.sec || 0) + ' s · ' + new Date(r.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }))}</span></div></div>`).join('')}</div>` : ''; })()}
      ${(() => { const st = all.filter(p => p.r === 'stu'), t0 = ist(), d3 = ist(Date.now() - 3 * 864e5);   // v10 (user, 23-Oct): new / moved up / stopped
        const v = [['🆕 NEW TODAY', st.filter(p => p.fd === t0).length], ['🆕 NEW · 7 DAYS', st.filter(p => p.fd && p.fd >= d7).length], ['⬆ MOVED UP TODAY', st.filter(p => p.lu === t0).length], ['⬆ MOVED UP · 7 DAYS', st.filter(p => p.lu && p.lu >= d7).length], ['😴 STOPPED 3+ DAYS', st.filter(p => p.ld && p.ld < d3).length]];
        return `<div class="row" style="flex-wrap:nowrap;overflow-x:auto;gap:6px;margin-top:8px">${v.map(([a, b]) => `<div class="k" style="margin:0;min-width:96px;background:var(--li)"><div class="kick" style="font-size:9px">${a}</div><div class="bb" style="font-size:26px">${b}</div></div>`).join('')}</div><div class="mu">Students only. New = first answer (counted from 23-Oct-2026); moved up = cleared a level.</div>`; })()}
      ${(() => { const j = (S.st || {}).jp || {}; return `<div class="k" style="margin-top:8px"><b>🇯🇵 Japanese word today:</b> heard ${j.h || 0} · repeated ${j.r || 0} · got it ${j.g || 0} <span class="mu">(widget taps; v13)</span></div>`; })()}
      <div class="k" style="background:var(--li)"><b>Today:</b> word <b>${esc(t.word.w)}</b> · question "${esc(t.q ? t.q.q : '')}" · answered ${qs.n || 0}${t.q ? ' · picks ' + t.q.o.map((o, i) => esc(o) + ' ' + (qs['p' + i] || 0)).join(' / ') : ''}</div>
      <div class="row">${['stu', 'stf', 'BCA', 'BBA', 'BCOM', 'all'].map(x => `<button class="b ${f === x ? 'dk' : 'w'}" onclick="PLC.go('report',{f:'${x}',min:${min}})">${{ stu: 'Students', stf: 'Staff', all: 'All' }[x] || x}</button>`).join('')}
        ${[0, 45, 70].map(m => `<button class="b ${min === m ? 'dk' : 'w'}" onclick="PLC.go('report',{f:'${f}',min:${m}})">${m ? 'Ready ' + m + '+' : 'Any score'}</button>`).join('')}<button class="b" onclick="PLC.csv()">⬇ CSV</button></div>
      ${sel ? `<div class="k" style="background:var(--ye)"><b>${esc(sel.n)}</b> · ${esc(sel.c)} · Ready ${sel.rs || 0} · ${sel.xp || 0} XP · 🔥 ${sel.st || 0} · ${sel.d || 0} days · last ${esc(sel.ld || '-')}<div>Levels: ${esc(Object.entries(sel.lv || {}).map(([k, v]) => k + ' ' + v).join(' · ') || 'none yet')}</div><div id="plc-log" class="mu">Loading tries…</div>
        <button class="b dk" onclick="PLC.previewOf('${esc(S.a.sel)}')">👀 Open their Placement page (preview)</button></div>` : ''}
      <div class="k" style="overflow-x:auto"><table><tr><th>Name</th><th>Class</th><th>Ready</th><th>XP</th><th>🔥</th><th>Days</th><th>Last</th><th>Levels</th></tr>
      ${rows.slice(0, 400).map(p => `<tr class="${S.a.sel === p.id ? 'sel' : ''}" style="cursor:pointer" onclick="PLC.go('report',{f:'${f}',min:${min},sel:'${esc(p.id)}'})"><td><div class="row" style="flex-wrap:nowrap;gap:6px">${face(p, 26)}<span>${esc(p.n)}</span></div></td><td>${esc(p.c)}</td><td><b>${p.rs || 0}</b></td><td>${p.xp || 0}</td><td>${p.st || 0}</td><td>${p.d || 0}</td><td>${esc(p.ld || '')}</td><td>${Object.values(p.lv || {}).reduce((a, b) => a + b, 0)}</td></tr>`).join('')}</table>${rows.length ? '' : '<div class="mu">Nobody yet.</div>'}</div>
      <div class="k"><b>Students by class</b><div class="mu">${Object.entries(cls).sort().map(([c, n]) => esc(c) + ': ' + n).join(' · ') || '-'}</div></div>`;
  }
  async function showLog(id) {
    try { const l = (await get('log/' + id, 'orderBy="$key"&limitToLast=12')) || {};
      const el = document.getElementById('plc-log'); if (el) el.innerHTML = Object.values(l).reverse().map(x => esc(new Date(x.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' · ' + ({ prac: 'practice', test: 'test', qod: 'question of the day', speak: 'speaking' }[x.k] || x.k) + ' · ' + x.tr + (x.l ? ' L' + x.l : '') + ' · ' + x.s + '/' + x.of)).join('<br>') || 'No tries yet';
    } catch (e) {}
  }
  function qbank() {
    if (!S.qs) { loadAll().then(draw); return '<div>Loading…</div>'; }
    const tid = S.a.t || 'quant', t = track(tid), n0 = dayNo(), ap = allApt();
    const days = [0, 1, 2, 3, 4, 5, 6].map(k => { const n = n0 + k; return { d: ist(Date.now() + k * 864e5), w: S.bank.words[n % S.bank.words.length].w, q: ap.length ? ap[(n * 7) % ap.length].q : '' }; });
    return `<div class="row">${back()}<h2>📚 QUESTION BANK</h2><span class="pill" style="background:#ffc9c9">Super Admin only</span></div>
      <div class="k" style="background:var(--li)"><b>📅 Coming next</b>${days.map(x => `<div class="mu">${x.d} · <b>${esc(x.w)}</b> · ${esc(x.q)}</div>`).join('')}</div>
      <div class="row">${S.bank.tracks.map(x => `<button class="b ${x.id === tid ? 'dk' : 'w'}" onclick="PLC.go('qbank',{t:'${x.id}'})">${x.emoji} ${esc(x.name)}</button>`).join('')}</div>
      ${t.levels.map(l => `<div class="k"><b>Level ${l.n} · ${esc(l.name)}</b> <span class="pill">🏷 ${esc(l.tag)}</span><div class="mu">Lesson: ${l.cards.map(c => esc(c.t)).join(' · ')}</div>
        <table><tr><th>Question</th><th>Answer</th><th>% right</th><th>Tries</th><th></th></tr>${l.qs.map(q0 => { const q = qOf(q0), s = S.qs[q.id] || {}, h = S.hide[q.id];
          return `<tr style="${h ? 'opacity:.45' : ''}"><td>${esc(q.q)}</td><td>${esc(q.o[q.a])}</td><td><b style="color:${!s.n ? '#6B5F55' : s.ok / s.n >= .6 ? '#1E7B3A' : '#B3261E'}">${s.n ? Math.round((s.ok || 0) * 100 / s.n) + '%' : '–'}</b></td><td>${s.n || 0}</td>
          <td style="white-space:nowrap"><button class="b w" onclick="PLC.hide('${q.id}')">${h ? '👁 Show' : '🙈 Hide'}</button> <button class="b w" onclick="PLC.edit('${q.id}')">✎</button></td></tr>`; }).join('')}</table></div>`).join('')}
      <div class="k mu">🙈 Hide takes a question out for everyone from the next refresh. ✎ Edit changes the text / options / answer (saved on top of the bank). New questions: ask Claude to add them to learn/bank.json.</div>`;
  }
  function findQ(id) { for (const t of S.bank.tracks) for (const l of t.levels) for (const q of l.qs) if (q.id === id) return qOf(q); }
  async function hide(id) { const v = !S.hide[id]; S.hide[id] = v; await put('PATCH', 'hide', { [id]: v || null }); draw(); }
  async function edit(id) {
    const q = findQ(id); const t = prompt('Question', q.q); if (t == null) return;
    const o = prompt('Options separated by |', q.o.join(' | ')); if (o == null) return;
    const opts = o.split('|').map(s => s.trim()).filter(Boolean); const a = prompt('Correct option number (1-' + opts.length + ')', q.a + 1); if (a == null) return;
    const e = prompt('Explanation', q.e); if (e == null) return;
    const v = { q: t, o: opts, a: Math.max(0, Math.min(opts.length - 1, (+a || 1) - 1)), e }; S.qx[id] = v; await put('PUT', 'qx/' + id, v); draw();
  }
  function csv() {
    const L = [['Name', 'Class', 'Role', 'Ready', 'XP', 'Streak', 'Days', 'Last', 'Levels']].concat(Object.values(S.all || {}).map(p => [p.n, p.c, p.r, p.rs || 0, p.xp || 0, p.st || 0, p.d || 0, p.ld || '', JSON.stringify(p.lv || {})]));
    const txt = L.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv' })); a.download = 'placement-' + ist() + '.csv'; a.click();
  }


  // ── v4 (user, 19-Oct-2026): the student APP page is history & review only - progress, history, solutions, tricks, certificates.
  //    Practice, tests and speaking happen in the Davan widget; every screen sends the student back there. Opened with o.hist = true.
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const when = t => { const d = new Date(t + 330 * 60000), h = d.getUTCHours(); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' · ' + ((h % 12) || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
  const KIND = { qod: '❓ Question of the day', speak: '🎤 Speaking', mock: '📝 Mock test', prac: '✍️ Practice', test: '🏁 Level test', word: '💬 Placement word', ok: '✅ Quick answer', rev: '🔁 Revision', sat: '⏱ Saturday challenge', say: '🎤 Saying a word' };
  const wbar = t => `<div class="k" style="background:${GRAD.gold}"><div style="font-weight:800;font-size:15px;line-height:1.45">${t}</div><div class="row" style="margin-top:8px"><button class="b dk" onclick="PLC.install()">📲 Davan widget</button></div></div>`;
  const hback = t => `<div class="row" style="margin-bottom:6px"><button class="b w" style="padding:8px 12px" onclick="PLC.go('hhome')">←</button><h2 style="flex:1">${t}</h2></div>`;
  const doneLv = t => Math.min(t.levels.filter(l => !l.pro).length, lv(t.id));
  const SECS = [['📊', 'My progress', 'Ready score, streak, level of every track'], ['📜', 'My history', 'Every practice, test, mock and speaking session'], ['📖', 'Solutions & tricks', 'Lessons, formulas, answers and explanations of the levels you cleared'], ['💡', 'Placement tips', 'Resume, interview and campus-drive tips'], ['🏅', 'Certificates', 'Download the ones you earned']];
  function lockedList() {
    return `<div class="k" style="background:#f1ece4"><div class="kick" style="color:#6B5F55">🔒 OPENS AFTER YOUR FIRST ANSWER ON THE WIDGET</div>` +
      SECS.map(([e, t, d]) => `<div class="row" style="opacity:.55;margin-top:8px;flex-wrap:nowrap"><span style="font-size:22px">${e}</span><div style="flex:1"><div style="font-weight:800">${t} 🔒</div><div class="mu">${d}</div></div></div>`).join('') + '</div>';
  }
  function hhome() {
    const p = P(), r = ready(), ini = (S.o.name || '?').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
    const tr = tracks().filter(t => !t.levels.every(l => l.pro));
    const tiles = [['hlog', '📜', 'My history'], ['hsol', '📖', 'Solutions & tricks'], ['htips', '💡', 'Placement tips'], ['cert', '🏅', 'Certificates']];
    return `<div class="k" style="background:${GRAD.gold}"><div class="row" style="flex-wrap:nowrap;gap:12px">${face(me(), 58)}<div style="flex:1"><div class="bb" style="font-size:34px">🎯 MY PLACEMENT</div><div style="font-weight:700;margin-top:4px"><span>${esc(S.o.name || '')}</span></div><div style="font-weight:700">history, solutions &amp; certificates</div></div></div></div>` +
      wbar('Practise, take tests and speak in your <b>Davan widget</b> - that is where you get ready for campus drives. This page keeps your record.') +
      `<div class="k"><div class="kick">📊 MY PROGRESS</div><div class="g2" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px;text-align:center">` +
      [['🎯', r.all + '%', 'ready'], ['🔥', p.st || 0, 'day streak'], ['📅', p.d || 0, 'days'], ['⭐', p.xp || 0, 'XP']].map(([e, v, l]) => `<div style="background:var(--ye);border:2px solid var(--ink);border-radius:12px;padding:8px 2px"><div style="font-size:18px">${e}</div><div class="bb" style="font-size:22px">${v}</div><div class="mu" style="font-size:11px">${l}</div></div>`).join('') + `</div>` +
      tr.map(t => { const n = doneLv(t), tot = t.levels.filter(l => !l.pro).length, pc = Math.round(n * 100 / tot); return `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><b>${t.emoji} ${esc(t.name)}</b><span class="mu">level ${n} / ${tot}</span></div><div style="height:10px;border:2px solid var(--ink);border-radius:8px;background:#fff;overflow:hidden"><div style="width:${pc}%;height:100%;background:${GRAD.tech}"></div></div></div>`; }).join('') + `</div>` +
      `<button class="b" style="width:100%;margin-bottom:10px;padding:14px;font-size:16px" onclick="PLC.go('rep')">📊 My report card - how I am doing, in words</button>` +
      `<div class="g2" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${tiles.map(([v, e, t]) => `<button class="b w" style="padding:16px 8px;font-size:15px" onclick="PLC.go('${v}')"><div style="font-size:26px">${e}</div>${t}</button>`).join('')}</div>` +
      leagueCard() + badges(p) + pathCard() +
      wbar('Keep your 🔥 streak going - open the 🎯 Placement page on your widget and clear the next level.');
  }
  function hlog() {
    if (!S.hl) {
      get('log/' + S.o.id, 'orderBy=%22$key%22&limitToLast=100').then(r => { S.hl = Object.values(r || {}).filter(x => x && x.t).sort((a, b) => b.t - a.t); if (S.v === 'hlog') draw(); }).catch(() => { S.hl = []; S.hlErr = 1; if (S.v === 'hlog') draw(); });
      return hback('📜 MY HISTORY') + '<div class="mu">Loading…</div>';
    }
    const mk = S.bank.mocks || [];
    const row = x => {
      const t = track(x.tr), m = mk.find(q => q.id === x.tr), nm = t ? t.emoji + ' ' + t.name : m ? m.name || m.id : x.tr || '';
      const sc = x.of > 1 ? (x.of === 100 ? x.s + '%' : x.s + ' / ' + x.of) : (x.s ? '✓ right' : '✗ wrong');
      const good = x.of > 1 ? x.s * 100 / x.of >= 65 : !!x.s;
      const pk = x.pk ? ` onclick="PLC.go('hpick',{i:${S.hl.indexOf(x)}})" style="margin:8px 0;padding:10px 12px;cursor:pointer"` : ` style="margin:8px 0;padding:10px 12px"`;
      return `<div class="k"${pk}><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><div style="font-weight:800">${KIND[x.k] || esc(x.k || 'Session')}</div><div class="mu">${esc(nm)}${x.l ? ' · level ' + x.l : ''}</div></div><div style="text-align:right"><span class="pill" style="background:${good ? 'var(--gr)' : 'var(--ro)'}">${sc}</span><div class="mu" style="font-size:11px;margin-top:2px">${when(x.t)}</div></div></div>${x.pk ? '<div class="mu" style="margin-top:6px;font-weight:800;color:#5B3E96">▸ See my answers</div>' : ''}</div>`;
    };
    return hback('📜 MY HISTORY') + (S.hl.length ? `<div class="mu">Your last ${S.hl.length} sessions, newest first.</div>` + S.hl.map(row).join('') : `<div class="k">${S.hlErr ? 'Could not load your history - check the internet.' : 'Nothing yet - your practice, tests and mocks from the widget show here.'}</div>`) +
      wbar('Every session you finish in the widget is added here. Go and add one today!');
  }
  // v4: one finished session with what the student picked (log row field pk = "qid:pick,...", saved by widget w252 / w303 onwards)
  function hpick() {
    const x = (S.hl || [])[S.a.i];
    if (!x || !x.pk) return hlog();
    const t = track(x.tr), nm = t ? t.emoji + ' ' + t.name : x.tr || '';
    const items = String(x.pk).split(',').map(z => { const [id, pk] = z.split(':'); const q = findQ(id); return q ? { q: qOf(q), pick: parseInt(pk, 10) } : null; }).filter(Boolean);
    return `<div class="row" style="margin-bottom:6px"><button class="b w" style="padding:8px 12px" onclick="PLC.go('hlog')">←</button><h2 style="flex:1">${KIND[x.k] || 'SESSION'}</h2></div><div class="k"><b>${esc(nm)}${x.l ? ' · level ' + x.l : ''}</b><div class="mu">${when(x.t)} · ${x.of > 1 ? x.s + ' / ' + x.of : x.s ? '✓ right' : '✗ wrong'}</div></div>` +
      items.map((m, i) => { const q = m.q, ok = m.pick === q.a; return `<div class="k" style="background:${ok ? 'var(--gr)' : 'var(--ro)'}"><div style="font-weight:800">${i + 1}. ${esc(q.q)}</div>` +
        (q.o || []).map((o, j) => `<div style="margin-top:6px;padding:6px 10px;border:2px solid var(--ink);border-radius:10px;background:${j === q.a ? '#cdeccf' : j === m.pick ? '#f8c9cd' : '#fff'}">${j === q.a ? '✅ ' : j === m.pick ? '❌ ' : ''}${esc(o)}${j === m.pick ? ' <b>← you chose</b>' : ''}</div>`).join('') + (q.e ? `<div style="margin-top:8px;line-height:1.5">💡 ${esc(q.e)}</div>` : '') + '</div>'; }).join('') +
      (items.length ? '' : '<div class="k">These questions are no longer in the bank.</div>') + wbar('Wrong ones are the best teachers - try them again in the widget.');
  }
  function hsol() {
    const tr = tracks().filter(t => !t.levels.every(l => l.pro));
    return hback('📖 SOLUTIONS &amp; TRICKS') + `<div class="mu">Open a level you have cleared to see its lessons, formulas and tricks, and every question with the answer and why.</div>` +
      tr.map(t => { const n = doneLv(t), tot = t.levels.filter(l => !l.pro).length;
        return `<div class="k"><div class="row" style="justify-content:space-between"><b>${t.emoji} ${esc(t.name)}</b><span class="mu">${n} / ${tot} cleared</span></div><div class="row" style="margin-top:8px">` +
          t.levels.filter(l => !l.pro).map(l => l.n <= n ? `<button class="b w" style="padding:6px 10px" onclick="PLC.go('hlevel',{t:'${t.id}',l:${l.n}})">${l.n} · ${esc(l.name)}</button>` : `<span class="pill" style="background:#eee;color:#888">🔒 ${l.n}</span>`).join('') + '</div></div>'; }).join('') +
      wbar('Locked levels open when you clear them in the widget.');
  }
  function hlevel() {
    const t = track(S.a.t), l = t && t.levels.find(x => x.n === S.a.l); if (!l || l.n > lv(t.id)) return hsol();
    const qs = qsOf(t, l);
    return `<div class="row" style="margin-bottom:6px"><button class="b w" style="padding:8px 12px" onclick="PLC.go('hsol')">←</button><h2 style="flex:1">${t.emoji} ${esc(t.name.toUpperCase())} · LEVEL ${l.n}</h2></div><div class="k" style="background:var(--cr)"><b>${esc(l.name)}</b><div class="mu">🏷 ${esc(l.tag)}</div></div>` +
      '<div class="kick" style="margin:10px 0 0">📖 LESSON &amp; TRICKS</div>' +
      (l.cards || []).map(c => `<div class="k"><div style="font-weight:800">${esc(c.t)}</div><div style="margin-top:4px;line-height:1.5">${esc(c.b)}</div>${c.box ? `<div style="margin-top:8px;padding:8px 10px;background:var(--ye);border:2px dashed var(--ink);border-radius:12px;font-weight:800">⚡ ${esc(c.box)}</div>` : ''}${c.kn ? `<div class="mu" style="margin-top:6px">${esc(c.kn)}</div>` : ''}</div>`).join('') +
      '<div class="kick" style="margin:14px 0 0">✍️ QUESTIONS WITH ANSWERS</div>' +
      qs.map((q, i) => `<div class="k"><div style="font-weight:800">${i + 1}. ${esc(q.q)}</div>${(q.o || []).map((o, j) => `<div style="margin-top:6px;padding:6px 10px;border:2px solid var(--ink);border-radius:10px;background:${j === q.a ? 'var(--gr)' : '#fff'}">${j === q.a ? '✅ ' : ''}${esc(o)}</div>`).join('')}${q.e ? `<div style="margin-top:8px;line-height:1.5">💡 ${esc(q.e)}</div>` : ''}</div>`).join('') +
      wbar('Understood this level? Take the next one in your widget.');
  }
  function htips() {
    const tr = tracks().filter(t => !t.levels.every(l => l.pro));
    const tricks = tr.map(t => { const n = doneLv(t), items = t.levels.filter(l => !l.pro && l.n <= n).map(l => (l.cards || []).filter(c => c.box).map(c => `<div style="margin-top:6px"><span class="mu">${esc(l.name)} · ${esc(c.t)}</span><div style="font-weight:800">⚡ ${esc(c.box)}</div></div>`).join('')).join('');
      return items ? `<div class="k"><b>${t.emoji} ${esc(t.name)}</b>${items}</div>` : ''; }).join('');
    return hback('💡 TRICKS &amp; TIPS') + (tricks ? '<div class="kick">⚡ FORMULAS &amp; SHORTCUTS FROM YOUR CLEARED LEVELS</div>' + tricks : '') +
      '<div class="kick" style="margin-top:12px">🎓 PLACEMENT TIPS</div>' +
      (S.bank.tips || []).map(x => `<div class="k"><div class="kick">${esc(x.c)}</div><div style="font-weight:800;margin-top:2px">${esc(x.t)}</div><div style="margin-top:4px;line-height:1.5">${esc(x.b)}</div></div>`).join('') +
      wbar('Use these tricks in your next widget practice.');
  }

  // ── v5 (user, 19-Oct-2026 BUILD-ALL steps 1-5): photos, weekly league, badges, company paths, certificates with a QR to verify ──
  const TEST_IDS = [];   // nobody is hidden from the league (user, 20-Oct: V Neesha is a real student too)
  const wkKey = () => { const wd = ((dayNo() + 3) % 7 + 7) % 7; return ist(Date.now() - wd * 864e5); };   // Monday of this week (IST); 1-Jan-2026 was a Thursday
  const wkX = p => p && p.wk && p.wk.w === wkKey() ? p.wk.x || 0 : 0;
  const isPro = p => Object.values((p && p.lv) || {}).some(n => n >= 10);
  const me = () => ({ id: S.o.id, n: S.o.name, r: S.o.role, lv: P().lv });
  /** Photo (the app's own helper, tap = zoom) or initials; a 👑 PRO learner (any track at level 10) gets a gold ring. */
  function face(p, size) {
    let h = ''; try { if (S.o.avatar) h = S.o.avatar(p, size) || ''; } catch (e) {}
    if (!h) { const ini = String(p.n || '?').split(/\s+/).filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
      h = `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:var(--ye);border:2px solid var(--ink);font-weight:800;font-size:${Math.round(size * .38)}px;flex:0 0 auto">${esc(ini)}</span>`; }
    return isPro(p) ? `<span title="👑 PRO" style="display:inline-flex;flex:0 0 auto;padding:3px;border-radius:50%;background:conic-gradient(#f0a500,#ec4899,#8b5cf6,#f0a500)">${h}</span>` : h;
  }
  function leagueLoad() {
    if (S.lg !== undefined && Date.now() - S.lgAt < 10 * 60000) return;
    S.lgAt = Date.now(); if (S.lg === undefined) S.lg = null;
    const stf = S.o.role === 'stf', c = P().c || S.o.cls || '';
    if (!stf && !c) { S.lg = []; return; }
    get('prog', 'orderBy=%22' + (stf ? 'r' : 'c') + '%22&equalTo=' + encodeURIComponent(JSON.stringify(stf ? 'stf' : c)))
      .then(r => { S.lg = Object.entries(r || {}).map(([id, p]) => Object.assign({ id }, p)).filter(p => (stf || p.r === 'stu') && (p.id === S.o.id || !TEST_IDS.includes(p.id))); draw(); })
      .catch(() => { S.lg = []; draw(); });
  }
  /** 🏆 this week's league: top 10 of the class (staff: all staff, never with students) by this week's XP, + you; monthly top 10 in the first week. */
  function leagueCard() {
    leagueLoad(); const mid = S.o.id, stf = S.o.role === 'stf';
    if (!S.lg) return `<div class="k"><div class="kick">🏆 THIS WEEK'S LEAGUE</div><div class="mu">Loading…</div></div>`;
    const rows = S.lg.map(p => Object.assign({}, p, { x: wkX(p) })), mine0 = rows.find(p => p.id === mid);
    if (mine0) { mine0.x = Math.max(mine0.x, wkX(P())); mine0.lv = P().lv; } else rows.push(Object.assign(me(), { x: wkX(P()) }));
    const act = rows.filter(p => p.x > 0).sort((a, b) => b.x - a.x || (b.rs || 0) - (a.rs || 0)), rank = act.findIndex(p => p.id === mid) + 1, ahead = rank ? rank - 1 : act.length;
    const row = (p, i) => `<div class="row" style="flex-wrap:nowrap;gap:8px;margin-top:6px;padding:6px 8px;border-radius:12px;${p.id === mid ? 'background:var(--ye);border:2px solid var(--ink)' : ''}"><b style="width:28px;text-align:center">${['🥇', '🥈', '🥉'][i] || i + 1}</b>${face(p, 34)}<div style="flex:1;min-width:0"><b>${esc(p.n || '')}</b>${p.id === mid ? ' <span class="mu">(you)</span>' : ''}</div><b style="white-space:nowrap">${p.x} XP</b></div>`;
    let h = `<div class="k"><div class="row" style="justify-content:space-between"><div class="kick">🏆 THIS WEEK'S LEAGUE · ${stf ? 'STAFF' : esc(P().c || S.o.cls || '')}</div><span class="pill" style="background:var(--gr)">👥 ${act.length} practising this week</span></div>` +
      (act.length ? act.slice(0, 10).map(row).join('') : '<div class="mu" style="margin-top:6px">Nobody has practised this week yet - be the first!</div>') +
      (rank > 10 ? '<div class="mu" style="text-align:center">…</div>' + row(act[rank - 1], rank - 1) : '') +
      (!rank ? '<div class="mu" style="margin-top:8px">You have no XP this week yet.</div>' : '') +
      (ahead >= 3 ? `<div style="margin-top:8px;padding:8px 12px;border-radius:12px;background:var(--ro);font-weight:700">📣 Your ${stf ? 'colleagues are' : 'class is'} ahead - ${ahead} ${stf ? 'colleagues' : 'classmates'} have more XP than you this week. One practice in the widget = up to +100 XP.</div>` : '') +
      '<div class="mu" style="margin-top:6px">Starts again every Monday · result on Sunday 6:30 pm</div></div>';
    const d = new Date(Date.now() + 330 * 60000).getUTCDate(), lm = ist(Date.now() - d * 864e5).slice(0, 7);
    if (d <= 7) { const mx = p => p.mo && p.mo.m === lm ? p.mo.x : p.pm && p.pm.m === lm ? p.pm.x : 0, mt = S.lg.map(p => Object.assign({}, p, { x: mx(p) })).filter(p => p.x > 0).sort((a, b) => b.x - a.x).slice(0, 10);
      if (mt.length) h += `<div class="k" style="background:${GRAD.gold}"><div class="kick">🌟 TOP ${mt.length} OF ${MON[+lm.slice(5) - 1].toUpperCase()} - WELL DONE!</div>` + mt.map(row).join('') + '</div>'; }
    return h;
  }
  const lvSum = p => Object.values(p.lv || {}).reduce((a, b) => a + b, 0), bestSt = p => Math.max(p.bs || 0, p.st || 0);
  const BADGES = [['🔥', '3-day streak', p => bestSt(p) >= 3], ['🔥', '7-day streak', p => bestSt(p) >= 7], ['🌋', '30-day streak', p => bestSt(p) >= 30],
    ['⚡', '100 XP', p => (p.xp || 0) >= 100], ['💎', '1000 XP', p => (p.xp || 0) >= 1000], ['🚀', '5000 XP', p => (p.xp || 0) >= 5000],
    ['🎯', 'First level', p => lvSum(p) >= 1], ['🏔', '10 levels', p => lvSum(p) >= 10], ['📝', 'Mock 70%+', p => Object.values(p.mk || {}).some(x => x >= 70)],
    ['🎤', 'Speaker', p => (p.sp || 0) >= 5], ['🇯🇵', 'Japanese starter', p => ((p.lv || {}).japanese || 0) >= 1], ['⏱', 'Saturday challenger', p => !!p.sat], ['👑', 'PRO', isPro]];
  function badges(p) {
    const got = BADGES.filter(b => b[2](p)).length;
    return `<div class="k"><div class="kick">🎖 BADGES · ${got} / ${BADGES.length}</div><div class="row" style="gap:6px;margin-top:8px">` +
      BADGES.map(b => b[2](p) ? `<span class="pill" style="background:var(--ye)">${b[0]} ${b[1]}</span>` : `<span class="pill" style="background:#eee;color:#888">🔒 ${b[1]}</span>`).join('') + '</div></div>';
  }
  const techT = () => S.bank.tracks.find(t => t.g === 'tech' && t.course === S.o.course) || (S.o.role === 'stf' ? track('bca') : null);
  /** 🛣 "Prepare for <company>": the steps of that company's path (bank.json paths) with ✅ for the ones done. */
  function pathCard() {
    const ps = S.bank.paths || []; if (!ps.length) return '';
    const pa = ps.find(x => x.co === S.a.co) || ps[0], p = P();
    const st = pa.steps.map(s => {
      if (s.mock) { const m = (S.bank.mocks || []).find(x => x.id === s.mock), b = (p.mk || {})[s.mock] || 0; return { ok: b >= s.p, t: '📝 ' + (m ? m.name : s.mock) + ' - ' + s.p + '%+', sub: b ? 'your best ' + b + '%' : 'not taken yet' }; }
      const t = s.t === 'tech' ? techT() : track(s.t); if (!t) return null; const n = lv(t.id); return { ok: n >= s.n, t: t.emoji + ' ' + t.name + ' - level ' + s.n, sub: 'you: level ' + n };
    }).filter(Boolean), done = st.filter(x => x.ok).length;
    return `<div class="k"><div class="kick">🛣 PREPARE FOR A COMPANY</div><div class="row" style="gap:6px;margin-top:8px">` +
      ps.map(x => `<button class="b ${x.co === pa.co ? 'dk' : 'w'}" style="padding:6px 12px" onclick="PLC.go('${homeV()}',{co:'${x.co}'})">${esc(x.name)}</button>`).join('') + '</div>' +
      `<div style="font-weight:800;margin-top:10px">${esc(pa.name)} path · ${done} of ${st.length} done${done === st.length ? ' 🎉 ready!' : ''}</div>` +
      st.map(x => `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><span style="font-size:18px">${x.ok ? '✅' : '⬜'}</span><div style="flex:1"><div style="font-weight:700">${esc(x.t)}</div><div class="mu">${esc(x.sub)}</div></div></div>`).join('') + '</div>';
  }
  const VERIFY = 'https://harshgujjar.github.io/davan-attendance/learn/v.html';
  const vurl = c => VERIFY + '#' + encodeURIComponent(S.o.id) + '.' + c.t.id + '.' + c.n;
  function certShare(c, tierName, id) {
    const u = vurl(c), txt = '🏅 ' + S.o.name + ' - ' + tierName + ' · ' + c.t.name + ' level ' + c.n + ' on Davan Placement (ID ' + id + '). Verify: ' + u, d = new Date(Date.now() + 330 * 60000);
    const li = 'https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=' + encodeURIComponent('Davan Placement - ' + c.t.name + ' level ' + c.n) + '&organizationName=' + encodeURIComponent('Davan College') +
      '&issueYear=' + d.getUTCFullYear() + '&issueMonth=' + (d.getUTCMonth() + 1) + '&certUrl=' + encodeURIComponent(u) + '&certId=' + encodeURIComponent(id);
    return `<div class="row" style="margin-top:8px"><a class="b" style="background:#25D366;color:#fff;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a>` +
      `<a class="b" style="background:#0A66C2;color:#fff;text-decoration:none" target="_blank" rel="noopener" href="${li}">in Add to LinkedIn</a><a class="b w" style="text-decoration:none" target="_blank" rel="noopener" href="${u}">🔍 Verify page</a></div>`;
  }
  function qrSvg(text, px) {
    const m = qrMatrix(text); if (!m) return ''; const n = m.length, s = n + 8; let d = '';
    m.forEach((r, y) => r.forEach((on, x) => { if (on) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; }));
    return `<svg viewBox="0 0 ${s} ${s}" width="${px}" height="${px}" shape-rendering="crispEdges" style="background:#fff;border-radius:6px"><path d="${d}" fill="#000"/></svg>`;
  }
  // QR code (byte mode, error level M, versions 1-6 = up to 106 bytes), for the certificate's 🔍 verify link. Same as PlcQr.java in both widgets (checked against python qrcode, 19-Oct).
  function qrMatrix(text, forceMask) {
    const D = [16, 28, 44, 64, 86, 108], B = [1, 1, 1, 2, 2, 4], E = [10, 16, 26, 18, 24, 16], T = [26, 44, 70, 100, 134, 172];
    const bytes = Array.from(new TextEncoder().encode(text)); let v = 0; while (v < 6 && 12 + 8 * bytes.length > D[v] * 8) v++; if (v >= 6) return null;
    const bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, D[v] * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xEC; data.length < D[v]; p ^= 0xEC ^ 0x11) data.push(p);
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
    const ec = E[v], div = new Array(ec).fill(0); div[ec - 1] = 1; for (let i = 0, r = 1; i < ec; i++, r = mul(r, 2)) for (let j = 0; j < ec; j++) { div[j] = mul(div[j], r); if (j + 1 < ec) div[j] ^= div[j + 1]; }
    const nb = B[v], dl = D[v] / nb, blocks = [];
    for (let b = 0; b < nb; b++) { const d = data.slice(b * dl, (b + 1) * dl), r = new Array(ec).fill(0); d.forEach(x => { const f = x ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); blocks.push(d.concat(r)); }
    const all = []; for (let i = 0; i < dl + ec; i++) blocks.forEach(b => all.push(b[i]));
    const n = 17 + 4 * (v + 1), m = [], fn = []; for (let y = 0; y < n; y++) { m.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4); } });
    if (v > 0) { const a = n - 7; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, a + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const fmt = mask => { const d = mask, b0 = d; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((b0 << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, true); };
    fmt(0);
    let k = 0; for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
        if (!fn[y][x] && k < all.length * 8) { m[y][x] = ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; } } }
    const MK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const flip = k2 => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MK[k2](x, y)) m[y][x] = !m[y][x]; };
    const score = () => { let s = 0, dark = 0;
      for (let t = 0; t < 2; t++) for (let a = 0; a < n; a++) { let run = 1; const line = [];
        for (let b = 0; b < n; b++) { const c = t ? m[b][a] : m[a][b]; line.push(c ? 1 : 0); if (b > 0 && c === (t ? m[b - 1][a] : m[a][b - 1])) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; }
        const ln = '0000' + line.join('') + '0000'; for (let i = ln.indexOf('1011101'); i >= 0; i = ln.indexOf('1011101', i + 1)) if (ln.substr(i - 4, 4) === '0000' || ln.substr(i + 7, 4) === '0000') s += 40; }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) dark++; if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) s += 3; }
      return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10; };
    let best = forceMask == null ? -1 : forceMask, bs = 1e9;
    if (best < 0) for (let k2 = 0; k2 < 8; k2++) { flip(k2); fmt(k2); const s = score(); if (s < bs) { bs = s; best = k2; } flip(k2); }
    flip(best); fmt(best); return m;
  }

  // ── public ──
  async function open(el, o) {
    css(); S.el = el; S.o = o; S.prog = null; S.hl = null; S.lg = undefined; S.v = o.view || (o.hist ? 'hhome' : 'home'); S.a = {};
    el.innerHTML = '<div class="plc">Loading 🎯 Placement…</div>';
    try { await loadBank(); S.prog = (await get('prog/' + o.id)) || {}; } catch (e) { el.innerHTML = '<div class="plc">Could not load Placement: ' + esc(e.message) + '</div>'; return; }
    if ((o.role === 'stu' || (o.hist && o.role === 'stf')) && !o.preview && !(S.prog.xp > 0)) S.v = 'gate';   // v2 (user, 18-Oct): students unlock the app page by answering on the widget
    draw();
  }
  window.PLC = {
    qs: () => { S.qs = !S.qs; draw(); },
    open, go: (v, a) => { if (v === 'report') S.flags = undefined; go(v, a); if (v === 'report' && a && a.sel) showLog(a.sel); }, say, slow: t => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-IN'; u.rate = .6; speechSynthesis.speak(u); } catch (e) {} },
    start, pick, next, qod, mic, hide, edit, csv, mock, repRead, fbm, fbAi, fbReload: () => { S.fb = null; draw(); }, fbCopy: b => { try { if (window.dvCopyText) return window.dvCopyText(S.fbText || '', b); navigator.clipboard.writeText(S.fbText || ''); } catch (e) {} }, install: () => { if (S.o.onInstall) S.o.onInstall(); }, recheck: () => open(S.el, S.o), reload: () => { S.all = null; S.qs = null; draw(); },
    previewOf: id => { const p = S.all[id] || {}; if (!S.o.preview) S.back = S.o; S.v = 'home'; open(S.el, { id, name: p.n, cls: p.c, role: p.r, course: (String(p.c).toUpperCase().replace(/[.\s]/g, '').match(/BCA|BBA|BCOM/) || [''])[0], preview: true, sa: false, onHome: S.back && S.back.onHome }); },
    me: () => { const b = S.back; S.back = null; S.v = 'home'; if (b) open(S.el, b); }, home: () => { if (S.o.onHome) S.o.onHome(); },
    progAll: () => get('prog', 'orderBy=%22r%22&equalTo=%22stu%22'),   // v11: the staff app's 📣 Ask your class
    get _el() { return S.el; }, key, courseOf: c => (String(c || '').toUpperCase().replace(/[.\s]/g, '').match(/BCA|BBA|BCOM/) || [''])[0]
  };
})();
