#!/usr/bin/env python3
"""يخطط دفعة سكينة: شورتات الختمة (١٢–٢٢ ثانية) + طويلات ٤–٥ دقايق، مع مواعيد النشر."""
import json, os, sys, urllib.request, math
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import make
from make import Q, ar, DESC

N_SHORTS = int(os.environ.get('N_SHORTS', 75))
N_LONG = int(os.environ.get('N_LONG', 30))
START_SURA, START_AYAH = 2, 30
SHORT_MAX, SHORT_MIN = 22.0, 12.0


def short_units():
    s, a = START_SURA, START_AYAH
    while True:
        mp, info = make.ayah(s, a)
        n = len(make.words_of(s, a))
        if info['d'] <= SHORT_MAX + 3:
            yield {'s': s, 'a': a, 'd': info['d'], 'part': None}
        else:
            # قص الآية الطويلة على وكفات القارئ، بأجزاء متساوية تقريباً
            G = info['groups']
            k = max(1, math.ceil(info['d'] / SHORT_MAX))
            cuts = []
            for q in range(1, k):
                tgt = info['d'] * q / k
                best = min(range(1, len(G)), key=lambda x: abs(G[x][2][0] - tgt), default=None)
                if best is not None and best not in cuts and (not cuts or best > cuts[-1]):
                    cuts.append(best)
            bounds = [0] + cuts + [len(G)]
            parts = [{'w0': G[bounds[q]][0], 'w1': G[bounds[q + 1] - 1][1], 't0': G[bounds[q]][2][0],
                      't1': G[bounds[q + 1] - 1][2][1]} for q in range(len(bounds) - 1)]
            for k, p in enumerate(parts):
                d = (info['d'] if p['w1'] == n else p['t1'] + .18) - (0 if p['w0'] == 0 else p['t0'] - .12)
                yield {'s': s, 'a': a, 'w0': p['w0'], 'w1': p['w1'], 'd': d,
                       'part': (k + 1, len(parts)) if len(parts) > 1 else None}
        a += 1
        if a > len(Q[s - 1]['v']):
            s, a = s + 1, 1


def plan_shorts(start):
    shorts, cur = [], []
    for u in short_units():
        tot = sum(x['d'] for x in cur)
        if cur and (tot + u['d'] > SHORT_MAX or cur[-1]['part'] or u['part']) and tot >= SHORT_MIN - 4:
            shorts.append(cur); cur = []
            if len(shorts) == N_SHORTS:
                break
        cur.append(u)
    out = []
    for k, sh in enumerate(shorts):
        s = sh[0]['s']; name = Q[s - 1]['name']
        a1, a2 = sh[0]['a'], sh[-1]['a']
        rng = ar(a1) + (f'–{ar(a2)}' if a2 != a1 else '')
        part = sh[0]['part']
        lab = f'الآيات ﴿{ar(a1)} – {ar(a2)}﴾' if a2 != a1 else f'الآية ﴿{ar(a1)}﴾'
        if part:
            lab += f' ({ar(part[0])}/{ar(part[1])})'
        ptxt = f' ({ar(part[0])}/{ar(part[1])})' if part else ''
        title = f'سورة {name} ﴿{rng}﴾{ptxt} | ختمة القرآن بصوت أحمد العجمي 🤍'
        day, slot = divmod(k, 2)
        at = start + timedelta(days=day, hours=(0 if slot == 0 else 5))
        out.append({'kind': 'short', 'tag': f'short-{k + 1:03d}-{s:03d}-{a1:03d}' + (f'-p{part[0]}' if part else ''),
                    'folder': 'shorts', 'long': False,
                    'pieces': [{k2: v for k2, v in u.items() if k2 in ('s', 'a', 'w0', 'w1')} for u in sh],
                    'range': lab, 'title': title, 'desc': f'{title}\n\n{DESC}',
                    'tags': ['قرآن', 'تلاوة خاشعة', 'أحمد العجمي', f'سورة {name}', 'ختمة القرآن', 'سكينة'],
                    'publishAt': at.isoformat().replace('+00:00', 'Z'), 'dur': round(sum(u['d'] for u in sh), 1)})
    return out


def head_len(s, a):
    r = urllib.request.Request(f'https://everyayah.com/data/{make.RECITER}/{s:03d}{a:03d}.mp3', method='HEAD')
    for _ in range(3):
        try:
            return int(urllib.request.urlopen(r, timeout=30).headers['Content-Length']) / 16000.0
        except Exception:
            pass
    return 10.0


LONG_ORDER = [67, 55, 56, 36, 18, 32, 76, 75, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94,
              19, 50, 71, 72, 73, 74, 69, 70, 68, 51, 52, 53, 54]


def plan_long(start):
    durs = {}
    with ThreadPoolExecutor(16) as ex:
        for s in LONG_ORDER:
            n = len(Q[s - 1]['v'])
            durs[s] = list(ex.map(lambda a, s=s: head_len(s, a), range(1, n + 1)))
    chunks, pend = [], []
    for s in LONG_ORDER:
        D = sum(durs[s]); n = len(durs[s])
        if D < 240:
            if pend and sum(x[3] for x in pend) + D > 320 and sum(x[3] for x in pend) >= 170:
                chunks.append(pend); pend = []
            pend.append((s, 1, n, D))
            if sum(x[3] for x in pend) >= 240:
                chunks.append(pend); pend = []
            continue
        if pend:
            chunks.append(pend); pend = []
        cost = lambda x: (240 - x) * 2 if x < 240 else max(0, x - 300)
        k = min(range(1, 12), key=lambda q: cost(D / q))
        tgt, acc, a0 = D / k, 0, 1
        for a in range(1, n + 1):
            acc += durs[s][a - 1]
            if acc >= tgt * (len([c for c in chunks if c[0][0] == s]) + 1) and a < n and \
                    len([c for c in chunks if c[0][0] == s]) < k - 1:
                chunks.append([(s, a0, a, sum(durs[s][a0 - 1:a]))]); a0 = a + 1
        chunks.append([(s, a0, n, sum(durs[s][a0 - 1:n]))])
        if len(chunks) >= N_LONG:
            break
    chunks = chunks[:N_LONG]
    out = []
    # الاثنين والخميس 17:00 UTC (٨ بالليل بغداد)
    d = start
    slots = []
    while len(slots) < len(chunks):
        if d.weekday() in (0, 3):
            slots.append(d.replace(hour=17, minute=0))
        d += timedelta(days=1)
    for k, ch in enumerate(chunks):
        names = [Q[s - 1]['name'] for s, *_ in ch]
        s0, a1, a2, _ = ch[0]
        whole = all(a == 1 and b == len(Q[s - 1]['v']) for s, a, b, _ in ch)
        if len(ch) > 1:
            title = f"سورة {' و'.join(names)} 💚 تلاوة خاشعة تريح القلب | أحمد العجمي"
            tt, sub = f'سورة {names[0]}', ' و'.join(names[1:]) and f"و{' و'.join(names[1:])} | تلاوة خاشعة"
        elif whole:
            title = f'سورة {names[0]} كاملة 💚 تلاوة خاشعة تريح القلب | أحمد العجمي'
            tt, sub = f'سورة {names[0]}', 'كاملة | تلاوة خاشعة تريح القلب'
        else:
            title = f'سورة {names[0]} ﴿{ar(a1)}–{ar(a2)}﴾ 💚 تلاوة خاشعة تريح القلب | أحمد العجمي'
            tt, sub = f'سورة {names[0]}', f'الآيات {ar(a1)}–{ar(a2)} | تلاوة خاشعة'
        pieces = []
        for s, a, b, _ in ch:
            lab = f'الآيات ﴿{ar(a)} – {ar(b)}﴾'
            pieces += [{'s': s, 'a': x, 'range': lab} for x in range(a, b + 1)]
        out.append({'kind': 'long', 'tag': f'long-{k + 1:02d}-{s0:03d}-{a1:03d}', 'folder': 'long', 'long': True,
                    'seed': 9000 + k * 37 + s0, 'pieces': pieces, 'range': pieces[0]['range'],
                    'title': title, 'desc': f'{title}\n\n{DESC}', 'thumb_title': tt, 'thumb_sub': sub,
                    'tags': ['قرآن', 'تلاوة خاشعة', 'أحمد العجمي'] + [f'سورة {n}' for n in names] + ['سكينة', 'راحة نفسية'],
                    'publishAt': slots[k].isoformat().replace('+00:00', 'Z'),
                    'dur': round(sum(x[3] for x in ch))})
    return out


if __name__ == '__main__':
    start = datetime(2026, 12, 1, 13, 0, tzinfo=timezone.utc)
    shorts = plan_shorts(start)
    longs = plan_long(datetime(2026, 12, 1, tzinfo=timezone.utc))
    json.dump({'shorts': shorts, 'long': longs}, open(os.path.join(make.HERE, 'plan.json'), 'w'),
              ensure_ascii=False, indent=1)
    for j in shorts[:5] + shorts[-3:]:
        print(j['tag'], j['dur'], j['publishAt'], j['title'])
    print('---', len(shorts), 'shorts, durs', min(j['dur'] for j in shorts), max(j['dur'] for j in shorts))
    for j in longs:
        print(j['tag'], j['dur'], j['publishAt'], j['title'])
