// HAMOUDI & MAMA: the Clash Royale chest. Old look (flat colours, thick dark outline, orange living room)
// upgraded with lighting: cel shading from a per-shot key light, soft cast shadows, bloom/glow, light beams,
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

  // ================= CHARACTERS =================
  function hamoudi(ctx, o) {
    const { x, y, s = 1, mood = 'normal', mouth = 0, beard = 0.12, tear = 0, sweat = 0, look = 0, t = 0, bob = 0, squash = 0, blink = 0, phone = true, tilt = 0 } = o;
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(tilt); ctx.scale(s * (1 + squash * 0.18), s * (1 - squash * 0.3));
    softShadow(ctx, 0, -6, 190, 34, 0.45);
    // legs (jeans with seams) + slippers
    rr(ctx, -72, -310, 64, 280, 14, '#2D3E8F', 8); rr(ctx, 8, -310, 64, 280, 14, '#2D3E8F', 8);
    line(ctx, [[-40, -290], [-40, -50]], 3, 'rgba(255,255,255,0.25)'); line(ctx, [[40, -290], [40, -50]], 3, 'rgba(255,255,255,0.25)');
    el(ctx, -42, -22, 58, 26, '#3AA0E8', 8); el(ctx, 42, -22, 58, 26, '#3AA0E8', 8);
    line(ctx, [[-70, -30], [-14, -30]], 10, '#1E6FB0'); line(ctx, [[14, -30], [70, -30]], 10, '#1E6FB0');
    // torso: red tee, collar, folds
    rr(ctx, -100, -590, 200, 300, 40, '#E5405A', 8);
    poly(ctx, [[-42, -590], [42, -590], [0, -540]], SKIN, 6);
    line(ctx, [[-60, -380], [-20, -360]], 4, 'rgba(90,10,30,0.45)'); line(ctx, [[70, -470], [40, -440]], 4, 'rgba(90,10,30,0.45)');
    rr(ctx, -100, -320, 200, 22, 6, '#2A2A33', 5); // belt
    // arms: sleeves, forearms, hands with knuckles
    el(ctx, -118, -540, 36, 40, '#E5405A', 8); el(ctx, 118, -540, 36, 40, '#E5405A', 8);
    line(ctx, [[-148, -514], [-90, -514]], 4, 'rgba(90,10,30,0.5)'); line(ctx, [[90, -514], [148, -514]], 4, 'rgba(90,10,30,0.5)');
    for (const sx of [-1, 1]) { line(ctx, [[sx * 128, -515], [sx * 95, -410], [sx * 45, -400]], 36, INK); line(ctx, [[sx * 128, -515], [sx * 95, -410], [sx * 45, -400]], 24, SKIN); }
    if (phone) {
      rr(ctx, -66, -444, 132, 80, 16, '#1E1E26', 7);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,170,255,0.55)'; ctx.fillRect(-54, -434, 108, 60); ctx.restore();
    }
    for (const sx of [-1, 1]) { el(ctx, sx * 52, -402, 22, 20, SKIN, 6); line(ctx, [[sx * 44, -414], [sx * 60, -410]], 3, SKIN_D); }
    // head: ears, hair (spikes + highlights), face
    for (const sx of [-1, 1]) { el(ctx, sx * 118, -700, 24, 36, SKIN, 7); ctx.beginPath(); ctx.arc(sx * 118, -700, 12, sx > 0 ? -1.4 : 1.7, sx > 0 ? 1.4 : 4.5); ctx.lineWidth = 4; ctx.strokeStyle = SKIN_D; ctx.stroke(); }
    const sp = [[-120, -780, -175, -905], [-80, -820, -108, -965], [-35, -840, -35, -992], [15, -845, 42, -990], [60, -830, 110, -955], [105, -790, 165, -895]];
    for (const [ax, ay, bx, by] of sp) poly(ctx, [[ax - 26, ay + 30], [bx + Math.sin(t * 2 + ax) * 3, by], [ax + 26, ay + 30]], '#1E1410', 7);
    el(ctx, 0, -745, 130, 118, '#1E1410', 7);
    for (const [ax, ay, bx, by] of sp.slice(0, 6)) line(ctx, [[ax - 4, ay], [lerp(ax, bx, 0.7) - 4, lerp(ay, by, 0.7)]], 5, 'rgba(160,110,80,0.55)');
    el(ctx, 0, -700, 114, 128, SKIN, 8);
    glow(ctx, -58, -665, 34, 'rgba(255,120,120,0.5)', 0.6, 'source-over'); glow(ctx, 58, -665, 34, 'rgba(255,120,120,0.5)', 0.6, 'source-over');
    // beard (grows) with strands + mustache
    const by = lerp(-585, -380, clamp(beard));
    ctx.beginPath(); ctx.moveTo(-112, -730); ctx.quadraticCurveTo(-120, -640, -72, -640); ctx.quadraticCurveTo(0, -604, 72, -640); ctx.quadraticCurveTo(120, -640, 112, -730);
    ctx.quadraticCurveTo(112, by - 60, 0, by); ctx.quadraticCurveTo(-112, by - 60, -112, -730); ctx.closePath(); stroke(ctx, '#171010', 7, [-120, -730, 240, by + 730]);
    for (let i = 0; i < 9; i++) { const bx = -80 + i * 20, l = (by + 650) * (0.55 + 0.3 * hsh(i)); line(ctx, [[bx, -620], [bx + (i - 4) * 3, -620 + l]], 3, 'rgba(120,90,70,0.5)'); }
    ctx.beginPath(); ctx.moveTo(-60, -662); ctx.quadraticCurveTo(0, -690, 60, -662); ctx.quadraticCurveTo(30, -650, 0, -660); ctx.quadraticCurveTo(-30, -650, -60, -662); ctx.closePath(); stroke(ctx, '#120C0C', 5);
    // nose
    el(ctx, 0, -690, 22, 18, SKIN_D, 6); el(ctx, -6, -695, 6, 5, 'rgba(255,230,200,0.7)', 0);
    // eyes: sclera, iris, pupil, specular highlights, lids; brows by mood
    const wide = mood === 'shock' || mood === 'hit', er = wide ? 46 : 40;
    for (const sx of [-1, 1]) {
      const ex = sx * 52, ey = -745;
      el(ctx, ex, ey, er, er * 1.06, '#FFFFFF', 7);
      const pr = wide ? 12 : 17, px = ex + look * 12, py = ey + (mood === 'sad' || mood === 'cry' ? 10 : 2);
      el(ctx, px, py, pr + 6, pr + 6, '#5A3A22', 0); el(ctx, px, py, pr, pr, '#120A08', 0);
      el(ctx, px - pr * 0.45, py - pr * 0.5, pr * 0.38, pr * 0.38, '#FFFFFF', 0); el(ctx, px + pr * 0.4, py + pr * 0.4, pr * 0.18, pr * 0.18, '#FFFFFF', 0);
      const lid = Math.max(blink, mood === 'tired' ? 0.5 : 0, mood === 'cry' ? 0.25 : 0);
      if (lid > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 1.06, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = SKIN; ctx.fillRect(ex - er, ey - er * 1.1, er * 2, er * 2.12 * lid); line(ctx, [[ex - er, ey - er * 1.06 + er * 2.12 * lid], [ex + er, ey - er * 1.06 + er * 2.12 * lid]], 7); ctx.restore(); }
      const br = { normal: [0, 0], shock: [-34, 0], hit: [-30, 0.25], sad: [-8, -0.35], cry: [-10, -0.45], tired: [6, 0.1] }[mood] || [0, 0];
      ctx.save(); ctx.translate(ex, ey - er - 22 + br[0]); ctx.rotate(sx * br[1]); rr(ctx, -36, -9, 72, 18, 9, '#1E1410', 5); ctx.restore();
    }
    // mouth (on the beard): talk, shock (teeth + tongue), sad, smile
    const mo = Math.max(mouth, wide ? 0.6 : 0);
    if (mo > 0.05) { ctx.save(); el(ctx, 0, -630, 32, 10 + 44 * mo, '#4A1010', 6); ctx.clip(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-30, -632 - (10 + 44 * mo), 60, 14); el(ctx, 0, -630 + (10 + 44 * mo) * 0.7, 22, 14, '#D9484F', 0); ctx.restore(); }
    else if (mood === 'sad' || mood === 'cry' || mood === 'tired') { ctx.beginPath(); ctx.arc(0, -602, 26, 1.2 * Math.PI, 1.8 * Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = '#E8D0B0'; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, -648, 28, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = '#E8D0B0'; ctx.lineCap = 'round'; ctx.stroke(); }
    // tears: a drop, or full streams when crying
    if (mood === 'cry') for (const sx of [-1, 1]) {
      ctx.save(); ctx.globalAlpha = 0.85; const ex = sx * 60;
      ctx.beginPath(); ctx.moveTo(ex - 12, -712); for (let k = 0; k <= 10; k++) ctx.lineTo(ex - 12 + Math.sin(t * 9 + k) * 4 + sx * k * 2, -712 + k * 38); for (let k = 10; k >= 0; k--) ctx.lineTo(ex + 12 + Math.sin(t * 9 + k) * 4 + sx * k * 2, -712 + k * 38); ctx.closePath(); ctx.fillStyle = '#6FC4FF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2A6FA8'; ctx.stroke();
      for (let k = 0; k < 4; k++) { const ph = (t * 1.6 + k / 4) % 1; el(ctx, ex + sx * (30 + ph * 90), -330 + ph * 260 - Math.sin(ph * Math.PI) * 120, 10, 13, '#8BD3FF', 3); }
      ctx.restore();
    } else if (tear) { const ty = -720 + tear * 140; poly(ctx, [[-70, ty - 30], [-55, ty], [-85, ty]], '#6FC4FF', 5); el(ctx, -70, ty, 17, 17, '#6FC4FF', 5); el(ctx, -75, ty - 5, 5, 5, '#FFFFFF', 0); }
    if (sweat) { const sy = -850 + Math.sin(t * 6) * 8; poly(ctx, [[134, sy - 32], [151, sy + 6], [117, sy + 6]], '#8BD3FF', 5); el(ctx, 134, sy + 8, 18, 18, '#8BD3FF', 5); el(ctx, 129, sy + 2, 5, 5, '#FFFFFF', 0); }
    ctx.restore();
  }
  function slipper(ctx, x, y, rot, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -40, -108, 80, 216, 38, '#2D8BE0', 8); rr(ctx, -30, -96, 60, 190, 30, null, 0);
    line(ctx, [[-22, 60], [22, 60]], 4, 'rgba(255,255,255,0.4)'); line(ctx, [[-22, 80], [22, 80]], 4, 'rgba(255,255,255,0.4)');
    rr(ctx, -46, -44, 92, 44, 16, '#F4C24B', 7); line(ctx, [[0, -44], [0, 0]], 4, '#C99A2E');
    ctx.restore();
  }
  function mama(ctx, o) {
    const { x, y, s = 1, mouth = 0, step = 0, t = 0, eyesGlow = 0 } = o;
    const bob = Math.abs(Math.sin(step * 7)) * 14;
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s);
    softShadow(ctx, 0, -8, 200, 34, 0.45);
    // abaya with folds and sleeve
    poly(ctx, [[-92, -590], [92, -590], [155, -30], [-155, -30]], '#24222E', 8);
    for (const fx of [-70, -20, 40, 95]) line(ctx, [[fx * 0.6, -520], [fx, -40]], 4, 'rgba(255,255,255,0.08)');
    line(ctx, [[0, -560], [0, -40]], 4, 'rgba(255,215,120,0.35)'); // gold trim
    el(ctx, -60, -22, 58, 24, '#3AA0E8', 7); el(ctx, 70, -22, 58, 24, '#3AA0E8', 7);
    // free arm on the hip
    line(ctx, [[-84, -540], [-150, -420], [-96, -330]], 44, INK); line(ctx, [[-84, -540], [-150, -420], [-96, -330]], 32, '#2C2A38'); el(ctx, -96, -330, 22, 22, '#D9A777', 6);
    // hijab with folds + face
    el(ctx, 0, -690, 132, 152, '#2D2A3A', 8); poly(ctx, [[-122, -640], [122, -640], [104, -520], [-104, -520]], '#2D2A3A', 8);
    line(ctx, [[-100, -560], [100, -560]], 4, 'rgba(255,255,255,0.08)'); line(ctx, [[-110, -600], [-60, -530]], 4, 'rgba(255,255,255,0.08)');
    el(ctx, 0, -680, 86, 100, '#D9A777', 7);
    glow(ctx, -44, -650, 28, 'rgba(255,90,90,0.55)', 0.7, 'source-over'); glow(ctx, 44, -650, 28, 'rgba(255,90,90,0.55)', 0.7, 'source-over');
    el(ctx, 0, -662, 14, 12, '#B9875C', 5);
    for (const sx of [-1, 1]) {
      el(ctx, sx * 38, -692, 21, 17, '#FFFFFF', 5); el(ctx, sx * 36, -690, 9, 9, INK, 0); el(ctx, sx * 33, -694, 3, 3, '#FFFFFF', 0);
      ctx.save(); ctx.translate(sx * 38, -722); ctx.rotate(-sx * 0.32); rr(ctx, -30, -7, 60, 14, 7, '#1E1410', 4); ctx.restore();
      line(ctx, [[sx * 58, -700], [sx * 68, -708]], 3);
      if (eyesGlow > 0) glow(ctx, sx * 38, -692, 60, 'rgba(255,60,40,1)', eyesGlow);
    }
    el(ctx, 0, -628, 28, 8 + 36 * mouth, '#5A1414', 5);
    if (mouth > 0.3) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-18, -628 - (8 + 36 * mouth) + 4, 36, 8); }
    // the slipper arm
    const { hx, hy, rot } = o.hand || { hx: 190, hy: -380, rot: 0.1 };
    line(ctx, [[84, -540], [hx, hy]], 46, INK); line(ctx, [[84, -540], [hx, hy]], 34, '#2C2A38');
    slipper(ctx, hx - Math.sin(rot) * 70, hy - Math.cos(rot) * 70, rot, 0.64);
    el(ctx, hx, hy, 27, 27, '#D9A777', 6); line(ctx, [[hx - 12, hy - 8], [hx + 10, hy - 12]], 3, '#A8703F');
    ctx.restore();
  }

  // ================= THE CHEST + THE CARD =================
  function bigChest(ctx, x, y, s, open, t) {
    // drawn after the in-game legendary chest: steel-blue frame, purple crystal panels, silver shield
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    softShadow(ctx, 0, 120, 240, 40, 0.6);
    rr(ctx, -170, -20, 340, 150, 16, '#2E5A88', 10);
    const cg = ctx.createLinearGradient(-150, 0, 150, 120); cg.addColorStop(0, '#B79CFF'); cg.addColorStop(0.5, '#7FE3FF'); cg.addColorStop(1, '#C58BFF');
    rr(ctx, -140, 0, 115, 110, 10, cg, 6); rr(ctx, 25, 0, 115, 110, 10, cg, 6);
    for (const rx of [-160, 160]) for (const ry of [-8, 118]) el(ctx, rx, ry, 9, 9, '#9FB6CC', 4);
    if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, -20, 0, -900); g.addColorStop(0, `rgba(255,240,190,${0.95 * open})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; pth(ctx, [[-150, -20], [150, -20], [330, -900], [-330, -900]]); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(-170, -20); ctx.rotate(-open * 1.25);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(340, 0); ctx.lineTo(340, -90); ctx.quadraticCurveTo(170, -190, 0, -90); ctx.closePath(); stroke(ctx, '#3D6FA3', 10, [0, -190, 340, 190]);
    ctx.beginPath(); ctx.moveTo(30, -12); ctx.lineTo(310, -12); ctx.lineTo(310, -80); ctx.quadraticCurveTo(170, -160, 30, -80); ctx.closePath(); stroke(ctx, cg, 6, [30, -160, 280, 150]);
    ctx.restore();
    // shield emblem
    poly(ctx, [[-48, -30], [48, -30], [42, 50], [0, 86], [-42, 50]], '#C9D6E2', 8); poly(ctx, [[-28, -14], [28, -14], [24, 36], [0, 58], [-24, 36]], '#5D7FA8', 5);
    ctx.restore();
  }
  function cardBack(ctx, w, h) { rr(ctx, -w / 2, -h / 2, w, h, 26, '#2A4C9E', 10); rr(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 18, '#3B68C9', 6); poly(ctx, [[-70, 20], [-50, -50], [-20, 0], [0, -70], [20, 0], [50, -50], [70, 20]], '#F2C23B', 7); rr(ctx, -72, 18, 144, 34, 8, '#F2C23B', 7); }
  function knightCard(ctx, x, y, s, rot, flip, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))), s);
    const w = 420, h = 505;
    if (flip < 0.5) flat(() => cardBack(ctx, w, h));
    else if (IMG.knight) {
      ctx.save(); ctx.shadowColor = 'rgba(255,220,120,0.95)'; ctx.shadowBlur = 70; ctx.drawImage(IMG.knight, -w / 2, -h / 2, w, h); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sh = ((t * 0.7) % 1.6) - 0.3; const g = ctx.createLinearGradient(-w / 2 + sh * w, -h / 2, -w / 2 + sh * w + 140, h / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 22); ctx.fill(); ctx.restore();
    }
    ctx.restore();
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
  function shotPhone(ctx, t) {
    LIGHT = { dir: 1, k: 0.25, rim: null };
    const a = t, z = 1 + 0.05 * ease.inOutQuad(clamp(a / ev.face));
    blurredRoom(ctx, t, { timer: 86400, hours: 15, day: 0.8 }, [700, 1000], 1.4);
    grade(ctx, 'rgba(20,10,40,0.35)', 'source-over');
    ctx.save(); cam(ctx, z, 540, 1050, Math.sin(t * 1.3) * 0.012);
    const pw = 560, ph = 980, px = 540 - pw / 2, py = 840 - ph / 2;
    glow(ctx, 540, 1000, 900, 'rgba(110,150,255,0.8)', 0.5);
    rr(ctx, px - 26, py - 26, pw + 52, ph + 52, 80, '#15151C', 10);
    rr(ctx, px - 8, py - 8, pw + 16, ph + 16, 64, '#2A2A36', 0);
    const pop = 1 + 0.08 * Math.max(0, Math.sin(clamp((t - 0.45) / 0.35) * Math.PI));
    ctx.save(); ctx.translate(540, 840); ctx.scale(pop, pop); ctx.translate(-540, -840); crUI(ctx, px, py, pw, ph, 86400, t, true); ctx.restore();
    // "unlock" button with the 24h price
    flat(() => { rr(ctx, 540 - 190, py + ph * 0.6, 380, 96, 28, '#3FC25A', 8); ar(ctx, 'افتح: 24 ساعة', 540, py + ph * 0.6 + 66, { size: 48, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 10 }); });
    rr(ctx, 540 - 70, py - 4, 140, 30, 15, '#0C0C12', 0); // notch
    // glass reflection
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFFFFF'; pth(ctx, [[px, py], [px + pw * 0.45, py], [px, py + ph * 0.5]]); ctx.fill(); ctx.restore();
    // thumbs over the phone edges
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(540 + sx * 320, 1260); ctx.rotate(-sx * 0.5); rr(ctx, -70, -170, 140, 340, 70, SKIN, 9); el(ctx, 0, -120, 46, 40, '#E0A878', 5); ctx.restore(); }
    // sparkles around the chest when he spots it
    if (t > 0.4) for (let i = 0; i < 10; i++) { const ph2 = (t * 0.8 + hsh(i)) % 1, ang = hsh(i + 4) * Math.PI * 2, rad = 160 + ph2 * 260; ctx.save(); ctx.globalAlpha = 1 - ph2; ctx.translate(540 + Math.cos(ang) * rad * 0.8, 760 + Math.sin(ang) * rad * 0.8); ctx.rotate(t * 3); flat(() => poly(ctx, [[0, -22], [6, -6], [22, 0], [6, 6], [0, 22], [-6, 6], [-22, 0], [-6, -6]], '#FFF2A0', 0)); ctx.restore(); }
    ctx.restore();
    vignette(ctx, 0.6);
  }
  // 2. close-up: Hamoudi's face lit from below by the phone; punch-in + dutch angle on "24"
  function shotFace(ctx, t) {
    LIGHT = { dir: 1, k: 0.32, rim: 'rgba(130,170,255,0.55)' };
    const p = ease.outBack(clamp((t - ev.punch) / 0.18), 2), z = 1 + 0.03 * (t - ev.face) + 0.16 * p, rot = -0.07 * p;
    blurredRoom(ctx, t, { timer: 86400, hours: 15, day: 0.8 }, [540, 900], 1.6);
    ctx.save(); cam(ctx, z, 540, 900, rot, Math.sin(t * 40) * 6 * p * clamp(1 - (t - ev.punch) / 0.4), 0);
    hamoudi(ctx, { x: 540, y: 2330, s: 2, mood: t >= ev.punch ? 'shock' : 'normal', mouth: talking('hamoudi', t), beard: 0.12, look: 0, t, sweat: t >= ev.punch ? 1 : 0, blink: Math.abs(t - 2.5) < 0.05 ? 1 : 0 });
    glow(ctx, 540, 1550, 750, 'rgba(110,160,255,0.9)', 0.45);
    ctx.restore();
    // floating timer bubble on the punch
    if (t >= ev.punch) { const q = ease.outBack(clamp((t - ev.punch) / 0.22), 2.4); ctx.save(); ctx.translate(540, 300); ctx.rotate(0.05); ctx.scale(q * 0.9, q * 0.9); flat(() => { rr(ctx, -280, -80, 560, 160, 40, '#17142A', 9); if (IMG.chest) ctx.drawImage(IMG.chest, -260, -66, 130, 134); txt(ctx, '24:00:00', 70, 32, { size: 80, align: 'center', color: '#FF6B6B', stroke: INK, strokeW: 10 }); }); ctx.restore(); }
    grade(ctx, 'rgba(40,20,70,0.25)', 'multiply'); vignette(ctx, 0.6);
    // speed lines on the punch
    if (t >= ev.punch && t < ev.punch + 0.35) { ctx.save(); ctx.globalAlpha = 1 - (t - ev.punch) / 0.35; for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2; line(ctx, [[540 + Math.cos(an) * 600, 900 + Math.sin(an) * 900], [540 + Math.cos(an) * 1300, 900 + Math.sin(an) * 1600]], 6 + 6 * hsh(i), 'rgba(255,255,255,0.8)'); } ctx.restore(); }
  }
  // 3. time-lapse: day/night twice, lamp on at night, beard grows, tea glasses pile up
  function shotWait(ctx, t) {
    LIGHT = { dir: 1, k: 0.3, rim: null };
    const a = t - ev.wait, k = clamp(a / (ev.open - ev.wait));
    const hours = 15 + k * 24, day = clamp(0.5 + 0.7 * Math.cos((hours - 13) / 24 * Math.PI * 2)), lamp = clamp(1 - day * 1.6);
    ctx.save(); cam(ctx, 1.04 + 0.04 * k, 700, 1000, 0, Math.sin(a * 37) * 2, 0);
    room(ctx, t, { timer: timerAt(t), hours, day, lamp, props: k });
    hamoudi(ctx, { x: 700, y: 1640, s: 1, mood: k > 0.5 ? 'tired' : 'normal', beard: 0.12 + 0.88 * ease.inOutQuad(k), look: -0.8, t, bob: Math.sin(a * 22) * 4, blink: hsh(Math.floor(a * 12)) > 0.85 ? 1 : 0 });
    glow(ctx, 700, 1210, 260, 'rgba(110,160,255,0.9)', 0.35);
    ctx.restore();
    vignette(ctx, 0.45);
    // ghosting: time-lapse smear lines
    ctx.save(); ctx.globalAlpha = 0.18; for (let i = 0; i < 6; i++) line(ctx, [[0, 300 + i * 260 + (a * 900) % 260], [W, 260 + i * 260 + (a * 900) % 260]], 3, '#FFFFFF'); ctx.restore();
    const p = ease.outBack(clamp(a / 0.25), 2.2);
    flat(() => {
      ctx.save(); ctx.translate(W / 2, 520); ctx.scale(p, p); ctx.rotate(-0.04);
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rr(ctx, -330, -85, 660, 170, 22, '#1F2257', 10); ctx.shadowColor = 'transparent';
      ctx.lineWidth = 8; ctx.strokeStyle = '#FFD83A'; ctx.beginPath(); ctx.roundRect(-318, -73, 636, 146, 16); ctx.stroke();
      ar(ctx, 'بعد 24 ساعة...', 0, 30, { size: 100, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 10 });
      ctx.restore();
      rr(ctx, 40, 250, 70, 70, 12, '#F0932B', 7); poly(ctx, [[60, 270], [60, 300], [80, 285]], '#FFFFFF', 3); poly(ctx, [[80, 270], [80, 300], [100, 285]], '#FFFFFF', 3);
      txt(ctx, 'x1000', 124, 306, { size: 58, color: '#FFFFFF', stroke: INK, strokeW: 10 });
    });
  }
  // 4. the chest opens: god rays, light column, particles, the card flips -> real Knight, DUPLICATE stamp
  function shotOpen(ctx, t) {
    LIGHT = { dir: 1, k: 0.35, rim: 'rgba(255,220,150,0.6)' };
    const a = t - ev.open, open = ease.outBack(clamp(a / 0.35), 1.8);
    const st = t >= ev.stamp ? t - ev.stamp : -1, shake = st >= 0 && st < 0.35 ? (1 - st / 0.35) * 24 : 0;
    const g = ctx.createRadialGradient(540, 700, 40, 540, 700, 1500); g.addColorStop(0, '#9A6BFF'); g.addColorStop(0.45, '#3B2380'); g.addColorStop(1, '#0D0822');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); cam(ctx, 1 + 0.06 * clamp(a / 2), 540, 900, 0, Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 20; k++) { const a0 = k * Math.PI / 10 + t * 0.35; ctx.fillStyle = `rgba(255,220,150,${0.06 + 0.05 * open})`; ctx.beginPath(); ctx.moveTo(540, 760); ctx.arc(540, 760, 1700, a0, a0 + Math.PI / 22); ctx.closePath(); ctx.fill(); } ctx.restore();
    // glossy arena floor
    const fg = ctx.createLinearGradient(0, 1050, 0, H); fg.addColorStop(0, '#2B1E5E'); fg.addColorStop(1, '#0E0A26'); ctx.fillStyle = fg; ctx.fillRect(-200, 1050, W + 400, H);
    glow(ctx, 540, 1080, 600, 'rgba(180,140,255,0.8)', 0.5);
    bigChest(ctx, 540, 990, 1.25, open, t);
    // particles bursting up from the chest
    if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const ph = (a * (0.6 + hsh(i) * 0.8) + hsh(i + 50)) % 1.4, ang = -Math.PI / 2 + (hsh(i + 7) - 0.5) * 1.6, sp = 500 + 700 * hsh(i + 13); const px = 540 + Math.cos(ang) * sp * ph, py = 960 + Math.sin(ang) * sp * ph + 400 * ph * ph; ctx.globalAlpha = clamp(1 - ph / 1.4); ctx.fillStyle = i % 3 ? '#FFE08A' : '#C6A8FF'; ctx.beginPath(); ctx.arc(px, py, 4 + 6 * hsh(i + 3), 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    // the card
    if (t >= ev.reveal) {
      const c = clamp((t - ev.reveal) / (ev.land - ev.reveal)), cy = lerp(940, 560, ease.outCubic(c)), cs = lerp(0.25, 1.05, ease.outBack(c, 1.4));
      const flip = ease.inOutQuad(clamp((t - ev.reveal - 0.15) / (ev.land - ev.reveal - 0.15)));
      glow(ctx, 540, cy, 520, 'rgba(255,220,130,0.9)', 0.55 * c);
      knightCard(ctx, 540, cy + Math.sin((t - ev.land) * 2.5) * 10 * (t > ev.land ? 1 : 0), cs, -0.04 + 0.04 * Math.sin(t * 2), flip, t);
      if (t >= ev.land) { const q = ease.outBack(clamp((t - ev.land) / 0.25), 2.5); ctx.save(); ctx.translate(745, 330); ctx.scale(q, q); flat(() => { el(ctx, 0, 0, 62, 62, '#A04BD8', 8); txt(ctx, 'x2', 0, 22, { size: 60, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 8 }); }); ctx.restore(); }
    }
    ctx.restore();
    // the DUPLICATE stamp slams from big to small
    if (st >= 0) { const q = st < 0.05 ? lerp(1.5, 1, st / 0.05) : 1 + 0.03 * Math.sin(st * 20) * Math.exp(-st * 4); if (st < 0.1) { ctx.save(); ctx.fillStyle = `rgba(255,60,60,${0.5 * (1 - st / 0.1)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } ctx.save(); ctx.translate(540, 1110); ctx.rotate(-0.12); ctx.scale(q, q); flat(() => { ctx.lineWidth = 14; ctx.strokeStyle = '#FF3B3B'; ctx.beginPath(); ctx.roundRect(-300, -110, 600, 190, 26); ctx.stroke(); ar(ctx, 'مكرر!', 0, 40, { size: 170, align: 'center', color: '#FF3B3B', stroke: '#FFFFFF', strokeW: 14 }); }); ctx.restore(); }
    vignette(ctx, 0.5);
  }
  // 5. close-up crying in cold blue light, the card fading behind him
  function shotCry(ctx, t) {
    LIGHT = { dir: -1, k: 0.4, rim: 'rgba(120,180,255,0.7)' };
    const a = t - ev.cry;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0E1638'); g.addColorStop(1, '#25366E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (IMG.knight) { ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(540, 520); ctx.rotate(0.1); ctx.filter = 'blur(6px)'; ctx.drawImage(IMG.knight, -260, -312, 520, 624); ctx.restore(); }
    glow(ctx, 540, 300, 900, 'rgba(140,180,255,0.7)', 0.4);
    // rain of falling streaks: the mood
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 40; i++) { const x = hsh(i) * W, y = ((hsh(i + 3) * H + t * 1400) % (H + 200)) - 100; line(ctx, [[x, y], [x - 8, y + 70]], 3, '#9FC0FF'); } ctx.restore();
    ctx.save(); cam(ctx, 1 + 0.04 * a, 540, 900, 0.02 * Math.sin(t * 2));
    hamoudi(ctx, { x: 540, y: 2330, s: 2, mood: 'cry', mouth: talking('hamoudi', t), beard: 1, t, bob: Math.sin(t * 30) * 4 });
    ctx.restore();
    grade(ctx, 'rgba(120,150,230,1)', 'multiply', 0.35); vignette(ctx, 0.65);
  }
  // 6. Mama in the doorway: low angle, hard warm backlight, rim light, glowing eyes
  function shotDoor(ctx, t) {
    const a = t - ev.mama;
    ctx.fillStyle = '#2A1A22'; ctx.fillRect(0, 0, W, H);
    // the door opening, bright hallway behind
    const dg = ctx.createRadialGradient(540, 700, 50, 540, 800, 900); dg.addColorStop(0, '#FFF3D0'); dg.addColorStop(0.5, '#FFB861'); dg.addColorStop(1, '#8A4A2A');
    ctx.fillStyle = dg; ctx.fillRect(220, 120, 640, 1700);
    rr(ctx, 200, 100, 680, 1740, 0, null, 26);
    // light spilling onto the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.fillStyle = '#FFB861'; pth(ctx, [[220, 1820], [860, 1820], [1300, H], [-220, H]]); ctx.fill(); ctx.restore();
    ctx.save(); cam(ctx, 1.05 + 0.05 * clamp(a / 1.1), 540, 1900);
    LIGHT = { dir: -1, k: 0.75, rim: 'rgba(255,200,120,0.95)' };
    mama(ctx, { x: 540, y: 1960, s: 1.85, mouth: talking('mama', t), t, eyesGlow: 0.5 + 0.3 * Math.sin(t * 8), hand: { hx: 200, hy: -440, rot: 0.25 } });
    ctx.restore();
    glow(ctx, 540, 500, 700, 'rgba(255,200,120,0.8)', 0.25);
    vignette(ctx, 0.6);
  }
  // 7. two-shot: she walks in, slipper up, WHACK (impact frame), end card
  function shotWhack(ctx, t) {
    LIGHT = { dir: 1, k: 0.32, rim: null };
    const a = t - ev.walk, walkIn = ease.outCubic(clamp(a / 0.6)), up = ease.outCubic(clamp((t - ev.raise) / 0.5));
    const hit = t >= ev.whack, h = t - ev.whack;
    ctx.save(); cam(ctx, 1.06 + 0.05 * clamp(a / 2) + (hit && h < 0.25 ? 0.12 * (1 - h / 0.25) : 0), 760, 1000, hit && h < 0.4 ? 0.04 * Math.sin(h * 50) * (1 - h / 0.4) : 0, hit && h < 0.4 ? Math.sin(h * 90) * 24 * (1 - h / 0.4) : 0, hit && h < 0.4 ? Math.cos(h * 70) * 16 * (1 - h / 0.4) : 0);
    room(ctx, t, { timer: 0, hours: 21, day: 0.15, lamp: 1, props: 1 });
    const sq = hit ? Math.max(0, 1 - h * 4) : 0;
    hamoudi(ctx, { x: 640, y: 1640, s: 1, mood: hit ? 'hit' : 'sad', mouth: hit ? 1 : 0, beard: 1, tear: hit ? 0 : 0.6 + 0.4 * Math.sin(t * 3), t, squash: sq, look: 0.8 });
    const mx = lerp(1300, 905, walkIn);
    const sw = ease.inQuad(clamp((t - (ev.whack - 0.1)) / 0.1));
    const rest = { hx: 190, hy: -380, rot: 0.1 }, peak = { hx: -40, hy: -960, rot: 0.55 }, strike = { hx: -300, hy: -700, rot: 1.55 };
    const Lr = (p, q, k) => ({ hx: lerp(p.hx, q.hx, k), hy: lerp(p.hy, q.hy, k), rot: lerp(p.rot, q.rot, k) });
    // motion trail of the slipper on the swing
    mama(ctx, { x: mx, y: 1650, s: 1.05, mouth: talking('mama', t), step: a * (walkIn < 1 ? 1 : 0), hand: Lr(Lr(rest, peak, up), strike, sw), t });
    if (hit && h < 0.9) for (let k = 0; k < 6; k++) { const an = k * 1.05 + h * 9; flat(() => poly(ctx, [[640 + Math.cos(an) * 160, 840 + Math.sin(an) * 44 - 24], [662 + Math.cos(an) * 160, 840 + Math.sin(an) * 44 + 20], [618 + Math.cos(an) * 160, 840 + Math.sin(an) * 44 + 20]], '#FFD83A', 5)); }
    ctx.restore();
    vignette(ctx, 0.5);
    // impact frame: 2 frames inverted + radial speed lines
    if (hit && h < 0.16) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.95 * (1 - h / 0.16)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (hit && h < 0.3) { ctx.save(); ctx.globalAlpha = 1 - h / 0.3; for (let i = 0; i < 46; i++) { const an = i / 46 * Math.PI * 2; line(ctx, [[640 + Math.cos(an) * 260, 820 + Math.sin(an) * 260], [640 + Math.cos(an) * 1500, 820 + Math.sin(an) * 1500]], 5 + 8 * hsh(i), INK); } ctx.restore(); }
    if (hit && t < ev.end) { const q = ease.outBack(clamp(h / 0.12), 2.6); ctx.save(); ctx.translate(540, 520); ctx.rotate(-0.1); ctx.scale(q, q); ctx.shadowColor = 'rgba(255,180,0,0.9)'; ctx.shadowBlur = 40; ar(ctx, 'طَخ!', 0, 0, { size: 240, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 24 }); ctx.restore(); }
    // end card
    const e = clamp((t - ev.end) / 0.25);
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = e * 0.86; ctx.fillStyle = '#140F26'; ctx.fillRect(0, 0, W, H); ctx.restore();
      glow(ctx, 540, 820, 600, 'rgba(255,200,80,0.8)', 0.35 * e);
      ctx.save(); ctx.globalAlpha = e; ctx.translate(540, 820); const p = ease.outBack(e, 2); ctx.scale(p, p);
      ctx.shadowColor = 'rgba(255,190,40,0.9)'; ctx.shadowBlur = 40; ar(ctx, 'حمودي وماما', 0, 0, { size: 150, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 18 }); ctx.shadowBlur = 0;
      ar(ctx, 'كلاش رويال', 0, 150, { size: 100, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 14 });
      ctx.restore();
    }
  }

  // whip transition between shots: a white streak wipe for 0.12s
  function whip(ctx, t, at) { const k = (t - at) / 0.12; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 0.85 * (1 - k); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++) { const y = hsh(i + Math.floor(at * 10)) * H; ctx.fillRect(-W + k * 2.2 * W, y, W * (0.4 + hsh(i) * 0.8), 10 + 30 * hsh(i + 2)); } ctx.restore(); }

  Studio.film({
    post: { vignette: 0, grain: 0.035, paper: 0 },
    fadeOut: 0.3,
    async init() {
      IMG.knight = await Studio.loadImage('assets/knight.png');
      IMG.chest = await Studio.loadImage('assets/chest.png');
    },
    draw(ctx, t) {
      if (t < ev.face) shotPhone(ctx, t);
      else if (t < ev.wait) shotFace(ctx, t);
      else if (t < ev.open) shotWait(ctx, t);
      else if (t < ev.cry) shotOpen(ctx, t);
      else if (t < ev.mama) shotCry(ctx, t);
      else if (t < ev.walk) shotDoor(ctx, t);
      else shotWhack(ctx, t);
      for (const at of [ev.face, ev.wait, ev.cry, ev.walk]) whip(ctx, t, at);
      // flashes: chest bursts, slipper lands
      const f1 = t >= ev.open ? clamp(1 - (t - ev.open) / 0.22) : 0, f2 = t >= ev.mama ? clamp(1 - (t - ev.mama) / 0.15) * 0.6 : 0;
      if (f1 + f2 > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f1 + f2) * 0.92})`; ctx.fillRect(0, 0, W, H); }
      if (t < ev.end) subtitles(ctx, t);
    },
  });
})();
