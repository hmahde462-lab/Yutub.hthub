from PIL import Image, ImageDraw, ImageFont, ImageEnhance
W,H=1280,720
F='NotoNaskhArabic-Bold.ttf'
def font(sz): return ImageFont.truetype(F,sz,layout_engine=ImageFont.Layout.RAQM)
def crop(p,cx):
    im=Image.open(p).convert('RGB'); w,h=im.size; s=H/h; im=im.resize((int(w*s),H),Image.LANCZOS)
    x=int(cx*im.size[0])-W//4; x=max(0,min(im.size[0]-W//2,x)); return im.crop((x,0,x+W//2,H))
L=crop('img_jpg/41.jpg',0.43); R=crop('img_jpg/29.jpg',0.8)
R=ImageEnhance.Color(R).enhance(0.7)
bg=Image.new('RGB',(W,H)); bg.paste(ImageEnhance.Contrast(L).enhance(1.1),(0,0)); bg.paste(R,(W//2,0))
d=ImageDraw.Draw(bg)
d.rectangle([W//2-6,0,W//2+6,H],fill=(255,255,255))
def lab(x,t,col):
    f=font(80); d.text((x,30),t,font=f,fill=col,stroke_width=9,stroke_fill=(0,0,0),anchor='ma')
lab(W//4,'1945',(255,255,255)); lab(3*W//4,'1974',(255,214,40))
f=font(150); d.text((W//2,H-30),'٢٩ سنة؟!',font=f,fill=(255,60,50),stroke_width=14,stroke_fill=(0,0,0),anchor='md',direction='rtl',language='ar')
bg.save('thumb3.jpg',quality=92)
