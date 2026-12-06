#!/usr/bin/env python3
"""يجيب صور حقيقية من Wikimedia Commons لكل فيديو (مع الترخيص والمصدر) -> img/NN/k.jpg + credits.json"""
import json, os, sys, time, urllib.request, urllib.parse
H = os.path.dirname(os.path.abspath(__file__))
UA = 'TadriLeshShorts/1.0 (https://www.youtube.com/@tadri_lesh; educational shorts)'
OK_LIC = ('cc by', 'cc-by', 'cc0', 'public domain', 'pd', 'cc by-sa', 'cc-by-sa')


def get(url, tries=40):
    time.sleep(1.5)  # Wikimedia rate limits anonymous clients: keep it slow
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()
        except Exception as e:
            c = getattr(e, 'code', None)
            if c in (400, 404, 410, 422): raise
            print('  retry', c or e, flush=True)
            time.sleep(min(150, 30 * (k + 1)))
    raise RuntimeError(url)


def thumb(name, w):
    import hashlib
    n = name.replace(' ', '_'); h = hashlib.md5(n.encode()).hexdigest()
    q = urllib.parse.quote(n)
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'


def search(q, n=8):
    """Special:MediaSearch HTML (the API is rate limited on this network), then each file page for size + licence"""
    import re, html as H_
    page = get('https://commons.wikimedia.org/w/index.php?' + urllib.parse.urlencode(
        {'search': q, 'title': 'Special:MediaSearch', 'type': 'image'})).decode('utf-8', 'ignore')
    titles = []
    for m in re.findall(r'href="https://commons.wikimedia.org/wiki/(File:[^"#?]+)"', page):
        t = urllib.parse.unquote(H_.unescape(m))
        if t not in titles and re.search(r'\.(jpe?g|png)$', t, re.I): titles.append(t)
    out = []
    for t in titles[:n]:
        fp = get('https://commons.wikimedia.org/wiki/' + urllib.parse.quote(t)).decode('utf-8', 'ignore')
        lic = re.search(r'licensetpl&#95;short"[^>]*>([^<]*)', fp)
        lic = (lic.group(1).strip() if lic else '')
        sz = re.search(r'fileInfo">\(([\d,]+) × ([\d,]+) pixels', fp)
        if not sz: continue
        w, h = int(sz.group(1).replace(',', '')), int(sz.group(2).replace(',', ''))
        if w < 1400 or h < 900 or not any(lic.lower().startswith(x) for x in OK_LIC): continue
        art = re.search(r'id="fileinfotpl_aut"[^>]*>.*?<td[^>]*>(.*?)</td>', fp, re.S)
        art = re.sub('<[^>]+>', '', art.group(1)).strip()[:80] if art else ''
        name = t[5:]
        out.append({'title': t, 'thumb': thumb(name, 1920 if w >= 1920 else 1280), 'lic': lic, 'artist': art,
                    'page': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))})
        if len(out) >= 2: break
    return out


if __name__ == '__main__':
    T = json.load(open(os.path.join(H, 'topics.json')))
    ids = [int(x) for x in sys.argv[1:]] or [t['id'] for t in T]
    cred_p = os.path.join(H, 'credits.json')
    cred = json.load(open(cred_p)) if os.path.exists(cred_p) else {}
    for t in T:
        if t['id'] not in ids: continue
        d = os.path.join(H, 'img', f"{t['id']:02d}"); os.makedirs(d, exist_ok=True)
        if len(cred.get(str(t['id']), [])) >= len(t['img']) and all(os.path.exists(os.path.join(d, f'{k}.jpg')) for k in range(len(t['img']))): continue
        cred[str(t['id'])] = []
        used = set()
        for k, q in enumerate(t['img']):
            cands = [c for c in search(q) if c['title'] not in used]
            if not cands: print('NO IMAGE', t['id'], q, flush=True); continue
            c = cands[0]; used.add(c['title'])
            try: data = get(c['thumb'])
            except Exception:  # thumb refused (e.g. width >= original): take the original file
                n_ = c['title'][5:].replace(' ', '_'); import hashlib; h_ = hashlib.md5(n_.encode()).hexdigest()
                data = get(f"https://upload.wikimedia.org/wikipedia/commons/{h_[0]}/{h_[:2]}/{urllib.parse.quote(n_)}")
            open(os.path.join(d, f'{k}.jpg'), 'wb').write(data)
            cred[str(t['id'])].append({**c, 'q': q, 'file': f'{k}.jpg', 'alts': [x['thumb'] for x in cands[1:4]]})
            time.sleep(1)
        print('ok', t['id'], len(cred[str(t['id'])]), flush=True)
        json.dump(cred, open(cred_p, 'w'), ensure_ascii=False, indent=1)
