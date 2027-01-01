// davan-bizai (1-Jan-2027, user: "use any one AI, one time, to fill the remaining Amazon data"): writes listing TEXT for My Business -> Add to Amazon.
// Binding: AI (Workers AI). Optional secret GEMINI_KEY = backup. Nothing is stored. Only a page that knows the address of the encrypted
// store (64 letters made from the passkey) gets an answer. Model names come from amazon-ai.json on the site, so a retired model needs no new deploy.
const DB3 = 'https://davan-student-news-default-rtdb.asia-southeast1.firebasedatabase.app/', CFG = 'https://harshgujjar.github.io/davan-attendance/amazon-ai.json';
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.1-8b-instruct-fast'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const say = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: CORS });
const RULES = `You write Amazon India listing text from the facts of ONE product. Answer with one JSON object only, no other words:
{"description":"60 to 110 words, one paragraph","bullets":["5 bullets, each 40 to 120 letters, one point each"],"highlight":"phrases with commas, at most 120 letters, not a sentence, nothing that is already in the item name","item_type":"one to three words","style":"two to four words on how it looks, or empty","more":{"<key>":"<short value>"}}
Rules: simple clear English. Use ONLY the given facts. Never invent or change a number, size, weight, material, brand, maker, country, certificate, safety, strength, guarantee or warranty. No offers, prices, praise words or ALL CAPS. Do not mention colours. "more" answers the listed extra boxes (key and title); use an empty text when the facts do not say it.`;
const text = r => { if (!r) return ''; const c = r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content; if (c) return String(c); return typeof r.response === 'string' ? r.response : r.response ? JSON.stringify(r.response) : ''; };
const json = t => { t = String(t).replace(/<think>[\s\S]*?<\/think>/g, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { const o = JSON.parse(t.slice(a, b + 1)); return o && typeof o.description === 'string' && Array.isArray(o.bullets) ? o : null; } catch (e) { return null; } };
async function models() { try { const r = await fetch(CFG, { cf: { cacheTtl: 600 } }), j = await r.json(); return [...(j.models || []), ...MODELS].filter((m, i, a) => typeof m === 'string' && a.indexOf(m) === i).slice(0, 6); } catch (e) { return MODELS; } }
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response('', { headers: CORS });
    if (req.method === 'GET') return say({ ok: !!(env.AI || env.GEMINI_KEY) });
    try {
      const raw = await req.text(); if (raw.length > 12000) return say({ ok: false, msg: 'too long' }, 413);
      const b = JSON.parse(raw); if (!/^[0-9a-f]{64}$/.test(b.id || '')) return say({ ok: false, msg: 'no' }, 403);
      const s = await fetch(DB3 + 'biz/' + b.id + '/s.json?shallow=true'), has = s.ok && await s.json(); if (!has) return say({ ok: false, msg: 'no' }, 403);
      const user = 'FACTS:\n' + JSON.stringify(b.facts || {}) + '\nEXTRA BOXES:\n' + JSON.stringify((b.ask || []).slice(0, 25)), err = [];
      if (env.AI) for (const m of await models()) {
        try { const o = json(text(await env.AI.run(m, { messages: [{ role: 'system', content: RULES }, { role: 'user', content: user }], max_tokens: m.includes('glm') ? 2800 : 1400, temperature: 0.3 }))); if (o) return say({ ok: true, out: o, model: m }); err.push(m + ': answer not readable'); }
        catch (e) { const t = String(e.message || e); err.push(m + ': ' + t.slice(0, 120)); if (/neuron|daily|quota|4006/i.test(t)) break; }
      }
      if (env.GEMINI_KEY) {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + (env.GEMINI_MODEL || 'gemini-flash-latest') + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY }, body: JSON.stringify({ systemInstruction: { parts: [{ text: RULES }] }, contents: [{ role: 'user', parts: [{ text: user }] }] }) });
        const j = await r.json(), o = json(((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join('')); if (o) return say({ ok: true, out: o, model: 'gemini' }); err.push('gemini: ' + r.status);
      }
      return say({ ok: false, limit: err.some(x => /neuron|daily|quota|4006/i.test(x)), msg: err.join(' / ').slice(0, 400) });
    } catch (e) { return say({ ok: false, msg: String(e.message || e).slice(0, 200) }, 500); }
  },
};
