// HAMOUDI & MAMA part 3: PUBG Mobile + the exam-season internet shutdown. Realistic AI heads on cartoon bodies,
// real PUBG weapon/gear/map art, phone/router/lamp lighting, camera work. Helpers + room + realHead from parts 1-2.
// day/night, particles, and real camera work (POV, close-ups, punch-in + dutch angle, low angle, impact frames).
// Seven shots, every frame a pure function of t, every event from score.js. The card is the real in-game Knight art.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { ev, vo } = S;
  const W = G.W, H = G.H;
  const INK = '#2B1A12';
  const SKIN = '#C98E5A', SKIN_D = '#A8703F';
  let IMG = {};
  let OFF = null; // offscreen canvas for blurred backgrounds

  // ---------- lighting state (set per shot) ----------
  // dir: +1 key light from the left, -1 from the right. k: shading strength. rim: rim-light colour or null.
  let LIGHT = { dir: 1, k: 0.3, rim: null };
  const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- drawing helpers: fill, cel-shade inside the shape's box, thick outline ----------
  function stroke(ctx, fill, lw = 8, bb = null) {
    if (fill) {
      ctx.fillStyle = fill; ctx.fill();
      if (bb && LIGHT.k > 0) {
        const [x, y, w, h] = bb;
        ctx.save(); ctx.clip();
        const g = LIGHT.dir > 0 ? ctx.createLinearGradient(x, y, x + w, y + h * 0.35) : ctx.createLinearGradient(x + w, y, x, y + h * 0.35);
        g.addColorStop(0, `rgba(255,236,210,${LIGHT.k * 0.55})`); g.addColorStop(0.4, 'rgba(255,255,255,0)');
        g.addColorStop(0.58, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(36,10,48,${LIGHT.k})`);
        ctx.fillStyle = g; ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
        ctx.restore();
      }
    }
    if (lw) {
      ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      if (LIGHT.rim && bb) { ctx.save(); ctx.clip(); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = LIGHT.rim; ctx.globalCompositeOperation = 'lighter'; ctx.translate(-LIGHT.dir * lw * 0.7, 0); ctx.stroke(); ctx.restore(); }
    }
  }
  const rr = (ctx, x, y, w, h, r, fill, lw = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); stroke(ctx, fill, lw, [x, y, w, h]); };
  const el = (ctx, x, y, rx, ry, fill, lw = 8, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); stroke(ctx, fill, lw, [x - rx, y - ry, 2 * rx, 2 * ry]); };
  const pth = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; };
  const poly = (ctx, pts, fill, lw = 8) => { pth(ctx, pts); stroke(ctx, fill, lw, bbox(pts)); };
  const line = (ctx, pts, lw = 8, col = INK) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  const flat = (fn) => { const L = LIGHT; LIGHT = { dir: 1, k: 0, rim: null }; fn(); LIGHT = L; };
  const txt = (ctx, s, x, y, o) => G.text(ctx, s, x, y, { fam: 'Bungee', weight: 400, boil: 0, ...o });
  const ar = (ctx, s, x, y, o) => G.text(ctx, s, x, y, { lang: 'ar', boil: 0, weight: 700, ...o });
  // light: additive radial glow; shadow: soft multiply ellipse
  function glow(ctx, x, y, r, col, a = 1, mode = 'lighter') {
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  }
  function softShadow(ctx, x, y, rx, ry, a = 0.35) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(30,10,20,${a})`); g.addColorStop(0.7, `rgba(30,10,20,${a * 0.5})`); g.addColorStop(1, 'rgba(30,10,20,0)');
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx); ctx.restore();
  }
  function grade(ctx, col, mode = 'multiply', a = 1) { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  function vignette(ctx, a = 0.55) { const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,4,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function motes(ctx, t, x0, y0, w, h, n, col, seed = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const px = x0 + ((hsh(i + seed) * w + t * 18 * (0.5 + hsh(i * 3 + seed))) % w), py = y0 + ((hsh(i * 7 + seed) * h - t * 30 * hsh(i * 5 + seed) + h * 10) % h), r = 2 + 4 * hsh(i * 11 + seed); ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }

  // ---------- who is talking ----------
  const talking = (who, t) => { for (const l of vo) if (l.who === who && t >= l.at && t < l.at + l.dur - 0.05) { const a = t - l.at; return 0.25 + 0.6 * Math.abs(Math.sin(a * 13)) * (0.6 + 0.4 * Math.sin(a * 3.1)); } return 0; };

  // ================= THE ROOM =================
  function clockFace(ctx, x, y, r, hours) {
    el(ctx, x, y, r + 10, r + 10, '#7A4A2A', 7); el(ctx, x, y, r, r, '#FBF6EA', 5);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; line(ctx, [[x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8], [x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92]], k % 3 ? 3 : 6); }
    const ah = (hours % 12) / 12 * Math.PI * 2, am = (hours % 1) * Math.PI * 2;
    line(ctx, [[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], 8);
    line(ctx, [[x, y], [x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78]], 5);
    el(ctx, x, y, 7, 7, '#C0392B', 3);
  }
  function crUI(ctx, x, y, w, h, timer, t, big = false) {
    // a Clash-Royale-like chest screen: arena gradient, the real legendary chest, a timer bar
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, big ? 30 : 10); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2E5FB8'); g.addColorStop(0.55, '#5A3EA8'); g.addColorStop(1, '#1D1747');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t * 0.6; ctx.fillStyle = 'rgba(255,220,140,0.07)'; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.45); ctx.arc(x + w / 2, y + h * 0.45, w, a, a + 0.22); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    const cx = x + w / 2, cs = w * (big ? 0.62 : 0.55), cy = y + h * 0.45 + Math.sin(t * 3) * h * 0.012;
    glow(ctx, cx, cy, cs * 0.9, 'rgba(255,210,120,0.9)', 0.55 + 0.2 * Math.sin(t * 5));
    if (IMG.chest) ctx.drawImage(IMG.chest, cx - cs / 2, cy - cs / 2, cs, cs * IMG.chest.height / IMG.chest.width);
    flat(() => {
      ar(ctx, 'صندوق أسطوري', cx, y + h * 0.14, { size: w * 0.105, align: 'center', color: '#FFE27A', stroke: INK, strokeW: w * 0.02 });
      const hh = Math.floor(timer / 3600), mm = Math.floor(timer % 3600 / 60), ss = Math.floor(timer % 60), p2 = (n) => String(n).padStart(2, '0');
      rr(ctx, x + w * 0.12, y + h * 0.76, w * 0.76, h * 0.13, h * 0.03, '#17142A', Math.max(3, w * 0.012));
      txt(ctx, `${p2(hh)}:${p2(mm)}:${p2(ss)}`, cx, y + h * 0.855, { size: w * 0.1, align: 'center', color: timer < 60 ? '#FF7A7A' : '#8CF0A0' });
      if (big) { rr(ctx, x + w * 0.04, y + h * 0.03, w * 0.3, h * 0.05, 12, '#0E0C22', 4); txt(ctx, '12,450', x + w * 0.31, y + h * 0.07, { size: w * 0.04, align: 'right', color: '#FFD23A' }); el(ctx, x + w * 0.07, y + h * 0.055, w * 0.022, w * 0.022, '#FFC21A', 3); rr(ctx, x + w * 0.66, y + h * 0.03, w * 0.3, h * 0.05, 12, '#0E0C22', 4); txt(ctx, '35', x + w * 0.93, y + h * 0.07, { size: w * 0.04, align: 'right', color: '#7CF07C' }); poly(ctx, [[x + w * 0.69, y + h * 0.055], [x + w * 0.71, y + h * 0.04], [x + w * 0.73, y + h * 0.055], [x + w * 0.71, y + h * 0.07]], '#3CE06A', 3); }
    });
    ctx.restore();
  }
  function room(ctx, t, o = {}) {
    const { timer = 86400, hours = 3.5, day = 0.75, lamp = 0, props = 0, tv = true } = o;
    // wall with the old scanline texture
    const wg = ctx.createLinearGradient(0, 0, 0, 1400); wg.addColorStop(0, '#E8A56A'); wg.addColorStop(1, '#F6C189');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 1400);
    ctx.fillStyle = 'rgba(120,60,20,0.07)'; for (let y = 0; y < 1400; y += 10) ctx.fillRect(0, y, W, 4);
    rr(ctx, -20, 1330, W + 40, 70, 0, '#B9824F', 7); // skirting board
    // floor tiles + carpet with pattern and fringe
    ctx.fillStyle = '#EED7A3'; ctx.fillRect(0, 1400, W, H - 1400);
    for (let k = 0; k < 8; k++) line(ctx, [[0, 1400 + k * k * 12 + 30], [W, 1400 + k * k * 12 + 30]], 3, 'rgba(43,26,18,0.22)');
    for (let k = -6; k < 12; k++) line(ctx, [[540 + k * 120, 1400], [540 + k * 260, H]], 3, 'rgba(43,26,18,0.16)');
    rr(ctx, -40, 1590, W + 80, 420, 10, '#B22A3C', 8);
    rr(ctx, 0, 1625, W, 350, 6, null, 5);
    for (let k = 0; k < 8; k++) { poly(ctx, [[60 + k * 135, 1700], [100 + k * 135, 1750], [60 + k * 135, 1800], [20 + k * 135, 1750]], '#2B3A67', 5); el(ctx, 60 + k * 135, 1750, 9, 9, '#F2C23B', 3); }
    // window: sky follows the time of day; it throws a light beam into the room
    const sky = ctx.createLinearGradient(0, 250, 0, 640);
    const dk = clamp(day);
    sky.addColorStop(0, `rgb(${lerp(18, 110, dk)},${lerp(22, 190, dk)},${lerp(60, 240, dk)})`); sky.addColorStop(1, `rgb(${lerp(40, 255, dk)},${lerp(30, 220, dk)},${lerp(90, 170, dk)})`);
    rr(ctx, 690, 250, 330, 390, 10, '#8E5B35', 10); ctx.fillStyle = sky; ctx.fillRect(712, 272, 286, 346);
    const sunA = hours / 24 * Math.PI * 2;
    if (dk > 0.4) el(ctx, 855 + Math.cos(sunA) * 90, 420 + Math.sin(sunA) * 90, 30, 30, '#FFE27A', 0); else { el(ctx, 855 + Math.cos(sunA) * 90, 420 + Math.sin(sunA) * 90, 24, 24, '#F4F0DA', 0); for (let i = 0; i < 9; i++) el(ctx, 720 + hsh(i) * 270, 285 + hsh(i + 9) * 300, 2.5, 2.5, '#FFFFFF', 0); }
    line(ctx, [[855, 272], [855, 618]], 8, '#8E5B35'); line(ctx, [[712, 445], [998, 445]], 8, '#8E5B35');
    rr(ctx, 670, 236, 370, 30, 8, '#C24A4A', 6); // curtain rod
    poly(ctx, [[672, 250], [732, 250], [700, 660], [660, 660]], '#D9604F', 6); poly(ctx, [[1038, 250], [978, 250], [1010, 660], [1050, 660]], '#D9604F', 6);
    // wall decor
    rr(ctx, 90, 300, 250, 170, 8, '#7FCBE8', 9); rr(ctx, 90, 300, 250, 170, 8, null, 14); el(ctx, 250, 390, 26, 26, '#FFC857', 5);
    line(ctx, [[170, 450], [180, 360], [210, 330]], 8, '#2B6B3A'); line(ctx, [[130, 340], [180, 360], [230, 340]], 8, '#2B6B3A');
    clockFace(ctx, 470, 380, 62, hours);
    rr(ctx, 240, 70, 400, 120, 28, '#F4F4EE', 8); line(ctx, [[280, 150], [600, 150]], 7); txt(ctx, '16°', 570, 128, { size: 34, align: 'right', color: '#2B6B3A' }); el(ctx, 612, 108, 7, 7, '#4CD27A', 2);
    // ceiling lamp
    line(ctx, [[540, 0], [540, 120]], 5); poly(ctx, [[480, 120], [600, 120], [640, 190], [440, 190]], '#F2C23B', 7);
    // sofa with cushions + cast shadow on the wall
    softShadow(ctx, 760, 1080, 460, 120, 0.25);
    rr(ctx, 360, 1040, 760, 500, 60, '#8A2232', 9); rr(ctx, 420, 1090, 300, 220, 40, '#9E2A3B', 6); rr(ctx, 760, 1090, 300, 220, 40, '#9E2A3B', 6);
    rr(ctx, 330, 1280, 150, 300, 40, '#A12A3C', 9); rr(ctx, 1000, 1280, 150, 300, 40, '#A12A3C', 9);
    // tv cabinet + tv
    softShadow(ctx, 150, 1600, 220, 40, 0.4);
    rr(ctx, -20, 1250, 350, 350, 12, '#B97B45', 9); rr(ctx, 10, 1280, 150, 290, 8, '#C98A52', 6); rr(ctx, 170, 1280, 130, 290, 8, '#C98A52', 6);
    el(ctx, 60, 1420, 7, 7, '#F2C23B', 3); el(ctx, 210, 1420, 7, 7, '#F2C23B', 3);
    rr(ctx, 60, 1232, 200, 26, 6, '#2A2A33', 5); // console
    rr(ctx, -30, 880, 350, 360, 18, '#1B1830', 9);
    if (tv) crUI(ctx, -18, 892, 326, 336, timer, t);
    // props pile up during the wait: istikan tea glasses on saucers, chips bags
    for (let i = 0; i < Math.floor(props * 7); i++) { const px = 380 + (i % 4) * 62 - (i > 3 ? 30 : 0), py = 1620 + (i > 3 ? 70 : 0); el(ctx, px, py + 10, 30, 9, '#E8E8E8', 4); poly(ctx, [[px - 16, py - 44], [px + 16, py - 44], [px + 11, py + 6], [px - 11, py + 6]], 'rgba(170,60,20,0.85)', 4); }
    for (let i = 0; i < Math.floor(props * 3); i++) poly(ctx, [[900 + i * 55, 1660], [950 + i * 55, 1650], [955 + i * 55, 1720], [895 + i * 55, 1728]], ['#F2C23B', '#3FA0E0', '#E5405A'][i], 5);
    // ---- lighting passes ----
    // daylight beam through the window
    if (dk > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.28 * dk; const off = Math.cos(sunA) * 260; ctx.fillStyle = '#FFE9B0'; pth(ctx, [[712, 272], [998, 272], [998 - 120 + off, 1900], [712 - 380 + off, 1900]]); ctx.fill(); ctx.restore(); motes(ctx, t, 420, 600, 600, 1200, 26, 'rgba(255,240,200,0.8)', 3); }
    // night: dark blue multiply, the lamp + the TV become the light sources
    const night = 1 - dk;
    if (night > 0) grade(ctx, `rgba(${lerp(255, 70, night)},${lerp(255, 80, night)},${lerp(255, 160, night)},1)`, 'multiply');
    if (lamp > 0) { glow(ctx, 540, 200, 620, 'rgba(255,200,110,0.9)', 0.55 * lamp); glow(ctx, 540, 170, 90, 'rgba(255,240,200,1)', lamp); }
    if (tv) glow(ctx, 150, 1060, 520, 'rgba(150,110,255,0.9)', 0.32 + 0.35 * night);
  }

  // ================= SUBTITLES (big white, dark outline, keyword yellow) =================
  function subtitles(ctx, t) {
    for (const l of vo) {
      if (t < l.at - 0.05 || t > l.at + l.dur + 0.3) continue;
      const words = l.text.split(' '), half = Math.ceil(words.length / 2);
      const rows = words.length > 4 ? [words.slice(0, half), words.slice(half)] : [words];
      const pop = ease.outBack(clamp((t - l.at) / 0.18), 2.4), size = 80, gap = 24;
      const shown = clamp((t - l.at) / Math.max(0.5, l.dur * 0.85)) * words.length;
      ctx.save(); ctx.translate(W / 2, 1385 + (rows.length === 1 ? 40 : 0)); ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop);
      let wi = 0;
      rows.forEach((row, r) => {
        const ws = row.map((w) => G.measure(ctx, w, size, 'Caveat', 700, 'ar'));
        const total = ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
        let xr = total / 2;
        row.forEach((w, i) => {
          const hi = l.hi.includes(w), on = wi < shown + 0.6; wi++;
          ctx.save(); ctx.translate(xr - ws[i] / 2, r * 100);
          if (hi && on) { ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 24; }
          ar(ctx, w, 0, 0, { size, align: 'center', color: hi ? '#FFD83A' : '#FFFFFF', stroke: INK, strokeW: 16, alpha: on ? 1 : 0.45 });
          ctx.restore(); xr -= ws[i] + gap;
        });
      });
      ctx.restore();
    }
  }

  // ================= SHOTS =================
  const cam = (ctx, z, cx = W / 2, cy = H / 2, rot = 0, dx = 0, dy = 0) => { ctx.translate(cx + dx, cy + dy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy); };
  const timerAt = (t) => Math.max(0, 86400 * (1 - ease.inOutQuad(clamp((t - ev.wait) / (ev.open - ev.wait - 0.1)))));
  function blurredRoom(ctx, t, o, px, z = 1.25) {
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const c = OFF.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); cam(c, z, px[0], px[1]); room(c, t, o); c.restore();
    ctx.save(); ctx.filter = 'blur(16px)'; ctx.drawImage(OFF, 0, 0); ctx.restore();
  }

  // 1. POV: the phone in Hamoudi's hands, the chest on screen
  function whip(ctx, t, at) { const k = (t - at) / 0.12; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 0.85 * (1 - k); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++) { const y = hsh(i + Math.floor(at * 10)) * H; ctx.fillRect(-W + k * 2.2 * W, y, W * (0.4 + hsh(i) * 0.8), 10 + 30 * hsh(i + 2)); } ctx.restore(); }
  // ================= REALISTIC HEADS ON CARTOON BODIES =================
  // Each head PNG is keyed from an AI expression sheet. mouthY = where the jaw is cut for talking.
  const HEADS = {
    h_happy: { mouthY: 0.735 }, h_shock: { mouthY: 0.745 }, h_cry: { mouthY: 0.74 }, h_neutral: { mouthY: 0.75 },
    m_shout: { mouthY: 0.6 }, m_glare: { mouthY: 0.6 }, m_yell: { mouthY: 0.62 }, m_stern: { mouthY: 0.6 },
  };
  let HC = null; // offscreen canvas for tinting heads
  // draws a head with its neck bottom at (x, y), height h; jaw 0..1 drops the lower jaw; tint = light colour on the face
  function realHead(ctx, name, x, y, h, { jaw = 0, rot = 0, tint = null, tintA = 0.35, rim = null, shade = 0, tears = 0, t = 0 } = {}) {
    const img = IMG[name]; if (!img) return;
    const w = h * img.width / img.height, my = HEADS[name].mouthY, drop = jaw * h * 0.05;
    if (!HC) { HC = document.createElement('canvas'); HC.width = 900; HC.height = 1300; }
    const c = HC.getContext('2d'), s = Math.min(900 / w, 1300 / (h + drop + 10)), cw = w * s, ch = (h + drop) * s;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 900, 1300); c.imageSmoothingQuality = 'high';
    // lower jaw first (shifted down), dark mouth gap, then the upper head on top
    const sy = img.height * my;
    const hs = (h / img.height) * s;
    c.drawImage(img, 0, sy - 1, img.width, img.height - sy + 1, 0, sy * hs - 1, cw, (img.height - sy) * hs + drop * s + 1); // lower jaw stretches down
    c.drawImage(img, 0, 0, img.width, sy, 0, 0, cw, sy * hs);
    // light on the face: colour tint + shading, clipped to the head's own alpha
    c.globalCompositeOperation = 'source-atop';
    if (shade > 0) { const g = c.createLinearGradient(0, 0, cw, 0); g.addColorStop(0, `rgba(0,0,0,${shade * 0.2})`); g.addColorStop(1, `rgba(0,0,10,${shade})`); c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    if (tint) { c.globalAlpha = tintA; const g = c.createLinearGradient(0, ch, 0, 0); g.addColorStop(0, tint); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (rim) { ctx.shadowColor = rim; ctx.shadowBlur = h * 0.06; }
    ctx.drawImage(HC, 0, 0, cw, ch, -w / 2, -(h + drop), w, h + drop);
    if (tears > 0) for (const sx of [-1, 1]) {
      // two tear streams from the lower eyelids down the cheeks, with drops falling off the jaw
      ctx.save(); ctx.globalAlpha = 0.75 * tears; const ex = sx * w * 0.155, ey = -(h + drop) + h * 0.43, L = h * 0.3 * tears;
      ctx.beginPath(); ctx.moveTo(ex - 7, ey); for (let k = 0; k <= 8; k++) ctx.lineTo(ex - 7 + sx * k * 2 + Math.sin(t * 9 + k) * 3, ey + (k / 8) * L); for (let k = 8; k >= 0; k--) ctx.lineTo(ex + 7 + sx * k * 2 + Math.sin(t * 9 + k) * 3, ey + (k / 8) * L); ctx.closePath();
      const g = ctx.createLinearGradient(0, ey, 0, ey + L); g.addColorStop(0, 'rgba(170,220,255,0.95)'); g.addColorStop(1, 'rgba(120,190,255,0.6)'); ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = tears; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(ex - 3 + sx * 4, ey + 8, 3, L * 0.6);
      for (let k = 0; k < 3; k++) { const ph = (t * 1.4 + k / 3 + (sx > 0 ? 0.5 : 0)) % 1; ctx.globalAlpha = (1 - ph) * tears; el(ctx, ex + sx * (16 + ph * 30), ey + L + ph * h * 0.25, 9, 12, 'rgba(160,215,255,0.9)', 0); }
      ctx.restore();
    }
    ctx.restore();
  }
  // Hamoudi's cartoon body (red tee, jeans) at local scale; arms 'desk' (hands forward) or 'up' (panic)
  // ================= BODIES (cleaner than part 2: shoulders, sleeves, elbows, hands) =================
  function arm(ctx, pts, sleeve, skin) {
    // upper arm in the sleeve colour, forearm skin, a rounded hand
    const [s, e, h] = pts, m = [lerp(s[0], e[0], 0.45), lerp(s[1], e[1], 0.45)];
    line(ctx, [s, e, h], 42, INK); line(ctx, [s, e, h], 30, skin);
    line(ctx, [s, m], 54, INK); line(ctx, [s, m], 42, sleeve); // short sleeve
    el(ctx, h[0], h[1], 27, 25, skin, 6);
  }
  function phoneBack(ctx, x, y, w, h, rot, glowA = 0.6) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (glowA > 0) glow(ctx, 0, -h * 0.4, w * 1.4, 'rgba(150,200,255,0.9)', glowA);
    rr(ctx, -w / 2, -h / 2, w, h, h * 0.18, '#1D1F27', 7);
    rr(ctx, -w / 2 + 14, -h / 2 + 12, h * 0.55, h * 0.55, 14, '#2C2F3A', 4); el(ctx, -w / 2 + 14 + h * 0.15, -h / 2 + 12 + h * 0.15, h * 0.09, h * 0.09, '#0A0A10', 3); el(ctx, -w / 2 + 14 + h * 0.4, -h / 2 + 12 + h * 0.4, h * 0.09, h * 0.09, '#0A0A10', 3);
    ctx.restore();
  }
  function hamBody(ctx, x, y, s, { pose = 'phone', t = 0, phoneGlow = 0.6 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, -6, 200, 34, 0.45);
    rr(ctx, -74, -310, 66, 285, 16, '#2D3E8F', 8); rr(ctx, 8, -310, 66, 285, 16, '#2D3E8F', 8);
    line(ctx, [[-40, -290], [-40, -50]], 3, 'rgba(255,255,255,0.22)'); line(ctx, [[40, -290], [40, -50]], 3, 'rgba(255,255,255,0.22)');
    el(ctx, -44, -22, 60, 26, '#3AA0E8', 8); el(ctx, 44, -22, 60, 26, '#3AA0E8', 8);
    // torso with shoulders, collar and folds
    ctx.beginPath(); ctx.moveTo(-70, -610); ctx.quadraticCurveTo(-150, -600, -150, -520); ctx.lineTo(-118, -300); ctx.lineTo(118, -300); ctx.lineTo(150, -520); ctx.quadraticCurveTo(150, -600, 70, -610); ctx.closePath(); stroke(ctx, '#E5405A', 8, [-150, -610, 300, 310]);
    ctx.beginPath(); ctx.moveTo(-52, -610); ctx.quadraticCurveTo(0, -560, 52, -610); ctx.lineWidth = 9; ctx.strokeStyle = '#B8243C'; ctx.stroke();
    line(ctx, [[-70, -400], [-30, -380]], 4, 'rgba(90,10,30,0.4)'); line(ctx, [[80, -470], [50, -440]], 4, 'rgba(90,10,30,0.4)');
    rr(ctx, -118, -318, 236, 24, 6, '#2A2A33', 5); rr(ctx, -18, -320, 36, 26, 4, '#B8B8C0', 3);
    if (pose === 'phone') {
      arm(ctx, [[-138, -560], [-180, -400], [-120, -470]], '#E5405A', SKIN); arm(ctx, [[138, -560], [180, -400], [120, -470]], '#E5405A', SKIN);
      phoneBack(ctx, 0, -478, 300, 140, 0, phoneGlow);
      el(ctx, -138, -470, 26, 24, SKIN, 6); el(ctx, 138, -470, 26, 24, SKIN, 6);
    } else if (pose === 'raise') {
      // left hand on his head, right hand thrusts the dead phone at the camera
      arm(ctx, [[-138, -560], [-230, -720], [-120, -860]], '#E5405A', SKIN);
      const sh = Math.sin(t * 34) * 10;
      arm(ctx, [[138, -560], [230, -470 + sh], [190, -640 + sh]], '#E5405A', SKIN);
    } else {
      arm(ctx, [[-138, -560], [-170, -400], [-150, -300]], '#E5405A', SKIN); arm(ctx, [[138, -560], [170, -400], [150, -300]], '#E5405A', SKIN);
    }
    ctx.restore();
  }
  function examPaper(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rr(ctx, -200, -260, 400, 520, 8, '#FBFAF4', 6); ctx.shadowColor = 'transparent';
    flat(() => {
      ar(ctx, 'جدول الامتحانات الوزارية', 0, -205, { size: 34, align: 'center', color: '#1E3A8A' });
      ar(ctx, 'السادس الإعدادي', 0, -160, { size: 28, align: 'center', color: '#B91C1C' });
      for (let r = 0; r < 6; r++) { line(ctx, [[-170, -120 + r * 56], [170, -120 + r * 56]], 2, 'rgba(30,58,138,0.45)'); }
      line(ctx, [[40, -120], [40, 160]], 2, 'rgba(30,58,138,0.45)');
      const subj = ['الإسلامية', 'العربي', 'الإنكليزي', 'الرياضيات', 'الفيزياء'];
      subj.forEach((sname, i) => { ar(ctx, sname, 110, -82 + i * 56, { size: 28, align: 'center', color: '#222' }); txt(ctx, `${2 + i * 2}/12`, -70, -82 + i * 56, { size: 26, align: 'center', color: i === 0 ? '#C62828' : '#333' }); });
      ctx.save(); ctx.strokeStyle = '#E53935'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(20, -92, 175, 34, -0.02, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ar(ctx, 'باچر!', -120, -140, { size: 40, align: 'center', color: '#E53935' });
    });
    ctx.restore();
  }
  function mamaBody(ctx, x, y, s, { t = 0, paper = true } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, -8, 210, 34, 0.45);
    ctx.beginPath(); ctx.moveTo(-80, -615); ctx.quadraticCurveTo(-160, -600, -162, -520); ctx.lineTo(-175, -30); ctx.lineTo(175, -30); ctx.lineTo(162, -520); ctx.quadraticCurveTo(160, -600, 80, -615); ctx.closePath(); stroke(ctx, '#24222E', 8, [-175, -615, 350, 585]);
    for (const fx of [-90, -30, 40, 110]) line(ctx, [[fx * 0.6, -520], [fx, -40]], 4, 'rgba(255,255,255,0.07)');
    line(ctx, [[0, -585], [0, -40]], 5, 'rgba(255,215,120,0.35)');
    el(ctx, -62, -22, 60, 24, '#3AA0E8', 7); el(ctx, 70, -22, 60, 24, '#3AA0E8', 7);
    // left hand on the hip, right hand shoves the timetable forward and shakes it
    arm(ctx, [[-148, -560], [-215, -420], [-130, -340]], '#2C2A38', '#D9A777');
    const sh = Math.sin(t * 16) * 8;
    arm(ctx, [[148, -560], [250, -440], [225, -520 + sh]], '#2C2A38', '#D9A777');
    if (paper) examPaper(ctx, 260, -640 + sh, 0.8, 0.1);
    el(ctx, 225, -520 + sh, 27, 25, '#D9A777', 6);
    ctx.restore();
  }

  // ================= PUBG MOBILE SCREEN (real weapon/gear/map art from pubg/api-assets) =================
  const PG = {};
  const pimg = (ctx, n, x, y, w, h, a = 1) => { const im = PG[n]; if (!im) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(im, x, y, w, h || w * im.height / im.width); ctx.restore(); };
  function pingInfo(t) {
    if (t < ev.lag) return { ms: 32 + Math.round(4 * Math.sin(t * 3)), col: '#5CE65C', bars: 4 };
    const k = clamp((t - ev.lag) / (ev.freeze - ev.lag));
    const ms = t >= ev.back ? 41 : Math.round(lerp(60, 999, ease.inQuad(k)));
    if (t >= ev.back) return { ms, col: '#5CE65C', bars: 4 };
    return { ms, col: ms > 400 ? '#FF3B3B' : ms > 150 ? '#FFC23B' : '#5CE65C', bars: ms > 400 ? 1 : ms > 150 ? 2 : 3 };
  }
  function wifi(ctx, x, y, s, bars, col, slash = false) {
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x, y, s * (0.25 + i * 0.25), -Math.PI * 0.75, -Math.PI * 0.25); ctx.lineWidth = s * 0.12; ctx.strokeStyle = i < bars ? col : 'rgba(255,255,255,0.25)'; ctx.lineCap = 'round'; ctx.stroke(); }
    if (slash) line(ctx, [[x - s * 0.8, y - s * 1.1], [x + s * 0.8, y + s * 0.2]], s * 0.16, '#FF3B3B');
  }
  function soldier(ctx, x, y, s, tg) {
    // the last enemy, peeking from behind a rock, wearing the real level-3 helmet
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const peek = Math.sin(tg * 2.2) * 18;
    ctx.translate(peek, 0);
    rr(ctx, -34, -120, 68, 110, 18, '#4C5A3A', 5); el(ctx, 0, -150, 30, 32, '#C99B76', 5);
    pimg(ctx, 'Item_Head_G_01_Lv3_C', -46, -205, 92);
    line(ctx, [[20, -90], [110, -100]], 12, '#202020');
    ctx.restore();
  }
  function pubgView(ctx, x, y, w, h, t, o = {}) {
    const { scope = 0, dead = 0 } = o;
    // game time: smooth, then stuttering while the ping climbs, then frozen
    const tg = t < ev.lag ? t : t < ev.freeze ? ev.lag + Math.floor((t - ev.lag) * 5) / 5 * 0.5 : ev.lag + (ev.freeze - ev.lag) * 0.5;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.clip();
    if (dead > 0) ctx.filter = `grayscale(${dead})`;
    ctx.save(); const cz = 1 + scope * 1.6, ex = x + w * 0.62, ey = y + h * 0.5; ctx.translate(ex, ey); ctx.scale(cz, cz); ctx.translate(-ex, -ey);
    const sky = ctx.createLinearGradient(0, y, 0, y + h * 0.55); sky.addColorStop(0, '#7FB2E0'); sky.addColorStop(1, '#E9EEE6'); ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    glow(ctx, x + w * 0.2, y + h * 0.12, w * 0.35, 'rgba(255,245,210,0.9)', 0.5, 'source-over');
    // far hills + tree line
    ctx.fillStyle = '#7F9A86'; pth(ctx, [[x, y + h * 0.46], [x + w * 0.2, y + h * 0.38], [x + w * 0.45, y + h * 0.43], [x + w * 0.7, y + h * 0.35], [x + w, y + h * 0.42], [x + w, y + h * 0.55], [x, y + h * 0.55]]); ctx.fill();
    for (let i = 0; i < 40; i++) { const tx = x + (i / 40) * w + hsh(i) * 20, th = h * (0.06 + 0.05 * hsh(i + 3)); ctx.fillStyle = i % 3 ? '#3E5B3A' : '#4C6B45'; ctx.beginPath(); ctx.ellipse(tx, y + h * 0.5 - th * 0.4, th * 0.35, th * 0.6, 0, 0, Math.PI * 2); ctx.fill(); }
    // the field
    const fg = ctx.createLinearGradient(0, y + h * 0.5, 0, y + h); fg.addColorStop(0, '#9DAF5E'); fg.addColorStop(1, '#6E8A3C'); ctx.fillStyle = fg; ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
    for (let i = 0; i < 160; i++) { const gx = x + hsh(i) * w, gy = y + h * (0.52 + 0.48 * hsh(i + 7)), gl = 6 + 18 * (gy - y) / h; line(ctx, [[gx, gy], [gx + Math.sin(tg * 2 + i) * 2, gy - gl]], 2, i % 2 ? '#5E7A33' : '#B7C46E'); }
    // the rock + the enemy
    soldier(ctx, x + w * 0.62, y + h * 0.6, h / 520, tg);
    poly(ctx, [[x + w * 0.52, y + h * 0.66], [x + w * 0.55, y + h * 0.55], [x + w * 0.62, y + h * 0.52], [x + w * 0.7, y + h * 0.57], [x + w * 0.72, y + h * 0.66]], '#8D8F86', 5);
    // the blue zone wall closing in from the right
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; const bz = x + w * (0.82 - 0.02 * tg); const bg = ctx.createLinearGradient(bz, 0, x + w, 0); bg.addColorStop(0, 'rgba(60,120,255,0.15)'); bg.addColorStop(0.15, 'rgba(60,120,255,0.45)'); bg.addColorStop(1, 'rgba(40,90,240,0.6)'); ctx.fillStyle = bg; ctx.fillRect(bz, y, x + w - bz, h);
    for (let i = 0; i < 18; i++) { const lx = bz + ((i * 37 + tg * 60) % (x + w - bz + 1)); line(ctx, [[lx, y], [lx, y + h]], 2, 'rgba(180,210,255,0.35)'); }
    ctx.restore();
    ctx.restore();
    // the gun (real HK416 art), bottom right, with a muzzle-ready sway
    if (scope < 0.5) { ctx.save(); ctx.translate(x + w * 0.8, y + h * 0.86 + Math.sin(tg * 3) * 4); ctx.rotate(-0.12); pimg(ctx, 'Item_Weapon_HK416_C', -w * 0.25, -w * 0.25, w * 0.5); ctx.restore(); }
    // scope: dark ring + red dot
    if (scope > 0) { ctx.save(); ctx.globalAlpha = scope; const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, h * 0.3, x + w * 0.5, y + h * 0.5, h * 0.48); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.95)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); el(ctx, x + w * 0.5, y + h * 0.5, 7, 7, '#FF2A2A', 0); glow(ctx, x + w * 0.5, y + h * 0.5, 24, 'rgba(255,40,40,1)', 0.8); ctx.restore(); }
    else { line(ctx, [[x + w / 2 - 18, y + h / 2], [x + w / 2 - 6, y + h / 2]], 3, '#FFFFFF'); line(ctx, [[x + w / 2 + 6, y + h / 2], [x + w / 2 + 18, y + h / 2]], 3, '#FFFFFF'); line(ctx, [[x + w / 2, y + h / 2 - 18], [x + w / 2, y + h / 2 - 6]], 3, '#FFFFFF'); }
    ctx.filter = 'none';
    // ---------- HUD ----------
    const u = h / 470; // HUD unit
    const P = pingInfo(t);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(x + 14 * u, y + 12 * u, 150 * u, 40 * u, 8 * u); ctx.fill(); ctx.restore();
    wifi(ctx, x + 38 * u, y + 46 * u, 26 * u, P.bars, P.col);
    txt(ctx, `${P.ms} ms`, x + 62 * u, y + 42 * u, { size: 24 * u, color: P.col });
    // alive / killed
    for (const [i, lab, val] of [[0, 'ALIVE', t < ev.dead ? '2' : '1'], [1, 'KILLED', '7']]) { const bx = x + w * 0.42 + i * 120 * u; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(bx, y + 12 * u, 110 * u, 34 * u); txt(ctx, val, bx + 12 * u, y + 40 * u, { size: 26 * u, color: '#FFFFFF' }); txt(ctx, lab, bx + 42 * u, y + 38 * u, { size: 16 * u, color: '#D9D9D9' }); }
    // minimap with the real Erangel map, safe zone + blue circle
    const mr = 70 * u, mx = x + w - mr - 18 * u, my = y + mr + 14 * u;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip(); if (PG.Erangel_Main_No_Text_Low_Res) ctx.drawImage(PG.Erangel_Main_No_Text_Low_Res, 300, 380, 160, 160, mx - mr, my - mr, mr * 2, mr * 2);
    ctx.beginPath(); ctx.arc(mx + 8 * u, my - 6 * u, mr * 0.32, 0, Math.PI * 2); ctx.lineWidth = 3 * u; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.beginPath(); ctx.arc(mx + 6 * u, my - 4 * u, mr * 0.5, 0, Math.PI * 2); ctx.strokeStyle = '#3C78FF'; ctx.stroke();
    poly(ctx, [[mx, my - 8 * u], [mx + 6 * u, my + 6 * u], [mx - 6 * u, my + 6 * u]], '#FFD23A', 2);
    ctx.restore(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.lineWidth = 4 * u; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
    // killfeed (headshot icon from the game)
    if (t >= ev.kill && t < ev.face) { const a = clamp((t - ev.kill) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 14 * u, y + 62 * u, 330 * u, 32 * u); txt(ctx, 'HAMOUDI_IQ', x + 22 * u, y + 86 * u, { size: 17 * u, color: '#FFD23A' }); pimg(ctx, 'Headshot', x + 160 * u, y + 64 * u, 38 * u); txt(ctx, 'ABU_7AYDER', x + 206 * u, y + 86 * u, { size: 17 * u, color: '#FFFFFF' }); ctx.restore(); }
    // left joystick, right fire / scope / jump buttons
    ctx.save(); ctx.globalAlpha = 0.55; el(ctx, x + 120 * u, y + h - 110 * u, 70 * u, 70 * u, 'rgba(255,255,255,0.12)', 3 * u); el(ctx, x + 130 * u, y + h - 115 * u, 30 * u, 30 * u, 'rgba(255,255,255,0.35)', 0);
    el(ctx, x + w - 120 * u, y + h - 140 * u, 56 * u, 56 * u, 'rgba(255,255,255,0.15)', 3 * u); el(ctx, x + w - 210 * u, y + h - 80 * u, 34 * u, 34 * u, 'rgba(255,255,255,0.12)', 3 * u); el(ctx, x + w - 60 * u, y + h * 0.42, 30 * u, 30 * u, 'rgba(255,255,255,0.12)', 3 * u); ctx.restore();
    pimg(ctx, 'Item_Weapon_HK416_C', x + w - 160 * u, y + h - 196 * u, 80 * u, 80 * u, 0.9);
    // health bar + weapon slots + gear + heals
    const hb = x + w * 0.3, hw = w * 0.4, hy = y + h - 30 * u;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(hb, hy, hw, 12 * u); ctx.fillStyle = t >= ev.dead ? '#C62828' : '#F4F4F4'; ctx.fillRect(hb, hy, t >= ev.dead ? 0 : hw * 0.82, 12 * u);
    [['Item_Weapon_HK416_C', '30/120'], ['Item_Weapon_Kar98k_C', '5/25']].forEach(([n, am], i) => { const sx = hb + i * (hw / 2 + 4 * u), sw = hw / 2 - 4 * u; ctx.fillStyle = i === 0 ? 'rgba(255,200,60,0.25)' : 'rgba(0,0,0,0.35)'; ctx.fillRect(sx, hy - 64 * u, sw, 56 * u); pimg(ctx, n, sx + 6 * u, hy - 88 * u, 100 * u, 100 * u); txt(ctx, am, sx + sw - 8 * u, hy - 20 * u, { size: 16 * u, align: 'right', color: '#FFFFFF' }); });
    ['Item_Head_G_01_Lv3_C', 'Item_Armor_C_01_Lv3_C', 'Item_Back_C_01_Lv3_C'].forEach((n, i) => pimg(ctx, n, hb - 150 * u + i * 46 * u, hy - 46 * u, 42 * u, 42 * u));
    ['Item_Heal_FirstAid_C', 'Item_Boost_EnergyDrink_C'].forEach((n, i) => pimg(ctx, n, hb + hw + 14 * u + i * 52 * u, hy - 48 * u, 46 * u, 46 * u));
    // lag stutter: horizontal tearing + chromatic split
    if (t >= ev.lag && t < ev.back) { const k = clamp((t - ev.lag) / (ev.freeze - ev.lag)); for (let i = 0; i < Math.floor(k * 10); i++) { const sy = y + hsh(i + Math.floor(t * 8)) * h, sh2 = 6 + 26 * hsh(i + 3), off = (hsh(i + 9) - 0.5) * 80 * k; ctx.fillStyle = 'rgba(255,0,90,0.28)'; ctx.fillRect(x + off, sy, w, sh2); ctx.fillStyle = 'rgba(0,230,255,0.22)'; ctx.fillRect(x - off, sy + 3, w, sh2); } }
    // reconnecting / no internet
    if (t >= ev.freeze && t < ev.back) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, w, h);
      if (t < ev.noNet) { const a0 = t * 8; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.42, 34 * u, a0, a0 + 4.2); ctx.lineWidth = 8 * u; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ar(ctx, 'جاري إعادة الاتصال…', x + w / 2, y + h * 0.66, { size: 38 * u, align: 'center', color: '#FFFFFF' }); }
      else { const q = ease.outBack(clamp((t - ev.noNet) / 0.18), 2.5); ctx.save(); ctx.translate(x + w / 2, y + h * 0.48); ctx.scale(q, q); wifi(ctx, 0, -20 * u, 70 * u, 0, '#FFF', true); ar(ctx, 'لا يوجد اتصال بالإنترنت', 0, 70 * u, { size: 44 * u, align: 'center', color: '#FF5A5A', stroke: '#200', strokeW: 6 * u }); ctx.restore(); }
    }
    // you died -> chicken dinner for the other guy
    if (dead > 0) {
      ctx.fillStyle = `rgba(0,0,0,${0.45 * dead})`; ctx.fillRect(x, y, w, h);
      if (t < ev.dinner) { const q = ease.outBack(clamp((t - ev.dead) / 0.2), 2); ctx.save(); ctx.translate(x + w / 2, y + h * 0.42); ctx.scale(q, q); ar(ctx, 'لقد قُتلت', 0, 0, { size: 64 * u, align: 'center', color: '#FFFFFF', stroke: '#000', strokeW: 8 * u }); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-190 * u, 30 * u, 380 * u, 44 * u); txt(ctx, 'ABU_ALI', -170 * u, 62 * u, { size: 20 * u, color: '#FF6B6B' }); pimg(ctx, 'Item_Weapon_Kar98k_C', -40 * u, 16 * u, 70 * u, 70 * u); pimg(ctx, 'Headshot', 34 * u, 34 * u, 40 * u); txt(ctx, 'HAMOUDI_IQ', 80 * u, 62 * u, { size: 20 * u, color: '#FFFFFF' }); ctx.restore(); }
      else { const q = ease.outBack(clamp((t - ev.dinner) / 0.25), 2.2); ctx.save(); ctx.translate(x + w / 2, y + h * 0.38); ctx.scale(q, q); ctx.shadowColor = 'rgba(255,200,40,0.95)'; ctx.shadowBlur = 40 * u; txt(ctx, 'WINNER WINNER', 0, 0, { size: 50 * u, align: 'center', color: '#FFD23A', stroke: '#000', strokeW: 8 * u }); txt(ctx, 'CHICKEN DINNER!', 0, 60 * u, { size: 50 * u, align: 'center', color: '#FFD23A', stroke: '#000', strokeW: 8 * u }); ctx.shadowBlur = 0; ar(ctx, 'الفائز: ABU_ALI', 0, 112 * u, { size: 30 * u, align: 'center', color: '#FFFFFF' }); ctx.restore(); txt(ctx, '#2', x + 80 * u, y + h - 60 * u, { size: 90 * u, color: '#FFFFFF', stroke: '#000', strokeW: 10 * u }); txt(ctx, '/100', x + 190 * u, y + h - 60 * u, { size: 36 * u, color: '#BBBBBB' }); }
    }
    ctx.restore();
  }
  function phoneFrame(ctx, cx, cy, w, h, rot, t, o) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    glow(ctx, 0, 0, w * 0.9, 'rgba(150,200,255,0.9)', 0.35);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    rr(ctx, -w / 2 - 26, -h / 2 - 22, w + 52, h + 44, 60, '#14151B', 8); ctx.shadowColor = 'transparent';
    pubgView(ctx, -w / 2, -h / 2, w, h, t, o);
    rr(ctx, -w / 2 - 14, -24, 12, 48, 6, '#0A0A0E', 0); // punch-hole side
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.08; ctx.fillStyle = '#FFFFFF'; pth(ctx, [[-w / 2, -h / 2], [-w / 2 + w * 0.35, -h / 2], [-w / 2 + w * 0.12, h / 2], [-w / 2, h / 2]]); ctx.fill(); ctx.restore();
    // thumbs on the joystick and the fire button
    for (const [sx, tx] of [[-1, -w / 2 + 110 * h / 470], [1, w / 2 - 110 * h / 470]]) { ctx.save(); ctx.translate(tx + sx * 40, h / 2 + 70); ctx.rotate(sx * 0.55); rr(ctx, -38, -120, 76, 170, 38, SKIN, 7); el(ctx, 0, -88, 25, 23, '#E0A878', 4); line(ctx, [[-20, -40], [20, -40]], 3, SKIN_D); ctx.restore(); }
    ctx.restore();
  }

  // ================= SHOTS =================
  function darkRoomBG(ctx, t, { lamp = 0.3, blur = 14, router = false } = {}) {
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const c = OFF.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    room(c, t, { timer: 0, hours: 23, day: 0, lamp, tv: false });
    if (router) {
      // the router on a shelf: internet LED blinks red
      rr(c, 740, 930, 320, 30, 6, '#8E5B35', 6);
      rr(c, 790, 860, 220, 70, 14, '#16161C', 6); line(c, [[820, 860], [800, 760]], 10, '#16161C'); line(c, [[980, 860], [1000, 760]], 10, '#16161C');
      el(c, 830, 900, 8, 8, '#4CE24C', 0); el(c, 870, 900, 8, 8, '#4CE24C', 0); const on = Math.floor(t * 4) % 2 === 0; el(c, 910, 900, 9, 9, on ? '#FF2E2E' : '#4A1010', 0); if (on) glow(c, 910, 900, 60, 'rgba(255,40,40,1)', 0.9);
    }
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.drawImage(OFF, 0, 0); ctx.restore();
  }
  function shotPhone(ctx, t, phase) {
    // the phone held landscape in front of us; push in toward the enemy
    LIGHT = { dir: 1, k: 0.25, rim: null };
    darkRoomBG(ctx, t, { lamp: 0.15, blur: 18 });
    grade(ctx, 'rgba(10,8,30,0.5)', 'source-over');
    let z = 1, scope = 0, dead = 0;
    if (phase === 1) z = 1.14 + 0.06 * (t / ev.face);
    if (phase === 2) { z = 1.08 + 0.32 * ease.inOutQuad(clamp((t - ev.aim) / 0.5)); scope = ease.inOutQuad(clamp((t - ev.aim - 0.1) / 0.3)) * (t < ev.freeze ? 1 : 0.7); }
    if (phase === 3) { z = 1.14 - 0.04 * clamp((t - ev.back) / 2); dead = clamp((t - ev.dead) / 0.2); }
    const sh = phase === 2 && t >= ev.freeze && t < ev.freeze + 0.25 ? (1 - (t - ev.freeze) / 0.25) * 18 : 0;
    ctx.save(); cam(ctx, z, 540, 780, Math.sin(t * 1.4) * 0.008, Math.sin(t * 80) * sh, Math.cos(t * 66) * sh);
    phoneFrame(ctx, 540, 780, 900, 423, -0.03, t, { scope, dead });
    ctx.restore();
    if (phase === 1) { // the stakes, spelled out
      const q = ease.outBack(clamp((t - 0.6) / 0.25), 2.4); ctx.save(); ctx.translate(540, 290); ctx.scale(q, q); ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 30; ar(ctx, 'الدائرة الأخيرة 🔥', 0, 0, { size: 96, align: 'center', color: '#FFD23A', stroke: INK, strokeW: 14 }); ctx.restore();
    }
    if (phase === 3) {
      // Hamoudi crying under the phone
      LIGHT = { dir: 1, k: 0.3, rim: 'rgba(255,90,90,0.6)' };
      const pop = ease.outBack(clamp((t - ev.dead - 0.1) / 0.3), 2);
      ctx.save(); ctx.translate(540, 2260); ctx.scale(pop, pop); hamBody(ctx, 0, 0, 1.25, { pose: 'phone', t, phoneGlow: 0.2 }); realHead(ctx, 'h_cry', 0, -575 * 1.25, 640, { t, tears: 1, rot: Math.sin(t * 22) * 0.025, tint: 'rgba(255,215,120,1)', tintA: t >= ev.dinner ? 0.35 : 0.1, rim: 'rgba(255,120,120,0.6)' }); ctx.restore();
    }
    vignette(ctx, 0.55);
  }
  function shotFocus(ctx, t) {
    // close-up: total focus, sweat, the phone light on his face, a slow push
    LIGHT = { dir: 1, k: 0.35, rim: 'rgba(130,190,255,0.7)' };
    const a = t - ev.face;
    darkRoomBG(ctx, t, { lamp: 0.2, blur: 16 });
    grade(ctx, 'rgba(10,10,40,0.45)', 'source-over');
    ctx.save(); cam(ctx, 1 + 0.06 * a, 540, 900, 0);
    hamBody(ctx, 540, 2150, 1.5, { pose: 'phone', t, phoneGlow: 0.8 });
    realHead(ctx, a > 1.25 ? 'h_happy' : 'h_neutral', 540, 2150 - 575 * 1.5, 760, { jaw: talking('hamoudi', t) * 0.7, tint: 'rgba(120,180,255,1)', tintA: 0.45, shade: 0.3, rim: 'rgba(120,180,255,0.8)', rot: Math.sin(t * 1.6) * 0.015 });
    // a bead of sweat rolling down
    const sp = (a * 0.6) % 1; ctx.save(); ctx.globalAlpha = 0.9; el(ctx, 690, 520 + sp * 260, 12, 16, 'rgba(190,230,255,0.9)', 3); ctx.restore();
    ctx.restore();
    glow(ctx, 540, 1350, 700, 'rgba(120,180,255,0.9)', 0.25);
    vignette(ctx, 0.65);
    // the heartbeat: a soft red pulse at the edges
    ctx.save(); ctx.globalAlpha = 0.18 * Math.max(0, Math.sin(t * Math.PI * 2.4)); ctx.fillStyle = '#FF2A2A'; ctx.fillRect(0, 0, W, 40); ctx.fillRect(0, H - 40, W, 40); ctx.restore();
  }
  function shotScream(ctx, t) {
    LIGHT = { dir: -1, k: 0.5, rim: 'rgba(255,80,80,0.6)' };
    const a = t - ev.scream, crying = t >= ev.cry, p = ease.outBack(clamp(a / 0.16), 2);
    darkRoomBG(ctx, t, { lamp: 0, blur: 8, router: true });
    grade(ctx, 'rgba(20,10,30,0.5)', 'source-over');
    glow(ctx, 910, 900, 260, 'rgba(255,40,40,1)', Math.floor(t * 4) % 2 === 0 ? 0.35 : 0.08);
    ctx.save(); cam(ctx, 1.02 + 0.1 * p + (crying ? 0.08 : 0), 500, 1000, (crying ? 0.05 : -0.05) * p, Math.sin(t * 50) * 10 * clamp(1 - a / 0.6), 0);
    hamBody(ctx, 470, 2080, 1.4, { pose: 'raise', t });
    realHead(ctx, crying ? 'h_cry' : 'h_shock', 470, 2080 - 575 * 1.4, 720, { t, tears: crying ? clamp((t - ev.cry) / 0.4) : 0, jaw: talking('hamoudi', t), tint: 'rgba(255,70,70,1)', tintA: Math.floor(t * 4) % 2 === 0 ? 0.3 : 0.12, shade: 0.35, rim: 'rgba(255,90,90,0.7)', rot: Math.sin(t * 24) * 0.03 });
    // the dead phone in his right hand, screen to the camera
    ctx.save(); const sh = Math.sin(t * 34) * 10 * 1.4; ctx.translate(470 + 190 * 1.4, 2080 + (-700 + sh / 1.4) * 1.4); ctx.rotate(0.1);
    rr(ctx, -95, -170, 190, 340, 28, '#14151B', 8); ctx.fillStyle = '#20232E'; ctx.fillRect(-80, -150, 160, 300);
    wifi(ctx, 0, -10, 50, 0, '#FFF', true); flat(() => ar(ctx, 'لا يوجد اتصال', 0, 70, { size: 26, align: 'center', color: '#FF6B6B' }));
    glow(ctx, 0, 0, 220, 'rgba(160,190,255,0.8)', 0.3);
    el(ctx, -95, 40, 30, 28, SKIN, 6); el(ctx, 95, 40, 30, 28, SKIN, 6);
    ctx.restore();
    ctx.restore();
    const q = ease.outBack(clamp(a / 0.22), 2.4); ctx.save(); ctx.translate(540, 300); ctx.rotate(-0.05); ctx.scale(q, q);
    flat(() => { rr(ctx, -430, -78, 860, 140, 26, '#B71C1C', 8); ctx.shadowColor = 'rgba(255,60,60,0.9)'; ctx.shadowBlur = 30; ar(ctx, '📵 قطعوا النت عالوزاري', 0, 22, { size: 82, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 10 }); });
    ctx.restore();
    vignette(ctx, 0.7);
  }
  function shotMama(ctx, t) {
    LIGHT = { dir: 1, k: 0.5, rim: 'rgba(255,200,120,0.6)' };
    const a = t - ev.mama;
    darkRoomBG(ctx, t, { lamp: 1, blur: 14 });
    glow(ctx, 540, 120, 900, 'rgba(255,200,120,0.9)', 0.35);
    ctx.save(); cam(ctx, 1.04 + 0.06 * clamp(a / 3), 540, 1500, 0.012 * Math.sin(t * 1.3));
    const talk = talking('mama', t), face = talk > 0 ? (Math.floor(t * 3.2) % 2 ? 'm_yell' : 'm_shout') : 'm_stern';
    mamaBody(ctx, 380, 2160, 1.5, { t });
    realHead(ctx, face, 380, 2160 - 590 * 1.5, 760, { jaw: talk * 0.6, tint: 'rgba(255,190,110,1)', tintA: 0.3, shade: 0.25, rim: 'rgba(255,200,120,0.6)' });
    ctx.restore();
    vignette(ctx, 0.55);
  }

  Studio.film({
    post: { vignette: 0, grain: 0.04, paper: 0 },
    fadeOut: 0.3,
    async init() {
      for (const n of Object.keys(HEADS)) IMG[n] = await Studio.loadImage(`assets/heads/${n}.png`);
      const names = ['Item_Weapon_HK416_C', 'Item_Weapon_Kar98k_C', 'Item_Weapon_AWM_C', 'Item_Weapon_Pan_C', 'Item_Head_G_01_Lv3_C', 'Item_Armor_C_01_Lv3_C', 'Item_Back_C_01_Lv3_C', 'Item_Heal_FirstAid_C', 'Item_Heal_MedKit_C', 'Item_Boost_EnergyDrink_C', 'Headshot', 'Death', 'CarePackage_Normal', 'Erangel', 'Erangel_Main_No_Text_Low_Res'];
      for (const n of names) { try { PG[n] = await Studio.loadImage(`assets/pubg/${n}.png`); } catch (e) { PG[n] = null; } }
    },
    draw(ctx, t) {
      if (t < ev.face) shotPhone(ctx, t, 1);
      else if (t < ev.aim) shotFocus(ctx, t);
      else if (t < ev.scream) shotPhone(ctx, t, 2);
      else if (t < ev.mama) shotScream(ctx, t);
      else if (t < ev.back) shotMama(ctx, t);
      else shotPhone(ctx, t, 3);
      for (const at of [ev.face, ev.aim, ev.scream, ev.mama]) whip(ctx, t, at);
      const f1 = t >= ev.back ? (t - ev.back < 0.034 ? 1.2 : clamp(1 - (t - ev.back) / 0.25)) : 0, f2 = t >= ev.dinner ? clamp(1 - (t - ev.dinner) / 0.2) * 0.7 : 0, f3 = t >= ev.freeze ? clamp(1 - (t - ev.freeze) / 0.12) * 0.6 : 0;
      if (f1 + f2 + f3 > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f1 + f2 + f3) * 0.9})`; ctx.fillRect(0, 0, W, H); }
      // end card
      const e = clamp((t - ev.end) / 0.25);
      if (e > 0) {
        ctx.save(); ctx.globalAlpha = e * 0.9; ctx.fillStyle = '#12100A'; ctx.fillRect(0, 0, W, H); ctx.restore();
        ctx.save(); ctx.globalAlpha = e; pimg(ctx, 'Item_Weapon_Pan_C', 390, 380, 300); ctx.translate(540, 860); const p = ease.outBack(e, 2); ctx.scale(p, p);
        ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 40; ar(ctx, 'حمودي وماما', 0, 0, { size: 150, align: 'center', color: '#FFD23A', stroke: INK, strokeW: 18 }); ctx.shadowBlur = 0;
        ar(ctx, 'ببجي • الجزء 3', 0, 150, { size: 90, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 12 });
        ctx.restore();
      }
      if (t < ev.end) subtitles(ctx, t);
    },
  });
})();
