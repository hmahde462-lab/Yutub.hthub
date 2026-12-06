// HAMOUDI & MAMA part 2: Minecraft + the Iraqi power cut. Realistic AI heads on cartoon bodies, real Minecraft textures,
// candle/moon/monitor lighting, camera work. Helpers + room come from the part-1 engine (hamoudi-clash).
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
  function realHead(ctx, name, x, y, h, { jaw = 0, rot = 0, tint = null, tintA = 0.35, rim = null, shade = 0 } = {}) {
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
    ctx.restore();
  }
  // Hamoudi's cartoon body (red tee, jeans) at local scale; arms 'desk' (hands forward) or 'up' (panic)
  function hamBody(ctx, x, y, s, { arms = 'desk', t = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, -6, 190, 34, 0.45);
    rr(ctx, -72, -310, 64, 280, 14, '#2D3E8F', 8); rr(ctx, 8, -310, 64, 280, 14, '#2D3E8F', 8);
    el(ctx, -42, -22, 58, 26, '#3AA0E8', 8); el(ctx, 42, -22, 58, 26, '#3AA0E8', 8);
    rr(ctx, -110, -600, 220, 310, 44, '#E5405A', 8);
    line(ctx, [[-60, -380], [-20, -360]], 4, 'rgba(90,10,30,0.45)'); line(ctx, [[70, -470], [40, -440]], 4, 'rgba(90,10,30,0.45)');
    rr(ctx, -110, -320, 220, 22, 6, '#2A2A33', 5);
    el(ctx, -126, -548, 38, 42, '#E5405A', 8); el(ctx, 126, -548, 38, 42, '#E5405A', 8);
    for (const sx of [-1, 1]) {
      const pts = arms === 'up' ? [[sx * 136, -530], [sx * 220, -660 + Math.sin(t * 30 + sx) * 14], [sx * 200, -800 + Math.sin(t * 30 + sx) * 18]] : [[sx * 136, -520], [sx * 110, -410], [sx * 60, -390]];
      line(ctx, pts, 38, INK); line(ctx, pts, 26, SKIN); el(ctx, pts[2][0], pts[2][1], 26, 24, SKIN, 6);
    }
    ctx.restore();
  }
  function mamaBody(ctx, x, y, s, { candle = true, t = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, -8, 200, 34, 0.45);
    poly(ctx, [[-100, -600], [100, -600], [160, -30], [-160, -30]], '#24222E', 8);
    for (const fx of [-70, -20, 40, 95]) line(ctx, [[fx * 0.6, -520], [fx, -40]], 4, 'rgba(255,255,255,0.08)');
    line(ctx, [[0, -570], [0, -40]], 4, 'rgba(255,215,120,0.35)');
    line(ctx, [[-90, -550], [-160, -430], [-100, -340]], 46, INK); line(ctx, [[-90, -550], [-160, -430], [-100, -340]], 34, '#2C2A38'); el(ctx, -100, -340, 24, 24, '#D9A777', 6);
    // the candle hand, held in front of her chest
    line(ctx, [[90, -550], [150, -420], [70, -380]], 46, INK); line(ctx, [[90, -550], [150, -420], [70, -380]], 34, '#2C2A38');
    if (candle) { rr(ctx, 40, -400, 70, 18, 8, '#C9B48A', 5); rr(ctx, 58, -520, 34, 125, 8, '#F4EBD8', 5); line(ctx, [[75, -520], [75, -536]], 4, INK); const fl = Math.sin(t * 23) * 3 + Math.sin(t * 37) * 2; ctx.beginPath(); ctx.moveTo(75, -536); ctx.quadraticCurveTo(58 + fl, -560, 75 + fl, -600); ctx.quadraticCurveTo(92 + fl, -560, 75, -536); ctx.fillStyle = '#FFD45A'; ctx.fill(); el(ctx, 75, -548, 6, 9, '#FFFFFF', 0); }
    el(ctx, 70, -390, 24, 24, '#D9A777', 6);
    ctx.restore();
  }

  // ================= MINECRAFT SCREEN (real textures, nearest-neighbour) =================
  const TEX = {};
  const tile = (ctx, img, x, y, s, a = 1) => { if (!img) return; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.drawImage(img, 0, 0, 16, 16, x, y, s, s); ctx.restore(); };
  function quadTex(ctx, img, pts, dark, n = 4) {
    // fill a perspective quad with a grid of n x n texture cells (bilinear corners), darkened by depth
    const [a, b, c, d] = pts, L = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p00 = L(L(a, b, i / n), L(d, c, i / n), j / n), p10 = L(L(a, b, (i + 1) / n), L(d, c, (i + 1) / n), j / n), p11 = L(L(a, b, (i + 1) / n), L(d, c, (i + 1) / n), (j + 1) / n), p01 = L(L(a, b, i / n), L(d, c, i / n), (j + 1) / n);
      const xs = [p00[0], p10[0], p11[0], p01[0]], ys = [p00[1], p10[1], p11[1], p01[1]];
      const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
      ctx.save(); pth(ctx, [p00, p10, p11, p01]); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, 0, 0, 16, 16, x0 - 1, y0 - 1, w + 2, h + 2); ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fill(); ctx.restore();
    }
  }
  function hud(ctx, x, y, w, h, sel = 0) {
    ctx.save(); ctx.imageSmoothingEnabled = false;
    const sc = Math.floor(w * 0.7 / 182), hw = 182 * sc, hx = x + (w - hw) / 2, hy = y + h - 22 * sc - 20;
    if (TEX.hotbar) ctx.drawImage(TEX.hotbar, hx, hy, hw, 22 * sc);
    const items = [TEX.diamond_pickaxe, TEX.cobblestone, TEX.oak_planks, TEX.torch, TEX.diamond];
    items.forEach((im, i) => { if (!im) return; const s = 16 * sc, ix = hx + 3 * sc + i * 20 * sc, iy = hy + 3 * sc; ctx.drawImage(im, 0, 0, 16, 16, ix, iy, s, s); });
    if (TEX.hotbar_selection) ctx.drawImage(TEX.hotbar_selection, hx - sc + sel * 20 * sc, hy - sc, 24 * sc, 23 * sc);
    for (let i = 0; i < 10; i++) { if (TEX.container) ctx.drawImage(TEX.container, hx + i * 8 * sc, hy - 11 * sc, 9 * sc, 9 * sc); if (TEX.full) ctx.drawImage(TEX.full, hx + i * 8 * sc, hy - 11 * sc, 9 * sc, 9 * sc); if (TEX.food_full) ctx.drawImage(TEX.food_full, hx + hw - (i + 1) * 8 * sc, hy - 11 * sc, 9 * sc, 9 * sc); }
    if (TEX.crosshair) ctx.drawImage(TEX.crosshair, x + w / 2 - 7.5 * sc, y + h / 2 - 7.5 * sc, 15 * sc, 15 * sc);
    ctx.restore();
  }
  function pickaxeHand(ctx, x, y, w, h, t, swinging) {
    // the player's arm + diamond pickaxe, bottom-right, swinging on each hit
    const hit = S.hits.filter((k) => k <= t).pop(), ph = hit !== undefined && swinging ? clamp((t - hit) / 0.2) : 1, sw = Math.sin(ph * Math.PI);
    ctx.save(); ctx.translate(x + w * 0.78, y + h * 0.95); ctx.rotate(-0.35 - sw * 0.6); ctx.translate(-sw * 40, -sw * 60);
    rr(ctx, -70, -60, 140, 420, 10, '#C69877', 0); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(10, -60, 60, 420);
    ctx.imageSmoothingEnabled = false; if (TEX.diamond_pickaxe) ctx.drawImage(TEX.diamond_pickaxe, -260, -400, 420, 420);
    ctx.restore();
  }
  function mcCave(ctx, x, y, w, h, t, { crack = -1, revealed = false, swinging = true } = {}) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#0B0B0E'; ctx.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h * 0.45, s1 = w * 0.36, s2 = w * 0.2;
    const R0 = [[x - 40, y - 40], [x + w + 40, y - 40], [x + w + 40, y + h + 40], [x - 40, y + h + 40]];
    const R1 = [[cx - s1, cy - s1], [cx + s1, cy - s1], [cx + s1, cy + s1], [cx - s1, cy + s1]];
    // walls: ceiling, floor, left, right (deepslate), a torch on the left wall
    quadTex(ctx, TEX.deepslate, [R0[0], R0[1], R1[1], R1[0]], 0.35, 5);
    quadTex(ctx, TEX.stone, [R1[3], R1[2], R0[2], R0[3]], 0.2, 5);
    quadTex(ctx, TEX.deepslate, [R0[0], R1[0], R1[3], R0[3]], 0.25, 5);
    quadTex(ctx, TEX.stone, [R1[1], R0[1], R0[2], R1[2]], 0.4, 5);
    // back wall 3x3, the centre block is the target
    const bs = (2 * s1) / 3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const bx = cx - s1 + i * bs, by = cy - s1 + j * bs, centre = i === 1 && j === 1;
      const im = centre ? (revealed ? TEX.deepslate_diamond_ore : TEX.stone) : (i + j) % 2 ? TEX.deepslate : TEX.stone;
      if (centre && crack >= 10) { ctx.fillStyle = '#050507'; ctx.fillRect(bx, by, bs, bs); continue; }
      tile(ctx, im, bx, by, bs); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(bx, by, bs, bs);
      if (centre) { ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 4; ctx.strokeRect(bx + 2, by + 2, bs - 4, bs - 4); if (crack >= 0 && TEX['destroy_stage_' + Math.min(9, Math.floor(crack))]) tile(ctx, TEX['destroy_stage_' + Math.min(9, Math.floor(crack))], bx, by, bs); }
    }
    // torch light (warm) + diamond glint
    const tx = x + w * 0.12, ty = y + h * 0.38; tile(ctx, TEX.torch, tx - 40, ty - 40, 80);
    glow(ctx, tx, ty - 10, w * 0.75, 'rgba(255,170,80,0.85)', 0.45 + 0.05 * Math.sin(t * 9));
    if (revealed) { glow(ctx, cx, cy, s1 * 0.8, 'rgba(90,240,255,0.9)', 0.3 + 0.15 * Math.sin(t * 6)); for (let k = 0; k < 6; k++) { const a = t * 2 + k; ctx.save(); ctx.translate(cx + Math.cos(a * 1.3) * s1 * 0.4, cy + Math.sin(a) * s1 * 0.4); ctx.rotate(a); flat(() => poly(ctx, [[0, -16], [4, -4], [16, 0], [4, 4], [0, 16], [-4, 4], [-16, 0], [-4, -4]], '#E8FFFF', 0)); ctx.restore(); } }
    // break particles from the last hit
    const hit = S.hits.filter((k) => k <= t).pop();
    if (hit !== undefined && t - hit < 0.4) for (let k = 0; k < 10; k++) { const a = t - hit, px = cx + (hsh(k + hit * 10) - 0.5) * s1 * 1.2 + (hsh(k * 3) - 0.5) * a * 600, py = cy + (hsh(k * 5 + hit) - 0.5) * s1 + a * a * 1800 - a * 300; ctx.save(); ctx.globalAlpha = 1 - a / 0.4; ctx.beginPath(); ctx.rect(px, py, 18, 18); ctx.clip(); tile(ctx, revealed ? TEX.deepslate_diamond_ore : TEX.stone, px - 30 * hsh(k), py - 30 * hsh(k + 1), 60); ctx.restore(); }
    // depth fog + vignette
    const fg = ctx.createRadialGradient(cx, cy, s1 * 0.6, cx, cy, w * 0.95); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0.65)'); ctx.fillStyle = fg; ctx.fillRect(x, y, w, h);
    pickaxeHand(ctx, x, y, w, h, t, swinging);
    hud(ctx, x, y, w, h, 0);
    ctx.restore();
  }
  function creeper(ctx, x, y, s, swell = 0, white = 0) {
    // built from the real creeper skin: head 8x8 at (8,8), body 8x12 at (20,20), legs 4x6 at (4,20)
    const im = TEX.creeper; if (!im) return;
    ctx.save(); ctx.translate(x, y); const k = s * (1 + swell * 0.25); ctx.scale(k, k); ctx.imageSmoothingEnabled = false;
    const u = 10; // pixels per skin pixel
    ctx.drawImage(im, 4, 20, 4, 6, -40, -60, 40, 60); ctx.drawImage(im, 4, 20, 4, 6, 0, -60, 40, 60);
    ctx.drawImage(im, 20, 20, 8, 12, -40, -180, 80, 120);
    ctx.drawImage(im, 8, 8, 8, 8, -40, -260, 80, 80);
    if (white > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${white})`; ctx.fillRect(-40, -260, 80, 260); }
    ctx.restore();
  }
  function mcSpawn(ctx, x, y, w, h, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h * 0.5); g.addColorStop(0, '#6FA8FF'); g.addColorStop(1, '#B8D8FF'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    rr(ctx, x + w * 0.7, y + h * 0.1, 120, 120, 0, '#FFF6B0', 0); // the square sun
    for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x + ((k * 330 + t * 30) % (w + 300)) - 200, y + h * (0.08 + 0.06 * k), 220, 40); }
    // the ground: grass blocks in perspective rows
    const hz = y + h * 0.5;
    for (let r = 0; r < 9; r++) { const yy = hz + r * r * 14 + r * 20, s = 30 + r * 26; for (let c = -12; c < 14; c++) { const xx = x + w / 2 + c * s - s / 2; if (r === 0) { tile(ctx, TEX.grass_block_side, xx, yy - s, s); } else { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(TEX.grass_block_top, 0, 0, 16, 16, xx, yy - s * 0.4, s, s * 0.7); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#79C05A'; ctx.fillRect(xx, yy - s * 0.4, s, s * 0.7); ctx.restore(); } } }
    // an oak tree on the left
    for (let k = 0; k < 4; k++) tile(ctx, TEX.oak_log, x + 120, hz - 90 - k * 90, 90);
    for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(TEX.oak_leaves, 0, 0, 16, 16, x + 120 + i * 90, hz - 450 - j * 90, 90, 90); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#4E9A3A'; ctx.fillRect(x + 120 + i * 90, hz - 450 - j * 90, 90, 90); ctx.restore(); }
    // the creeper walks in and hisses
    const a = t - ev.spawn, walk = ease.outCubic(clamp(a / 0.8)), hs = clamp((t - ev.hiss) / (ev.boom - ev.hiss));
    const white = t >= ev.hiss ? (Math.floor((t - ev.hiss) * (6 + hs * 14)) % 2 ? 0.4 : 0) : 0;
    if (t < ev.boom) creeper(ctx, lerp(x + w + 200, x + w * 0.58, walk), y + h * 0.86 + Math.abs(Math.sin(a * 9)) * (walk < 1 ? 10 : 0), 2.6 + 1.4 * hs, hs * (0.5 + 0.5 * Math.sin(t * 40)), white);
    hud(ctx, x, y, w, h, 0);
    ctx.restore();
  }
  function explosion(ctx, cx, cy, t) {
    const a = t - ev.boom; if (a < 0 || a > 0.9) return;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (let k = 0; k < 9; k++) { const fr = Math.min(15, Math.floor((a / 0.9) * 16 + hsh(k) * 3)), im = TEX['explosion_' + fr]; if (!im) continue; const ang = hsh(k + 4) * Math.PI * 2, r = 80 + 340 * hsh(k + 9) * (0.4 + a), s = 260 + 220 * hsh(k + 2); ctx.drawImage(im, cx + Math.cos(ang) * r - s / 2, cy + Math.sin(ang) * r - s / 2, s, s); }
    ctx.restore();
  }

  // ================= SHOTS =================
  function shotMine(ctx, t, phase) {
    const crack = phase === 1 ? -1 : clamp((t - ev.mine) / (ev.cut - ev.mine)) * 9.9;
    const revealed = t >= ev.reveal, shake = S.hits.some((k) => t >= k && t - k < 0.06) ? 6 : 0;
    ctx.save(); ctx.translate((hsh(Math.floor(t * 60)) - 0.5) * shake, (hsh(Math.floor(t * 60) + 1) - 0.5) * shake);
    const z = phase === 1 ? 1 + 0.03 * t : 1.05 + 0.12 * ease.inQuad(clamp((t - ev.mine) / (ev.cut - ev.mine)));
    cam(ctx, z, 540, 860);
    mcCave(ctx, -20, 0, W + 40, H, t, { crack: phase === 1 ? (t < ev.reveal ? t / ev.reveal * 9.9 : -1) : crack, revealed });
    ctx.restore();
    if (phase === 1 && t >= ev.reveal && t < ev.reveal + 0.5) { const q = ease.outBack(clamp((t - ev.reveal) / 0.2), 2.5); ctx.save(); ctx.translate(540, 380); ctx.scale(q, q); ctx.shadowColor = 'rgba(80,240,255,0.9)'; ctx.shadowBlur = 40; ar(ctx, 'ألماس!', 0, 0, { size: 150, align: 'center', color: '#7FF6FF', stroke: INK, strokeW: 18 }); ctx.restore(); }
    // screen-door scanlines: it is a monitor
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; for (let yy = 0; yy < H; yy += 6) ctx.fillRect(0, yy, W, 2);
  }
  function deskRoom(ctx, t, { dark = 0, blur = true } = {}) {
    // the room behind him: orange wall, LED strip, shelf, poster; blurred like a shallow depth of field
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const c = OFF.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    room(c, t, { timer: 0, hours: 22, day: dark > 0 ? 0 : 0.15, lamp: dark > 0 ? 0 : 0.6, tv: false });
    c.save(); c.globalCompositeOperation = 'lighter'; const led = c.createLinearGradient(0, 0, W, 0); led.addColorStop(0, 'rgba(160,60,255,0.9)'); led.addColorStop(0.5, 'rgba(40,160,255,0.9)'); led.addColorStop(1, 'rgba(255,60,160,0.9)'); c.fillStyle = led; c.fillRect(0, 230, W, 14); c.globalAlpha = 0.25; c.fillRect(0, 160, W, 160); c.restore();
    ctx.save(); if (blur) ctx.filter = 'blur(14px)'; ctx.drawImage(OFF, 0, 0); ctx.restore();
    if (dark > 0) grade(ctx, `rgba(10,14,40,${dark})`, 'source-over');
  }
  function desk(ctx, t, glowCol, glowA) {
    // desk edge + RGB keyboard + mouse in the foreground, lit by the monitor (the camera is the monitor)
    rr(ctx, -40, 1560, W + 80, 420, 0, '#3A2B24', 8);
    rr(ctx, 160, 1600, 620, 120, 16, '#1C1C22', 6);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) { const hue = (k * 30 + t * 120) % 360; ctx.fillStyle = `hsla(${hue},90%,60%,${glowA > 0 ? 0.9 : 0.15})`; ctx.fillRect(180 + k * 49, 1615 + r * 34, 40, 26); }
    rr(ctx, 840, 1620, 90, 130, 44, '#1C1C22', 6); ctx.fillStyle = `rgba(255,60,90,${glowA > 0 ? 0.9 : 0.1})`; ctx.fillRect(878, 1640, 14, 30);
    if (glowA > 0) glow(ctx, 540, 1900, 1100, glowCol, glowA);
  }
  function shotHappy(ctx, t) {
    LIGHT = { dir: 1, k: 0.28, rim: 'rgba(90,220,255,0.55)' };
    const a = t - ev.face, z = 1 + 0.05 * a;
    deskRoom(ctx, t);
    ctx.save(); cam(ctx, z, 540, 1000, Math.sin(t * 2) * 0.01);
    const bounce = Math.abs(Math.sin(a * 8)) * 16;
    hamBody(ctx, 540, 2050 - bounce, 1.45, { arms: 'desk', t });
    realHead(ctx, 'h_happy', 540, 2050 - bounce - 560 * 1.45, 680, { jaw: talking('hamoudi', t), tint: 'rgba(80,230,255,1)', tintA: 0.3, rim: 'rgba(80,220,255,0.7)', rot: Math.sin(a * 6) * 0.04 });
    desk(ctx, t, 'rgba(80,220,255,0.9)', 0.45);
    ctx.restore();
    vignette(ctx, 0.5);
  }
  function shotBlack(ctx, t) {
    // CRT-style switch-off: the picture collapses to a line, then a dot, then black
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const a = (t - ev.cut) / 0.12;
    if (a < 1) { const hh = lerp(H, 6, clamp(a * 2)), ww = a < 0.5 ? W : lerp(W, 10, (a - 0.5) * 2); ctx.fillStyle = '#E8F4FF'; ctx.fillRect(540 - ww / 2, 960 - hh / 2, ww, hh); }
    else if (a < 1.6) { glow(ctx, 540, 960, 40, 'rgba(255,255,255,1)', 1 - (a - 1) / 0.6); }
  }
  function shotScream(ctx, t) {
    LIGHT = { dir: -1, k: 0.55, rim: 'rgba(120,170,255,0.8)' };
    const a = t - ev.scream, second = t >= 6.55, p = ease.outBack(clamp(a / 0.16), 2);
    ctx.fillStyle = '#06080F'; ctx.fillRect(0, 0, W, H);
    // moonlight through the window: a cold beam
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18; ctx.fillStyle = '#7FA6FF'; pth(ctx, [[760, 0], [1080, 0], [700, 1920], [160, 1920]]); ctx.fill(); ctx.restore();
    rr(ctx, 800, 120, 260, 360, 6, '#0C1430', 10); el(ctx, 940, 240, 40, 40, '#E8EEFF', 0); glow(ctx, 940, 240, 300, 'rgba(160,190,255,0.8)', 0.4);
    ctx.save(); cam(ctx, 1 + 0.12 * p + (second ? 0.1 : 0), 540, 900, (second ? 0.06 : -0.05) * p, Math.sin(t * 50) * 10 * clamp(1 - a / 0.6), 0);
    hamBody(ctx, 540, 2050, 1.45, { arms: 'up', t });
    realHead(ctx, second ? 'h_cry' : 'h_shock', 540, 2050 - 560 * 1.45, 700, { jaw: talking('hamoudi', t), tint: 'rgba(110,150,255,1)', tintA: 0.45, shade: 0.35, rim: 'rgba(140,180,255,0.9)', rot: Math.sin(t * 24) * 0.03 });
    desk(ctx, t, null, 0);
    ctx.restore();
    // title punch: "the grid went out"
    const q = ease.outBack(clamp(a / 0.2), 2.4); ctx.save(); ctx.translate(540, 330); ctx.rotate(-0.06); ctx.scale(q, q);
    flat(() => { ctx.shadowColor = 'rgba(255,220,60,0.9)'; ctx.shadowBlur = 40; ar(ctx, '⚡ الوطنية طفت ⚡', 0, 0, { size: 104, align: 'center', color: '#FFE45A', stroke: INK, strokeW: 16 }); });
    ctx.restore();
    if (second) { const q2 = ease.outBack(clamp((t - 6.55) / 0.18), 2.4); ctx.save(); ctx.translate(540, 500); ctx.rotate(0.05); ctx.scale(q2, q2); flat(() => { rr(ctx, -260, -70, 520, 120, 20, '#C62828', 8); ar(ctx, 'ما حافظت!', 0, 30, { size: 80, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 10 }); }); ctx.restore(); }
    vignette(ctx, 0.7);
  }
  function shotCandle(ctx, t) {
    LIGHT = { dir: 1, k: 0.6, rim: 'rgba(255,170,80,0.8)' };
    const a = t - ev.mama, fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
    ctx.fillStyle = '#0A0605'; ctx.fillRect(0, 0, W, H);
    // the hallway door frame behind her, barely visible
    rr(ctx, 160, 200, 760, 1800, 0, '#1A110C', 14);
    ctx.save(); cam(ctx, 1.06 + 0.06 * clamp(a / 2.8), 540, 1300, 0.015 * Math.sin(t * 1.5));
    const talk = talking('mama', t), face = talk > 0 ? (Math.floor(t * 3) % 2 ? 'm_yell' : 'm_shout') : 'm_glare';
    mamaBody(ctx, 540, 2150, 1.55, { candle: true, t });
    realHead(ctx, face, 540, 2150 - 575 * 1.55, 760, { jaw: talk * 0.6, tint: 'rgba(255,160,60,1)', tintA: 0.55 * fl, shade: 0.4, rim: 'rgba(255,150,60,0.6)' });
    // the candle's light: warm, flickering, from below
    glow(ctx, 540 + 75 * 1.55, 2150 - 560 * 1.55, 900 * fl, 'rgba(255,150,50,0.9)', 0.5 * fl);
    glow(ctx, 540 + 75 * 1.55, 2150 - 570 * 1.55, 80, 'rgba(255,240,180,1)', 0.9);
    ctx.restore();
    vignette(ctx, 0.8);
  }
  function shotSpawn(ctx, t) {
    const sh = t >= ev.boom && t < ev.boom + 0.5 ? (1 - (t - ev.boom) / 0.5) * 40 : 0;
    ctx.save(); ctx.translate(Math.sin(t * 90) * sh, Math.cos(t * 70) * sh);
    mcSpawn(ctx, -20, 0, W + 40, H, t);
    explosion(ctx, 600, 1300, t);
    ctx.restore();
    // "loading..." toast when the game comes back
    if (t < ev.spawn + 0.6) { const q = clamp((t - ev.spawn) / 0.15); ctx.save(); ctx.globalAlpha = q * clamp((ev.spawn + 0.6 - t) / 0.2); flat(() => { rr(ctx, 190, 260, 700, 110, 14, 'rgba(0,0,0,0.7)', 0); ar(ctx, 'تم تحميل العالم… من البداية', 540, 332, { size: 52, align: 'center', color: '#FFFFFF' }); }); ctx.restore(); }
    if (t >= ev.hiss && t < ev.boom) { ctx.save(); ctx.globalAlpha = 0.9; txt(ctx, 'sss...', 760, 900 - (t - ev.hiss) * 60, { size: 70 + (t - ev.hiss) * 30, align: 'center', color: '#3BD13B', stroke: INK, strokeW: 10 }); ctx.restore(); }
  }
  function shotDied(ctx, t) {
    // the Minecraft death screen over the spawn, Hamoudi crying in the corner
    mcSpawn(ctx, -20, 0, W + 40, H, ev.boom + 0.01);
    ctx.fillStyle = 'rgba(140,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    const q = ease.outBack(clamp((t - ev.died) / 0.25), 2);
    ctx.save(); ctx.translate(540, 520); ctx.scale(q, q); ar(ctx, 'متت!', 0, 0, { size: 170, align: 'center', color: '#FFFFFF', stroke: '#3A0000', strokeW: 14 }); txt(ctx, 'SCORE: 0', 0, 110, { size: 54, align: 'center', color: '#FFE45A' }); ctx.restore();
    if (TEX.button) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(TEX.button, 240, 720, 600, 80); ctx.restore(); flat(() => ar(ctx, 'إعادة الظهور', 540, 775, { size: 46, align: 'center', color: '#FFFFFF', stroke: '#3A3A3A', strokeW: 6 })); }
    LIGHT = { dir: 1, k: 0.3, rim: null };
    const pop = ease.outBack(clamp((t - ev.died - 0.1) / 0.3), 2);
    ctx.save(); ctx.translate(540, 2120); ctx.scale(pop, pop); hamBody(ctx, 0, 0, 1.0, { arms: 'desk', t }); realHead(ctx, 'h_cry', 0, -560 * 1.0, 500, { rot: Math.sin(t * 20) * 0.03, rim: 'rgba(255,80,80,0.7)' }); ctx.restore();
    // end card
    const e = clamp((t - ev.end) / 0.25);
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = e * 0.88; ctx.fillStyle = '#0E120A'; ctx.fillRect(0, 0, W, H); ctx.restore();
      for (let i = -1; i <= 1; i++) tile(ctx, TEX.grass_block_side, 540 + i * 120 - 60, 560, 120, e);
      ctx.save(); ctx.globalAlpha = e; ctx.translate(540, 860); const p = ease.outBack(e, 2); ctx.scale(p, p);
      ctx.shadowColor = 'rgba(120,255,120,0.9)'; ctx.shadowBlur = 40; ar(ctx, 'حمودي وماما', 0, 0, { size: 150, align: 'center', color: '#7CFC6A', stroke: INK, strokeW: 18 }); ctx.shadowBlur = 0;
      ar(ctx, 'ماينكرافت • الجزء 2', 0, 150, { size: 86, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 12 });
      ctx.restore();
    }
  }

  Studio.film({
    post: { vignette: 0, grain: 0.04, paper: 0 },
    fadeOut: 0.3,
    async init() {
      for (const n of Object.keys(HEADS)) IMG[n] = await Studio.loadImage(`assets/heads/${n}.png`);
      const names = ['diamond_ore', 'deepslate_diamond_ore', 'stone', 'deepslate', 'torch', 'cobblestone', 'oak_planks', 'diamond_pickaxe', 'diamond', 'creeper', 'hotbar', 'hotbar_selection', 'full', 'container', 'food_full', 'crosshair', 'grass_block_side', 'grass_block_top', 'oak_log', 'oak_leaves', 'button'];
      for (let i = 0; i < 10; i++) names.push('destroy_stage_' + i);
      for (let i = 0; i < 16; i++) names.push('explosion_' + i);
      for (const n of names) { try { TEX[n] = await Studio.loadImage(`assets/mc/${n}.png`); } catch (e) { TEX[n] = null; } }
    },
    draw(ctx, t) {
      if (t < ev.face) shotMine(ctx, t, 1);
      else if (t < ev.mine) shotHappy(ctx, t);
      else if (t < ev.cut) shotMine(ctx, t, 2);
      else if (t < ev.scream) shotBlack(ctx, t);
      else if (t < ev.mama) shotScream(ctx, t);
      else if (t < ev.power) shotCandle(ctx, t);
      else if (t < ev.died) shotSpawn(ctx, t);
      else shotDied(ctx, t);
      for (const at of [ev.face, ev.mine, ev.mama]) whip(ctx, t, at);
      // flashes: power back, explosion
      const f1 = t >= ev.power ? clamp(1 - (t - ev.power) / 0.25) : 0, f2 = t >= ev.boom ? clamp(1 - (t - ev.boom) / 0.3) : 0;
      if (f1 + f2 > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f1 + f2) * 0.95})`; ctx.fillRect(0, 0, W, H); }
      if (t < ev.end) subtitles(ctx, t);
    },
  });
})();
