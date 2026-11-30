// يرسم كارت لكل مقطع آية بتصميم سكينة
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const W = cfg.long ? 1920 : 1080, H = cfg.long ? 1080 : 1920;
const F = 'file://' + cfg.fonts + '/';

const css = `
@font-face{font-family:Quran;src:url(${F}AmiriQuran-Regular.ttf)}
@font-face{font-family:Ruqaa;src:url(${F}ArefRuqaa-Bold.ttf)}
@font-face{font-family:Amiri;src:url(${F}Amiri-Bold.ttf)}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;direction:rtl;
 background:radial-gradient(ellipse at 50% 45%,#16573f 0%,#0b2e24 55%,#05140e 100%);position:relative;color:#f3ecd6}
.pat{position:absolute;inset:0;opacity:.07;background-image:
 repeating-linear-gradient(45deg,#e8c766 0 2px,transparent 2px 70px),repeating-linear-gradient(-45deg,#e8c766 0 2px,transparent 2px 70px)}
.frame{position:absolute;inset:${cfg.long ? 40 : 50}px;border:3px solid rgba(232,199,102,.55);border-radius:28px}
.frame2{position:absolute;inset:${cfg.long ? 56 : 66}px;border:1px solid rgba(232,199,102,.3);border-radius:20px}
.head{position:absolute;top:${cfg.long ? 90 : 190}px;left:0;right:0;text-align:center}
.sura{font-family:Ruqaa;font-size:${cfg.long ? 84 : 110}px;color:#e8c766;text-shadow:0 0 30px rgba(232,199,102,.3),0 5px 0 #8a6a1c}
.rng{font-family:Amiri;font-size:${cfg.long ? 34 : 44}px;color:#d9cfae;margin-top:4px}
.box{position:absolute;left:${cfg.long ? 200 : 110}px;right:${cfg.long ? 200 : 110}px;top:${cfg.long ? 270 : 520}px;bottom:${cfg.long ? 230 : 560}px;
 display:flex;align-items:center;justify-content:center}
.ayah{font-family:Quran;text-align:center;line-height:1.9;color:#fbf6e6;text-shadow:0 2px 12px rgba(0,0,0,.45)}
.num{font-family:Quran;color:#e8c766}
.w{transition:none;color:#fbf6e6}
.w.on{color:#f4cf5d;text-shadow:0 0 18px rgba(244,207,93,.75),0 0 4px rgba(244,207,93,.9),0 3px 0 #7a5a12}
.w.past{color:#fbf6e6}
.w.fut{color:rgba(251,246,230,.72)}
.foot{position:absolute;bottom:${cfg.long ? 80 : 200}px;left:0;right:0;text-align:center}
.brand{font-family:Ruqaa;font-size:${cfg.long ? 50 : 64}px;color:#e8c766}
.rec{font-family:Amiri;font-size:${cfg.long ? 28 : 36}px;color:#cfc4a2;margin-top:2px}
.sig{font-family:Ruqaa;font-size:${cfg.long ? 34 : 44}px;color:#f3ecd6;opacity:.9;margin-top:10px}
.sig svg{display:block;margin:2px auto 0}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,.42) 0%,rgba(0,0,0,.55) 60%,rgba(0,0,0,.75) 100%)}
.ayah.onbg{text-shadow:0 2px 14px rgba(0,0,0,.85),0 0 3px rgba(0,0,0,.9)}
`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  for (let i = 0; i < cfg.cards.length; i++) {
    const c = cfg.cards[i];
    const html = path.join(cfg.out, 'card.html');
    fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
${c.bg ? `<div class="bg" style="background-image:url('file://${c.bg}')"></div><div class="shade"></div>` : '<div class="pat"></div>'}<div class="frame"></div><div class="frame2"></div>
<div class="head"><div class="sura">سورة ${c.sura || cfg.sura}</div><div class="rng">${c.range || cfg.range}</div></div>
<div class="box"><div class="ayah${c.bg ? ' onbg' : ''}" id="t">${c.words.map((w, k) => `<span class="w" id="w${k}">${w}</span>`).join(' ')}${c.n ? ` <span class="num">﴿${c.n}﴾</span>` : ''}</div></div>
<div class="foot"><div class="brand">سكينة</div><div class="rec">بصوت القارئ أحمد العجمي</div>
<div class="sig">حميد مهدي<svg width="200" height="16" viewBox="0 0 300 22"><path d="M6 14 C80 2,150 22,220 10 S285 6,294 12" stroke="#e8c766" stroke-width="3" fill="none" stroke-linecap="round"/></svg></div></div>
</body></html>`);
    await p.goto('file://' + html, { waitUntil: 'load' });
    await p.evaluate(async (long) => {
      await document.fonts.ready;
      const t = document.getElementById('t'), box = t.parentElement;
      let s = long ? 84 : 104;
      t.style.fontSize = s + 'px';
      while (s > 36 && (t.scrollHeight > box.clientHeight || t.scrollWidth > box.clientWidth)) {
        s -= 2; t.style.fontSize = s + 'px';
      }
    }, cfg.long);
    for (let j = 0; j < c.states.length; j++) {
      await p.evaluate((hl) => {
        document.querySelectorAll('.w').forEach((e, k) => {
          e.className = 'w ' + (k === hl ? 'on' : k < hl ? 'past' : 'fut');
        });
      }, c.states[j].hl);
      await p.screenshot({ path: path.join(cfg.out, `c${String(i).padStart(3, '0')}_${String(j).padStart(3, '0')}.png`) });
    }
  }
  await b.close();
})();
