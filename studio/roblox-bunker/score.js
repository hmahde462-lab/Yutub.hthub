// "I dug a secret bunker so Mama can't find me" (Roblox-style 3D, 9:16, 11.9s).
// Viral format (Roblox story shorts: "Kid dug a secret house to escape his MOM" 3.4M) + the Iraqi mom calling for lunch.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 11.9;
  // film times (the 3D story is retimed through cfg.knots so the lines fit)
  const ev = { rumble: 4.1, brk: 4.9, land: 5.25, shock: 7.2, smug: 9.95, end: 11.2 };
  const vo = [
    { at: 0.1, dur: 3.85, who: 'hamoudi', file: 'audio/l1.wav', text: 'سويت بيت سري تحت الأرض... ماما ما تلگاني هنا!', hi: ['سري', 'تلگاني'] },
    { at: 5.5, dur: 1.62, who: 'mama', file: 'audio/l2.wav', text: 'حمودي! الغدا برد!', hi: ['الغدا'] },
    { at: 7.3, dur: 2.52, who: 'hamoudi', file: 'audio/l3.wav', text: 'شلون لگيتيني؟!', hi: ['لگيتيني؟!'] },
    { at: 10.0, dur: 1.12, who: 'mama', file: 'audio/l4.wav', text: 'آني أمك!', hi: ['أمك!'] },
  ];
  const cfg = {
    frames: 324, knots: [[0, 0], [5.3, 5.3], [7.2, 6.85], [9.95, 9.5], [11.2, 10.75]],
    hook: 'حفرت بيت سري حتى أهرب من ماما 🤫', hookCol: '#FFD23A', hookOut: 3.9,
    pops: [{ at: 4.15, dur: 0.75, text: '⚠️ !!', y: 560, col: '#FF4A4A', size: 120 }, { at: 5.3, dur: 0.7, text: 'ماما وصلت 🩴', y: 520, col: '#FFD23A', size: 96 }],
    flashes: [{ at: 4.9, dur: 0.16, a: 0.9 }],
    end: ['أمك تلگاك وين ما تروح؟', 'اكتبها بالتعليقات 👇'],
  };
  const markers = { brk: { t: ev.brk, sync: 'av' }, land: { t: ev.land, sync: 'a' }, end: ev.end };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
