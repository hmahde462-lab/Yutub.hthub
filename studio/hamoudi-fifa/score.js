// HAMOUDI & MAMA, part 4: FIFA (EA SPORTS FC) + the winter heater (9:16, 15.4s), cinematic look.
// The final, 90th minute, Iraq gets a penalty. Hamoudi lines it up... Mama calmly unplugs the PlayStation:
// she needs the socket for the kerosene-style heater ("الصوبة"). Sparks, black screen, his scream, the heater glows.
// Final scoreboard: "الصوبة 1 - 0 حمودي". Real FC 26 screenshots on the TV, real flags, cinematic 3D Hamoudi.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 15.4;

  const ev = {
    face: 2.6,      // cut: Hamoudi, lit by the TV
    focus: 4.05,    // he goes quiet and focused
    pen: 4.45,      // the TV: penalty set-up (real FC 26 keeper shot), aim + power
    mama: 5.95,     // Mama walks in with the plug
    socket: 8.95,   // insert: the wall socket
    unplug: 9.25,   // SPARK: plug pulled, TV dies
    scream: 9.55,   // Hamoudi screams in the dark; the heater ignites behind him
    cry: 11.2,      // he breaks down
    score: 12.45,   // final scoreboard: heater 1 - 0 Hamoudi
    end: 14.55,
  };
  const vo = [
    { at: 0.35, dur: 3.66, who: 'hamoudi', file: 'audio/l1.wav', text: 'الدقيقة تسعين! پنالتي للعراق! هسه ناخذ الكأس!', hi: ['تسعين!', 'پنالتي', 'الكأس!'] },
    { at: 6.05, dur: 2.84, who: 'mama', file: 'audio/l2.wav', text: 'حمودي ماما، شيل البلاي... أريد أشغّل الصوبة.', hi: ['الصوبة.'] },
    { at: 9.6, dur: 2.44, who: 'hamoudi', file: 'audio/l3.wav', text: 'لا ماما! لاااا! بس هالضربة!', hi: ['لاااا!', 'هالضربة!'] },
  ];
  const markers = {
    unplug: { t: ev.unplug, sync: 'av' }, // spark + click + the TV dies
    score: { t: ev.score, sync: 'av' },   // final whistle + scoreboard slam
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
