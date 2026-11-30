#!/usr/bin/env python3
"""قالب سكينة: شورت تلاوة بصوت العجمي.

الاستعمال:
  python3 make.py 2 30            # سورة البقرة آية 30
  python3 make.py 2 30 32         # من آية 30 إلى 32
  python3 make.py 18 1 110 --long # فيديو طويل 16:9 (مثلاً الكهف كاملة)

الناتج: videos/sakina/<surah>-<from>-<to>.mp4 + title.txt
"""
import json, os, subprocess, sys, urllib.request, math, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RECITER = 'ahmed_ibn_ali_al_ajamy_128kbps'
AR = '٠١٢٣٤٥٦٧٨٩'
MAXC = 170  # أقصى حروف بالشاشة الوحدة


def ar(n):
    return ''.join(AR[int(c)] for c in str(n))


def sh(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', f]).decode())


def split_text(t):
    if len(t) <= MAXC:
        return [t]
    w = t.split(' ')
    n = math.ceil(len(t) / MAXC)
    per = len(t) / n
    parts, cur = [], []
    for x in w:
        cur.append(x)
        if len(' '.join(cur)) >= per and len(parts) < n - 1:
            parts.append(' '.join(cur)); cur = []
    if cur:
        parts.append(' '.join(cur))
    return parts


WAQF = set(chr(c) for c in range(0x06D6, 0x06DD))
LET = set(chr(c) for c in range(0x0621, 0x064B)) | {'\u0671'}


def speech_segments(mp, d):
    """مقاطع الكلام بين وكفات القارئ (وكفات قصيرة بيها صدى)."""
    import array
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True).stdout
    x = array.array('h', raw)
    N = 400  # 50ms
    db = []
    for i in range(0, len(x) - N, N):
        e = sum(v * v for v in x[i:i + N]) / N
        db.append(10 * math.log10(max(e, 1) / 32768 ** 2))
    med = sorted(db)[len(db) // 2]
    low = [v < med - 6 for v in db]
    segs, i, cur = [], 0, 0.0
    while i < len(db):
        if low[i]:
            j = i
            while j < len(db) and low[j]:
                j += 1
            run = db[i:j]
            if (j - i) * 0.05 >= 0.2 and min(run) < med - 11 and i * 0.05 > 0.3 and j * 0.05 < d - 0.3:
                segs.append([cur, i * 0.05]); cur = j * 0.05
            i = j
        else:
            i += 1
    segs.append([cur, d])
    return [g for g in segs if g[1] - g[0] > 0.3] or [[0, d]]


def wweight(w):
    n = sum(1 for ch in w if ch in LET)
    return n + 2.2 * w.count('\u0653') + 0.8 * w.count('\u0651') + 0.6


def word_times(words, segs):
    """يوزع الكلمات على مقاطع الكلام: الوكفات تنطبق على علامات الوقف."""
    n, S = len(words), len(segs)
    S = min(S, n)
    segs = segs[:S - 1] + [[segs[S - 1][0], segs[-1][1]]] if len(segs) > S else segs
    wt = [wweight(w) for w in words]
    cw = [0]
    for x in wt:
        cw.append(cw[-1] + x)
    sd = [b - a for a, b in segs]
    ct = [0]
    for x in sd:
        ct.append(ct[-1] + x)
    W, TT = cw[-1], ct[-1]
    INF = 1e18
    # dp[k][i]: أول i كلمات بأول k مقاطع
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
    return times


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    long = '--long' in sys.argv
    s, a1 = int(args[0]), int(args[1])
    a2 = int(args[2]) if len(args) > 2 else a1
    Q = json.load(open(os.path.join(HERE, 'data', 'quran.json')))
    sura = Q[s - 1]
    a2 = min(a2, len(sura['v']))
    tag = f'{s:03d}-{a1:03d}-{a2:03d}' + ('-long' if long else '')
    work = os.path.join(os.environ.get('SAKINA_WORK', os.path.join(HERE, '.work')), tag)
    shutil.rmtree(work, ignore_errors=True); os.makedirs(work)

    # 1) الصوت + توقيت كل كلمة
    cards, auds, T = [], [], 0.0
    for a in range(a1, a2 + 1):
        mp = os.path.join(work, f'{a:03d}.mp3')
        urllib.request.urlretrieve(f'https://everyayah.com/data/{RECITER}/{s:03d}{a:03d}.mp3', mp)
        d = dur(mp)
        auds.append(mp)
        words = sura['v'][a - 1].replace('\u065e', '\u064c').split(' ')
        times = word_times(words, speech_segments(mp, d))
        # تقسيم الآية الطويلة لشاشات
        groups, cur, ln = [], [], 0
        n_parts = max(1, math.ceil(len(' '.join(words)) / MAXC))
        per = len(' '.join(words)) / n_parts
        for i, w in enumerate(words):
            cur.append(i); ln += len(w) + 1
            if ln >= per and len(groups) < n_parts - 1 and i < len(words) - 1:
                groups.append(cur); cur, ln = [], 0
        if cur:
            groups.append(cur)
        for gi, g in enumerate(groups):
            c0 = T if gi == 0 else T + times[g[0]][0]
            c1 = T + d if gi == len(groups) - 1 else T + times[groups[gi + 1][0]][0]
            states, t = [], c0
            for j, wi in enumerate(g):
                ws, we = T + times[wi][0], T + times[wi][1]
                if ws > t + 0.02:
                    states.append({'hl': -1 if j == 0 else j - 1, 't0': t, 't1': ws})  # قبل الكلمة: تبقى السابقة
                    t = ws
                nxt = T + times[g[j + 1]][0] if j + 1 < len(g) else c1
                states.append({'hl': j, 't0': t, 't1': max(nxt, t + 0.04)})
                t = states[-1]['t1']
            states[-1]['t1'] = c1
            cards.append({'words': [words[i] for i in g], 'n': ar(a) if gi == len(groups) - 1 else '',
                          'states': states})
        T += d
    total = T
    if not long and total > 178:
        print(f'تنبيه: المدة {total:.0f} ثانية، أطول من ٣ دقايق (حد الشورتس). استعمل --long أو قلل الآيات.')

    # 2) الصور: صورة لكل كلمة مضوية
    cfg = {'sura': sura['name'], 'cards': cards, 'long': long, 'fonts': os.path.join(HERE, 'fonts'),
           'out': work, 'range': (f'الآيات ﴿{ar(a1)} – {ar(a2)}﴾' if a2 != a1 else f'الآية ﴿{ar(a1)}﴾')}
    json.dump(cfg, open(os.path.join(work, 'cfg.json'), 'w'), ensure_ascii=False)
    subprocess.run(['node', os.path.join(HERE, 'frames.js'), os.path.join(work, 'cfg.json')], check=True)

    # 3) الصوت الكامل
    lst = os.path.join(work, 'a.txt')
    open(lst, 'w').write(''.join(f"file '{x}'\n" for x in auds))
    sh('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000',
       os.path.join(work, 'audio.m4a'))

    # 4) الفيديو: الصور بأوقاتها بالضبط (على شبكة ٣٠ فريم)
    FPS = 30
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
    outdir = os.path.join(ROOT, 'videos', 'sakina'); os.makedirs(outdir, exist_ok=True)
    out = os.path.join(outdir, f'{tag}.mp4')
    sh('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', vl, '-i', os.path.join(work, 'audio.m4a'),
       '-vf', f'fps={FPS},format=yuv420p,fade=t=in:d=0.4,fade=t=out:st={total - 0.4:.3f}:d=0.4',
       '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
       '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '160k', '-t', f'{total:.3f}',
       '-movflags', '+faststart', out)

    rng = ar(a1) + (f'–{ar(a2)}' if a2 != a1 else '')
    title = (f"سورة {sura['name']} كاملة 💚 تلاوة خاشعة تريح القلب | أحمد العجمي" if long and a1 == 1 and a2 == len(sura['v'])
             else f"سورة {sura['name']} ﴿{rng}﴾ | ختمة القرآن بصوت أحمد العجمي 🤍")
    desc = (f"{title}\n\nسكينة 🤍 آياتٌ تُريح القلب وتُسكن الروح.\nاشترك وفعّل الجرس 🔔 حتى توصلك كل تلاوة.\n\n"
            "#قرآن #تلاوة_خاشعة #سكينة")
    open(out[:-4] + '.txt', 'w').write(f'العنوان:\n{title}\n\nالوصف:\n{desc}\n')
    print(out, f'{total:.1f}s', len(cards), 'cards', len(seq), 'frames')


if __name__ == '__main__':
    main()
