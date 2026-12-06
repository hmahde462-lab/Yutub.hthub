from PIL import Image, ImageDraw, ImageFont, ImageEnhance
W, H = 1280, 720
F = 'NotoNaskhArabic-Bold.ttf'
def font(sz): return ImageFont.truetype(F, sz, layout_engine=ImageFont.Layout.RAQM)
bg = Image.open('img_jpg/23.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
from PIL import ImageFilter
bx=(640,150,830,320); bg.paste(bg.crop(bx).filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*0.6)),bx[:2])
bg = ImageEnhance.Contrast(ImageEnhance.Color(bg).enhance(1.25)).enhance(1.1)
ov = Image.new('L', (W, H), 0); g = ImageDraw.Draw(ov)
for x in range(W): g.line([(x, 0), (x, H)], fill=int(max(0, (x - 480) / (W - 480)) * 200))
bg.paste(Image.new('RGB', (W, H), (0, 0, 0)), (0, 0), ov)
d = ImageDraw.Draw(bg)
def T(xy, t, sz, col, st=12): d.text(xy, t, font=font(sz), fill=col, stroke_width=st, stroke_fill=(0, 0, 0), direction='rtl', language='ar', anchor='ra')
T((W - 40, 10), 'حمودي', 150, (255, 255, 255))
T((W - 40, 190), 'صار نائب', 140, (255, 210, 60))
T((W - 40, 365), 'وإجته رشوة!', 150, (255, 80, 60))
tag = '٣٠ يوم بالبرلمان'; f = font(50); bb = d.textbbox((0, 0), tag, font=f, direction='rtl', language='ar')
tw, th = bb[2] - bb[0], bb[3] - bb[1]
d.rounded_rectangle([W - 40 - tw - 44, 595, W - 40, 595 + th + 38], 14, fill=(200, 20, 30))
d.text((W - 62, 606), tag, font=f, fill=(255, 255, 255), direction='rtl', language='ar', anchor='ra')
bg.save('thumb.jpg', quality=92)
