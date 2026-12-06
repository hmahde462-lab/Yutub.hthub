// HAMOUDI & MAMA special: "I asked my mom for GTA 6... she got me the Bab al-Sharji copy" (9:16, 17.2s).
// Built from research: GTA 6 is the #1 gaming search in Iraq right now, and the best-performing Iraqi GTA 6 shorts are
// about BUYING it (the price, and the Bab al-Sharji market). Hook = Hamoudi's face + a 110,000 IQD price stamp.
// Mama: "110?! For a game?!" ... "I'll get you one from Bab al-Sharji for 2,000." The bootleg disc boots into a
// blocky fake GTA (the OpenMontage low-poly world) with the logo slapped on. Mama: "They're all games, what's the difference?"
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
  const DURATION = 17.2;

  const ev = {
    stamp: 2.25,    // "110,000" price stamp slams onto the frame
    mama: 3.7,      // Mama, shocked (dolly zoom)
    smug: 5.95,     // Mama, smug: Bab al-Sharji for 2,000
    later: 8.6,     // "an hour later..." + the bootleg disc reveal
    boot: 10.0,     // the disc boots: the fake GTA
    cry: 11.6,      // Hamoudi breaks down
    punch: 13.7,    // Mama: "they're all games"
    end: 16.0,
  };
  const vo = [
    { at: 0.25, dur: 3.38, who: 'hamoudi', file: 'audio/l1.wav', text: 'ماما! GTA\u00A06 نزلت! أريد ميه وعشرة آلاف!', hi: ['GTA\u00A06', 'وعشرة'] },
    { at: 3.8, dur: 2.07, who: 'mama', file: 'audio/l2.wav', text: 'ميه وعشرة؟! على لعبة؟!', hi: ['لعبة؟!'] },
    { at: 6.05, dur: 2.41, who: 'mama', file: 'audio/l3.wav', text: 'اصبر... أجيبلك وحدة من باب الشرجي بألفين.', hi: ['الشرجي', 'بألفين.'] },
    { at: 10.95, dur: 2.64, who: 'hamoudi', file: 'audio/l4.wav', text: 'ماما... هاي مو GTA\u00A06', hi: ['مو', 'GTA\u00A06'] },
    { at: 13.75, dur: 2.19, who: 'mama', file: 'audio/l5.wav', text: 'كلها لعب... شنو الفرق؟', hi: ['الفرق؟'] },
  ];
  const markers = {
    stamp: { t: ev.stamp, sync: 'av' },   // price stamp: slam + cash-register
    later: { t: ev.later, sync: 'av' },   // the disc reveal: hit
    boot: { t: ev.boot, sync: 'av' },     // the console boots: chime + flash
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
