// ورطة حمودي — "6 نجوم" الجزء 2: ماما ترجع للقراند، تسوق باص المدرسة، تطيّح الهليكوبتر بالنعال، وتطلع النجمة السابعة.
// 9:16, ~20s. Single source of truth for music, voice and picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 128, offset: 0 });
  const { T, BEAT } = clock;

  // voice lines (Gemini TTS, voice/lN.wav); lengths measured from the files
  const L = [3.708, 2.971, 3.213, 3.237, 1.102];
  const ev = {};
  ev.l1 = 0.35;                        // mama: رجعتلكم!
  ev.game = 4.3;                       // cut into the game (chase)
  ev.l2 = ev.game + 0.35;              // mama from the bus: وين رايحين؟
  ev.lean = ev.l2 + L[1] + 0.1;        // cut: low angle, she leans out of the bus window
  ev.throw = ev.lean + 0.5;            // the slipper leaves her hand
  ev.hit = ev.throw + 0.75;            // slipper hits the helicopter: explosion
  ev.react = ev.hit + 0.9;             // cut: Hamoudi close-up
  ev.l3 = ev.react + 0.15;             // hamoudi: يمّه! شنو سويتي؟!
  ev.seven = ev.l3 + L[2] + 0.35;      // the 7th star pops on the TV (hard cut + flash)
  ev.close = ev.seven + 1.3;           // cut: Hamoudi to camera, mama behind
  ev.l4 = ev.close + 0.15;             // hamoudi: هاي النجمة السابعة مو موجودة!
  ev.l5 = ev.l4 + L[3] + 0.25;         // mama: هسّه صارت.
  ev.end = ev.l5 + L[4] + 0.45;        // end card
  const DURATION = Math.round((ev.end + 2.4) * 30) / 30;
  ev.stars = [0.9, 1.4, 1.9, 2.4, 2.9, 3.4]; // stars light up one by one on the TV, on the beat-ish

  const vo = [
    { at: ev.l1, dur: L[0], file: 'voice/l1.wav', who: 'mama', text: 'رجعتلكم! اليوم أكمّل اللي بديته!' },
    { at: ev.l2, dur: L[1], file: 'voice/l2.wav', who: 'mama', text: 'وين رايحين؟ بعدني ما خلصت الحساب!' },
    { at: ev.l3, dur: L[2], file: 'voice/l3.wav', who: 'hamoudi', text: 'يمّه! شنو سويتي؟! وقّعتي الطيارة!' },
    { at: ev.l4, dur: L[3], file: 'voice/l4.wav', who: 'hamoudi', text: 'يمّه… النجمة السابعة مو موجودة باللعبة!' },
    { at: ev.l5, dur: L[4], file: 'voice/l5.wav', who: 'mama', text: 'هسّه صارت. 😏' },
  ];

  const S = { room: [0, ev.game], chase: [ev.game, ev.react], react: [ev.react, ev.seven], seven: [ev.seven, ev.end], end: [ev.end, DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' }, E: { notes: ['G#3', 'B3', 'E4'], bass: 'E1' }, C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
  }, Array.from({ length: 12 }, (_, b) => [b, 0, 4, ['Am', 'F', 'G', 'E'][b % 4]]));

  const markers = {
    game: { t: ev.game, sync: 'v' },
    hit: { t: ev.hit, sync: 'av' },
    react: ev.react,
    seven: { t: ev.seven, sync: 'av' },
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, vo, markers, STYLE: 'paper' };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
