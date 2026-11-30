// مولّد مناظر طبيعية عشوائية (بالكود، بلا كردت)
// node scenes.js <outDir> <seed> <count> [W] [H]
const { chromium } = require('playwright');
const path = require('path');

const [outDir, seed0, count, W = 1920, H = 1080] = process.argv.slice(2);

function drawScene(W, H, seed) {
  let s = seed >>> 0 || 1;
  const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const themes = {
    night:  { sky: ['#050b1f', '#0d1f45', '#22396b'], land: ['#0a1328', '#0d1a33', '#12223f'], stars: 1, moon: 1 },
    dusk:   { sky: ['#1b1440', '#6b2f6a', '#e0825a'], land: ['#2a1633', '#3b1f40', '#4f2a4a'], stars: .3, sun: '#ffb070' },
    dawn:   { sky: ['#20406a', '#7aa6c2', '#f6d1a3'], land: ['#2c4a5e', '#3e6479', '#5c8295'], sun: '#fff0c8' },
    golden: { sky: ['#3a1d0b', '#b5651d', '#f7c873'], land: ['#4a2510', '#6b3816', '#8f4f1f'], sun: '#ffe2a0' },
    teal:   { sky: ['#03202a', '#0b4d5c', '#5fa7a3'], land: ['#05252d', '#0a3640', '#114a54'], stars: .5, moon: 1 },
    rose:   { sky: ['#2b1030', '#8a3b6b', '#f2a7a0'], land: ['#2e1230', '#45193f', '#5e2550'], sun: '#ffd0b0' },
  };
  const tn = pick(Object.keys(themes)); const T = themes[tn];
  const kind = pick(['mountains', 'dunes', 'sea', 'mosque', 'hills', 'clouds']);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, T.sky[0]); sky.addColorStop(.55, T.sky[1]); sky.addColorStop(1, T.sky[2]);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (T.stars) for (let i = 0; i < 500 * T.stars; i++) {
    g.globalAlpha = R() * .8 + .1; g.fillStyle = '#fff';
    const r = R() * 1.6 + .2; g.beginPath(); g.arc(R() * W, R() * H * .6, r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  const hx = W * (R() < .5 ? .1 + R() * .18 : .72 + R() * .18), hy = H * (.18 + R() * .25);
  if (T.moon) {
    const mr = H * .055;
    const gl = g.createRadialGradient(hx, hy, 0, hx, hy, mr * 5); gl.addColorStop(0, 'rgba(255,245,210,.35)'); gl.addColorStop(1, 'rgba(255,245,210,0)');
    g.fillStyle = gl; g.fillRect(0, 0, W, H);
    const oc = document.createElement('canvas'); oc.width = oc.height = Math.ceil(mr * 2 + 4);
    const o = oc.getContext('2d'); const c = mr + 2;
    o.fillStyle = '#fff6d8'; o.beginPath(); o.arc(c, c, mr, 0, 7); o.fill();
    o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(c + mr * .45, c - mr * .2, mr * .9, 0, 7); o.fill();
    g.drawImage(oc, hx - c, hy - c);
  }
  if (T.sun) {
    const sy = H * (.45 + R() * .15), sr = H * .09;
    const gl = g.createRadialGradient(hx, sy, 0, hx, sy, sr * 7); gl.addColorStop(0, T.sun); gl.addColorStop(.25, T.sun + '88'); gl.addColorStop(1, T.sun + '00');
    g.fillStyle = gl; g.fillRect(0, 0, W, H);
    g.fillStyle = T.sun; g.beginPath(); g.arc(hx, sy, sr, 0, 7); g.fill();
  }
  // غيوم ناعمة
  g.filter = 'blur(28px)';
  for (let i = 0; i < 9; i++) {
    g.globalAlpha = .08 + R() * .12; g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(R() * W, H * (.1 + R() * .4), W * (.08 + R() * .15), H * (.02 + R() * .04), 0, 0, 7); g.fill();
  }
  g.filter = 'none'; g.globalAlpha = 1;
  const layer = (base, amp, rough, color, smooth) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    let y = base, v = 0; const step = smooth ? 6 : 12;
    const ph = R() * 10, f1 = .002 + R() * .003, f2 = .007 + R() * .01;
    for (let x = 0; x <= W + step; x += step) {
      if (smooth) y = base + Math.sin(x * f1 + ph) * amp + Math.sin(x * f2 + ph * 2) * amp * .3;
      else { v += (R() - .5) * rough; v *= .92; y = base + Math.sin(x * f1 + ph) * amp + v * amp * .08; }
      g.lineTo(x, y);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  const L = T.land;
  if (kind === 'mountains' || kind === 'hills') {
    const sm = kind === 'hills';
    layer(H * .6, H * .08, 9, L[2], sm); layer(H * .7, H * .06, 7, L[1], sm); layer(H * .82, H * .04, 6, L[0], sm);
  } else if (kind === 'dunes') {
    layer(H * .66, H * .05, 0, L[2], true); layer(H * .76, H * .05, 0, L[1], true); layer(H * .88, H * .04, 0, L[0], true);
  } else if (kind === 'sea') {
    const hz = H * .66; g.fillStyle = L[1]; g.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 140; i++) {
      g.globalAlpha = .05 + R() * .2; g.fillStyle = T.sun || '#fff6d8';
      const yy = hz + Math.pow(R(), 1.6) * (H - hz); g.fillRect(hx - (R() * W * .12), yy, R() * W * .24, 2);
    }
    g.globalAlpha = 1; layer(hz + 4, H * .015, 0, L[0], true);
  } else if (kind === 'mosque') {
    layer(H * .74, H * .03, 0, L[1], true);
    const base = H * .78, cx = W * (.3 + R() * .4), u = H * .06; g.fillStyle = L[0];
    g.fillRect(cx - u * 4, base - u * 1.6, u * 8, u * 1.6 + H);
    g.beginPath(); g.arc(cx, base - u * 1.6, u * 2.2, Math.PI, 0); g.fill();
    g.fillRect(cx - u * .12, base - u * 4.6, u * .24, u * .8);
    for (const d of [-1, 1]) {
      g.beginPath(); g.arc(cx + d * u * 3, base - u * 1.6, u * .9, Math.PI, 0); g.fill();
      const mx = cx + d * u * 5.2; g.fillRect(mx - u * .28, base - u * 6, u * .56, u * 6);
      g.beginPath(); g.moveTo(mx - u * .4, base - u * 6); g.lineTo(mx, base - u * 7.3); g.lineTo(mx + u * .4, base - u * 6); g.fill();
      g.fillRect(mx - u * .45, base - u * 4.4, u * .9, u * .18);
    }
    g.fillRect(0, base, W, H);
  } else {
    g.filter = 'blur(40px)';
    for (let i = 0; i < 14; i++) {
      g.globalAlpha = .15 + R() * .2; g.fillStyle = i % 2 ? '#ffffff' : (T.sun || '#c8d8ff');
      g.beginPath(); g.ellipse(R() * W, H * (.5 + R() * .45), W * (.15 + R() * .2), H * (.05 + R() * .08), 0, 0, 7); g.fill();
    }
    g.filter = 'none'; g.globalAlpha = 1;
  }
  return cv.toDataURL('image/jpeg', .92);
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const fs = require('fs');
  for (let i = 0; i < +count; i++) {
    const url = await p.evaluate(([f, W, H, sd]) => eval('(' + f + ')')(W, H, sd), [drawScene.toString(), +W, +H, +seed0 * 7919 + i * 104729]);
    fs.writeFileSync(path.join(outDir, `scene${i}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
