// "A thief broke into our house... Mama handled it" (Roblox-style 3D, 9:16, 11.3s).
// Viral format (Roblox story shorts: "A robber came to rob our house" 5.2M) + the Iraqi mom and her slipper.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 11.3;
  const ev = { mama: 2.9, wind: 5.6, release: 6.0, hit: 7.0, out: 7.6, back: 8.4, catchT: 8.55, end: 10.35 };
  const vo = [
    { at: 0.2, dur: 2.54, who: 'hamoudi', file: 'audio/l1.wav', text: 'ماما... اكو حرامي بالبيت!', hi: ['حرامي'] },
    { at: 3.05, dur: 2.43, who: 'mama', file: 'audio/l2.wav', text: 'لا تخاف يمّه... هسه أشوفه.', hi: ['أشوفه.'] },
    { at: 8.8, dur: 1.47, who: 'mama', file: 'audio/l3.wav', text: 'هذا بيت عراقي!', hi: ['عراقي!'] },
  ];
  const cfg = {
    frames: 309, knots: [[0, 0], [10.3, 10.3]],
    hook: 'حرامي دخل بيتنا 😱', hookOut: 2.6,
    pops: [{ at: 7.05, dur: 0.9, text: 'OOF 💀', y: 560, col: '#FFFFFF', size: 130 }, { at: 8.0, dur: 0.6, text: '✨', y: 420, size: 120 }],
    flashes: [{ at: 7.0, dur: 0.16, a: 0.9 }, { at: 2.9, dur: 0.12, col: '255,40,40', a: 0.45 }],
    end: ['منو أقوى من الماما العراقية؟', 'اكتبها بالتعليقات 👇'],
  };
  const markers = { mama: { t: ev.mama, sync: 'av' }, hit: { t: ev.hit, sync: 'av' }, end: ev.end };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
