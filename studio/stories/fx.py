# Animated overlay effects rendered with PIL -> transparent .mov (qtrle) per scene.
# script.json scene field "fx": list of effects, each a dict:
#   {"t":"kw","text":"...","at":0.3}                       keyword pop with bounce at the top
#   {"t":"count","from":0,"to":46,"suffix":" مرة","at":0.4,"dur":1.6}  counting number (Arabic digits)
#   {"t":"marker","x":0.5,"y":0.5,"label":"...","at":0.3}  pulsing map marker (+ label tag)
#   {"t":"arrow","x1":..,"y1":..,"x2":..,"y2":..,"label":"...","at":0.5,"dur":1.0}  self-drawing arrow
#   {"t":"circle","x":..,"y":..,"r":0.08,"at":0.5}         hand-drawn red circle highlight
# x/y are fractions of the frame (0..1).
import math, subprocess
from PIL import Image, ImageDraw, ImageFont

AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n): return ''.join(AR[int(c)] if c.isdigit() else c for c in str(n))
_fc = {}
def font(path, sz):
    k = (path, sz)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, sz, layout_engine=ImageFont.Layout.RAQM)
    return _fc[k]
def text_img(fp, txt, sz, color=(255, 255, 255), stroke=7, sc=(0, 0, 0)):
    txt = txt.replace('…', '...').replace('–', '-')
    f = font(fp, sz); tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    bb = tmp.textbbox((0, 0), txt, font=f, stroke_width=stroke, direction='rtl', language='ar')
    im = Image.new('RGBA', (bb[2] - bb[0] + 24, bb[3] - bb[1] + 24), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((12 - bb[0], 12 - bb[1]), txt, font=f, fill=color, stroke_width=stroke, stroke_fill=sc, direction='rtl', language='ar')
    return im
def tag_img(fp, txt, sz=40):
    t = text_img(fp, txt, sz, (30, 25, 20), 0)
    im = Image.new('RGBA', (t.width + 24, t.height + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], 10, fill=(250, 243, 225, 255), outline=(40, 30, 20, 255), width=3)
    im.alpha_composite(t, (12, 4)); return im

def ease_back(p):  # overshoot bounce 0..1
    p = max(0.0, min(1.0, p)); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def ease_out(p): p = max(0.0, min(1.0, p)); return 1 - (1 - p) ** 3

def paste_scaled(base, im, cx, cy, s, a=1.0):
    if s <= 0.02 or a <= 0.01: return
    w, h = max(1, int(im.width * s)), max(1, int(im.height * s))
    t = im.resize((w, h), Image.LANCZOS)
    if a < 1: t.putalpha(t.getchannel('A').point(lambda v: int(v * a)))
    base.alpha_composite(t, (int(cx - w / 2), int(cy - h / 2)))

def frame(fxs, t, d, W, H, fp, cache):
    base = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(base)
    for k, e in enumerate(fxs):
        at = e.get('at', 0.3); lt = t - at
        if lt < 0: continue
        out_a = 1.0 if t < d - 0.35 else max(0.0, (d - t) / 0.35)
        typ = e['t']
        if typ == 'kw':
            im = cache.setdefault(('kw', k), text_img(fp, e['text'], e.get('size', 84), (255, 214, 90), 8))
            s = ease_back(lt / 0.35); paste_scaled(base, im, W / 2, e.get('y', 0.13) * H, s, min(1, lt / 0.15) * out_a)
        elif typ == 'count':
            dur = e.get('dur', 1.5); p = ease_out(lt / dur); v = e['from'] + (e['to'] - e['from']) * p
            v = round(v, e.get('dec', 0)); v = int(v) if e.get('dec', 0) == 0 else v
            txt = e.get('prefix', '') + ar(f"{v:,}".replace(',', '٬') if v >= 10000 else v) + e.get('suffix', '')
            im = text_img(fp, txt, e.get('size', 120), (255, 214, 90), 9)
            pop = 1 + 0.12 * math.exp(-max(0, lt - dur) * 8) * (lt >= dur)
            paste_scaled(base, im, e.get('x', 0.5) * W, e.get('y', 0.2) * H, ease_back(lt / 0.3) * pop, out_a)
        elif typ == 'marker':
            cx, cy = e['x'] * W, e['y'] * H; s = ease_back(lt / 0.3)
            for ring in range(2):  # pulsing rings
                ph = ((lt * 1.2 + ring * 0.5) % 1.0); r = 18 + 55 * ph
                dr.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(230, 40, 30, int(220 * (1 - ph) * out_a)), width=5)
            r = 22 * s; dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 200, 40, int(255 * out_a)), outline=(200, 20, 20, int(255 * out_a)), width=7)
            r2 = 8 * s; dr.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], fill=(200, 20, 20, int(255 * out_a)))
            if e.get('label'):
                im = cache.setdefault(('tag', k), tag_img(fp, e['label']))
                paste_scaled(base, im, cx, cy + e.get('ldy', 58), ease_back((lt - 0.2) / 0.3), out_a)
        elif typ == 'arrow':
            x1, y1, x2, y2 = e['x1'] * W, e['y1'] * H, e['x2'] * W, e['y2'] * H
            p = ease_out(lt / e.get('dur', 1.0)); xe, ye = x1 + (x2 - x1) * p, y1 + (y2 - y1) * p
            col = (220, 30, 25, int(255 * out_a))
            dr.line([x1, y1, xe, ye], fill=(60, 10, 10, int(120 * out_a)), width=15)
            dr.line([x1, y1, xe, ye], fill=col, width=9)
            if p > 0.05:
                ang = math.atan2(ye - y1, xe - x1); L = 34
                pts = [(xe, ye), (xe - L * math.cos(ang - 0.45), ye - L * math.sin(ang - 0.45)), (xe - L * math.cos(ang + 0.45), ye - L * math.sin(ang + 0.45))]
                dr.polygon(pts, fill=col)
            if e.get('label') and p >= 0.98:
                im = cache.setdefault(('tag', k), tag_img(fp, e['label']))
                pt = lt - e.get('dur', 1.0); paste_scaled(base, im, x2, y2 - 50, ease_back(pt / 0.3), out_a)
        elif typ == 'circle':
            cx, cy, r = e['x'] * W, e['y'] * H, e.get('r', 0.08) * H; p = ease_out(lt / e.get('dur', 0.7))
            dr.arc([cx - r * 1.3, cy - r, cx + r * 1.3, cy + r], -90, -90 + 370 * p, fill=(230, 35, 30, int(255 * out_a)), width=10)
    return base

def render(fxs, d, W, H, fps, fp, out):
    n = int(round(d * fps)); cache = {}
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                          '-c:v', 'qtrle', '-pix_fmt', 'argb', out], stdin=subprocess.PIPE)
    for f in range(n): p.stdin.write(frame(fxs, f / fps, d, W, H, fp, cache).tobytes())
    p.stdin.close(); p.wait()
    return out
