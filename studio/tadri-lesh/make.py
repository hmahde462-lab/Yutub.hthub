#!/usr/bin/env python3
"""يرندر فيديو «تدري ليش؟» 9:16: صور حقيقية بحركة كاميرا وحدّة عالية + سارد + مؤثرات + كتابة.
python3 make.py N [N...]  -> out/tadri-NN.mp4"""
import json, os, re, subprocess, sys, shutil
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
T = {t['id']: t for t in json.load(open(os.path.join(H, 'topics.json')))}
W, Hh, FPS, SR = 1080, 1920, 30, 48000
LEAD, TAIL = 0.7, 2.2          # silence before the narrator, outro after
XF = 0.35                      # crossfade between shots


def sh(c, **k):
    r = subprocess.run(c, shell=True, capture_output=True, text=True, **k)
    if r.returncode: raise SystemExit(c[:300] + '\n' + r.stderr[-1500:])
    return r


def dur(f): return float(sh(f'ffprobe -v error -show_entries format=duration -of csv=p=0 "{f}"').stdout)


def read_wav(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def split_sentences(wav, sents):
    """cut the one-take narration at the pauses that best match each sentence's share of the text"""
    x = read_wav(wav); n = len(x) / SR
    sj = os.path.join(os.path.dirname(wav), 'segs.json')
    if os.path.exists(sj):  # exact bounds from ElevenLabs word timestamps
        b = json.load(open(sj)); b = [0] + b + [n]
        return [(b[k], b[k + 1]) for k in range(len(sents))], n
    win = int(0.03 * SR); e = np.array([np.sqrt(np.mean(x[i:i + win] ** 2) + 1e-12) for i in range(0, len(x) - win, win)])
    db = 20 * np.log10(e + 1e-9); thr = np.median(db) - 18
    gaps = []; i = 0
    while i < len(db):
        if db[i] < thr:
            j = i
            while j < len(db) and db[j] < thr: j += 1
            if (j - i) * 0.03 >= 0.12 and i > 0 and j < len(db): gaps.append(((i + j) / 2 * 0.03, (j - i) * 0.03))
            i = j
        else: i += 1
    L = [len(s) for s in sents]; cum = np.cumsum(L) / sum(L)
    cuts = []; last = 0
    for k in range(len(sents) - 1):
        tgt = cum[k] * n
        cand = [g for g in gaps if g[0] > last + 0.6]
        if not cand: cuts.append(tgt); last = tgt; continue
        g = min(cand, key=lambda g: abs(g[0] - tgt) - 0.8 * g[1])
        cuts.append(g[0]); last = g[0]
    b = [0] + cuts + [n]
    return [(b[k], b[k + 1]) for k in range(len(sents))], n


def png(html_body, out, w=W, h=Hh):
    """transparent PNG overlay from HTML (Arabic shaping by Chromium)"""
    f = out + '.html'
    open(f, 'w').write(f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Cairo;src:url(file://{H}/fonts/Cairo-var.ttf);font-weight:200 1000}}
*{{margin:0;box-sizing:border-box}}html,body{{background:transparent;width:{w}px;height:{h}px;overflow:hidden;direction:rtl}}
</style></head><body>{html_body}</body></html>''')
    return f


SHOT_JS = r'''
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const f of process.argv.slice(2)) { await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: f.replace('.html', ''), omitBackground: true }); }
  await b.close(); })();'''


def overlays(t, segs, work):
    q = t['q']
    files = []
    # persistent header: brand + question
    files.append(png(f'''<div style="position:absolute;top:150px;left:0;right:0;text-align:center">
<div style="display:inline-block;background:#FFD43B;color:#111;font:900 46px Cairo;padding:6px 34px 14px;border-radius:18px;box-shadow:0 8px 30px rgba(0,0,0,.45)">تدري ليش؟ 🤔</div>
<div style="margin:22px 60px 0;font:900 58px/1.35 Cairo;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.9),0 0 3px #000">{q}</div></div>''', f'{work}/hdr.png'))
    # hook card (first ~2.4 s)
    files.append(png(f'''<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(0,0,0,.25),rgba(0,0,0,.75))">
<div style="font:150px/1 Cairo">{t['emoji']}</div>
<div style="margin:40px 70px 0;text-align:center;font:900 96px/1.3 Cairo;color:#fff;text-shadow:0 6px 30px #000">{q}</div>
<div style="margin-top:36px;font:900 54px Cairo;color:#FFD43B;text-shadow:0 4px 18px #000">الجواب راح يفاجئك 🤯</div></div>''', f'{work}/hook.png'))
    # end card
    files.append(png('''<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.6)">
<div style="background:#FFD43B;color:#111;font:900 80px Cairo;padding:10px 50px 26px;border-radius:26px">تدري ليش؟</div>
<div style="margin-top:44px;font:900 64px Cairo;color:#fff;text-shadow:0 4px 18px #000">تابعنا حتى تعرف ليش 🔔</div>
<div style="margin-top:22px;font:700 46px Cairo;color:#ddd">سؤال جديد كل يوم</div></div>''', f'{work}/end.png'))
    # one caption per sentence, the key word in yellow
    for k, s in enumerate(t['s']):
        words = s.split(' ')
        hi = max(range(len(words)), key=lambda i: len(re.sub('[^ء-ي]', '', words[i]))) if len(words) > 2 else -1
        txt = ' '.join(f'<span style="color:#FFD43B">{w}</span>' if i == hi else w for i, w in enumerate(words))
        files.append(png(f'''<div style="position:absolute;left:70px;right:70px;bottom:520px;text-align:center">
<span style="display:inline;background:rgba(10,10,14,.72);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:4px 22px 12px;border-radius:16px;
font:900 60px/1.55 Cairo;color:#fff">{txt}</span></div>''', f'{work}/c{k}.png'))
    js = f'{work}/shot.js'; open(js, 'w').write(SHOT_JS)
    sh(f'node {js} ' + ' '.join(files), cwd=work)


def music(n, seed):
    """soft cinematic bed: pad chords + gentle pulse + sub, all synthesized"""
    t = np.arange(int(n * SR)) / SR; out = np.zeros_like(t)
    rng = np.random.default_rng(seed)
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] if seed % 2 else [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]
    bar = 4.0
    for b in range(int(n / bar) + 1):
        ch = prog[b % 4]; s0 = int(b * bar * SR); s1 = min(len(t), int((b + 1) * bar * SR) + int(0.6 * SR))
        tt = t[s0:s1] - b * bar; env = np.minimum(1, tt / 1.2) * np.exp(-np.maximum(0, tt - bar) * 3)
        for m in ch:
            f = 440 * 2 ** ((m - 69) / 12)
            out[s0:s1] += env * (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2.003 * tt) + 0.2 * np.sin(2 * np.pi * f * 0.5 * tt)) * 0.05
        # soft pluck arpeggio
        for i in range(8):
            ts = b * bar + i * 0.5; si = int(ts * SR)
            if si >= len(t): break
            m = ch[i % 3] + 12; f = 440 * 2 ** ((m - 69) / 12); L = min(len(t) - si, int(0.9 * SR)); tt = np.arange(L) / SR
            out[si:si + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) * 0.035
    return out


def sfx_whoosh(L=0.45, up=True):
    n = int(L * SR); x = np.random.default_rng(3).standard_normal(n)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    # crude band sweep via moving average of different widths
    y = np.convolve(x, np.ones(6) / 6, 'same') - np.convolve(x, np.ones(40) / 40, 'same')
    return (y * env * 0.35).astype(np.float32)


def sfx_boom(L=1.6):
    t = np.arange(int(L * SR)) / SR
    f = 70 * np.exp(-t * 2.5) + 32
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) * 0.9).astype(np.float32)


def sfx_riser(L=1.2):
    t = np.arange(int(L * SR)) / SR; x = np.random.default_rng(5).standard_normal(len(t))
    y = np.convolve(x, np.ones(4) / 4, 'same') * (t / L) ** 2
    return (y * 0.18).astype(np.float32)


def sfx_ding():
    t = np.arange(int(1.6 * SR)) / SR
    return ((np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t * 3) * 0.22).astype(np.float32)


def add(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[:j - i] * g


def render(i):
    t = T[i]; tag = f'{i:02d}'
    work = os.path.join(H, '.work', tag); shutil.rmtree(work, ignore_errors=True); os.makedirs(work)
    os.makedirs(os.path.join(H, 'out'), exist_ok=True)
    wav = os.path.join(H, 'voice', tag, 'all.wav')
    segs, nv = split_sentences(wav, t['s'])
    total = LEAD + nv + TAIL
    # shot boundaries follow sentences; first shot also carries the hook, last carries the outro
    bounds = [0.0] + [LEAD + s[1] for s in segs[:-1]] + [total]
    imgs = sorted(f for f in os.listdir(os.path.join(H, 'img', tag)) if f.endswith('.jpg') and os.path.getsize(os.path.join(H, 'img', tag, f)) > 1000)
    imgs = [os.path.join(H, 'img', tag, f) for f in imgs]
    overlays(t, segs, work)
    # ---- shots: Ken Burns on each photo, upscaled + sharpened ----
    parts = []
    for k in range(len(segs)):
        d = bounds[k + 1] - bounds[k] + (XF if k < len(segs) - 1 else 0)
        nf = int(round(d * FPS)) + 1
        img = imgs[round(k * (len(imgs) - 1) / max(1, len(segs) - 1))] if len(imgs) > 1 else imgs[0]
        z0, z1 = (1.0, 1.18) if k % 2 == 0 else (1.18, 1.02)
        pan = ['(iw-iw/zoom)*on/%d' % nf, '(iw-iw/zoom)*(1-on/%d)' % nf, '(iw-iw/zoom)/2'][k % 3]
        vf = (f"scale=2160:3840:force_original_aspect_ratio=increase:flags=lanczos,crop=2160:3840,"
              f"zoompan=z='{z0}+({z1}-{z0})*on/{nf}':x='{pan}':y='(ih-ih/zoom)/2':d={nf}:s={W}x{Hh}:fps={FPS},"
              f"unsharp=5:5:1.1:5:5:0.0,eq=contrast=1.07:saturation=1.18:brightness=-0.02,"
              f"vignette=PI/5,format=yuv420p")
        o = f'{work}/s{k}.mp4'
        sh(f'ffmpeg -v error -y -loop 1 -i "{img}" -vf "{vf}" -frames:v {nf} -c:v libx264 -preset veryfast -crf 16 "{o}"')
        parts.append((o, d))
    # ---- crossfade the shots ----
    if len(parts) == 1: base = parts[0][0]
    else:
        ins = ' '.join(f'-i "{p}"' for p, _ in parts); fc = []; off = 0; last = '[0:v]'
        for k in range(1, len(parts)):
            off += parts[k - 1][1] - XF
            fc.append(f'{last}[{k}:v]xfade=transition={["slideleft","fade","smoothup","circleopen","slideright","fadeblack"][k % 6]}:duration={XF}:offset={off:.3f}[v{k}]')
            last = f'[v{k}]'
        base = f'{work}/base.mp4'
        sh(f'ffmpeg -v error -y {ins} -filter_complex "{";".join(fc)}" -map "{last}" -c:v libx264 -preset veryfast -crf 16 "{base}"')
    # ---- overlays: header, captions, hook, end ----
    ov = ['hdr.png', 'hook.png', 'end.png'] + [f'c{k}.png' for k in range(len(segs))]
    ins = ' '.join(f'-loop 1 -framerate {FPS} -t {total:.3f} -i "{work}/{f}"' for f in ov)
    hook_end = min(2.6, LEAD + segs[0][1] + 0.1); end_at = total - TAIL + 0.3
    fc = [f"[2:v]format=rgba,fade=t=out:st={hook_end - 0.3}:d=0.3:alpha=1[hk]",
          f"[3:v]format=rgba,fade=t=in:st={end_at}:d=0.35:alpha=1[en]",
          f"[0:v][1:v]overlay=0:0:enable='between(t,{hook_end - 0.2},{end_at})'[a0]",
          f"[a0][hk]overlay=0:0:enable='lt(t,{hook_end})'[a1]"]
    last = '[a1]'
    for k, (a, b) in enumerate(segs):
        if k == 0: continue  # sentence 0 is the hook question, already on screen
        fc.append(f"{last}[{4 + k}:v]overlay=0:0:enable='between(t,{LEAD + a + 0.03:.2f},{LEAD + b - 0.03:.2f})'[b{k}]"); last = f'[b{k}]'
    fc.append(f"{last}[en]overlay=0:0:enable='gte(t,{end_at})'[vo]")
    vid = f'{work}/vid.mp4'
    sh(f'ffmpeg -v error -y -i "{base}" {ins} -filter_complex "{";".join(fc)}" -map "[vo]" -t {total:.3f} -c:v libx264 -preset medium -crf 18 -profile:v high -pix_fmt yuv420p "{vid}"')
    # ---- sound: narrator + music bed (ducked) + sfx on every cut ----
    n = int(total * SR) + SR
    voice = np.zeros(n, np.float32); add(voice, read_wav(wav), LEAD)
    mus = music(n / SR, i).astype(np.float32); mus = np.pad(mus, (0, max(0, n - len(mus))))[:n]
    env = np.convolve((np.abs(voice) > 0.02).astype(np.float32), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
    mus *= (1 - 0.55 * np.clip(env * 3, 0, 1)); mus *= np.clip(np.arange(n) / (0.8 * SR), 0, 1)
    fx = np.zeros(n, np.float32)
    add(fx, sfx_boom(), 0.0, 0.8); add(fx, sfx_riser(), 0.0, 0.0)
    for b in bounds[1:-1]: add(fx, sfx_whoosh(), b - 0.2, 0.9)
    add(fx, sfx_ding(), end_at, 1.0); add(fx, sfx_whoosh(0.6), end_at - 0.25, 1.0)
    mix = voice * 1.0 + mus * 0.55 + fx * 0.7
    fo = int(0.8 * SR); mix[int(total * SR) - fo:int(total * SR)] *= np.linspace(1, 0, fo)
    mix = mix[:int(total * SR)]
    aw = f'{work}/mix.f32'; mix.astype(np.float32).tofile(aw)
    out = os.path.join(H, 'out', f'tadri-{tag}.mp4')
    sh(f'ffmpeg -v error -y -i "{vid}" -f f32le -ar {SR} -ac 1 -i "{aw}" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" '
       f'-map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ac 2 -shortest -movflags +faststart "{out}"')
    print('done', tag, round(total, 1), 's', flush=True)


if __name__ == '__main__':
    for a in sys.argv[1:]: render(int(a))
