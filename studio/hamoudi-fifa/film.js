// HAMOUDI & MAMA part 4: FIFA (EA SPORTS FC) + the winter heater. Cinematic 3D Hamoudi (AI, keyed), real FC 26 screenshots,
// lens flares, glints, bokeh, teal/orange grade, TV/lamp/heater lighting, camera moves. Helpers + realHead from parts 1-3.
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
  // ================= CINEMATIC LAYER: lens flares, bokeh, glints, grade =================
  function flare(ctx, x, y, s, col = '255,220,170', a = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    glow(ctx, x, y, 140 * s, `rgba(${col},1)`, 0.9);
    glow(ctx, x, y, 34 * s, 'rgba(255,255,255,1)', 1);
    // anamorphic streak
    const g = ctx.createLinearGradient(x - 700 * s, y, x + 700 * s, y); g.addColorStop(0, 'rgba(120,170,255,0)'); g.addColorStop(0.5, 'rgba(170,210,255,0.85)'); g.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 700 * s, y - 4 * s, 1400 * s, 8 * s);
    // ghosts toward the frame centre
    for (let k = 1; k <= 4; k++) { const gx = lerp(x, W / 2, k * 0.45), gy = lerp(y, H / 2, k * 0.45); ctx.globalAlpha = a * 0.18; ctx.beginPath(); ctx.arc(gx, gy, (20 + k * 18) * s, 0, Math.PI * 2); ctx.fillStyle = k % 2 ? `rgba(${col},1)` : 'rgba(140,200,255,1)'; ctx.fill(); }
    ctx.restore();
  }
  function glint(ctx, x, y, s, t, ph = 0) {
    const k = Math.max(0, Math.sin(t * 3 + ph)); if (k < 0.2) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.translate(x, y); ctx.rotate(t * 0.8 + ph);
    ctx.fillStyle = '#FFFFFF'; for (const r of [0, Math.PI / 2]) { ctx.save(); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-30 * s, 0); ctx.lineTo(0, 3 * s); ctx.lineTo(30 * s, 0); ctx.lineTo(0, -3 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
    glow(ctx, 0, 0, 14 * s, 'rgba(255,255,255,1)', 0.8); ctx.restore();
  }
  function bokeh(ctx, t, n, cols, seed = 1, a = 0.35) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = hsh(i + seed) * W, y = hsh(i * 3 + seed) * H * 0.8, r = 20 + 60 * hsh(i * 7 + seed); ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 0.8 + i)); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cols[i % cols.length]); g.addColorStop(0.7, cols[i % cols.length]); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function cine(ctx, t, { warm = 0.5, cool = 0.5, vig = 0.6 } = {}) {
    // teal shadows / warm highlights + vignette + a touch of grain-like noise lines
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.35;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, `rgba(0,140,170,${cool})`); g.addColorStop(1, `rgba(255,140,40,${warm})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    vignette(ctx, vig);
  }

  // ================= CHARACTERS =================
  let CC = null;
  // cinematic 3D Hamoudi (waist-up image): bottom edge at y, height h. Talking = a breath/scale pulse.
  function hamoudi3d(ctx, name, x, y, h, { talk = 0, rot = 0, tint = null, tintA = 0.35, rim = null, shade = 0, t = 0 } = {}) {
    const img = IMG[name]; if (!img) return;
    const w = h * img.width / img.height;
    if (!CC) { CC = document.createElement('canvas'); CC.width = 1100; CC.height = 1400; }
    const c = CC.getContext('2d'), cw = img.width, ch = img.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1100, 1400); c.globalCompositeOperation = 'source-over'; c.drawImage(img, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    if (shade > 0) { const g = c.createLinearGradient(0, 0, cw, 0); g.addColorStop(0, `rgba(0,0,0,${shade * 0.15})`); g.addColorStop(1, `rgba(0,0,15,${shade})`); c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    if (tint) { c.globalAlpha = tintA; const g = c.createLinearGradient(0, ch, 0, 0); g.addColorStop(0, tint); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'source-over';
    const sy = 1 + 0.018 * talk, sx = 1 - 0.006 * talk;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
    if (rim) { ctx.shadowColor = rim; ctx.shadowBlur = h * 0.05; }
    ctx.drawImage(CC, 0, 0, cw, ch, -w / 2, -h, w, h);
    ctx.restore();
  }
  function plugAndCable(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(60, 200, -120, 300, 40, 520); ctx.lineWidth = 16; ctx.strokeStyle = '#1A1A1E'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.stroke();
    rr(ctx, -34, -30, 68, 80, 14, '#F2F2EE', 6); line(ctx, [[-14, -30], [-14, -70]], 9, '#C9A24A'); line(ctx, [[14, -30], [14, -70]], 9, '#C9A24A');
    ctx.restore();
  }
  function mamaBody(ctx, x, y, s, { t = 0, plug = true, warmHands = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, -8, 210, 34, 0.5);
    ctx.beginPath(); ctx.moveTo(-80, -615); ctx.quadraticCurveTo(-160, -600, -162, -520); ctx.lineTo(-175, -30); ctx.lineTo(175, -30); ctx.lineTo(162, -520); ctx.quadraticCurveTo(160, -600, 80, -615); ctx.closePath(); stroke(ctx, '#1E1C26', 8, [-175, -615, 350, 585]);
    for (const fx of [-90, -30, 40, 110]) line(ctx, [[fx * 0.6, -520], [fx, -40]], 4, 'rgba(255,255,255,0.06)');
    line(ctx, [[0, -585], [0, -40]], 5, 'rgba(255,215,120,0.3)');
    const armL = (pts) => { line(ctx, pts, 46, INK); line(ctx, pts, 34, '#2A2834'); el(ctx, pts[2][0], pts[2][1], 26, 24, '#D9A777', 6); };
    if (warmHands) { armL([[-148, -560], [-120, -420], [-30, -400]]); armL([[148, -560], [120, -420], [30, -400]]); }
    else {
      armL([[-148, -560], [-215, -420], [-130, -340]]);
      const sw = Math.sin(t * 2.2) * 10;
      armL([[148, -560], [240, -500], [220, -640 + sw]]);
      if (plug) plugAndCable(ctx, 220, -660 + sw, 0.9, 0.25);
    }
    ctx.restore();
  }

  // ================= THE TV: real FC 26 screenshots + match UI =================
  function cover(ctx, img, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
    if (!img) return; const s = Math.max(w / img.width, h / img.height) * zoom, iw = img.width * s, ih = img.height * s;
    ctx.drawImage(img, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  }
  function scoreBug(ctx, x, y, u, t, { a = 'IRQ', b = 'KSA', sa = 1, sb = 1, clock = '90:00', ft = false } = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(8,10,22,0.85)'; ctx.beginPath(); ctx.roundRect(0, 0, 330 * u, 46 * u, 8 * u); ctx.fill();
    if (IMG.flag_iq) ctx.drawImage(IMG.flag_iq, 10 * u, 9 * u, 38 * u, 28 * u);
    txt(ctx, a, 56 * u, 33 * u, { size: 20 * u, color: '#FFFFFF' });
    ctx.fillStyle = '#E8E8E8'; ctx.fillRect(116 * u, 6 * u, 78 * u, 34 * u); txt(ctx, `${sa} - ${sb}`, 155 * u, 32 * u, { size: 22 * u, align: 'center', color: '#0A0A16' });
    txt(ctx, b, 202 * u, 33 * u, { size: 20 * u, color: '#FFFFFF' });
    if (IMG.flag_sa) ctx.drawImage(IMG.flag_sa, 260 * u, 9 * u, 38 * u, 28 * u);
    ctx.fillStyle = ft ? '#E53935' : '#18C964'; ctx.fillRect(306 * u, 0, 24 * u, 46 * u);
    txt(ctx, clock, 340 * u, 33 * u, { size: 20 * u, color: '#FFFFFF' });
    ctx.restore();
  }
  function tvGame(ctx, x, y, w, h, t, mode) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const u = w / 1000;
    if (mode === 'stadium') { cover(ctx, IMG.g_stadium, x, y, w, h, 1.05 + 0.04 * t, 0.5, 0.45); }
    else if (mode === 'tunnel') { cover(ctx, IMG.g_tunnel, x, y, w, h, 1.1, 0.5, 0.5); }
    else if (mode === 'penalty') {
      const k = clamp((t - ev.pen) / 1.4);
      cover(ctx, IMG.g_keeper, x, y, w, h, 1.15 + 0.25 * ease.inOutQuad(k), 0.22, 0.35);
      // aim reticle + power bar, like the game's penalty UI
      const ax = x + w * (0.3 + 0.03 * Math.sin(t * 5)), ay = y + h * (0.32 + 0.03 * Math.cos(t * 4));
      ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.arc(ax, ay, 26 * u, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ax - 40 * u, ay); ctx.lineTo(ax + 40 * u, ay); ctx.moveTo(ax, ay - 40 * u); ctx.lineTo(ax, ay + 40 * u); ctx.stroke(); ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + w * 0.3, y + h * 0.88, w * 0.4, 22 * u);
      const pw = clamp((t - ev.pen - 0.4) / 1.0); const g = ctx.createLinearGradient(x + w * 0.3, 0, x + w * 0.7, 0); g.addColorStop(0, '#2EE66B'); g.addColorStop(0.7, '#FFD23A'); g.addColorStop(1, '#FF3B3B'); ctx.fillStyle = g; ctx.fillRect(x + w * 0.3, y + h * 0.88, w * 0.4 * pw * 0.78, 22 * u);
      flat(() => ar(ctx, 'ركلة جزاء', x + w * 0.5, y + h * 0.84, { size: 34 * u, align: 'center', color: '#FFFFFF', stroke: '#000', strokeW: 5 * u }));
    }
    scoreBug(ctx, x + w * 0.1, y + 26 * u, u, t, { clock: mode === 'stadium' ? `${89 + Math.min(1, Math.floor(t / 1.2))}:${String(Math.floor((t * 23) % 60)).padStart(2, '0')}` : '90:00' });
    // screen: scanlines + glass glare
    ctx.fillStyle = 'rgba(0,0,0,0.07)'; for (let yy = y; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 1.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.07; ctx.fillStyle = '#FFFFFF'; pth(ctx, [[x, y], [x + w * 0.4, y], [x + w * 0.15, y + h], [x, y + h]]); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  function tvSet(ctx, cx, cy, w, t, mode, on = 1) {
    const h = w * 9 / 16;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 60; rr(ctx, cx - w / 2 - 16, cy - h / 2 - 16, w + 32, h + 32, 10, '#0B0B10', 6); ctx.restore();
    if (on > 0) { tvGame(ctx, cx - w / 2, cy - h / 2, w, h, t, mode); if (on < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - on})`; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); } }
    else { ctx.fillStyle = '#050507'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#FFFFFF'; pth(ctx, [[cx - w / 2, cy - h / 2], [cx, cy - h / 2], [cx - w * 0.3, cy + h / 2], [cx - w / 2, cy + h / 2]]); ctx.fill(); ctx.restore(); }
  }

  // ================= THE ROOM (night, cinematic, drawn then blurred for depth of field) =================
  function heater(ctx, x, y, s, lit, t) {
    // a round kerosene heater: perforated chimney, a glowing window, a kettle of tea on top
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -90, -40, 180, 40, 10, '#3B3F46', 5);
    rr(ctx, -70, -330, 140, 300, 20, '#5A6068', 6);
    const g = ctx.createLinearGradient(0, -310, 0, -60); g.addColorStop(0, lit > 0 ? `rgba(255,${120 + 60 * lit},40,${0.3 + 0.7 * lit})` : '#2A2C30'); g.addColorStop(1, lit > 0 ? `rgba(255,80,20,${0.4 + 0.6 * lit})` : '#1E2024');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-52, -300, 104, 230, 12); ctx.fill();
    for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-46 + c * 20, -292 + r * 25, 10, 12); }
    rr(ctx, -80, -360, 160, 34, 10, '#3B3F46', 5);
    // tea kettle (Iraqi chai on the heater)
    el(ctx, 0, -400, 62, 42, '#B8B9BE', 5); rr(ctx, -14, -452, 28, 16, 6, '#8E9096', 4); line(ctx, [[50, -405], [96, -440]], 10, '#8E9096');
    if (lit > 0) { for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.35 * lit; line(ctx, [[96 + Math.sin(ph * 6 + k) * 10, -440 - ph * 160], [100 + Math.sin(ph * 6 + k + 1) * 14, -470 - ph * 160]], 10, '#FFFFFF'); ctx.restore(); } }
    ctx.restore();
  }
  function nightRoom(c, t, { tvOn = 1, heaterLit = 0, lamp = 0.25 } = {}) {
    const wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#1B2230'); wg.addColorStop(1, '#2A2420'); c.fillStyle = wg; c.fillRect(0, 0, W, H);
    // wall panels, curtains, a framed photo, the clock
    c.fillStyle = 'rgba(255,255,255,0.03)'; for (let x = 0; x < W; x += 180) c.fillRect(x, 0, 6, 1350);
    c.fillStyle = '#4A2A2E'; c.fillRect(760, 120, 200, 1000); c.fillStyle = '#3A2024'; for (let k = 0; k < 6; k++) c.fillRect(770 + k * 32, 120, 10, 1000);
    rr(c, 120, 260, 220, 170, 6, '#6E5A3A', 8); c.fillStyle = '#3D4A56'; c.fillRect(138, 278, 184, 134);
    el(c, 560, 260, 60, 60, '#E9E2D0', 7);
    // floor, carpet
    c.fillStyle = '#2B1E18'; c.fillRect(0, 1350, W, H - 1350); c.fillStyle = '#5A1622'; pth(c, [[60, 1500], [1020, 1500], [1120, 1920], [-40, 1920]]); c.fill();
    // sofa silhouette
    rr(c, 160, 1020, 760, 420, 60, '#3B1A22', 0); rr(c, 120, 1180, 140, 280, 40, '#45202A', 0); rr(c, 820, 1180, 140, 280, 40, '#45202A', 0);
    heater(c, 920, 1560, 0.95, heaterLit, t);
    // lights: lamp + TV spill + heater glow
    if (lamp > 0) glow(c, 180, 900, 500, 'rgba(255,190,120,0.9)', lamp);
    if (tvOn > 0) glow(c, 540, 1900, 1300, 'rgba(90,150,255,0.9)', 0.45 * tvOn);
    if (heaterLit > 0) { glow(c, 920, 1400, 900 * (0.8 + 0.2 * heaterLit), `rgba(255,120,40,0.95)`, 0.75 * heaterLit * (0.92 + 0.08 * Math.sin(t * 13))); }
  }
  function roomBG(ctx, t, o, blur = 18, z = 1, cx = 540, cy = 960) {
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; }
    const c = OFF.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.save(); cam(c, z, cx, cy); nightRoom(c, t, o); c.restore();
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.drawImage(OFF, -30, -30, W + 60, H + 60); ctx.restore();
  }

  // ================= SHOTS =================
  function shotTV(ctx, t, mode) {
    // the TV fills the frame, slight handheld drift, stadium flare
    roomBG(ctx, t, { tvOn: 1, lamp: 0.2 }, 26, 1.2);
    ctx.save(); const a = mode === 'penalty' ? t - ev.pen : t; cam(ctx, 1.2 + 0.04 * a, 540, 860, Math.sin(t * 0.9) * 0.006, Math.sin(t * 1.7) * 4, Math.cos(t * 1.3) * 3);
    tvSet(ctx, 540, 860, 1020, t, mode, 1);
    ctx.restore();
    glow(ctx, 540, 860, 900, 'rgba(80,140,255,0.8)', 0.18);
    if (mode === 'stadium') { flare(ctx, 300 + t * 40, 560, 1, '200,220,255', 0.7); const q = ease.outBack(clamp((t - 0.5) / 0.3), 2.4); ctx.save(); ctx.translate(540, 300); ctx.scale(q, q); ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 30; ar(ctx, 'النهائي 🏆 الدقيقة 90', 0, 0, { size: 88, align: 'center', color: '#FFD23A', stroke: INK, strokeW: 14 }); ctx.restore(); }
    if (mode === 'penalty') { flare(ctx, 760, 520, 0.8, '255,230,200', 0.5); ctx.save(); ctx.globalAlpha = 0.25 * Math.max(0, Math.sin((t - ev.pen) * Math.PI * 2.6)); ctx.fillStyle = '#FF2A2A'; ctx.fillRect(0, 0, W, 50); ctx.fillRect(0, H - 50, W, 50); ctx.restore(); }
    cine(ctx, t, { warm: 0.3, cool: 0.6, vig: 0.6 });
  }
  function shotHamoudi(ctx, t) {
    // close-up, the TV as the key light (flickers with the game), a warm lamp rim from behind, slow dolly-in + angle change
    const a = t - ev.face, focus = t >= ev.focus;
    roomBG(ctx, t, { tvOn: 1, lamp: 0.5 }, 20, 1.3, 540, 1100);
    bokeh(ctx, t, 14, ['rgba(255,190,120,0.9)', 'rgba(120,170,255,0.9)'], 7, 0.25);
    const flick = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3);
    ctx.save(); cam(ctx, focus ? 1.12 + 0.05 * (t - ev.focus) : 1 + 0.04 * a, 540, 900, focus ? 0.035 : -0.02);
    LIGHT = { dir: 1, k: 0, rim: null };
    hamoudi3d(ctx, focus ? 'h3_focus' : 'h3_happy', 540, H + 60, 1720, { talk: talking('hamoudi', t), tint: 'rgba(110,170,255,1)', tintA: 0.32 * flick, shade: 0.25, rim: 'rgba(255,190,120,0.55)', rot: Math.sin(t * 1.4) * 0.012, t });
    ctx.restore();
    glow(ctx, 540, 1900, 900, 'rgba(110,170,255,0.9)', 0.22 * flick);
    glint(ctx, 420, 1480, 1.2, t, 0.3); glint(ctx, 700, 1470, 0.9, t, 2.1);
    cine(ctx, t, { warm: 0.5, cool: 0.5, vig: 0.65 });
  }
  function shotMama(ctx, t) {
    // low angle, warm lamp from the side, she is calm; the cable sways in her hand
    const a = t - ev.mama;
    roomBG(ctx, t, { tvOn: 1, lamp: 0.9 }, 16, 1.15, 540, 900);
    bokeh(ctx, t, 10, ['rgba(255,190,120,0.9)'], 3, 0.25);
    LIGHT = { dir: -1, k: 0.45, rim: 'rgba(255,200,130,0.6)' };
    ctx.save(); cam(ctx, 1.02 + 0.06 * clamp(a / 3), 540, 1500, 0.02 * Math.sin(t * 0.8));
    mamaBody(ctx, 470, 2200, 1.55, { t });
    const talk = talking('mama', t);
    realHead(ctx, talk > 0 ? (Math.floor(t * 2.6) % 2 ? 'm_glare' : 'm_stern') : 'm_stern', 470, 2200 - 590 * 1.55, 780, { jaw: talk * 0.55, tint: 'rgba(255,190,120,1)', tintA: 0.3, shade: 0.3, rim: 'rgba(255,200,130,0.55)' });
    ctx.restore();
    glint(ctx, 470 + 220 * 1.55 * 1.05, 2200 - 720 * 1.55, 1.3, t, 1);
    flare(ctx, 120, 760, 0.7, '255,200,140', 0.45);
    cine(ctx, t, { warm: 0.7, cool: 0.3, vig: 0.6 });
  }
  function shotSocket(ctx, t) {
    // extreme close-up: the plug leaves the wall socket in a shower of sparks
    const a = t - ev.socket, out = clamp((t - ev.unplug) / 0.12);
    const wg = ctx.createRadialGradient(380, 600, 50, 540, 900, 1300); wg.addColorStop(0, '#B9A487'); wg.addColorStop(0.5, '#6E5C48'); wg.addColorStop(1, '#1E1712'); ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 900; i++) ctx.fillRect(hsh(i) * W, hsh(i + 5) * H, 2 + 3 * hsh(i + 2), 2 + 3 * hsh(i + 3));
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 500; i++) ctx.fillRect(hsh(i + 77) * W, hsh(i + 99) * H, 2, 2);
    ctx.save(); cam(ctx, 1.1 + 0.15 * a, 540, 900, -0.05);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetX = 30; ctx.shadowOffsetY = 40; rr(ctx, 340, 640, 400, 520, 40, '#ECE8DE', 0); ctx.restore();
    { const sg = ctx.createLinearGradient(340, 640, 740, 1160); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, '#B9B3A6'); rr(ctx, 340, 640, 400, 520, 40, sg, 5); const ig = ctx.createLinearGradient(380, 690, 700, 1110); ig.addColorStop(0, '#F6F4EE'); ig.addColorStop(1, '#CFC9BC'); rr(ctx, 380, 690, 320, 420, 30, ig, 3); }
    el(ctx, 490, 900, 22, 34, '#2A2A2A', 0); el(ctx, 590, 900, 22, 34, '#2A2A2A', 0);
    const px = 540 + out * 30, py = 900 + out * 260;
    ctx.save(); ctx.translate(px, py); ctx.rotate(0.15 * out);
    ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(40, 300, -80, 500, 60, 900); ctx.lineWidth = 34; ctx.strokeStyle = '#1A1A1E'; ctx.stroke();
    { const pg = ctx.createLinearGradient(-110, -60, 110, 90); pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(1, '#BDB8AE'); rr(ctx, -110, -60, 220, 150, 24, pg, 6); }
    ctx.restore();
    // Mama's hand gripping the plug
    { const hg = ctx.createRadialGradient(px - 40, py + 20, 10, px, py + 60, 160); hg.addColorStop(0, '#E9BC8E'); hg.addColorStop(1, '#9A6A44'); el(ctx, px + 10, py + 60, 120, 80, hg, 5); for (let k = 0; k < 4; k++) { el(ctx, px - 70 + k * 46, py + 10, 26, 30, hg, 4); el(ctx, px - 74 + k * 46, py - 6, 10, 7, 'rgba(255,235,215,0.8)', 0); } }
    ctx.restore();
    if (t >= ev.unplug && t < ev.unplug + 0.5) {
      const s = t - ev.unplug; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const an = hsh(i) * Math.PI * 2, sp = 300 + 900 * hsh(i + 9), x0 = 540 + Math.cos(an) * sp * s, y0 = 900 + Math.sin(an) * sp * s + 900 * s * s; ctx.globalAlpha = 1 - s / 0.5; line(ctx, [[x0, y0], [x0 - Math.cos(an) * 30, y0 - Math.sin(an) * 30]], 5, i % 2 ? '#FFE27A' : '#FFFFFF'); }
      glow(ctx, 540, 900, 380, 'rgba(160,200,255,1)', 1 - s / 0.5); ctx.restore();
    }
    glow(ctx, 300, 500, 700, 'rgba(255,210,150,0.8)', 0.25);
    cine(ctx, t, { warm: 0.5, cool: 0.4, vig: 0.75 });
  }
  function shotScream(ctx, t) {
    // the TV is dead; the only light is the heater coming alive behind him: orange rim, cold blue fill
    const a = t - ev.scream, lit = clamp(a / 1.2), crying = t >= ev.cry;
    roomBG(ctx, t, { tvOn: 0, heaterLit: lit, lamp: 0 }, 14, 1.25, 700, 1300);
    grade(ctx, 'rgba(5,8,20,0.45)', 'source-over');
    const p = ease.outBack(clamp(a / 0.18), 2);
    ctx.save(); cam(ctx, 1.08 + 0.1 * p + (crying ? 0.1 : 0), 540, 900, (crying ? 0.04 : -0.05) * p, Math.sin(t * 46) * 12 * clamp(1 - a / 0.8), 0);
    hamoudi3d(ctx, crying ? 'h3_cry' : 'h3_scream', 520, H + 60, 1720, { talk: talking('hamoudi', t), tint: 'rgba(255,120,40,1)', tintA: 0.45 * lit, shade: 0.5, rim: `rgba(255,140,60,${0.4 + 0.5 * lit})`, rot: Math.sin(t * 22) * 0.02, t });
    ctx.restore();
    glow(ctx, 1000, 1200, 700, 'rgba(255,120,40,0.9)', 0.3 * lit);
    flare(ctx, 1000, 1180, 0.9 * lit + 0.1, '255,150,70', 0.6 * lit);
    cine(ctx, t, { warm: 0.6, cool: 0.6, vig: 0.75 });
  }
  function shotFinal(ctx, t) {
    // wide: dark TV, Mama warming her hands at the heater with tea, Hamoudi crying in the foreground; the score
    const a = t - ev.score;
    roomBG(ctx, t, { tvOn: 0, heaterLit: 1, lamp: 0.1 }, 6, 1.05, 540, 1100);
    LIGHT = { dir: -1, k: 0.4, rim: 'rgba(255,150,70,0.6)' };
    ctx.save(); cam(ctx, 1.02 + 0.03 * clamp(a / 2), 700, 1300);
    mamaBody(ctx, 700, 1740, 0.95, { t, plug: false, warmHands: true });
    realHead(ctx, 'm_stern', 700, 1740 - 590 * 0.95, 480, { tint: 'rgba(255,140,60,1)', tintA: 0.45, shade: 0.35, rim: 'rgba(255,150,70,0.6)' });
    ctx.restore();
    glow(ctx, 900, 1500, 500, 'rgba(255,130,50,0.9)', 0.4);
    hamoudi3d(ctx, 'h3_cry', 250, H + 200, 1150, { tint: 'rgba(255,120,40,1)', tintA: 0.3, shade: 0.6, rim: 'rgba(255,140,60,0.5)', rot: 0.05 + Math.sin(t * 20) * 0.015, t });
    // full-time scoreboard, EA-style: heater 1 - 0 Hamoudi
    const q = a < 0.1 ? lerp(1.6, 1, ease.inQuad(a / 0.1)) : 1;
    ctx.save(); ctx.translate(540, 330); ctx.scale(q, q); ctx.globalAlpha = clamp(a / 0.05);
    ctx.fillStyle = 'rgba(8,10,22,0.9)'; ctx.beginPath(); ctx.roundRect(-430, -70, 860, 140, 18); ctx.fill();
    ctx.fillStyle = '#E53935'; ctx.fillRect(-430, -70, 90, 140); txt(ctx, 'FT', -385, 20, { size: 46, align: 'center', color: '#FFFFFF' });
    flat(() => { ar(ctx, 'الصوبة 🔥', 180, 22, { size: 58, align: 'center', color: '#FFB15A' }); ar(ctx, 'حمودي', -200, 22, { size: 58, align: 'center', color: '#FFFFFF' }); });
    ctx.fillStyle = '#E8E8E8'; ctx.fillRect(-70, -48, 140, 96); txt(ctx, '0 - 1', 0, 20, { size: 54, align: 'center', color: '#0A0A16' });
    ctx.restore();
    cine(ctx, t, { warm: 0.7, cool: 0.4, vig: 0.65 });
    // end card
    const e = clamp((t - ev.end) / 0.3);
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = e * 0.9; ctx.fillStyle = '#0B0A10'; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.globalAlpha = e; cover(ctx, IMG.g_stadium, 140, 470, 800, 450, 1, 0.5, 0.5); ctx.strokeStyle = '#FFD23A'; ctx.lineWidth = 6; ctx.strokeRect(140, 470, 800, 450);
      ctx.translate(540, 1100); const pp = ease.outBack(e, 2); ctx.scale(pp, pp); ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 40;
      ar(ctx, 'حمودي وماما', 0, 0, { size: 150, align: 'center', color: '#FFD23A', stroke: INK, strokeW: 18 }); ctx.shadowBlur = 0;
      ar(ctx, 'فيفا • الجزء 4', 0, 150, { size: 90, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 12 });
      ctx.restore();
    }
  }
  function tvOff(ctx, t) {
    // CRT-style collapse right after the unplug, on top of the socket insert's last frames
    const k = (t - ev.unplug) / 0.07; if (k < 0 || k > 4.5) return;
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${Math.min(1, k)})`; ctx.fillRect(0, 0, W, H);
    if (k < 1) { const hh = lerp(80, 4, k), ww = lerp(W, 20, Math.max(0, k * 1.6 - 0.6)); ctx.fillStyle = '#EAF2FF'; ctx.fillRect(540 - ww / 2, 960 - hh / 2, ww, hh); }
    ctx.restore();
  }

  Studio.film({
    post: { vignette: 0, grain: 0.045, paper: 0 },
    fadeOut: 0.35,
    async init() {
      for (const n of ['h3_happy', 'h3_focus', 'h3_scream', 'h3_cry']) IMG[n] = await Studio.loadImage(`assets/chars/${n}.png`);
      for (const n of Object.keys(HEADS).filter((k) => k.startsWith('m_'))) IMG[n] = await Studio.loadImage(`assets/chars/${n}.png`);
      IMG.g_stadium = await Studio.loadImage('assets/game/FC26_Rev_Stadium_Clubs_16x9.jpg');
      IMG.g_keeper = await Studio.loadImage('assets/game/FC26_Rev_Neuer_Gameplay_16x9.jpg');
      IMG.g_tunnel = await Studio.loadImage('assets/game/fc26-screenshot-bop.jpg');
      IMG.flag_iq = await Studio.loadImage('assets/game/iq.svg');
      IMG.flag_sa = await Studio.loadImage('assets/game/sa.svg');
    },
    draw(ctx, t) {
      if (t < ev.face) shotTV(ctx, t, 'stadium');
      else if (t < ev.pen) shotHamoudi(ctx, t);
      else if (t < ev.mama) shotTV(ctx, t, 'penalty');
      else if (t < ev.socket) shotMama(ctx, t);
      else if (t < ev.scream) { shotSocket(ctx, t); tvOff(ctx, t); }
      else if (t < ev.score) shotScream(ctx, t);
      else shotFinal(ctx, t);
      for (const at of [ev.face, ev.pen, ev.mama, ev.socket]) whip(ctx, t, at);
      const f1 = t >= ev.unplug ? clamp(1 - (t - ev.unplug) / 0.1) : 0, f2 = t >= ev.score ? clamp(1 - (t - ev.score) / 0.18) * 0.8 : 0;
      if (f1 + f2 > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f1 + f2) * 0.95})`; ctx.fillRect(0, 0, W, H); }
      if (t < ev.end) subtitles(ctx, t);
    },
  });
})();
