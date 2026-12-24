/*BZ-MAIL-CORE*/
/* My Business - the mail reader. The starter (business-mail-script.js, pasted once per Gmail) downloads this at every run,
   so fixes and new senders come by themselves. Mails go locked with the business key to DB3 biz/<box>/in; the cloud job reads them. */
var VER = 1, EVERY_ = 10;
var DB = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app';
var FROM = 'from:(meesho.com OR meeshosupplier.com OR gst.gov.in OR gstn.org.in OR gstsystem.gov.in)';

function db_(method, path, body) {
  var o = { method: method.toLowerCase(), contentType: 'application/json', muteHttpExceptions: true };
  if (body != null) o.payload = JSON.stringify(body);
  var r = UrlFetchApp.fetch(DB + '/biz/' + BOX + '/' + path + '.json', o);
  if (r.getResponseCode() >= 300) throw new Error('db ' + r.getResponseCode());
  return JSON.parse(r.getContentText() || 'null');
}

function run() {
  var P = PropertiesService.getScriptProperties(), done = JSON.parse(P.getProperty('done') || '[]'), seen = {}, n = 0, err = '';
  done.forEach(function (x) { seen[x] = 1; });
  var flags = {}; try { flags = db_('GET', 'mcfg') || {}; } catch (e) { err = String(e); }
  EVERY_ = Math.max(1, +flags.every || 10);
  var rsT = +(((flags.resend || {})[ACCT]) || 0), rsOn = rsT > (+P.getProperty('rsAt') || 0), days = P.getProperty('first') ? 7 : 45;
  try {
    GmailApp.search((flags.q || FROM) + ' newer_than:' + days + 'd in:anywhere -in:trash', 0, 60).forEach(function (th) {
      th.getMessages().forEach(function (m) {
        var id = m.getId(), t = m.getDate().getTime();
        if (seen[id] && !(rsOn && Date.now() - t < 3 * 864e5)) return;
        if (Date.now() - t > days * 864e5) return;
        if (/\botp\b|one.?time|verification code/i.test(m.getSubject())) return;   /* codes are never sent anywhere */
        db_('POST', 'in', enc_({ t: 'mail', acct: ACCT, mid: id, from: m.getFrom(), subj: m.getSubject(), date: t, body: (m.getPlainBody() || '').slice(0, 4000), v: VER }));
        if (!seen[id]) done.push(id); seen[id] = 1; n++;
      });
    });
    if (rsOn) P.setProperty('rsAt', String(rsT));
    P.setProperty('first', '1');
  } catch (e) { err = String(e).slice(0, 200); }
  P.setProperty('done', JSON.stringify(done.slice(-400)));
  if (n > 0) { try { UrlFetchApp.fetch('https://davan-release.harshgujjar.workers.dev/?money=1', { muteHttpExceptions: true }); } catch (e) {} }
  var url = ''; try { url = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  try { db_('PUT', 'ms/' + ACCT, { at: Date.now(), n: n, err: err, ver: VER, lv: LV, every: EVERY_, url: url }); } catch (e) {}
  return n;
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

return { run: run, VER: VER, every: function () { return EVERY_; } };
