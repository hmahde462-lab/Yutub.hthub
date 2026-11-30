#!/usr/bin/env python3
"""قالب سكينة: فيديوهات تلاوة بصوت العجمي، والكلمة تتلوّن ذهبي ويه القراءة.

  python3 make.py 2 30            # شورت: البقرة آية 30
  python3 make.py 2 30 32         # شورت: من 30 إلى 32
  python3 make.py 67 1 30 --long  # طويل 16:9 بخلفيات مناظر عشوائية

للدفعات استعمل plan.py (يخطط) و batch.py (يطلع الكل).
"""
import json, os, subprocess, sys, urllib.request, math, shutil, array

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CACHE = os.path.join(HERE, '.cache')
RECITER = 'ahmed_ibn_ali_al_ajamy_128kbps'
AR = '٠١٢٣٤٥٦٧٨٩'
LAG = 0.3       # تأخير اللون حتى ما يسبق القارئ
FPS = 30
Q = json.load(open(os.path.join(HERE, 'data', 'quran.json')))
WAQF = set(chr(c) for c in range(0x06D6, 0x06DD))
LET = set(chr(c) for c in range(0x0621, 0x064B)) | {'ٱ'}


def ar(n):
    return ''.join(AR[int(c)] for c in str(n))


def sh(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', f]).decode())


def words_of(s, a):
    return Q[s - 1]['v'][a - 1].replace('ٞ', 'ٌ').split(' ')


def speech_segments(mp, d):
    """مقاطع الكلام بين وكفات القارئ (وكفات قصيرة بيها صدى)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    x = array.array('h', raw)
    N = 400  # 50ms
    db = []
    for i in range(0, len(x) - N, N):
        e = sum(v * v for v in x[i:i + N]) / N
        db.append(10 * math.log10(max(e, 1) / 32768 ** 2))
    if not db:
        return [[0, d]]
    med = sorted(db)[len(db) // 2]
    low = [v < med - 6 for v in db]
    segs, i, cur = [], 0, 0.0
    while i < len(db):
        if low[i]:
            j = i
            while j < len(db) and low[j]:
                j += 1
            if (j - i) * 0.05 >= 0.2 and min(db[i:j]) < med - 11 and i * 0.05 > 0.3 and j * 0.05 < d - 0.3:
                segs.append([cur, i * 0.05]); cur = j * 0.05
            i = j
        else:
            i += 1
    segs.append([cur, d])
    return [g for g in segs if g[1] - g[0] > 0.3] or [[0, d]]


def wweight(w):
    return sum(1 for ch in w if ch in LET) + 2.2 * w.count('ٓ') + 0.8 * w.count('ّ') + 0.6


def align(words, segs):
    """يوزع الكلمات على مقاطع الكلام. يرجع (أوقات الكلمات، [(أول كلمة، آخر كلمة+1، مقطع)])."""
    n = len(words)
    if len(segs) > n:
        segs = segs[:n - 1] + [[segs[n - 1][0], segs[-1][1]]]
    S = len(segs)
    wt = [wweight(w) for w in words]
    cw = [0]
    for v in wt:
        cw.append(cw[-1] + v)
    sd = [b - a for a, b in segs]
    W, TT = cw[-1], sum(sd)
    INF = 1e18
    dp = [[INF] * (n + 1) for _ in range(S + 1)]
    bk = [[0] * (n + 1) for _ in range(S + 1)]
    dp[0][0] = 0
    for k in range(1, S + 1):
        for i in range(k, n + 1):
            if k == S and i != n:
                continue
            pen = 0 if (i == n or any(ch in WAQF for ch in words[i - 1])) else 0.02
            for j in range(k - 1, i):
                if dp[k - 1][j] >= INF:
                    continue
                c = dp[k - 1][j] + ((cw[i] - cw[j]) / W - sd[k - 1] / TT) ** 2 + pen
                if c < dp[k][i]:
                    dp[k][i], bk[k][i] = c, j
    cuts, i = [], n
    for k in range(S, 0, -1):
        j = bk[k][i]; cuts.append((j, i)); i = j
    cuts.reverse()
    times = [None] * n
    for (j, i), (a, b) in zip(cuts, segs):
        tot = cw[i] - cw[j]; t = a
        for q in range(j, i):
            e = t + (b - a) * wt[q] / tot
            times[q] = (t, e); t = e
    return times, [(j, i, seg) for (j, i), seg in zip(cuts, segs)]


def ayah(s, a):
    """يحمّل صوت الآية ويحسب توقيت كلماتها (مع كاش)."""
    os.makedirs(CACHE, exist_ok=True)
    mp = os.path.join(CACHE, f'{s:03d}{a:03d}.mp3')
    js = mp[:-4] + '.json'
    if os.path.exists(js):
        return mp, json.load(open(js))
    if not os.path.exists(mp):
        urllib.request.urlretrieve(f'https://everyayah.com/data/{RECITER}/{s:03d}{a:03d}.mp3', mp + '.part')
        os.rename(mp + '.part', mp)
    d = dur(mp)
    times, groups = align(words_of(s, a), speech_segments(mp, d))
    info = {'d': d, 'times': times, 'groups': groups}
    json.dump(info, open(js, 'w'))
    return mp, info


def render(job):
    """job: tag, long, pieces=[{s,a,w0,w1,range}], range, title, desc, seed, thumb_title, thumb_sub"""
    long = job['long']
    work = os.path.join(HERE, '.work', job['tag'])
    shutil.rmtree(work, ignore_errors=True); os.makedirs(work)
    maxc = 260 if long else 170
    scenes = []
    if long:
        nsc = 4
        subprocess.run(['node', os.path.join(HERE, 'scenes.js'), work, str(job['seed']), str(nsc)], check=True)
        scenes = [os.path.join(work, f'scene{i}.jpg') for i in range(nsc)]

    cards, clips, T = [], [], 0.0
    for pi, pc in enumerate(job['pieces']):
        s, a = pc['s'], pc['a']
        mp, info = ayah(s, a)
        words = words_of(s, a)
        w0, w1 = pc.get('w0', 0), pc.get('w1', len(words))
        d, times = info['d'], info['times']
        t0 = 0.0 if w0 == 0 else max(0.0, times[w0][0] - 0.12)
        t1 = d if w1 == len(words) else min(d, times[w1 - 1][1] + 0.18)
        clip = os.path.join(work, f'p{pi:03d}.wav')
        sh('ffmpeg', '-y', '-i', mp, '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-ar', '48000', '-ac', '2', clip)
        cd = dur(clip)
        clips.append(clip)
        idx = list(range(w0, w1))
        txt = ' '.join(words[i] for i in idx)
        n_parts = max(1, math.ceil(len(txt) / maxc))
        per = len(txt) / n_parts
        groups, cur, ln = [], [], 0
        for k, i in enumerate(idx):
            cur.append(i); ln += len(words[i]) + 1
            if ln >= per and len(groups) < n_parts - 1 and k < len(idx) - 1:
                groups.append(cur); cur, ln = [], 0
        if cur:
            groups.append(cur)

        def loc(t):
            return T + min(cd, max(0.0, t - t0))
        for gi, g in enumerate(groups):
            c0 = T if gi == 0 else loc(times[g[0]][0])
            c1 = T + cd if gi == len(groups) - 1 else loc(times[groups[gi + 1][0]][0])
            states, t = [], c0
            for j, wi in enumerate(g):
                ws = min(loc(times[wi][0] + LAG), c1 - 0.05)
                if ws > t + 0.03:
                    states.append({'hl': -1 if j == 0 else j - 1, 't1': ws})
                    t = ws
                nxt = min(loc(times[g[j + 1]][0] + LAG), c1) if j + 1 < len(g) else c1
                t = max(nxt, t + 0.04)
                states.append({'hl': j, 't1': t})
            states[-1]['t1'] = c1
            card = {'words': [words[i] for i in g],
                    'n': ar(a) if (gi == len(groups) - 1 and w1 == len(words)) else '',
                    'states': states, 'sura': Q[s - 1]['name'], 'range': pc.get('range', job['range'])}
            if long:
                card['bg'] = scenes[int(c0 // 70) % len(scenes)]
            cards.append(card)
        T += cd
    total = T

    cfg = {'sura': cards[0]['sura'], 'cards': cards, 'long': long, 'fonts': os.path.join(HERE, 'fonts'),
           'out': work, 'range': job['range']}
    json.dump(cfg, open(os.path.join(work, 'cfg.json'), 'w'), ensure_ascii=False)
    subprocess.run(['node', os.path.join(HERE, 'frames.js'), os.path.join(work, 'cfg.json')], check=True)

    lst = os.path.join(work, 'a.txt')
    open(lst, 'w').write(''.join(f"file '{x}'\n" for x in clips))
    sh('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000',
       os.path.join(work, 'audio.m4a'))

    seq = []
    for i, c in enumerate(cards):
        for j, st in enumerate(c['states']):
            seq.append((os.path.join(work, f'c{i:03d}_{j:03d}.png'), st['t1']))
    vl = os.path.join(work, 'v.txt')
    with open(vl, 'w') as f:
        prev = 0
        for p, t1 in seq:
            fr = round(t1 * FPS)
            if fr <= prev:
                continue
            f.write(f"file '{p}'\nduration {(fr - prev) / FPS:.5f}\n")
            prev = fr
        f.write(f"file '{seq[-1][0]}'\n")
    outdir = os.path.join(ROOT, 'videos', 'sakina', job.get('folder', ''))
    os.makedirs(outdir, exist_ok=True)
    out = os.path.join(outdir, f"{job['tag']}.mp4")
    sh('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', vl, '-i', os.path.join(work, 'audio.m4a'),
       '-vf', f'fps={FPS},format=yuv420p,fade=t=in:d=0.4,fade=t=out:st={total - 0.4:.3f}:d=0.4',
       '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21' if long else '20',
       '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '160k',
       '-t', f'{total:.3f}', '-movflags', '+faststart', out)
    open(out[:-4] + '.txt', 'w').write(f"العنوان:\n{job['title']}\n\nالوصف:\n{job['desc']}\n")
    if long:
        subprocess.run(['node', os.path.join(HERE, 'thumb.js'), scenes[0], out[:-4] + '.jpg', job['thumb_title'],
                        job['thumb_sub'], os.path.join(HERE, 'fonts')], check=True)
    shutil.rmtree(work, ignore_errors=True)
    return out, total


DESC = ("سكينة 🤍 آياتٌ تُريح القلب وتُسكن الروح.\nتلاوة خاشعة بصوت القارئ أحمد العجمي.\n"
        "اشترك وفعّل الجرس 🔔 حتى توصلك كل تلاوة.\n\n#قرآن #تلاوة_خاشعة #سكينة")


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    long = '--long' in sys.argv
    s, a1 = int(args[0]), int(args[1])
    a2 = min(int(args[2]) if len(args) > 2 else a1, len(Q[s - 1]['v']))
    name = Q[s - 1]['name']
    rng = ar(a1) + (f'–{ar(a2)}' if a2 != a1 else '')
    title = f"سورة {name} ﴿{rng}﴾ | ختمة القرآن بصوت أحمد العجمي 🤍"
    job = {'tag': f'{s:03d}-{a1:03d}-{a2:03d}' + ('-long' if long else ''), 'long': long, 'seed': s * 1000 + a1,
           'pieces': [{'s': s, 'a': a} for a in range(a1, a2 + 1)],
           'range': f'الآيات ﴿{ar(a1)} – {ar(a2)}﴾' if a2 != a1 else f'الآية ﴿{ar(a1)}﴾',
           'title': title, 'desc': f'{title}\n\n{DESC}', 'thumb_title': f'سورة {name}',
           'thumb_sub': 'تلاوة خاشعة تريح القلب'}
    print(*render(job))


if __name__ == '__main__':
    main()
