"""Images from NASA's public-domain library (images.nasa.gov) when Wikimedia rate-limits. Usage: python3 nasa_images.py 18 19 20"""
import json, os, sys, time, urllib.request, urllib.parse, io
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
Q = {18: ['Milky Way night sky', 'observatory telescope night', 'International Space Station', 'star field', 'stars over Earth ISS night'],
     19: ['lightning', 'thunderstorm from space', 'lightning strike launch pad', 'storm clouds', 'lightning night'],
     20: ['iceberg', 'sea ice Antarctica', 'frozen lake', 'ice sheet Greenland', 'under ice ocean']}


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'TadriLeshShorts/1.0'}), timeout=60).read()


cred_p = os.path.join(H, 'credits.json'); cred = json.load(open(cred_p))
for n in [int(x) for x in sys.argv[1:]]:
    d = os.path.join(H, 'img', f'{n:02d}'); os.makedirs(d, exist_ok=True)
    out, used = [], set()
    for k, q in enumerate(Q[n]):
        items = json.loads(get('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'q': q, 'media_type': 'image'})))['collection']['items']
        for it in items[:25]:
            nid = it['data'][0]['nasa_id']
            if nid in used: continue
            try:
                files = json.loads(get(it['href']))
                big = [f for f in files if f.lower().endswith(('~large.jpg', '~orig.jpg'))]
                if not big: continue
                im = Image.open(io.BytesIO(get(big[0].replace('http://', 'https://')))).convert('RGB')
            except Exception as e:
                print('skip', nid, e, flush=True); continue
            if im.width < 1000 or im.height < 700: continue
            im.save(os.path.join(d, f'{k}.jpg'), quality=92); used.add(nid)
            out.append({'title': it['data'][0].get('title', nid), 'thumb': big[0], 'lic': 'Public domain (NASA)', 'artist': 'NASA',
                        'page': f'https://images.nasa.gov/details/{nid}', 'q': q, 'file': f'{k}.jpg', 'alts': []})
            print(n, k, nid, im.size, flush=True); break
        time.sleep(0.5)
    cred[str(n)] = out
    json.dump(cred, open(cred_p, 'w'), ensure_ascii=False, indent=1)
    print('ok', n, len(out), flush=True)
