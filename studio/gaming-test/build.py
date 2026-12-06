#!/usr/bin/env python3
"""Gaming Test short (1080x1920, 16s): 3 AI stills + end card + Iraqi VO + synth music + gun SFX.
Run from videos/gaming-test/ (needs vo.mp3, s1.png, s2.png, s3.png)."""
import subprocess, os, arabic_reshaper
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SFX = "/home/user/Yutub.hthub/studio/sfx/guns"

def ar(t):
    # PIL built with raqm shapes + reorders Arabic itself; pre-shaping would double-reverse it.
    return t

def cover(path):
    im = Image.open(path).convert("RGB")
    s = H / im.height
    im = im.resize((int(im.width * s), H), Image.LANCZOS)
    x = (im.width - W) // 2
    return im.crop((x, 0, x + W, H))

def text_layer(lines, y, size, fill=(255, 255, 255), stroke=(0, 0, 0)):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = ImageFont.truetype(FONT, size)
    for i, ln in enumerate(lines):
        t = ar(ln)
        w = d.textlength(t, font=f)
        d.text(((W - w) / 2, y + i * (size + 25)), t, font=f, fill=fill,
               stroke_width=10, stroke_fill=stroke)
    return layer

def save_scene(name, base, lines, y, size, fill=(255, 255, 255)):
    im = base.convert("RGBA")
    dark = Image.new("RGBA", (W, H), (0, 0, 0, 70))
    im = Image.alpha_composite(im, dark)
    im = Image.alpha_composite(im, text_layer(lines, y, size, fill))
    im.convert("RGB").save(name, quality=95)

save_scene("f1.jpg", cover("s1.png"), ["تدفع فلوس", "وتطلع زبالة؟"], 260, 120, (255, 70, 70))
save_scene("f2.jpg", cover("s2.png"), ["جرافك + أسلحة", "نختبر كلشي"], 1250, 105, (255, 230, 80))
save_scene("f3.jpg", cover("s3.png"), ["الأداء و FPS", "بالتفصيل"], 260, 110, (90, 230, 255))

# end card: blurred scene 2 + channel name
bg = cover("s2.png").filter(ImageFilter.GaussianBlur(22))
bg = Image.alpha_composite(bg.convert("RGBA"), Image.new("RGBA", (W, H), (0, 0, 0, 150)))
bg = Image.alpha_composite(bg, text_layer(["GAMING TEST"], 700, 130, (0, 255, 170)))
bg = Image.alpha_composite(bg, text_layer(["اشترك هسه", "واللعبة الجاية علينا!"], 1000, 100, (255, 255, 255)))
bg.convert("RGB").save("f4.jpg", quality=95)

# timeline: (image, seconds, zoom direction)
scenes = [("f1.jpg", 4.0), ("f2.jpg", 3.6), ("f3.jpg", 3.4), ("f4.jpg", 5.0)]
total = sum(d for _, d in scenes)

inputs, filt = [], []
for i, (img, d) in enumerate(scenes):
    inputs += ["-loop", "1", "-t", str(d + 0.1), "-i", img]
    frames = int(d * 30)
    z = "min(zoom+0.0012,1.2)" if i % 2 == 0 else "if(eq(on,1),1.2,max(zoom-0.0012,1.0))"
    filt.append(f"[{i}:v]scale=1296:2304,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps=30,setsar=1[v{i}]")
filt.append("".join(f"[v{i}]" for i in range(len(scenes))) + f"concat=n={len(scenes)}:v=1:a=0,fade=t=in:st=0:d=0.2,fade=t=out:st={total-0.4}:d=0.4[vout]")

# audio: VO + synth bass/kick music + gun hit at scene 2 + shot on cut 3
inputs += ["-i", "vo.mp3", "-i", f"{SFX}/rifle.mp3", "-i", f"{SFX}/sniper.mp3"]
n = len(scenes)
music = ("aevalsrc='0.35*sin(2*PI*55*t)*pow(sin(PI*2*t),2)+0.12*sin(2*PI*110*t)*abs(sin(PI*t))"
         f"+0.05*sin(2*PI*880*t)*pow(sin(PI*4*t),8)':d={total}:s=44100,volume=0.55[mus]")
filt.append(music)
filt.append(f"[{n}:a]adelay=300|300,volume=1.6[vo]")
filt.append(f"[{n+1}:a]adelay=4000|4000,volume=0.7[g1]")
filt.append(f"[{n+2}:a]adelay=7600|7600,volume=0.7[g2]")
filt.append(f"[mus][vo][g1][g2]amix=inputs=4:duration=longest:normalize=0,alimiter=limit=0.95,atrim=0:{total},afade=t=out:st={total-0.6}:d=0.6[aout]")

cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filt),
       "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", str(total), "-movflags", "+faststart",
       "gaming-test-short.mp4"]
subprocess.run(cmd, check=True)
print("done", total)
