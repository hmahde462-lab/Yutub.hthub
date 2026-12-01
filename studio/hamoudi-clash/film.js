// HAMOUDI & MAMA: the Clash Royale chest. Old look (flat colours, thick dark outline, orange living room).
// Four shots: wide room -> "after 24 hours" time-lapse (beard grows) -> chest bursts open: duplicate card -> Mama and the slipper.
// Every frame is a pure function of t. All events come from score.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { ev, vo } = S;
  const W = G.W, H = G.H;
  const INK = '#2B1A12';
  const SKIN = '#C98E5A';

  // ---------- native-canvas helpers: fill + thick outline ----------
  const stroke = (ctx, fill, lw = 8) => { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } };
  const rr = (ctx, x, y, w, h, r, fill, lw = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); stroke(ctx, fill, lw); };
  const el = (ctx, x, y, rx, ry, fill, lw = 8, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); stroke(ctx, fill, lw); };
  const poly = (ctx, pts, fill, lw = 8) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); stroke(ctx, fill, lw); };
  const line = (ctx, pts, lw = 8, col = INK) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  const txt = (ctx, s, x, y, o) => G.text(ctx, s, x, y, { fam: 'Bungee', weight: 400, boil: 0, ...o });
  const ar = (ctx, s, x, y, o) => G.text(ctx, s, x, y, { lang: 'ar', boil: 0, weight: 700, ...o });

  // ---------- who is talking ----------
  const talking = (who, t) => { for (const l of vo) if (l.who === who && t >= l.at && t < l.at + l.dur - 0.05) { const a = t - l.at; return 0.25 + 0.6 * Math.abs(Math.sin(a * 13)) * (0.6 + 0.4 * Math.sin(a * 3.1)); } return 0; };

  // ---------- the room ----------
  function clockFace(ctx, x, y, r, hours) {
    el(ctx, x, y, r, r, '#FBF6EA', 7);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; line(ctx, [[x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82], [x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92]], 4); }
    const ah = (hours % 12) / 12 * Math.PI * 2, am = (hours % 1) * Math.PI * 2;
    line(ctx, [[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], 7);
    line(ctx, [[x, y], [x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78]], 5);
  }
  function tvScreen(ctx, x, y, w, h, timer, t, flash) {
    rr(ctx, x, y, w, h, 18, '#1B1830', 9);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4A2B7A'); g.addColorStop(1, '#C0467F');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 10); ctx.fill();
    const cx = x + w / 2;
    ar(ctx, 'صندوق أسطوري', cx, y + 70, { size: 40, align: 'center', color: '#FFE27A', stroke: INK, strokeW: 8 });
    chest(ctx, cx, y + 205, 0.45, { glow: 0.6 + 0.4 * Math.sin(t * 5) });
    const hh = Math.floor(timer / 3600), mm = Math.floor(timer % 3600 / 60), ss = Math.floor(timer % 60);
    const p2 = (n) => String(n).padStart(2, '0');
    rr(ctx, x + 40, y + h - 95, w - 80, 56, 14, '#17142A', 5);
    txt(ctx, `${p2(hh)}:${p2(mm)}:${p2(ss)}`, cx, y + h - 52, { size: 38, align: 'center', color: timer < 60 ? '#FF7A7A' : '#8CF0A0' });
  }
  function room(ctx, t, { timer = 86400, hours = 3.5, night = 0, flash = 0 } = {}) {
    ctx.fillStyle = '#F3B97F'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(120,60,20,0.07)'; for (let y = 0; y < 1420; y += 10) ctx.fillRect(0, y, W, 4);
    // floor + carpet
    ctx.fillStyle = '#F0D9A6'; ctx.fillRect(0, 1400, W, H - 1400); line(ctx, [[0, 1400], [W, 1400]], 8);
    for (let k = 0; k < 8; k++) line(ctx, [[0, 1400 + k * k * 12 + 30], [W, 1400 + k * k * 12 + 30]], 3, 'rgba(43,26,18,0.25)');
    rr(ctx, -40, 1590, W + 80, 420, 10, '#B22A3C', 8);
    for (let k = 0; k < 8; k++) poly(ctx, [[60 + k * 135, 1700], [100 + k * 135, 1750], [60 + k * 135, 1800], [20 + k * 135, 1750]], '#2B3A67', 5);
    // wall decor
    rr(ctx, 90, 300, 250, 170, 8, '#7FCBE8', 9); rr(ctx, 90, 300, 250, 170, 8, null, 14); el(ctx, 250, 390, 26, 26, '#FFC857', 5);
    line(ctx, [[170, 450], [180, 360], [210, 330]], 8, '#2B6B3A'); line(ctx, [[130, 340], [180, 360], [230, 340]], 8, '#2B6B3A');
    rr(ctx, 90, 440, 250, 30, 4, '#E7C27A', 6);
    clockFace(ctx, 840, 380, 64, hours);
    rr(ctx, 600, 70, 400, 120, 28, '#F4F4EE', 8); line(ctx, [[640, 150], [960, 150]], 7); txt(ctx, '16°', 930, 128, { size: 34, align: 'right', color: '#2B6B3A' }); el(ctx, 972, 108, 7, 7, '#4CD27A', 2);
    // sofa
    rr(ctx, 360, 1040, 760, 500, 60, '#8A2232', 9); rr(ctx, 330, 1280, 150, 300, 40, '#A12A3C', 9); rr(ctx, 1000, 1280, 150, 300, 40, '#A12A3C', 9);
    // tv + cabinet
    rr(ctx, -20, 1250, 350, 350, 12, '#B97B45', 9); rr(ctx, 10, 1280, 150, 290, 8, '#C98A52', 6); rr(ctx, 170, 1280, 130, 290, 8, '#C98A52', 6);
    el(ctx, 60, 1420, 7, 7, '#F2C23B', 3); el(ctx, 210, 1420, 7, 7, '#F2C23B', 3);
    tvScreen(ctx, -30, 880, 350, 360, timer, t, flash);
    if (night > 0) { ctx.fillStyle = `rgba(20,20,70,${night * 0.45})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- characters ----------
  function hamoudi(ctx, o) {
    const { x, y, s = 1, eyes = 'normal', mouth = 0, beard = 0.12, tear = 0, sweat = 0, look = 0, t = 0, bob = 0, squash = 0 } = o;
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * (1 + squash * 0.18), s * (1 - squash * 0.3));
    // legs + slippers
    rr(ctx, -72, -310, 64, 280, 14, '#2D3E8F', 8); rr(ctx, 8, -310, 64, 280, 14, '#2D3E8F', 8);
    el(ctx, -42, -22, 56, 26, '#3AA0E8', 8); el(ctx, 42, -22, 56, 26, '#3AA0E8', 8);
    // torso
    rr(ctx, -100, -590, 200, 300, 40, '#E5405A', 8);
    // arms + hands holding the phone
    el(ctx, -118, -540, 34, 38, '#E5405A', 8); el(ctx, 118, -540, 34, 38, '#E5405A', 8);
    line(ctx, [[-128, -520], [-92, -410], [-40, -400]], 34, INK); line(ctx, [[-128, -520], [-92, -410], [-40, -400]], 22, SKIN);
    line(ctx, [[128, -520], [92, -410], [40, -400]], 34, INK); line(ctx, [[128, -520], [92, -410], [40, -400]], 22, SKIN);
    rr(ctx, -62, -440, 124, 74, 18, '#26262F', 7); el(ctx, 36, -404, 8, 8, '#9CE06B', 2);
    // head
    el(ctx, -118, -700, 22, 34, SKIN, 7); el(ctx, 118, -700, 22, 34, SKIN, 7);
    const sp = [[-120, -780, -170, -900], [-80, -820, -105, -960], [-35, -840, -35, -985], [15, -845, 40, -985], [60, -830, 105, -950], [105, -790, 160, -890]];
    for (const [ax, ay, bx, by] of sp) poly(ctx, [[ax - 26, ay + 30], [bx, by], [ax + 26, ay + 30]], '#1E1410', 7);
    el(ctx, 0, -745, 128, 118, '#1E1410', 7);
    el(ctx, 0, -700, 114, 128, SKIN, 8);
    // beard: grows from stubble to chest-length
    const by = lerp(-585, -380, clamp(beard));
    ctx.beginPath(); ctx.moveTo(-112, -730); ctx.quadraticCurveTo(-120, -640, -72, -640); ctx.quadraticCurveTo(0, -600, 72, -640); ctx.quadraticCurveTo(120, -640, 112, -730);
    ctx.quadraticCurveTo(110, by - 60, 0, by); ctx.quadraticCurveTo(-110, by - 60, -112, -730); ctx.closePath(); stroke(ctx, '#171010', 7);
    // eyes
    const er = eyes === 'wide' ? 44 : 38;
    for (const sx of [-1, 1]) {
      const ex = sx * 52, ey = -735;
      el(ctx, ex, ey, er, er * 1.05, '#FFFFFF', 7);
      el(ctx, ex + look * 14, ey + (eyes === 'sad' ? 10 : 0), eyes === 'wide' ? 9 : 14, eyes === 'wide' ? 9 : 14, INK, 0);
      if (eyes === 'sad') line(ctx, [[ex - 40, ey - 38 - sx * 6], [ex + 40, ey - 52 + sx * 6]], 9);
    }
    // mouth (sits on the beard)
    if (mouth > 0.05 || eyes === 'wide') { el(ctx, 0, -640, 30, 10 + 42 * Math.max(mouth, eyes === 'wide' ? 0.5 : 0), '#4A1010', 6); }
    else if (eyes === 'sad') line(ctx, [[-26, -628], [0, -644], [26, -628]], 7, '#E8D0B0');
    else { ctx.beginPath(); ctx.arc(0, -652, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = '#E8D0B0'; ctx.lineCap = 'round'; ctx.stroke(); }
    if (tear) { const ty = -700 + tear * 120; poly(ctx, [[-70, ty - 28], [-56, ty], [-84, ty]], '#6FC4FF', 5); el(ctx, -70, ty, 16, 16, '#6FC4FF', 5); }
    if (sweat) { const sy = -840 + Math.sin(t * 6) * 8; poly(ctx, [[130, sy - 30], [146, sy + 6], [114, sy + 6]], '#8BD3FF', 5); el(ctx, 130, sy + 8, 17, 17, '#8BD3FF', 5); }
    ctx.restore();
  }
  function slipper(ctx, x, y, rot, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -38, -105, 76, 210, 36, '#2D8BE0', 8); rr(ctx, -42, -40, 84, 40, 14, '#F4C24B', 7);
    ctx.restore();
  }
  function mama(ctx, o) {
    const { x, y, s = 1, mouth = 0, step = 0, armUp = 0, t = 0 } = o;
    const bob = Math.abs(Math.sin(step * 7)) * 14;
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s);
    poly(ctx, [[-90, -590], [90, -590], [150, -30], [-150, -30]], '#24222E', 8);
    el(ctx, -60, -22, 58, 24, '#3AA0E8', 7); el(ctx, 70, -22, 58, 24, '#3AA0E8', 7);
    // hijab + face
    el(ctx, 0, -690, 130, 150, '#2D2A3A', 8); poly(ctx, [[-120, -640], [120, -640], [100, -520], [-100, -520]], '#2D2A3A', 8);
    el(ctx, 0, -680, 86, 100, '#D9A777', 7);
    for (const sx of [-1, 1]) { el(ctx, sx * 38, -690, 20, 17, '#FFFFFF', 5); el(ctx, sx * 38, -688, 8, 8, INK, 0); line(ctx, [[sx * 38 - sx * 28, -724 + sx * 0], [sx * 38 + sx * 24, -708 + 14]], 9); }
    line(ctx, [[-70, -716], [-14, -700]], 9); line(ctx, [[70, -716], [14, -700]], 9);
    el(ctx, 0, -628, 26, 8 + 36 * mouth, '#5A1414', 5);
    // the slipper arm: raises overhead
    const { hx, hy, rot } = o.hand || { hx: 190, hy: -380, rot: 0.1 };
    line(ctx, [[84, -540], [hx, hy]], 44, INK); line(ctx, [[84, -540], [hx, hy]], 32, '#24222E');
    el(ctx, hx, hy, 26, 26, '#D9A777', 6);
    slipper(ctx, hx - Math.sin(rot) * 70, hy - Math.cos(rot) * 70, rot, 0.62);
    ctx.restore();
  }

  // ---------- the chest + the card ----------
  function chest(ctx, x, y, s, { open = 0, glow = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { const g = ctx.createRadialGradient(0, -40, 10, 0, -40, 260); g.addColorStop(0, `rgba(255,230,120,${0.7 * glow})`); g.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600); }
    rr(ctx, -150, -20, 300, 130, 14, '#8A4B1E', 9); rr(ctx, -150, 30, 300, 28, 4, '#F2C23B', 6);
    if (open > 0) { ctx.fillStyle = '#FFF3B0'; ctx.fillRect(-135, -30, 270, 18 + open * 20); }
    ctx.save(); ctx.translate(-150, -20); ctx.rotate(-open * 1.15);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, 0); ctx.lineTo(300, -80); ctx.quadraticCurveTo(150, -170, 0, -80); ctx.closePath(); stroke(ctx, '#A25A25', 9);
    rr(ctx, 125, -92, 50, 70, 8, '#F2C23B', 6);
    ctx.restore();
    rr(ctx, -30, -4, 60, 56, 10, '#F2C23B', 6);
    ctx.restore();
  }
  function card(ctx, x, y, s, rot, o = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -150, -210, 300, 420, 26, '#F4F2EA', 9);
    rr(ctx, -128, -188, 256, 376, 16, '#4F86E0', 6);
    el(ctx, 0, -50, 90, 90, '#B8BCC8', 7); poly(ctx, [[-70, -80], [0, -150], [70, -80]], '#8E93A3', 6);
    line(ctx, [[-50, -45], [50, -45]], 16, INK);
    el(ctx, -108, -170, 30, 30, '#A04BD8', 6); txt(ctx, '2', -108, -156, { size: 38, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 7 });
    rr(ctx, -128, 100, 256, 62, 10, '#E8F0FF', 5); ar(ctx, 'غوبلن', 0, 146, { size: 42, align: 'center', color: INK });
    ctx.restore();
  }

  // ---------- subtitles: big white + dark outline, the keyword in yellow ----------
  function subtitles(ctx, t) {
    for (const l of vo) {
      if (t < l.at - 0.05 || t > l.at + l.dur + 0.3) continue;
      const words = l.text.split(' '), half = Math.ceil(words.length / 2);
      const rows = words.length > 4 ? [words.slice(0, half), words.slice(half)] : [words];
      const pop = ease.outBack(clamp((t - l.at) / 0.18), 2.4), size = 78, gap = 24;
      ctx.save(); ctx.translate(W / 2, 1385 + (rows.length === 1 ? 40 : 0)); ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop);
      rows.forEach((row, r) => {
        const ws = row.map((w) => G.measure(ctx, w, size, 'Caveat', 700, 'ar'));
        const total = ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
        let xr = total / 2;
        row.forEach((w, i) => {
          const hi = l.hi.includes(w);
          ar(ctx, w, xr - ws[i] / 2, r * 98, { size, align: 'center', color: hi ? '#FFD83A' : '#FFFFFF', stroke: INK, strokeW: 16 });
          xr -= ws[i] + gap;
        });
      });
      ctx.restore();
    }
  }

  // ---------- shots ----------
  const cam = (ctx, z, cx = W / 2, cy = H / 2) => { ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); };
  const timerAt = (t) => { const k = clamp((t - ev.wait) / (ev.open - ev.wait)); return Math.max(0, 86400 * (1 - ease.inOutQuad(k) * 1.0)); };

  function shotWide(ctx, t) {
    const a = t - 0.3, excited = clamp(a / 0.2);
    ctx.save(); cam(ctx, 1 + 0.04 * clamp(t / ev.wait), 700, 1000);
    room(ctx, t, { timer: 86400, hours: 3.5 });
    hamoudi(ctx, { x: 700, y: 1640, s: 1, eyes: talking('hamoudi', t) > 0 ? 'wide' : 'normal', mouth: talking('hamoudi', t), beard: 0.12, look: -0.8, t, bob: -Math.abs(Math.sin(a * 7)) * 18 * excited * (a < 3.6 ? 1 : 0) });
    ctx.restore();
  }
  function shotWait(ctx, t) {
    const a = t - ev.wait, k = clamp(a / (ev.open - ev.wait));
    ctx.save(); cam(ctx, 1.04 + 0.03 * k, 700, 1000);
    room(ctx, t, { timer: timerAt(t), hours: a * 40, night: 0.5 + 0.5 * Math.sin(a * 11) });
    hamoudi(ctx, { x: 700, y: 1640, s: 1, eyes: 'normal', mouth: 0, beard: 0.12 + 0.88 * ease.inOutQuad(k), look: -0.8, t, bob: Math.sin(a * 22) * 4 });
    ctx.restore();
    // "after 24 hours" card + the fast-forward badge, like the old episodes
    const p = ease.outBack(clamp(a / 0.25), 2.2);
    ctx.save(); ctx.translate(W / 2, 520); ctx.scale(p, p); ctx.rotate(-0.04);
    rr(ctx, -330, -85, 660, 170, 22, '#1F2257', 10); rr(ctx, -330, -85, 660, 170, 22, null, 0); ctx.lineWidth = 8; ctx.strokeStyle = '#FFD83A'; ctx.beginPath(); ctx.roundRect(-330, -85, 660, 170, 22); ctx.stroke();
    ar(ctx, 'بعد 24 ساعة...', 0, 30, { size: 100, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 10 });
    ctx.restore();
    rr(ctx, 40, 250, 70, 70, 12, '#F0932B', 7); poly(ctx, [[60, 270], [60, 300], [80, 285]], '#FFFFFF', 3); poly(ctx, [[80, 270], [80, 300], [100, 285]], '#FFFFFF', 3);
    txt(ctx, 'x1000', 124, 306, { size: 58, color: '#FFFFFF', stroke: INK, strokeW: 10 });
  }
  function rays(ctx, cx, cy, t, c1, c2) {
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 1300); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let k = 0; k < 18; k++) { const a0 = k * Math.PI / 9 + t * 0.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 1600, a0, a0 + Math.PI / 18); ctx.closePath(); ctx.fill(); }
  }
  function shotOpen(ctx, t) {
    const a = t - ev.open;
    rays(ctx, 540, 520, t, '#7A4BC8', '#2A1C5A');
    const open = ease.outBack(clamp(a / 0.35), 1.8);
    chest(ctx, 540, 640, 1.1, { open, glow: 1 });
    // the card flies up out of the chest and spins down to show: a duplicate
    const c = clamp((t - ev.reveal) / 0.55), cy = lerp(600, 330, ease.outCubic(c)), cs = lerp(0.2, 0.95, ease.outBack(c, 1.6));
    if (t >= ev.reveal) { card(ctx, 540, cy + Math.sin((t - ev.reveal) * 3) * 8, cs, -0.06 + 0.05 * Math.sin((t - ev.reveal) * 2.5)); }
    if (t >= ev.reveal + 0.3) { const q = ease.outBack(clamp((t - ev.reveal - 0.3) / 0.25), 2.4); ctx.save(); ctx.translate(540, 905); ctx.rotate(-0.07); ctx.scale(q, q); ar(ctx, 'مكرر!', 0, 0, { size: 150, align: 'center', color: '#FF4D4D', stroke: INK, strokeW: 20 }); ctx.restore(); }
    // Hamoudi's face reacting, bottom of the frame
    const sad = t >= ev.reveal + 0.9;
    hamoudi(ctx, { x: 540, y: 2420, s: 1.5, eyes: sad ? 'sad' : 'wide', mouth: talking('hamoudi', t), beard: 1, tear: sad ? clamp((t - ev.reveal - 0.9) / 1.2) : 0, sweat: sad ? 0 : 1, t, bob: Math.sin(t * 25) * 3 });
  }
  function shotMama(ctx, t) {
    const a = t - ev.mama, walkIn = ease.outCubic(clamp(a / 1.0)), up = ease.outCubic(clamp((t - ev.raise) / 0.55));
    const hit = t >= ev.whack, h = t - ev.whack;
    ctx.save(); cam(ctx, 1.06 + 0.05 * clamp(a / 3), 700, 1000);
    if (hit && h < 0.4) ctx.translate(Math.sin(h * 90) * 22 * (1 - h / 0.4), Math.cos(h * 70) * 14 * (1 - h / 0.4));
    room(ctx, t, { timer: 0, hours: 9 });
    const sq = hit ? Math.max(0, 1 - h * 4) : 0;
    hamoudi(ctx, { x: 640, y: 1640, s: 1, eyes: hit ? 'wide' : 'sad', mouth: hit ? 1 : 0, beard: 1, tear: hit ? 0.2 : 0.6 + 0.4 * Math.sin(t * 3), t, squash: sq, look: 0.8 });
    const mx = lerp(1400, 905, walkIn);
    // slipper arm: rest -> raised over her head -> quick swing down onto Hamoudi's head (local mama coords)
    const sw = ease.inQuad(clamp((t - (ev.whack - 0.1)) / 0.1));
    const rest = { hx: 190, hy: -380, rot: 0.1 }, peak = { hx: -40, hy: -960, rot: 0.55 }, strike = { hx: -300, hy: -700, rot: 1.55 };
    const L = (p, q, k) => ({ hx: lerp(p.hx, q.hx, k), hy: lerp(p.hy, q.hy, k), rot: lerp(p.rot, q.rot, k) });
    mama(ctx, { x: mx, y: 1650, s: 1.05, mouth: talking('mama', t), step: a * (walkIn < 1 ? 1 : 0), hand: L(L(rest, peak, up), strike, sw), t });
    if (hit && h < 0.8) for (let k = 0; k < 5; k++) { const an = k * 1.26 + h * 9; poly(ctx, [[640 + Math.cos(an) * 150, 880 + Math.sin(an) * 40 - 20], [660 + Math.cos(an) * 150, 880 + Math.sin(an) * 40 + 20], [620 + Math.cos(an) * 150, 880 + Math.sin(an) * 40 + 20]], '#FFD83A', 5); }
    ctx.restore();
    if (hit && h < 0.8) { const q = ease.outBack(clamp(h / 0.12), 2.6); ctx.save(); ctx.translate(540, 560); ctx.rotate(-0.1); ctx.scale(q, q); ar(ctx, 'طَخ!', 0, 0, { size: 230, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 24 }); ctx.restore(); }
    // end card
    const e = clamp((t - ev.end) / 0.5);
    if (e > 0) { ctx.save(); ctx.globalAlpha = e * 0.85; ctx.fillStyle = '#1B1830'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = e; ctx.translate(540, 820); const p = ease.outBack(e, 2); ctx.scale(p, p);
      ar(ctx, 'حمودي وماما', 0, 0, { size: 150, align: 'center', color: '#FFD83A', stroke: INK, strokeW: 18 }); ar(ctx, 'كلاش رويال', 0, 150, { size: 100, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 14 }); ctx.restore(); }
  }

  Studio.film({
    post: { vignette: 0.18, grain: 0.03, paper: 0 },
    fadeOut: 0.3,
    draw(ctx, t) {
      if (t < ev.wait) shotWide(ctx, t);
      else if (t < ev.open) shotWait(ctx, t);
      else if (t < ev.mama) shotOpen(ctx, t);
      else shotMama(ctx, t);
      // flashes: chest bursts, slipper lands
      const f1 = clamp(1 - (t - ev.open) / 0.2), f2 = clamp(1 - (t - ev.whack) / 0.12);
      const fl = (t >= ev.open ? f1 : 0) + (t >= ev.whack ? f2 : 0);
      if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, fl) * 0.9})`; ctx.fillRect(0, 0, W, H); }
      if (t < ev.end) subtitles(ctx, t);
    },
  });
})();
