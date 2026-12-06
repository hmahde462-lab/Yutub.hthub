// HAMOUDI & MAMA: the Clash Royale chest (9:16, ~13s). Old flat-orange-room look, new engine.
// Hamoudi waits 24 hours for a Legendary chest, the time-lapse grows his beard, the chest opens: a duplicate card.
// Mama arrives with the slipper. Voices are ElevenLabs (audio/l1..l3.wav); every event below is the single source of truth.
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
  const DURATION = 13.6;

  const ev = {
    face: 2.2,      // cut: phone close-up -> Hamoudi's face lit by the phone
    punch: 2.85,    // "24 hours" lands: punch-in + dutch angle
    wait: 4.0,      // "after 24 hours..." time-lapse (day/night, beard grows)
    open: 5.9,      // chest bursts open
    reveal: 6.05,   // the card flies out (back face)
    land: 6.6,      // card flips + lands: the real Knight
    stamp: 7.0,     // "duplicate!" stamp slams
    cry: 8.0,       // cut: Hamoudi cries in blue light
    mama: 9.9,      // Mama in the doorway, backlit
    walk: 11.0,     // two-shot, she walks in
    raise: 11.7,    // slipper goes up
    whack: 12.56,   // slipper lands (on the stressed syllable of "النعال")
    end: 12.95,
  };
  // the spoken lines (file, start, duration measured from the trimmed wavs), subtitles with the keyword to highlight
  const vo = [
    { at: 0.3, dur: 3.62, who: 'hamoudi', file: 'audio/l1.wav', text: 'يا ساتر! صندوق أسطوري! بس يريد 24 ساعة!', hi: ['أسطوري', '24'] },
    { at: 6.0, dur: 3.75, who: 'hamoudi', file: 'audio/l2.wav', text: 'ها؟ كارت مكرر؟! 24 ساعة لكارت مكرر؟!', hi: ['مكرر؟!', 'مكرر؟!'] },
    { at: 10.0, dur: 3.12, who: 'mama', file: 'audio/l3.wav', text: 'حمودي! گوم كُل! لو أجيب النعال؟!', hi: ['النعال؟!'] },
  ];
  const markers = {
    open: { t: ev.open, sync: 'av' },   // the chest bursts: boom + flash
    stamp: { t: ev.stamp, sync: 'av' }, // DUPLICATE stamp: slam + shake
    whack: { t: ev.whack, sync: 'av' }, // slipper hits: thwack + impact frame
    mama: ev.mama,
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
