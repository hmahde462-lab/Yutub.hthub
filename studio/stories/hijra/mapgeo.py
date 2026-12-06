# Code-drawn maps for the Mosul episode: Iraq (plain / ISIS-held area 2014) and a schematic Mosul city map.
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1920, 1080
FONT = 'NotoNaskhArabic-Bold.ttf'
LON0, LON1, LAT0, LAT1 = 38.5, 49.0, 29.0, 37.5
K = math.cos(math.radians(33.3)); SC = 960 / (LAT1 - LAT0); X0 = (W - (LON1 - LON0) * K * SC) / 2
def P(lon, lat): return (X0 + (lon - LON0) * K * SC, 60 + (LAT1 - lat) * SC)
def F(lon, lat): x, y = P(lon, lat); return round(x / W, 4), round(y / H, 4)
IRAQ = [(42.36,37.11),(43.0,37.32),(43.6,37.24),(44.25,37.25),(44.79,37.15),(45.1,36.6),(45.6,36.0),(46.15,35.6),(45.9,35.05),(45.6,34.5),
        (45.75,33.95),(46.2,33.25),(46.8,32.95),(47.45,32.4),(47.85,31.8),(47.7,31.0),(48.03,30.99),(48.03,30.45),(48.55,29.95),(47.95,29.98),
        (47.7,30.1),(47.15,30.0),(46.55,29.1),(44.72,29.2),(42.1,31.1),(40.4,31.95),(39.2,32.16),(38.79,33.38),(41.0,34.38),(41.23,34.8),
        (41.4,35.6),(41.28,36.3),(41.8,36.6)]
TIGRIS = [(42.4,37.1),(42.7,36.8),(43.13,36.34),(43.3,35.5),(43.68,34.6),(44.0,34.0),(44.36,33.31),(45.0,32.8),(45.8,32.5),(46.9,31.0),(47.4,30.95),(47.8,30.5),(48.55,29.95)]
EUPH = [(41.0,34.38),(41.9,34.45),(42.4,34.1),(43.3,33.42),(43.78,33.35),(44.4,32.6),(45.0,31.9),(46.3,31.0),(47.4,30.95)]
ISIS = [(38.79,33.38),(41.0,34.38),(41.23,34.8),(41.4,35.6),(41.28,36.3),(41.8,36.6),(42.6,36.75),(43.35,36.55),(43.55,36.0),(43.9,35.4),
        (44.2,34.8),(44.0,34.2),(44.1,33.6),(43.9,33.15),(43.4,32.9),(42.5,32.7),(40.6,32.5),(39.2,32.16)]
CITIES = {'الموصل': (43.13,36.34), 'بغداد': (44.36,33.31), 'البصرة': (47.78,30.5), 'تكريت': (43.68,34.6), 'الرمادي': (43.3,33.42), 'الفلوجة': (43.78,33.35)}

def font(sz): return ImageFont.truetype(FONT, sz, layout_engine=ImageFont.Layout.RAQM)
def label(im, xy, txt, sz=40, col=(240, 235, 220)):
    d = ImageDraw.Draw(im); f = font(sz)
    d.text(xy, txt, font=f, fill=col, stroke_width=5, stroke_fill=(10, 12, 18), anchor='mm', direction='rtl', language='ar')

def bg():
    im = Image.new('RGB', (W, H), (14, 22, 34)); d = ImageDraw.Draw(im)
    for x in range(0, W, 60): d.line([x, 0, x, H], fill=(22, 32, 48), width=1)
    for y in range(0, H, 60): d.line([0, y, W, y], fill=(22, 32, 48), width=1)
    return im

def iraq(isis=False, out='map_iraq.jpg'):
    im = bg(); d = ImageDraw.Draw(im, 'RGBA')
    poly = [P(*p) for p in IRAQ]
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).polygon([(x + 14, y + 18) for x, y in poly], fill=(0, 0, 0, 160))
    im.paste(sh.filter(ImageFilter.GaussianBlur(14)), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(im, 'RGBA'); d.polygon(poly, fill=(196, 170, 120, 255))
    if isis:
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.polygon([P(*p) for p in ISIS], fill=(40, 20, 20, 170))
        for k in range(-H, W, 26): od.line([k, H, k + H, 0], fill=(20, 8, 8, 110), width=6)
        mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon([P(*p) for p in ISIS], fill=255)
        im.paste(ov, (0, 0), Image.composite(ov, Image.new('RGBA', (W, H)), mask).getchannel('A'))
        d = ImageDraw.Draw(im, 'RGBA')
    for r in (TIGRIS, EUPH): d.line([P(*p) for p in r], fill=(70, 150, 220, 255), width=7, joint='curve')
    d.line(poly + [poly[0]], fill=(250, 240, 210, 255), width=5, joint='curve')
    for name, ll in CITIES.items():
        if name in ('تكريت', 'الرمادي', 'الفلوجة'): continue
        x, y = P(*ll); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(250, 250, 250), outline=(20, 20, 20), width=3)
        label(im, (x + (0 if name != 'البصرة' else -10), y - 38), name, 38)
    im.save(out, quality=94); return out

def M(x, y): return (x * W, y * H)
RIVER = [(0.40, -0.05), (0.425, 0.18), (0.46, 0.36), (0.495, 0.52), (0.52, 0.68), (0.555, 0.84), (0.60, 1.05)]
def mosul(out='map_mosul.jpg'):
    import random; rnd = random.Random(3)
    im = bg(); d = ImageDraw.Draw(im, 'RGBA')
    # city blocks
    for _ in range(900):
        x, y = rnd.random(), rnd.random()
        rx = 0.48 + (y - 0.5) * 0.25  # river x at this y (approx)
        if abs(x - rx) < 0.05 or math.hypot((x - 0.5) * 1.6, y - 0.5) > 0.62: continue
        w, h = rnd.randint(16, 48), rnd.randint(12, 36)
        old = math.hypot((x - 0.43) * 1.7, y - 0.52) < 0.09
        col = (120, 92, 64, 255) if old else (58, 70, 88, 255)
        if old: w, h = w // 2 + 6, h // 2 + 5
        d.rectangle([x * W, y * H, x * W + w, y * H + h], fill=col)
    for _ in range(260):
        a, r = rnd.random() * 6.283, 0.085 * math.sqrt(rnd.random())
        x, y = 0.43 + r * math.cos(a) * H / W, 0.52 + r * math.sin(a)
        if x * W + 12 > (0.485 + (y - 0.52) * 0.25) * W - 30: continue
        d.rectangle([x * W, y * H, x * W + rnd.randint(8, 18), y * H + rnd.randint(7, 15)], fill=(140, 104, 70, 255))
    # old city outline
    d.ellipse([0.43 * W - 0.09 * H, 0.52 * H - 0.09 * H, 0.43 * W + 0.09 * H, 0.52 * H + 0.09 * H], outline=(230, 190, 120, 200), width=4)
    # river + bridges
    pts = [M(*p) for p in RIVER]
    d.line(pts, fill=(30, 80, 140, 255), width=78, joint='curve'); d.line(pts, fill=(60, 140, 215, 255), width=56, joint='curve')
    for by in (0.28, 0.40, 0.50, 0.60, 0.72):
        rx = 0.48 + (by - 0.5) * 0.25 + 0.01
        d.line([rx * W - 70, by * H, rx * W + 70, by * H - 6], fill=(200, 200, 200, 255), width=9)
    # airport runway (south-west)
    d.polygon([M(0.26, 0.90), M(0.36, 0.84), M(0.365, 0.855), M(0.265, 0.915)], fill=(90, 90, 96, 255))
    label(im, (0.30 * W, 0.95 * H), 'المطار', 36)
    label(im, (0.78 * W, 0.12 * H), 'الساحل الأيسر', 56, (255, 225, 150))
    label(im, (0.17 * W, 0.12 * H), 'الساحل الأيمن', 56, (255, 225, 150))
    label(im, (0.53 * W, 0.24 * H), 'دجلة', 44, (170, 215, 255))
    im.save(out, quality=94); return out

if __name__ == '__main__':
    iraq(False, 'map_iraq.jpg'); iraq(True, 'map_isis.jpg'); mosul('map_mosul.jpg')
