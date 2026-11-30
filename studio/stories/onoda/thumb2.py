from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W,H=1280,720
F='NotoNaskhArabic-Bold.ttf'
def font(sz): return ImageFont.truetype(F,sz,layout_engine=ImageFont.Layout.RAQM)
def text(d,xy,t,sz,fill,stroke=12):
    d.text(xy,t,font=font(sz),fill=fill,stroke_width=stroke,stroke_fill=(0,0,0),direction='rtl',language='ar',anchor='ra')
src=Image.open('img_jpg/41.jpg').convert('RGB')
# shift soldier left: crop window starting x so soldier sits left-third
w0,h0=src.size; s=H/h0; src=src.resize((int(w0*s),H),Image.LANCZOS)
bg=Image.new('RGB',(W,H)); bg.paste(src,(-60,0))
bg=ImageEnhance.Contrast(ImageEnhance.Color(bg).enhance(1.2)).enhance(1.1)
# blur + darken right side (clean backdrop for text)
bl=bg.filter(ImageFilter.GaussianBlur(10))
m=Image.new('L',(W,H),0); g=ImageDraw.Draw(m)
for x in range(W): g.line([(x,0),(x,H)],fill=int(min(255,max(0,(x-640)/220*255))))
bg.paste(bl,(0,0),m)
dk=Image.new('L',(W,H),0); g=ImageDraw.Draw(dk)
for x in range(W): g.line([(x,0),(x,H)],fill=int(min(200,max(0,(x-600)/300*200))))
bg.paste(Image.new('RGB',(W,H),(0,0,0)),(0,0),dk)
d=ImageDraw.Draw(bg)
text(d,(W-35,10),'٢٩ سنة',190,(255,214,40),14)
text(d,(W-35,250),'يقاتل حرب',120,(255,255,255),11)
text(d,(W-35,420),'خلصت!',150,(255,60,50),12)
bg.save('thumb.jpg',quality=92)
