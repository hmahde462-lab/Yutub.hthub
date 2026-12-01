// ورطة حمودي — 6 نجوم ج2: every frame is a pure function of t. Lighting (glows, TV/siren/searchlight/gold light),
// cast shadows and contact shadows, and camera angles (wide, low-angle tracking, worm's-eye, close-up, over-the-shoulder).
(function () {
  const S = globalThis.SCORE, { ev } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const CAST = {
    mama: { outfit: 'abaya', robe: '#1F1D26', hairStyle: 'hijab', hijab: '#2B2833', skin: '#D2A07A', build: 'regular' },
    hamoudi: { outfit: 'tee', shirt: '#3C8DDB', bottoms: 'shorts', shorts: '#2E3A55', skin: '#D2A07A', hairStyle: 'short', hair: '#2A1D16', build: 'heavy' },
  };
  globalThis.CAST = CAST;

  // ---------- helpers: voice, light, shadow ----------
  const talk = (who, t) => { for (const l of S.vo) if (l.who === who && t >= l.at && t < l.at + l.dur - 0.05) { const a = t - l.at; return { open: 0.25 + 0.6 * Math.abs(Math.sin(a * 13)) * (0.6 + 0.4 * Math.sin(a * 3.1)), wide: 0.5 + 0.3 * Math.sin(a * 7), talking: true }; } return null; };
  const siren = (t, k = 0) => (Math.floor(t * 5 + k) % 2 ? '#FF3B3B' : '#3B6BFF');
  function glow(ctx, x, y, r, color, a = 1) { // additive light
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }
  function dark(ctx, color, a) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); }
  function blob(ctx, x, y, rx, ry, a = 0.45) { // soft contact shadow
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(10,6,20,${a})`); g.addColorStop(1, 'rgba(10,6,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // a cast shadow: the same drawing squashed onto the floor (or wall), skewed away from the light, blurred
  function cast(ctx, fx, fy, kx, sy, a, blur, draw) {
    ctx.save(); ctx.globalAlpha = a; ctx.filter = `brightness(0) blur(${blur}px)`;
    ctx.translate(fx, fy); ctx.transform(1, 0, kx, sy, 0, 0); ctx.translate(-fx, -fy); draw(); ctx.restore();
  }
  function cone(ctx, x0, y0, x1, y1, w0, w1, color, a) { // a light beam
    const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(ang), dy = Math.sin(ang);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(x0 - dx * w0, y0 - dy * w0); ctx.lineTo(x0 + dx * w0, y0 + dy * w0); ctx.lineTo(x1 + dx * w1, y1 + dy * w1); ctx.lineTo(x1 - dx * w1, y1 - dy * w1);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function star(ctx, x, y, r, fill) {
    const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    G.poly(ctx, p, { fill, lw: 3, seed: 40 + Math.round(x), step: 12 });
  }
  function controller(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -70, -26, 140, 52, 24, { fill: '#2C2C34', lw: 4, seed: 70 });
    G.ellipse(ctx, -40, 0, 11, 11, { fill: '#55556A', lw: 2, seed: 71 }); G.ellipse(ctx, 40, -8, 7, 7, { fill: '#E0503E', lw: 2, seed: 72 }); G.ellipse(ctx, 54, 6, 7, 7, { fill: '#3FA89B', lw: 2, seed: 73 });
    ctx.restore();
  }
  function slipper(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    G.rrect(ctx, -32, -95, 64, 190, 30, { fill: '#2D7FD0', lw: 5, seed: 80 });
    G.rrect(ctx, -36, -40, 72, 34, 10, { fill: '#F2B84B', lw: 4, seed: 81 });
    ctx.restore();
  }
  const starsLit = (t) => (t >= ev.seven ? 7 : ev.stars.filter((s) => t >= s).length);
  function hud(ctx, x, y, sc, t) { // wanted stars, right-aligned at (x, y)
    const n = starsLit(t), total = t >= ev.seven ? 7 : 6;
    for (let i = 0; i < total; i++) {
      const lit = i < n, t0 = i < 6 ? ev.stars[i] : ev.seven, pop = lit ? ease.outBack(clamp((t - t0) / 0.25), 3) : 1;
      const seventh = i === 6, r = (seventh ? 40 : 26) * sc * pop;
      const fill = lit ? (seventh ? '#FFD84A' : (Math.floor(t * 6) % 2 && n >= 6 ? '#FFFFFF' : '#F2C23B')) : 'rgba(255,255,255,0.18)';
      if (lit && seventh) glow(ctx, x - i * 62 * sc, y, 140 * sc, 'rgba(255,210,80,0.9)', 0.8);
      star(ctx, x - i * 62 * sc, y, r, fill);
    }
  }

  // ---------- the living room (night): lamp + TV light, shadows ----------
  const TV = { x: 70, y: 250, w: 940, h: 560 };
  function tvLight(t) { // colour of the light the TV throws into the room
    if (t >= ev.seven) return ['rgba(255,205,90,0.85)', 1.1];
    if (t >= ev.hit && t < ev.hit + 1.5) return ['rgba(255,140,50,0.9)', 1.2 - (t - ev.hit) * 0.4];
    if (t >= ev.stars[5]) return [Math.floor(t * 5) % 2 ? 'rgba(255,70,70,0.8)' : 'rgba(70,110,255,0.8)', 0.9];
    return ['rgba(120,170,255,0.75)', 0.7 + 0.15 * Math.sin(t * 9)];
  }
  function screen(ctx, x, y, w, h, t) { // what's on the TV (a tiny version of the chase)
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#141A33'; ctx.fillRect(x, y, w, h);
    const sp = t * 900;
    ctx.fillStyle = '#34344A'; ctx.beginPath(); ctx.moveTo(x + w * 0.44, y + h * 0.3); ctx.lineTo(x + w * 0.56, y + h * 0.3); ctx.lineTo(x + w + 60, y + h); ctx.lineTo(x - 60, y + h); ctx.fill();
    for (let k = 0; k < 7; k++) { const u = ((k / 7) + sp / 2500) % 1, yy = y + h * 0.3 + h * 0.7 * u * u; ctx.fillStyle = '#F2D08A'; ctx.fillRect(x + w / 2 - 4 - 10 * u, yy, 8 + 20 * u, 10 + 50 * u * u); }
    const bx = x + w / 2 + Math.sin(t * 2.6) * w * 0.14, by = y + h * 0.74;
    G.rrect(ctx, bx - 95, by - 70, 190, 140, 14, { fill: '#F5C518', lw: 4, seed: 90 }); G.rrect(ctx, bx - 70, by - 52, 140, 50, 8, { fill: '#8FD0F0', lw: 3, seed: 91 });
    for (let i = 0; i < Math.min(4, starsLit(t)); i++) { const px = x + w * (0.25 + 0.17 * i) + Math.sin(t * 2 + i) * 20, py = y + h * 0.48; G.rrect(ctx, px - 40, py - 18, 80, 36, 8, { fill: '#F2F2F2', lw: 3, seed: 92 + i }); ctx.fillStyle = siren(t, i); ctx.fillRect(px - 16, py - 30, 32, 12); }
    if (t >= ev.hit && t < ev.seven) { const a = t - ev.hit; boom(ctx, x + w * 0.7, y + h * 0.25, 0.6, a); }
    hud(ctx, x + w - 45, y + 55, 1, t);
    G.text(ctx, '$ 7,777,777', x + 30, y + 70, { size: 34, fam: 'Bungee', weight: 400, color: '#7CE07C' });
    ctx.restore();
  }
  function room(ctx, t, o = {}) {
    ctx.fillStyle = '#2E2742'; ctx.fillRect(-400, -400, W + 800, H + 800);
    G.rrect(ctx, -60, -60, W + 120, 1330, 0, { fill: '#55487A', lw: 0, seed: 1, hatch: { color: 'rgba(0,0,0,0.12)', gap: 16 } });
    G.rrect(ctx, 790, 920, 200, 250, 8, { fill: '#18203F', lw: 5, seed: 2 }); G.ellipse(ctx, 920, 980, 28, 28, { fill: '#F6EFC8', lw: 2, seed: 3 });
    // lamp (warm key light, left)
    G.rrect(ctx, 96, 1010, 16, 260, 6, { fill: '#3A3030', lw: 3, seed: 4 }); G.poly(ctx, [[50, 1010], [158, 1010], [134, 930], [74, 930]], { fill: '#F2C77A', lw: 4, seed: 5 });
    G.rrect(ctx, -60, 1260, W + 120, 760, 0, { fill: '#6A4A36', lw: 4, seed: 6, hatch: { color: 'rgba(0,0,0,0.15)', gap: 14 } });
    G.ellipse(ctx, 540, 1700, 480, 125, { fill: '#9C2F3A', lw: 4, seed: 7, hatch: { color: 'rgba(242,184,75,0.4)', gap: 18 } });
    if (o.tv !== false) { G.rrect(ctx, TV.x - 24, TV.y - 24, TV.w + 48, TV.h + 48, 22, { fill: '#17171C', lw: 6, seed: 60 }); screen(ctx, TV.x, TV.y, TV.w, TV.h, t); }
  }
  function roomLight(ctx, t, o = {}) {
    dark(ctx, '#3A3266', 0.55); // night
    glow(ctx, 104, 990, 520, 'rgba(255,190,110,0.55)', 0.9); // lamp pool
    const [c, k] = tvLight(t);
    glow(ctx, o.tvx ?? 540, o.tvy ?? 560, o.tvr ?? 1300, c, 0.45 * k);
    glow(ctx, 920, 980, 200, 'rgba(200,220,255,0.35)', 0.6); // moon in the window
  }
  function sofa(ctx, x, y) {
    blob(ctx, x, y + 30, 420, 60, 0.55);
    G.rrect(ctx, x - 300, y - 230, 600, 170, 30, { fill: '#7A8C5A', lw: 5, seed: 20 });
    G.rrect(ctx, x - 340, y - 110, 680, 120, 26, { fill: '#8FA36A', lw: 5, seed: 21 });
    G.rrect(ctx, x - 360, y - 170, 70, 180, 24, { fill: '#7A8C5A', lw: 5, seed: 22 }); G.rrect(ctx, x + 290, y - 170, 70, 180, 24, { fill: '#7A8C5A', lw: 5, seed: 23 });
  }
  const mama = (x, y, s, t, extra = {}) => (ctx) => Ch.person(ctx, { x, y, s, pose: 'sit', style: CAST.mama, handL: [-45, -95], handR: [45, -95], eyes: 'happy', brows: 'up', mouth: talk('mama', t) || 'grin', lookY: -0.6, rot: Math.sin(t * 3.2) * 0.07, seed: 400, ...extra });
  const hamoudi = (x, y, s, t, extra = {}) => (ctx) => Ch.person(ctx, { x, y, s, pose: 'stand', style: CAST.hamoudi, eyes: 'wide', brows: 'worried', mouth: talk('hamoudi', t) || 'o', sweat: 0.8, seed: 300, ...extra });

  // SHOT A — wide: the living room, she's back on the controller (camera: slow push + drift)
  function shotA(ctx, t, s) {
    room(ctx, t);
    sofa(ctx, 540, 1600);
    // Hamoudi behind the sofa, peeking (TV light behind-above casts his shadow forward on the floor)
    const hd = hamoudi(830, 1430, 0.78, t, { headRot: 0.12, handL: [-70, -250], handR: [40, -250] });
    cast(ctx, 830, 1430, 0.25, -0.22, 0.35, 6, () => hd(ctx));
    hd(ctx);
    sofa(ctx, 540, 1600); // the sofa back hides his legs
    const md = mama(470, 1560, 1.0, t);
    cast(ctx, 470, 1560, -0.35, -0.25, 0.4, 8, () => md(ctx));
    md(ctx); controller(ctx, 470 + Math.sin(t * 3.2) * -7, 1560 - 95, 0.72);
    roomLight(ctx, t);
    // rim light on mama from the TV
    glow(ctx, 470, 1300, 260, tvLight(t)[0], 0.25);
    if (t < 2.6) { const k = ease.outBack(clamp(t / 0.3), 2), f = clamp((2.6 - t) / 0.3); ctx.save(); ctx.globalAlpha = f; ctx.translate(540, 300 - 230 + 230); ctx.scale(k, k); G.text(ctx, 'الجزء ٢ 💀', 0, 0, { size: 96, align: 'center', color: '#FFD84A', stroke: '#14101E', strokeW: 14, lang: 'ar' }); ctx.restore(); }
  }

  // ---------- the game world ----------
  function busFront(ctx, x, y, s, t) { // the school bus coming at the camera, mama at the wheel
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    blob(ctx, 0, 10, 330, 50, 0.7);
    G.rrect(ctx, -280, -520, 560, 520, 40, { fill: '#F5C518', lw: 6, seed: 101 });
    G.rrect(ctx, -240, -470, 480, 230, 22, { fill: '#9FD7F2', lw: 5, seed: 102 });
    ctx.save(); ctx.beginPath(); ctx.rect(-236, -466, 472, 222); ctx.clip();
    Ch.person(ctx, { x: -60, y: -150, s: 0.62, pose: 'sit', style: CAST.mama, eyes: 'happy', brows: 'determined', mouth: talk('mama', t) || 'grin', handL: [-40, -110], handR: [60, -110], rot: Math.sin(t * 6) * 0.05, seed: 400 });
    G.ellipse(ctx, -50, -255, 70, 18, { fill: '#2C2C34', lw: 4, seed: 103 }); // steering wheel
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-236, -466); ctx.lineTo(-120, -466); ctx.lineTo(-236, -300); ctx.fill(); // glass glint
    ctx.restore();
    G.rrect(ctx, -280, -200, 560, 40, 6, { fill: '#1E1E24', lw: 4, seed: 104 });
    G.text(ctx, 'باص المدرسة', 0, -110, { size: 48, align: 'center', color: '#1E1E24', lang: 'ar' });
    for (const d of [-1, 1]) { G.ellipse(ctx, d * 200, -60, 42, 42, { fill: '#FFF6D0', lw: 4, seed: 105 + d }); G.rrect(ctx, d * 300 - 20, 0 - 60, 40, 80, 10, { fill: '#1E1E24', lw: 3, seed: 107 + d }); }
    ctx.restore();
    for (const d of [-1, 1]) { glow(ctx, x + d * 200 * s, y - 60 * s, 380 * s, 'rgba(255,245,200,0.9)', 0.75); cone(ctx, x + d * 200 * s, y - 60 * s, x + d * 330 * s, y + 520 * s, 30 * s, 260 * s, 'rgba(255,240,190,0.5)', 0.6); }
  }
  function police(ctx, x, y, s, t, k) { // police car, front view
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    blob(ctx, 0, 8, 190, 30, 0.7);
    G.rrect(ctx, -170, -150, 340, 150, 26, { fill: '#F4F4F4', lw: 5, seed: 120 + k });
    G.rrect(ctx, -120, -250, 240, 110, 24, { fill: '#26304F', lw: 5, seed: 122 + k });
    G.rrect(ctx, -90, -280, 180, 30, 8, { fill: '#1E1E24', lw: 3, seed: 124 + k });
    ctx.fillStyle = siren(t, k); ctx.fillRect(-84, -276, 80, 22); ctx.fillStyle = siren(t, k + 1); ctx.fillRect(4, -276, 80, 22);
    G.text(ctx, 'POLICE', 0, -60, { size: 40, align: 'center', fam: 'Bungee', weight: 400, color: '#26304F' });
    ctx.restore();
    glow(ctx, x - 44 * s, y - 265 * s, 300 * s, siren(t, k) === '#FF3B3B' ? 'rgba(255,60,60,0.9)' : 'rgba(60,100,255,0.9)', 0.8);
    glow(ctx, x + 44 * s, y - 265 * s, 300 * s, siren(t, k + 1) === '#FF3B3B' ? 'rgba(255,60,60,0.9)' : 'rgba(60,100,255,0.9)', 0.8);
  }
  function heli(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    G.rrect(ctx, 60, -30, 260, 36, 14, { fill: '#2A3040', lw: 4, seed: 130 });
    G.ellipse(ctx, 0, 0, 150, 90, { fill: '#2E3648', lw: 5, seed: 131 });
    G.ellipse(ctx, -60, -10, 70, 50, { fill: '#9FD7F2', lw: 4, seed: 132 });
    G.text(ctx, 'POLICE', 20, 50, { size: 30, align: 'center', fam: 'Bungee', weight: 400, color: '#F4F4F4' });
    ctx.globalAlpha = 0.5; G.ellipse(ctx, 0, -110, 300, 16 + 8 * Math.sin(t * 40), { fill: '#8E95A8', lw: 0, seed: 133 }); ctx.globalAlpha = 1;
    G.rrect(ctx, -6, -110, 12, 30, 4, { fill: '#1E1E24', lw: 2, seed: 134 });
    G.line(ctx, [[-90, 90], [90, 90]], { color: '#1E1E24', lw: 8, seed: 135 });
    ctx.restore();
    glow(ctx, x + 140 * s, y + 40 * s, 120 * s, siren(t, 3) === '#FF3B3B' ? 'rgba(255,60,60,0.9)' : 'rgba(60,100,255,0.9)', 0.7);
  }
  function boom(ctx, x, y, sc, a) { // explosion: flash, fireball, glow, smoke, debris
    if (a < 0) return;
    const r = (60 + 520 * ease.outExpo(clamp(a / 0.6))) * sc;
    glow(ctx, x, y, r * 2.4, 'rgba(255,170,60,0.95)', clamp(1.3 - a * 0.7));
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 + 0.3, d = r * 0.45 * (0.6 + U.hash(i, 3)), rr = r * (0.35 + 0.25 * U.hash(i, 5)) * clamp(1.4 - a * 0.5);
      ctx.save(); ctx.globalAlpha = clamp(1.2 - a * 0.6);
      G.ellipse(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d - a * 60 * sc, rr, rr, { fill: a < 0.5 ? '#FFD45A' : a < 1 ? '#F08A24' : '#6B6470', lw: 3, seed: 140 + i });
      ctx.restore();
    }
    G.ellipse(ctx, x, y, r * 0.35 * clamp(1 - a), r * 0.35 * clamp(1 - a), { fill: '#FFF6D0', lw: 0, seed: 150 });
    for (let i = 0; i < 12; i++) { const ang = U.hash(i, 9) * Math.PI * 2, d = r * (0.6 + a * 1.2); G.line(ctx, [[x + Math.cos(ang) * d, y + Math.sin(ang) * d + a * a * 300 * sc], [x + Math.cos(ang) * (d + 40 * sc), y + Math.sin(ang) * (d + 40 * sc) + a * a * 300 * sc]], { color: '#1E1E24', lw: 8 * sc, seed: 160 + i }); }
  }
  function night(ctx, horizon, t, speed) { // sky, city, road in perspective with passing streetlights
    const g = ctx.createLinearGradient(0, -300, 0, horizon); g.addColorStop(0, '#0B0F2A'); g.addColorStop(1, '#3A2C5A');
    ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, horizon + 400);
    for (let i = 0; i < 14; i++) { const bw = 80 + 60 * U.hash(i, 1), bh = 120 + 260 * U.hash(i, 2), bx = ((i * 97 - t * 40) % (W + 300) + W + 300) % (W + 300) - 150; G.rrect(ctx, bx, horizon - bh, bw, bh + 4, 4, { fill: '#1C1A33', lw: 3, seed: 170 + i }); for (let w = 0; w < 4; w++) if (U.hash(i, w) > 0.5) { ctx.fillStyle = 'rgba(255,220,140,0.7)'; ctx.fillRect(bx + 14 + (w % 2) * 36, horizon - bh + 24 + Math.floor(w / 2) * 50, 18, 24); } }
    ctx.fillStyle = '#2A2833'; ctx.fillRect(-400, horizon, W + 800, H + 400);
    ctx.fillStyle = '#3A3846'; ctx.beginPath(); ctx.moveTo(W * 0.46, horizon); ctx.lineTo(W * 0.54, horizon); ctx.lineTo(W + 500, H + 200); ctx.lineTo(-500, H + 200); ctx.fill();
    for (let k = 0; k < 8; k++) { const u = ((k / 8) + t * speed) % 1, yy = horizon + (H + 200 - horizon) * u * u; ctx.fillStyle = '#F2D08A'; ctx.fillRect(W / 2 - 5 - 14 * u, yy, 10 + 28 * u, 12 + 90 * u * u); }
    for (let k = 0; k < 4; k++) for (const d of [-1, 1]) { // streetlights with light pools
      const u = ((k / 4) + t * speed * 0.8) % 1, px = W / 2 + d * (60 + W * 1.1 * u * u), py = horizon + (H - horizon) * u * u, ph = 40 + 900 * u * u;
      G.line(ctx, [[px, py], [px, py - ph]], { color: '#15141E', lw: 4 + 14 * u, seed: 180 + k });
      glow(ctx, px - d * 20 * u, py - ph, 60 + 260 * u, 'rgba(255,200,120,0.8)', 0.7);
    }
  }

  // SHOT B — low-angle tracking: the bus charges at the camera, police and the helicopter behind (dutch tilt)
  function shotB(ctx, t, s) {
    const hz = 820;
    night(ctx, hz, t, 0.9);
    const hx = 760 + Math.sin(t * 1.3) * 80, hy = 380;
    heli(ctx, hx, hy, 0.75, t);
    police(ctx, 250 + Math.sin(t * 2) * 30, 1080, 0.55, t, 0); police(ctx, 850 + Math.sin(t * 2.3) * 30, 1100, 0.6, t, 1);
    police(ctx, 140, 1180, 0.75, t, 2);
    const bx = 560 + Math.sin(t * 2.6) * 60, by = 1330;
    busFront(ctx, bx, by, 1.18, t);
    cone(ctx, hx, hy + 40, bx, by - 300, 20, 280, 'rgba(230,240,255,0.55)', 0.55); // searchlight on the bus
    glow(ctx, bx, by - 260, 360, 'rgba(230,240,255,0.6)', 0.35);
    dark(ctx, '#2A2450', 0.25);
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = siren(t); ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
    hud(ctx, W - 110, 300, 1.25, t);
    // speed streaks
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    for (let i = 0; i < 10; i++) { const a = U.hash(i, 4) * Math.PI * 2, u = (U.hash(i, 6) + t * 2.2) % 1, r0 = 300 + 900 * u; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a) * (r0 + 160), 960 + Math.sin(a) * (r0 + 160)); ctx.stroke(); }
    ctx.restore();
  }

  // SHOT C — worm's-eye view: she leans out, throws the slipper up at the helicopter, BOOM (camera tilts up with it)
  function shotC(ctx, t, s) {
    const a = t - ev.lean, th = t - ev.throw, hit = t - ev.hit;
    const g = ctx.createLinearGradient(0, -400, 0, H); g.addColorStop(0, '#0B0F2A'); g.addColorStop(1, '#4A3466'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(U.hash(i, 1) * W, U.hash(i, 2) * 900 - 300, 3, 3); }
    // the helicopter, seen from below
    const hx = 640, hy = 330 + Math.sin(t * 2) * 15;
    if (hit < 0.15) heli(ctx, hx, hy, 1.05, t, { rot: -0.08 });
    // searchlight down onto her
    if (hit < 0) cone(ctx, hx - 60, hy + 60, 330, 1300, 26, 300, 'rgba(230,240,255,0.6)', 0.6);
    // the bus side, racing (low angle: big and close, skewed up)
    const bob = Math.sin(t * 18) * 5;
    ctx.save(); ctx.translate(0, bob);
    G.rrect(ctx, -120, 1260, 1320, 700, 30, { fill: '#F5C518', lw: 6, seed: 190 });
    G.rrect(ctx, -120, 1520, 1320, 50, 0, { fill: '#1E1E24', lw: 4, seed: 191 });
    for (let i = 0; i < 4; i++) G.rrect(ctx, 520 + i * 170, 1310, 140, 150, 12, { fill: '#7FB6D6', lw: 4, seed: 192 + i });
    // mama leaning out of the front window, arm up
    const wind = ease.outBack(clamp(a / 0.35), 2), throwU = clamp(th / 0.18);
    const handR = throwU > 0 ? [lerp(60, 160, throwU), lerp(-470, -560, throwU)] : [lerp(90, 30, wind), lerp(-380, -470, wind)];
    const md = (c) => Ch.person(c, { x: 320, y: 1660, s: 1.05, pose: 'stand', rot: -0.18, style: CAST.mama, eyes: 'normal', brows: 'determined', mouth: hit > 0 ? 'grin' : 'smirk', handR, handL: [-120, -300], lookY: -0.8, look: 0.4, seed: 400 });
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, 1300 + 400 + 30); ctx.clip(); md(ctx); ctx.restore();
    G.rrect(ctx, 150, 1300, 340, 30, 8, { fill: '#1E1E24', lw: 4, seed: 196 }); // window sill
    ctx.restore();
    // the slipper: in her hand, then flying up spinning
    if (th < 0) slipper(ctx, 320 + 1.05 * handR[0] * Math.cos(-0.18), 1660 + 1.05 * handR[1] - 40, 0.9, -0.5 + Math.sin(t * 16) * 0.2);
    else if (hit < 0) { const u = clamp(th / (ev.hit - ev.throw)), sx = lerp(470, hx, ease.outQuad(u)), sy = lerp(1100, hy + 40, ease.outQuad(u)); slipper(ctx, sx, sy, lerp(0.9, 0.55, u), th * 22); for (let k = 1; k < 5; k++) { ctx.save(); ctx.globalAlpha = 0.15; slipper(ctx, lerp(470, hx, ease.outQuad(clamp(u - k * 0.05))), lerp(1100, hy + 40, ease.outQuad(clamp(u - k * 0.05))), 0.6, (th - k * 0.02) * 22); ctx.restore(); } }
    // BOOM
    if (hit >= 0) {
      if (hit < 0.12) { ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 1 - hit / 0.12; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); }
      boom(ctx, hx, hy, 1.2, hit);
      glow(ctx, 320, 1250, 700, 'rgba(255,150,60,0.9)', clamp(1 - hit * 0.6)); // fire light on her
      const k = ease.outBack(clamp(hit / 0.2), 3);
      ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ctx.rotate(-0.08);
      G.text(ctx, 'طاخ!! 🩴', 0, 0, { size: 150, align: 'center', color: '#FFFFFF', stroke: '#14101E', strokeW: 18, lang: 'ar' }); ctx.restore();
    }
    dark(ctx, '#2A2450', 0.18);
  }

  // SHOT D — close-up, slightly low: Hamoudi, lit by the fire on the TV, his shadow huge on the wall
  function shotD(ctx, t, s) {
    room(ctx, t, { tv: false });
    const a = t - ev.react, flick = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7);
    const hd = hamoudi(560, 2120, 2.0, t, { handL: [-120, -470 + Math.sin(t * 9) * 8], handR: [120, -470 + Math.sin(t * 9 + 1) * 8], eyes: 'wide', brows: 'worried', sweat: 1 });
    ctx.save(); ctx.globalAlpha = 0.55; ctx.filter = 'brightness(0) blur(10px)'; ctx.translate(700, 2000); ctx.scale(1.3, 1.3); ctx.translate(-560, -2120); hd(ctx); ctx.restore(); // big shadow thrown on the wall behind him
    hd(ctx);
    dark(ctx, '#2C2550', 0.35);
    const [c] = tvLight(t);
    glow(ctx, 540, 1900, 1100, c, 0.65 * flick); // light from below-front (the TV)
    glow(ctx, 104, 990, 400, 'rgba(255,190,110,0.5)', 0.6);
  }

  // SHOT E — over the shoulder: mama's dark back in the foreground, the TV: the SEVENTH star
  function shotE(ctx, t, s) {
    const a = t - ev.seven;
    ctx.fillStyle = '#1D1830'; ctx.fillRect(-400, -400, W + 800, H + 800);
    const x = 40, y = 360, w = 1000, h = 760;
    G.rrect(ctx, x - 26, y - 26, w + 52, h + 52, 24, { fill: '#121216', lw: 6, seed: 60 });
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#141A33'; ctx.fillRect(x, y, w, h);
    G.rays(ctx, x + w / 2, y + h / 2, { n: 28, r0: 60, r1: 900, color: 'rgba(255,214,90,0.45)', lw: 22, seed: 7, spin: a * 0.5 });
    const n = 7;
    for (let i = 0; i < n; i++) { const p = i < 6 ? 1 : ease.outBack(clamp(a / 0.3), 3); star(ctx, x + w / 2 + (i - 3) * 132, y + h * 0.42 + (i === 6 ? -30 * p : 0), (i === 6 ? 70 : 46) * p, i === 6 ? '#FFD84A' : '#F2C23B'); }
    glow(ctx, x + w / 2 + 3 * 132, y + h * 0.42 - 30, 320, 'rgba(255,220,90,1)', clamp(a * 3));
    const k = ease.outBack(clamp((a - 0.2) / 0.25), 2.5);
    ctx.save(); ctx.translate(x + w / 2, y + h * 0.78); ctx.scale(k, k); G.text(ctx, 'النجمة السابعة!! ⭐', 0, 0, { size: 92, align: 'center', color: '#FFFFFF', stroke: '#14101E', strokeW: 14, lang: 'ar' }); ctx.restore();
    ctx.restore();
    // gold light floods out of the TV
    glow(ctx, 540, 740, 1500, 'rgba(255,200,80,0.9)', 0.55 + 0.2 * Math.sin(t * 12));
    // mama from behind, foreground, out of focus, rim-lit in gold
    ctx.save(); ctx.filter = 'brightness(0.3) blur(3px)';
    Ch.person(ctx, { x: 290, y: 2120, s: 2.0, pose: 'sit', style: CAST.mama, eyes: 'closed', mouth: 'flat', handL: [-60, -120], handR: [60, -120], seed: 400 });
    ctx.restore();
    glow(ctx, 300, 1520, 420, 'rgba(255,210,90,0.8)', 0.35);
    if (a < 0.15) { ctx.save(); ctx.fillStyle = '#FFF3C0'; ctx.globalAlpha = 1 - a / 0.15; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); }
  }

  // SHOT F — two-shot: Hamoudi turns to the camera (sharp, near), mama laughs behind him (soft focus)
  function shotF(ctx, t, s) {
    room(ctx, t, { tv: false });
    const ml = mama(760, 1480, 0.95, t, { eyes: t >= ev.l5 + L5() ? 'happy' : 'happy', mouth: talk('mama', t) || 'grin', lookY: 0, look: -0.4, rot: Math.sin(t * 9) * 0.04 });
    ctx.save(); ctx.filter = 'blur(4px)'; sofa(ctx, 760, 1520); cast(ctx, 760, 1480, -0.3, -0.25, 0.35, 8, () => ml(ctx)); ml(ctx); ctx.restore();
    const hd = hamoudi(380, 2080, 1.7, t, { eyes: 'wide', brows: 'worried', look: 0, gesture: t > ev.l4 + 0.4 && t < ev.l5 ? 'point' : null, sweat: 1, headRot: -0.05 });
    hd(ctx);
    dark(ctx, '#2C2550', 0.3);
    glow(ctx, 540, 600, 1400, 'rgba(255,205,90,0.85)', 0.45 + 0.12 * Math.sin(t * 10)); // gold TV light from above-front
    glow(ctx, 104, 990, 420, 'rgba(255,190,110,0.5)', 0.5);
  }
  const L5 = () => S.vo[4].dur;

  // ---------- words ----------
  function caption(ctx, t) {
    for (const l of S.vo) if (t >= l.at && t < l.at + l.dur + 0.25) {
      const k = ease.outBack(clamp((t - l.at) / 0.2), 2);
      ctx.save(); const top = (t >= ev.react && t < ev.seven) || t >= ev.close; ctx.translate(540, top ? 330 : 1440); ctx.scale(k, k);
      G.rrect(ctx, -490, -52, 980, 96, 26, { fill: 'rgba(14,12,22,0.85)', lw: 0, seed: 99 });
      G.text(ctx, l.text, 0, 4, { size: 50, align: 'center', color: l.who === 'mama' ? '#FFD86B' : '#9FD4FF', lang: 'ar' });
      ctx.restore();
    }
  }
  function endCard(ctx, t) {
    const e = clamp((t - ev.end) / 0.4); if (e <= 0) return;
    ctx.save(); ctx.globalAlpha = e; ctx.fillStyle = 'rgba(16,12,28,0.8)'; ctx.fillRect(-400, -400, W + 800, H + 800);
    glow(ctx, 540, 820, 700, 'rgba(255,210,90,0.8)', 0.35);
    const pop = ease.outBack(e, 2); ctx.translate(540, 800); ctx.scale(pop, pop);
    star(ctx, 0, -250, 90, '#FFD84A');
    G.text(ctx, 'ورطة حمودي', 0, -40, { size: 130, align: 'center', color: '#F2C23B', stroke: '#14101E', strokeW: 14, lang: 'ar' });
    G.text(ctx, 'تريدون الجزء ٣؟', 0, 120, { size: 84, align: 'center', color: '#FFFFFF', lang: 'ar' });
    G.text(ctx, 'اكتبوا ⭐ بالتعليقات 👇', 0, 250, { size: 70, align: 'center', color: '#E8E4FF', lang: 'ar' });
    ctx.restore();
  }

  const { shake, push, handheld, combine } = Shots;
  const tilt = (amp, f) => (s) => ({ rot: Math.sin(s.t * f) * amp });
  const film = Shots.film([
    { at: 0, draw: shotA, cam: combine(push(1, 1.12), (s) => ({ x: lerp(0, -40, s.u), y: lerp(0, 40, s.u) }), handheld(3)) },
    { at: ev.game, draw: shotB, in: 'whip', cam: combine(tilt(0.06, 1.7), handheld(10), push(1.05, 1.15)) },
    { at: ev.lean, draw: shotC, in: 'cut', cam: combine((s) => ({ y: lerp(-80, 260, ease.inOutCubic(clamp((s.t - ev.throw) / (ev.hit - ev.throw + 0.3)))), rot: -0.05 }), shake(34, ev.hit, 5)) },
    { at: ev.react, draw: shotD, in: 'whip', cam: combine(push(1.0, 1.1), handheld(8), shake(10, ev.react, 6)) },
    { at: ev.seven, draw: shotE, in: 'cut', cam: combine(push(1.0, 1.12), shake(24, ev.seven, 5)) },
    { at: ev.close, draw: shotF, in: 'cut', cam: combine(push(1.02, 1.1), handheld(4)) },
  ]);
  Studio.film({
    post: { vignette: 0.45, grain: 0.04, paper: 0.25 },
    fadeOut: 0.5,
    draw(ctx, t) { film(ctx, t); if (t < ev.end) caption(ctx, t); endCard(ctx, t); },
  });
})();
