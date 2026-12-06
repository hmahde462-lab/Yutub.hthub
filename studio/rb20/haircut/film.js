// Roblox-style 3D short (rb20, graded for 4K): plays the three.js story frames (world3d/ -> assets/game/story) with a time map from
// score.js, and draws the 2D layer on top: hook title (frame 0 = thumbnail), word-by-word subtitles, impact flashes,
// freeze + end card. Every frame a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, ease } = U;
  const { vo, cfg } = S;
  const W = G.W, H = G.H, INK = '#1A0F0A';
  const FR = [];
  const ar = (ctx, s, x, y, o) => G.text(ctx, s, x, y, { lang: 'ar', boil: 0, weight: 700, ...o });
  // film time -> story (3D) time, piecewise linear through cfg.knots [[film, story], ...]
  function storyT(t) { const k = cfg.knots; if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a0, b0] = k[i - 1], [a1, b1] = k[i]; return b0 + (b1 - b0) * (t - a0) / (a1 - a0); } return k[k.length - 1][1]; }
  function subtitles(ctx, t) {
    for (const l of vo) {
      if (t < l.at - 0.05 || t > l.at + l.dur + 0.3) continue;
      if (vo.some((o) => o.at > l.at && t >= o.at - 0.05)) continue;
      const words = l.text.split(' '), half = Math.ceil(words.length / 2);
      const rows = words.length > 4 ? [words.slice(0, half), words.slice(half)] : [words];
      const pop = ease.outBack(clamp((t - l.at) / 0.18), 2.4), size = 86, gap = 24;
      const shown = clamp((t - l.at) / Math.max(0.5, l.dur * 0.85)) * words.length;
      ctx.save(); ctx.translate(W / 2, 1390 + (rows.length === 1 ? 40 : 0)); ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop);
      let wi = 0;
      rows.forEach((row, r) => {
        const ws = row.map((w) => G.measure(ctx, w, size, 'Caveat', 700, 'ar'));
        let xr = (ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1)) / 2;
        row.forEach((w, i) => {
          const hi = l.hi.includes(w), on = wi < shown + 0.6; wi++;
          ctx.save(); ctx.translate(xr - ws[i] / 2, r * 104);
          if (hi && on) { ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 24; }
          ar(ctx, w, 0, 0, { size, align: 'center', color: hi ? '#FFD83A' : '#FFFFFF', stroke: INK, strokeW: 16, alpha: on ? 1 : 0.45 });
          ctx.restore(); xr -= ws[i] + gap;
        });
      });
      ctx.restore();
    }
  }
  function hook(ctx, t) {
    const a = clamp(1 - (t - cfg.hookOut) / 0.25); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 330); ctx.rotate(-0.03); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
    const w = G.measure(ctx, cfg.hook, 88, 'Caveat', 700, 'ar') + 100;
    const fit = Math.min(1, 1000 / w); ctx.scale(fit, fit);
    ctx.fillStyle = cfg.hookCol || '#FFD23A'; ctx.beginPath(); ctx.roundRect(-w / 2, -84, w, 158, 28); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.shadowColor = 'transparent';
    ar(ctx, cfg.hook, 0, 26, { size: 88, align: 'center', color: '#1A1A1A' }); ctx.restore();
  }
  function popText(ctx, t, { at, dur = 1.2, text, y = 520, col = '#FFFFFF', size = 96 }) {
    const a = t - at; if (a < 0 || a > dur) return;
    const p = ease.outBack(clamp(a / 0.2), 2.6), out = clamp((a - dur + 0.2) / 0.2);
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(540, y); ctx.rotate(-0.05); ctx.scale(p, p); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 20;
    ar(ctx, text, 0, 0, { size, align: 'center', color: col, stroke: INK, strokeW: 16 }); ctx.restore();
  }
  function endCard(ctx, t) {
    const e = clamp((t - S.ev.end - 0.2) / 0.3); if (e <= 0) return;
    ctx.save(); ctx.globalAlpha = e * 0.78; ctx.fillStyle = '#07050C'; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalAlpha = e; ctx.translate(540, 900); const ew = Math.max(G.measure(ctx, cfg.end[0], 80, 'Caveat', 700, 'ar'), G.measure(ctx, cfg.end[1], 84, 'Caveat', 700, 'ar')); const pp = ease.outBack(e, 2) * Math.min(1, 820 / ew); ctx.scale(pp, pp); ctx.shadowColor = 'rgba(255,200,40,0.9)'; ctx.shadowBlur = 36;
    ar(ctx, cfg.end[0], 0, 0, { size: 80, align: 'center', color: '#FFFFFF', stroke: INK, strokeW: 12 });
    ar(ctx, cfg.end[1], 0, 110, { size: 84, align: 'center', color: '#FFD23A', stroke: INK, strokeW: 12 }); ctx.shadowBlur = 0;
    ar(ctx, 'حمودي وماما', 0, 240, { size: 62, align: 'center', color: '#FFD9F2' }); ctx.restore();
  }
  Studio.film({
    post: { vignette: 0, grain: 0.035, paper: 0 },
    fadeOut: 0.25,
    async init() { for (let i = 1; i <= cfg.frames; i++) FR.push(await Studio.loadImage(`assets/game/story/f${String(i).padStart(3, '0')}.jpg`)); },
    draw(ctx, t) {
      const frozen = t >= S.ev.end, st = storyT(frozen ? S.ev.end : t);
      const img = FR[Math.max(0, Math.min(FR.length - 1, Math.round(st * 30)))];
      // grade: gentle contrast + saturation, teal shadows / warm highlights (soft-light), soft vignette
      if (img) { ctx.save(); ctx.filter = 'contrast(1.07) saturate(1.14) brightness(1.02)'; ctx.drawImage(img, 0, 0, W, H); ctx.restore(); }
      { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.22; const tg = ctx.createLinearGradient(0, H, W, 0); tg.addColorStop(0, '#0E6E7A'); tg.addColorStop(0.55, '#808080'); tg.addColorStop(1, '#FF9A4A'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (frozen) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.globalAlpha = 0.75; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      // vignette
      const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,2,10,0.32)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      hook(ctx, t);
      for (const p of cfg.pops) popText(ctx, t, p);
      for (const f of cfg.flashes) { const k = clamp(1 - (t - f.at) / (f.dur || 0.14)); if (t >= f.at && k > 0) { ctx.fillStyle = `rgba(${f.col || '255,255,255'},${k * Math.min(0.45, f.a || 0.45)})`; /* eye comfort: soft, short flashes */ ctx.fillRect(0, 0, W, H); } }
      if (!frozen) subtitles(ctx, t);
      endCard(ctx, t);
    },
  });
})();
