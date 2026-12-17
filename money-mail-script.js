/* My Money - Gmail auto-read (Google Apps Script). Copied from My Money -> Settings -> 📬 Gmail auto-read
   (the app fills in ACCT and KEY), pasted once at script.google.com in that person's own Google login.
   Every 2 hours (and, from v4, at once when My Money's 📬 Check mail now calls its web-app link) it looks for new money mails (SIP alerts, mutual-fund statements, contract notes, income-tax mails,
   Form 16, bank statements / interest certificates, and the business mails once they are switched on in the app)
   and new PDFs in the Drive Income Tax folder (v2), encrypts each one with the My Money key and puts it in
   the My Money inbox. The money job reads it from there; nothing is readable without the key.
   Run setup() once (Allow the Gmail permission), then Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)
   so 📬 Check mail now can wake it; the link only works with a code made from the My Money key. v4 also looks in Spam.
   v5: extra / changed searches come from My Money's data (mm/mcfg.q), so new banks or senders never need a new paste;
   a search it has not run before looks back 400 days once (the whole tax year).
   Stop: Triggers (clock icon) -> delete. */
var ACCT = '__ACCT__', KEY = '__KEY__', TAXDIR = '__TAXDIR__', VER = 7;
var DB = 'https://davan-student-portal-default-rtdb.asia-southeast1.firebasedatabase.app';
var API = 'AIzaSyBnWSfjilDwri7dBpONF2GwgXDJnc1W--w';
/* g = kind the job reads; pdf = send PDF attachments; on = always on, else only when My Money switched it on (mm/mcfg) */
var GROUPS = [
  { g: 'sip', on: 1, q: 'from:camsonline.com subject:("Debit alert" SIP)' },
  { g: 'mftx', on: 1, q: 'from:(camsonline.com OR kfintech.com) subject:(purchase OR redemption OR switch OR "transaction confirmation")' },
  { g: 'cas', on: 1, pdf: 1, q: 'from:(cdslstatement.com OR nsdl.co.in OR mfcentral.com OR camsonline.com OR kfintech.com) subject:("Consolidated Account Statement" OR CAS) has:attachment' },
  { g: 'note', on: 1, pdf: 1, q: 'from:(iiflcapital.com OR iiflsecurities.com OR iiflstatements.com OR iifl.com OR dhan.co) subject:("contract note" OR "contract notes") has:attachment' },
  { g: 'tax', on: 1, pdf: 1, q: 'from:(cpc.incometax.gov.in OR incometax.gov.in OR info.incometax.gov.in OR incometaxindiaefiling.gov.in OR tin-nsdl.com OR protean-tinpan.com OR tdscpc.gov.in)' },
  { g: 'f16', on: 1, pdf: 1, q: 'subject:("Form 16" OR "Form-16" OR Form16 OR "Form No. 16") has:attachment' },
  { g: 'bank', on: 1, pdf: 1, q: 'from:(bankofbaroda.com OR bankofbaroda.co.in OR bobfinancial.com OR axisbank.com OR axis.bank.in OR hdfcbank.com OR hdfcbank.net OR vijayabank.co.in) subject:(statement OR "interest certificate" OR "tax deduction" OR TDS OR "interest cum") has:attachment' },
  { g: 'cred', on: 1, q: 'from:alerts@axis.bank.in subject:"Credit transaction alert" NEFT' }, /* v3: salary credits -> 💼 Salary received */
  { g: 'biz', flag: 'biz', pdf: 1, q: 'from:(meesho.com OR gst.gov.in OR gstn.org.in OR gstsystem.gov.in)' }
];

function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('run').timeBased().everyHours(2).create();
  run();
}

/* 📬 v4: My Money's "Check mail now" opens this web-app link with ?k=<code>; the code = SHA-256 of the key + "|mailnow" (first 24 hex) */
function code_() { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, KEY + '|mailnow').map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 24); }
function doGet(e) {
  var ok = e && e.parameter && e.parameter.k === code_(), out = { ok: ok };
  if (ok) { var L = LockService.getScriptLock(); if (L.tryLock(60000)) { try { out.n = run(); } finally { L.releaseLock(); } } else out.busy = true; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function run() {
  var P = PropertiesService.getScriptProperties(), done = JSON.parse(P.getProperty('done') || '[]'), seen = {}, n = 0, err = '';
  done.forEach(function (x) { seen[x] = 1; });
  var days = P.getProperty('first') ? 7 : 45, tok = token_(P), flags = {};
  try { flags = fb_('GET', 'mm/mcfg', null, tok) || {}; } catch (e) {}
  /* v7 (17-Dec-2026): the job / the app's 🔁 Send again asks for the last 3 days once more (mm/mcfg.resend[ACCT] newer than rsAt) */
  var rsT = +(((flags.resend || {})[ACCT]) || 0), rsOn = rsT > (+P.getProperty('rsAt') || 0), rsDone = {};
  if (rsOn) P.setProperty('rsAt', String(rsT));
  var list = GROUPS.slice(), qs = JSON.parse(P.getProperty('qs') || '{}');
  if (!P.getProperty('qs')) GROUPS.forEach(function (G) { qs[G.q] = 1; });   /* v4 -> v5: the built-in searches are not new */
  (flags.q || []).forEach(function (X) {   /* v5: searches from data; same g + q replaces, else added */
    if (!X || !X.q || !X.g || (X.acct && X.acct !== ACCT)) return;
    list = list.filter(function (G) { return !(G.g === X.g && G.q === X.q); }); list.push(X);
  });
  list.forEach(function (G) {
    if (!G.on && !flags[G.flag]) return;
    var d = qs[G.q] || !P.getProperty('first') ? days : 400; qs[G.q] = 1;
    try {
      GmailApp.search(G.q + ' newer_than:' + d + 'd in:anywhere -in:trash', 0, d > 45 ? 100 : 40).forEach(function (th) {
        th.getMessages().forEach(function (m) {
          var id = m.getId(); if (rsDone[id] || (seen[id] && !(rsOn && Date.now() - m.getDate().getTime() < 3 * 864e5))) return;
          if (Date.now() - m.getDate().getTime() > d * 864e5) return;
          var it = { t: 'mail', g: G.g, acct: ACCT, mid: id, from: m.getFrom(), to: m.getTo(), subj: m.getSubject(),
            date: m.getDate().getTime(), body: (m.getPlainBody() || '').slice(0, 30000), atts: [], v: VER };
          if (G.pdf) m.getAttachments().forEach(function (a) {
            var nm = a.getName() || 'file', ty = (a.getContentType() || '').toLowerCase();
            if ((/\.pdf$/i.test(nm) || ty.indexOf('pdf') >= 0) && a.getSize() < 4e6) it.atts.push({ n: nm, b64: Utilities.base64Encode(a.getBytes()) });
          });
          fb_('POST', 'mm/in', enc_(it), tok);
          if (!seen[id]) done.push(id); seen[id] = 1; rsDone[id] = 1; n++;
        });
      });
    } catch (e) { err = G.g + ': ' + e; }
  });
  if (TAXDIR && TAXDIR.indexOf('__') !== 0) { /* 📁 new PDFs in the Drive Income Tax folder (and its sub-folders) */
    try {
      var since = +(P.getProperty('drv') || (Date.now() - days * 864e5)), top = since;
      var walk = function (f, depth) {
        var it = f.getFiles();
        while (it.hasNext()) {
          var x = it.next(), t = Math.max(x.getLastUpdated().getTime(), x.getDateCreated().getTime()), id = 'd' + x.getId() + '_' + t;
          if (t <= since || seen[id]) continue;
          var nm = x.getName() || 'file', ty = (x.getMimeType() || '').toLowerCase();
          if (!(/\.pdf$/i.test(nm) || ty.indexOf('pdf') >= 0) || x.getSize() > 4e6) continue;
          fb_('POST', 'mm/in', enc_({ t: 'mail', g: 'drive', acct: ACCT, mid: id, from: 'Google Drive', to: '', subj: f.getName() + ' / ' + nm, date: t, body: '', atts: [{ n: nm, b64: Utilities.base64Encode(x.getBlob().getBytes()) }], v: VER }), tok);
          seen[id] = 1; done.push(id); n++; if (t > top) top = t;
        }
        if (depth < 3) { var fs = f.getFolders(); while (fs.hasNext()) walk(fs.next(), depth + 1); }
      };
      walk(DriveApp.getFolderById(TAXDIR), 0);
      P.setProperty('drv', String(Math.max(top, Date.now() - 6e5)));
    } catch (e) { err = 'drive: ' + e; }
  }
  P.setProperty('done', JSON.stringify(done.slice(-1500)));
  P.setProperty('first', '1');
  P.setProperty('qs', JSON.stringify(qs));
  /* v6 (money.html v3.56, quick read): new mail -> start the money job now (Cloudflare davan-release ?money=1), so it is in the app ~5 min later */
  if (n > 0) { try { UrlFetchApp.fetch('https://davan-release.harshgujjar.workers.dev/?money=1', { muteHttpExceptions: true }); } catch (e) {} }
  var url = ''; try { url = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  try { fb_('PUT', 'mm/ms/' + ACCT, { at: Date.now(), n: n, err: err, ver: VER, url: url }, tok); } catch (e) {}
  return n;
}

/* ---------- Firebase (anonymous sign-in, kept with its refresh token) ---------- */
function token_(P) {
  var rt = P.getProperty('rt'), r;
  if (rt) try {
    r = JSON.parse(UrlFetchApp.fetch('https://securetoken.googleapis.com/v1/token?key=' + API, { method: 'post', payload: { grant_type: 'refresh_token', refresh_token: rt } }).getContentText());
    if (r.id_token) { P.setProperty('rt', r.refresh_token); return r.id_token; }
  } catch (e) {}
  r = JSON.parse(UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + API, { method: 'post', contentType: 'application/json', payload: '{"returnSecureToken":true}' }).getContentText());
  P.setProperty('rt', r.refreshToken); return r.idToken;
}
function fb_(method, path, body, tok) {
  var o = { method: method.toLowerCase(), contentType: 'application/json', muteHttpExceptions: true };
  if (body != null) o.payload = JSON.stringify(body);
  var r = UrlFetchApp.fetch(DB + '/' + path + '.json?auth=' + tok, o);
  if (r.getResponseCode() >= 300) throw new Error('db ' + r.getResponseCode());
  return JSON.parse(r.getContentText() || 'null');
}

/* ---------- encryption = the same as the app: AES-256-GCM over zlib(JSON), base64(iv + data + tag) ---------- */
function enc_(obj) {
  var raw = u8_(Utilities.newBlob(JSON.stringify(obj)).getBytes()), z = zlib_(raw);
  var k = u8_(Utilities.base64Decode(KEY)), iv = [];
  for (var i = 0; i < 12; i++) iv.push(Math.floor(Math.random() * 256));
  var out = iv.concat(gcm_(k, iv, z));
  return Utilities.base64Encode(out.map(function (b) { return b > 127 ? b - 256 : b; }));
}
function u8_(a) { var o = new Array(a.length); for (var i = 0; i < a.length; i++) o[i] = a[i] & 255; return o; }
function adler_(d) { var a = 1, b = 0; for (var i = 0; i < d.length; i++) { a = (a + d[i]) % 65521; b = (b + a) % 65521; } return [(b >>> 8) & 255, b & 255, (a >>> 8) & 255, a & 255]; }
function zlib_(d) {
  try { /* gzip -> zlib: drop the 10-byte gzip header and the 8-byte trailer, add zlib header + adler32 */
    var gz = u8_(Utilities.gzip(Utilities.newBlob(d.map(function (b) { return b > 127 ? b - 256 : b; }))).getBytes());
    if (gz[0] === 31 && gz[1] === 139 && gz[2] === 8 && gz[3] === 0) return [120, 156].concat(gz.slice(10, gz.length - 8), adler_(d));
  } catch (e) {}
  var o = [120, 1]; /* fallback: stored blocks */
  for (var p = 0; p < d.length || p === 0; p += 65535) {
    var c = d.slice(p, p + 65535), last = p + 65535 >= d.length ? 1 : 0;
    o.push(last, c.length & 255, c.length >>> 8, ~c.length & 255, (~c.length >>> 8) & 255);
    for (var i = 0; i < c.length; i++) o.push(c[i]);
    if (!d.length) break;
  }
  return o.concat(adler_(d));
}
/* AES-256 */
var SB_ = null, RC_ = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function sbox_() {
  if (SB_) return SB_; SB_ = new Array(256); var p = 1, q = 1;
  do {
    p = p ^ ((p << 1) & 255) ^ (p & 128 ? 27 : 0);
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9;
    var x = q ^ ((q << 1) | (q >>> 7)) ^ ((q << 2) | (q >>> 6)) ^ ((q << 3) | (q >>> 5)) ^ ((q << 4) | (q >>> 4));
    SB_[p] = (x ^ 99) & 255;
  } while (p !== 1);
  SB_[0] = 99; return SB_;
}
function expand_(k) {
  var S = sbox_(), w = k.slice(0), i = 32, t;
  while (w.length < 240) {
    t = w.slice(w.length - 4);
    if (i % 32 === 0) { t = [S[t[1]] ^ RC_[i / 32 - 1], S[t[2]], S[t[3]], S[t[0]]]; }
    else if (i % 32 === 16) { t = [S[t[0]], S[t[1]], S[t[2]], S[t[3]]]; }
    for (var j = 0; j < 4; j++) w.push(w[w.length - 32] ^ t[j]);
    i += 4;
  }
  return w;
}
function xt_(a) { return ((a << 1) ^ (a & 128 ? 27 : 0)) & 255; }
function block_(W, inp) {
  var S = sbox_(), s = new Array(16), r, c, t = new Array(16);
  for (var i = 0; i < 16; i++) s[i] = inp[i] ^ W[i];
  for (r = 1; r <= 14; r++) {
    for (i = 0; i < 16; i++) t[i] = S[s[(i + 4 * (i % 4)) % 16]]; /* SubBytes + ShiftRows */
    if (r < 14) for (c = 0; c < 4; c++) {
      var a0 = t[4 * c], a1 = t[4 * c + 1], a2 = t[4 * c + 2], a3 = t[4 * c + 3], x = a0 ^ a1 ^ a2 ^ a3;
      t[4 * c] ^= x ^ xt_(a0 ^ a1); t[4 * c + 1] ^= x ^ xt_(a1 ^ a2); t[4 * c + 2] ^= x ^ xt_(a2 ^ a3); t[4 * c + 3] ^= x ^ xt_(a3 ^ a0);
    }
    for (i = 0; i < 16; i++) s[i] = t[i] ^ W[16 * r + i];
  }
  return s;
}
/* GCM */
function gmul_(X, H) { /* X, H: 4 x uint32 */
  var Z = [0, 0, 0, 0], V = H.slice(0);
  for (var i = 0; i < 128; i++) {
    if ((X[i >>> 5] >>> (31 - (i & 31))) & 1) { Z[0] ^= V[0]; Z[1] ^= V[1]; Z[2] ^= V[2]; Z[3] ^= V[3]; }
    var lsb = V[3] & 1;
    V[3] = (V[3] >>> 1) | ((V[2] & 1) << 31); V[2] = (V[2] >>> 1) | ((V[1] & 1) << 31); V[1] = (V[1] >>> 1) | ((V[0] & 1) << 31); V[0] = V[0] >>> 1;
    if (lsb) V[0] ^= 0xe1000000;
  }
  return [Z[0] >>> 0, Z[1] >>> 0, Z[2] >>> 0, Z[3] >>> 0];
}
function w4_(b, o) { var r = []; for (var j = 0; j < 4; j++) r.push(((b[o + 4 * j] || 0) << 24 | (b[o + 4 * j + 1] || 0) << 16 | (b[o + 4 * j + 2] || 0) << 8 | (b[o + 4 * j + 3] || 0)) >>> 0); return r; }
function gcm_(k, iv, P) {
  var W = expand_(k), H = w4_(block_(W, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), 0);
  var J = iv.concat([0, 0, 0, 1]), C = new Array(P.length), ctr = J.slice(0), Y = [0, 0, 0, 0];
  for (var o = 0; o < P.length; o += 16) {
    for (var q = 15; q >= 12; q--) { ctr[q] = (ctr[q] + 1) & 255; if (ctr[q]) break; }
    var e = block_(W, ctr), n = Math.min(16, P.length - o);
    for (var i = 0; i < n; i++) C[o + i] = P[o + i] ^ e[i];
    var x = w4_(C.slice(o, o + n), 0); Y = gmul_([Y[0] ^ x[0], Y[1] ^ x[1], Y[2] ^ x[2], Y[3] ^ x[3]], H);
  }
  var bits = P.length * 8, L = [0, 0, Math.floor(bits / 4294967296) >>> 0, bits >>> 0];
  Y = gmul_([Y[0] ^ L[0], Y[1] ^ L[1], Y[2] ^ L[2], Y[3] ^ L[3]], H);
  var E = block_(W, J), T = [];
  for (var j = 0; j < 16; j++) T.push(E[j] ^ ((Y[j >>> 2] >>> (24 - 8 * (j & 3))) & 255));
  return C.concat(T);
}
