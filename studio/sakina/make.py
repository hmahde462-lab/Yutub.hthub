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

    # 1) الصوت: كل آية ملف
    cards, auds = [], []
    for a in range(a1, a2 + 1):
        mp = os.path.join(work, f'{a:03d}.mp3')
        urllib.request.urlretrieve(f'https://everyayah.com/data/{RECITER}/{s:03d}{a:03d}.mp3', mp)
        d = dur(mp)
        auds.append(mp)
        parts = split_text(sura['v'][a - 1].replace('\u065e', '\u064c'))
        tot = sum(len(p) for p in parts)
        for k, p in enumerate(parts):
            cards.append({'text': p, 'n': ar(a) if k == len(parts) - 1 else '', 'd': d * len(p) / tot})
    total = sum(c['d'] for c in cards)
    if not long and total > 178:
        print(f'تنبيه: المدة {total:.0f} ثانية، أطول من ٣ دقايق (حد الشورتس). استعمل --long أو قلل الآيات.')

    # 2) الصور
    cfg = {'sura': sura['name'], 'cards': cards, 'long': long, 'fonts': os.path.join(HERE, 'fonts'),
           'out': work, 'range': (f'الآيات ﴿{ar(a1)} – {ar(a2)}﴾' if a2 != a1 else f'الآية ﴿{ar(a1)}﴾')}
    json.dump(cfg, open(os.path.join(work, 'cfg.json'), 'w'), ensure_ascii=False)
    subprocess.run(['node', os.path.join(HERE, 'frames.js'), os.path.join(work, 'cfg.json')], check=True)

    # 3) الصوت الكامل
    lst = os.path.join(work, 'a.txt')
    open(lst, 'w').write(''.join(f"file '{x}'\n" for x in auds))
    sh('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000',
       os.path.join(work, 'audio.m4a'))

    # 4) الفيديو: كل كارت بمدته مع تلاشي ناعم
    W, H = (1920, 1080) if long else (1080, 1920)
    inputs, fil, FD = [], [], 0.35
    for i, c in enumerate(cards):
        inputs += ['-loop', '1', '-t', f"{c['d'] + FD:.3f}", '-i', os.path.join(work, f'c{i:03d}.png')]
        fil.append(f'[{i}:v]scale={W}:{H},format=yuv420p,setsar=1,fps=30[v{i}]')
    last, off = 'v0', 0.0
    for i in range(1, len(cards)):
        off += cards[i - 1]['d']
        fil.append(f'[{last}][v{i}]xfade=transition=fade:duration={FD}:offset={off:.3f}[x{i}]')
        last = f'x{i}'
    fil.append(f'[{last}]fade=t=in:d=0.4,fade=t=out:st={total - 0.4:.3f}:d=0.4,format=yuv420p[out]')
    outdir = os.path.join(ROOT, 'videos', 'sakina'); os.makedirs(outdir, exist_ok=True)
    out = os.path.join(outdir, f'{tag}.mp4')
    sh('ffmpeg', '-y', *inputs, '-i', os.path.join(work, 'audio.m4a'), '-filter_complex', ';'.join(fil),
       '-map', '[out]', '-map', f'{len(cards)}:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1',
       '-c:a', 'aac', '-b:a', '160k', '-t', f'{total:.3f}', '-movflags', '+faststart', out)

    rng = ar(a1) + (f'–{ar(a2)}' if a2 != a1 else '')
    title = (f"سورة {sura['name']} كاملة 💚 تلاوة خاشعة تريح القلب | أحمد العجمي" if long and a1 == 1 and a2 == len(sura['v'])
             else f"سورة {sura['name']} ﴿{rng}﴾ | ختمة القرآن بصوت أحمد العجمي 🤍")
    desc = (f"{title}\n\nسكينة 🤍 آياتٌ تُريح القلب وتُسكن الروح.\nاشترك وفعّل الجرس 🔔 حتى توصلك كل تلاوة.\n\n"
            "#قرآن #تلاوة_خاشعة #سكينة")
    open(out[:-4] + '.txt', 'w').write(f'العنوان:\n{title}\n\nالوصف:\n{desc}\n')
    print(out, f'{total:.1f}s', len(cards), 'cards')


if __name__ == '__main__':
    main()
