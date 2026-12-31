// 31-Dec-2026 (user: "my data is locked, how to make it available to you immediately"): davan-bizpeek, a READ-ONLY window on the My Business
// data for Claude. It never writes. Three things are needed together: the x-key header (only its SHA-256 is here), the x-wrap header (the data
// key locked with this worker's public key; both live in the private repo) and the private key BIZ_PRIV (a Worker secret nobody has seen).
// Only the fields named in KEEP leave the worker: no bank account, PAN, passwords, logins, customer names, towns or addresses.
const KEY_HASH = 'b78cad48f6792a45c824664697b9b5a7e9c6098e2129ac52150adc84fe525fb0';
const DB3 = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app/';
const KEEP = {
  products: 'id name listing sku price rprice mrp cost stock reorder pack pk pkx pkl live status gst web weight pwt size hsn supplier maker calcId calcQ u',
  orders: 'id no pid qty price st at due lab labR late awb gst inv cst pck pk pkx paid paidAt sentAt retAt claimBy noBag loose exp src u',
  buys: 'id what amt gst at n kind tp pk pid aid src u', jobs: 'id t s done u', calc: 'id n sku ty b st sell at u', amz: 'id title status sku asin cost at u', suppliers: 'id n what',
  store: 'minProfit filing ship pk pku bags noBuy',
};
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64e = u => btoa(String.fromCharCode(...u));
const pick = (o, f) => { const r = {}; for (const k of f.split(' ')) if (o[k] !== undefined && o[k] !== null && o[k] !== '') r[k] = o[k]; return r; };
function view(st, want) {
  const out = { savedAt: st.at };
  for (const k of want) { if (!KEEP[k]) continue; out[k] = k === 'store' ? pick(st.store || {}, KEEP.store) : (st[k] || []).filter(x => x && !x.del).map(x => pick(x, KEEP[k])); }
  return out;
}
async function open(d, raw) {
  const b = b64d(d), k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
  return JSON.parse(await new Response(new Response(p).body.pipeThrough(new DecompressionStream('deflate'))).text());
}
const say = (t, s) => new Response(t, { status: s || 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
export default {
  async fetch(req, env) {
    try {
      const u = new URL(req.url); if (req.method !== 'GET') return say('read only', 405); if (!env.BIZ_PRIV) return say('not set up', 503);
      const jwk = JSON.parse(env.BIZ_PRIV); if (u.pathname === '/pub') return say(JSON.stringify({ kty: 'RSA', n: jwk.n, e: jwk.e }));
      const key = req.headers.get('x-key') || ''; if (!key || (await sha(key)) !== KEY_HASH) return say('no', 403);
      const priv = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, d: jwk.d, p: jwk.p, q: jwk.q, dp: jwk.dp, dq: jwk.dq, qi: jwk.qi }, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
      const raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, b64d(req.headers.get('x-wrap') || '')));
      const r = await fetch(DB3 + 'biz/' + (await sha('davan-biz-path|' + b64e(raw))) + '/s.json'), j = r.ok ? await r.json() : null;
      if (!j || !j.d) return say('no data here: the My Business passkey was changed? Make a new wrap (davan-scraper: Business details, _wrap)', 404);
      const want = (u.searchParams.get('get') || 'products,orders,jobs').split(','); return say(JSON.stringify(view(await open(j.d, raw), want), null, 1));
    } catch (e) { return say('error: ' + String(e.message || e).slice(0, 200), 500); }
  },
};
