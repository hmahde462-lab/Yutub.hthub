// صورة مصغرة 1280x720: node thumb.js <scene.jpg> <out.jpg> <title> <sub> <fontsDir>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [bg, out, title, sub, fonts] = process.argv.slice(2);
const F = 'file://' + fonts + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const html = out + '.html';
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Ruqaa;src:url(${F}ArefRuqaa-Bold.ttf)}
@font-face{font-family:Amiri;src:url(${F}Amiri-Bold.ttf)}
*{margin:0}body{width:1280px;height:720px;overflow:hidden;position:relative;direction:rtl;
 background:url('file://${bg}') center/cover}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.15),rgba(0,0,0,.55) 45%,rgba(0,0,0,.7))}
.t{position:absolute;right:70px;top:150px;width:820px;text-align:right}
.a{font-family:Ruqaa;font-size:150px;line-height:1.1;color:#f4cf5d;text-shadow:0 6px 0 #6b4c0f,0 0 40px rgba(0,0,0,.6)}
.b{font-family:Amiri;font-size:56px;color:#fff;margin-top:18px;text-shadow:0 3px 12px rgba(0,0,0,.9)}
.brand{position:absolute;left:60px;bottom:48px;font-family:Ruqaa;font-size:62px;color:#f4cf5d;text-shadow:0 3px 10px rgba(0,0,0,.8)}
.sig{position:absolute;left:62px;bottom:20px;font-family:Ruqaa;font-size:28px;color:#fff;opacity:.9}
.ln{position:absolute;right:70px;top:120px;width:260px;height:4px;background:#f4cf5d;border-radius:2px}
</style></head><body><div class="sh"></div><div class="ln"></div>
<div class="t"><div class="a">${title}</div><div class="b">${sub}</div></div>
<div class="brand">سكينة</div><div class="sig">حميد مهدي</div></body></html>`);
  await p.goto('file://' + html);
  await p.evaluate(async () => {
    await document.fonts.ready;
    const a = document.querySelector('.a'); let s = 150;
    while (a.scrollWidth > 820 && s > 70) { s -= 6; a.style.fontSize = s + 'px'; }
  });
  await p.screenshot({ path: out, type: 'jpeg', quality: 90 });
  fs.unlinkSync(html);
  await b.close();
})();
