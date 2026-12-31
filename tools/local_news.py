#!/usr/bin/env python3
"""Local news for the Davan student app (31-Dec-2026). Reads Janathavani's own open list (allowed by the paper, told by the college), keeps headline,
link and picture address only - never the story text - and writes local-news.json. Settings: local-news-cfg.json. Runs in .github/workflows/local-news.yml.
Their site down or empty = the old file stays; the app hides the Local tab by itself when the news is older than 3 days."""
import datetime as dt, html, json, re, subprocess, sys, time, urllib.parse
API, IMG, LINK='https://laqsya.com/api/v1/news/category/name/', 'https://laqsya.com/', 'https://janathavani.com/single-news?id='   # /news/<id> on their site is only a demo page
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))

def read(cat, n):
    for i in range(2):
        try:
            r = subprocess.run(['curl', '-sS', '-f', '--compressed', '--connect-timeout', '15', '-m', '60', '-A', 'Mozilla/5.0 (college news reader)', '-w', '%{stderr}%{http_code} %{size_download} bytes %{time_connect}s connect %{time_total}s\n',
                                API + urllib.parse.quote(cat) + f'?page=1&limit={n}'], capture_output=True, timeout=75)
            print(cat, r.stderr.decode('utf-8', 'replace').strip()[:200], flush=True); j = json.loads(r.stdout)
            j = j if isinstance(j, list) else next((v for v in j.values() if isinstance(v, list)), [])
            return [x for x in j if isinstance(x, dict)]
        except Exception as e:
            print(cat, 'try', i + 1, repr(e)[:120], flush=True); time.sleep(4)
    return None

plain = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', str(s or '')))).strip()
words = lambda t: set(re.findall(r'[\w\u0c80-\u0cff]{2,}', t))

def item(x, now, skip, days):
    """One story -> {h, u, d, i} or None."""
    i, t = str(x.get('_id') or ''), plain(x.get('title')).replace('`', '‘').replace("'", '’')
    if not re.fullmatch(r'[0-9a-f]{24}', i) or len(t) < 6 or x.get('isPublished') is False or x.get('isPremiuimContent'): return None
    try: at = dt.datetime.fromisoformat(str(x.get('scheduleDate') or x['createdAt']).replace('Z', '+00:00')).astimezone(IST)
    except Exception: return None
    if at > now + dt.timedelta(minutes=5) or (now.date() - at.date()).days >= days: return None
    look = ' '.join([t, plain(x.get('subTitle')), plain(x.get('content'))[:300]])
    if any(w in look for w in skip): return None
    o = {'h': t[:160], 'u': LINK + i, 'd': at.strftime('%Y-%m-%d')}
    p = next((p for p in (x.get('image') or []) if isinstance(p, str) and re.fullmatch(r'uploads/[\w./-]+\.(jpe?g|png|webp)', p, re.I)), None)
    if p: o['i'] = IMG + p
    return o

def topic(o, cfg):
    """No photo: the small topic picture of the settings file."""
    t = None if 'i' in o else next((t for t in cfg.get('topics') or [] if any(w in o['h'] for w in t['w'])), None)
    if t: o['t'], o['c'] = t['t'], t['c']

def same(a, l):
    """Told already? Same story in two lists has nearly the same words."""
    w = words(a['h']); return any(a['u'] == b['u'] or w and len(w & words(b['h'])) >= .7 * min(len(w), len(words(b['h']))) for b in l)

def build(get, cfg, now):
    skip, T, C, got = cfg.get('skip') or [], [], [], 0
    def fill(cats, L, most, days, photo=False):
        nonlocal got; B = []
        for c in cats:
            r = get(c, 12); got += bool(r); B.append([y for y in (item(x, now, skip, days) for x in r or []) if y])
        if photo:                                # at least one of the few stories with a photo gets in, on top
            for b in B: b.sort(key=lambda y: 'i' not in y)
        for i in range(20):                      # one from each list in turn, so every part of the paper shows
            for b in B:
                if i < len(b) and len(L) < most and not same(b[i], T + C): L.append(b[i])
    fill(cfg['today'], T, cfg.get('maxToday', 4), 1, True); fill(cfg['city'], C, cfg.get('maxCity', 7), cfg.get('days', 2))
    C.sort(key=lambda x: (x['d'], 'i' in x), reverse=True)   # newest day first, with a picture first
    for o in T + C: topic(o, cfg)
    return {'n': 'Janathavani', 'open': cfg.get('open', 'on'), 'today': T, 'city': C} if got and (T or C) else None

if __name__ == '__main__':
    cfg = json.load(open('local-news-cfg.json', encoding='utf-8')); o = build(read, cfg, dt.datetime.now(IST))
    if not o: print('nothing read: the old file stays'); sys.exit(1)
    json.dump(o, open('local-news.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(o['today']), 'today,', len(o['city']), 'city,', sum('i' in x for x in o['today'] + o['city']), 'with a picture')
