// HAMOUDI & MAMA, part 3: PUBG Mobile + the exam-season internet shutdown (9:16, 15s).
// Final circle, two players alive, Hamoudi has the shot... ping 35 -> 999, the game freezes, NO INTERNET
// (Iraq cuts the internet during the ministerial exams). Mama: "Good! The exam is tomorrow!"
// The net comes back: he was killed while frozen, the other guy gets the chicken dinner. #2.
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
  const DURATION = 15.0;

  const ev = {
    kill: 0.25,     // killfeed: Hamoudi's 7th kill, ALIVE 2
    face: 2.4,      // cut: his face lit by the phone
    aim: 4.2,       // back to the game: scope on the last enemy
    lag: 4.5,       // ping starts climbing, the picture stutters
    freeze: 5.05,   // hard freeze: glitch + "reconnecting"
    noNet: 5.45,    // NO INTERNET stamp
    scream: 5.75,   // cut: Hamoudi screams, router blinking red
    cry: 7.7,       // "now of all times?!" -> crying face
    mama: 9.2,      // Mama with the exam timetable
    back: 12.25,    // connection restored
    dead: 12.8,     // "you were killed" + #2
    dinner: 13.25,  // WINNER WINNER CHICKEN DINNER (for the other guy)
    end: 14.2,
  };
  const vo = [
    { at: 0.4, dur: 3.15, who: 'hamoudi', file: 'audio/l1.wav', text: 'بقى واحد بس... هسه الدنر مالتي!', hi: ['واحد', 'الدنر'] },
    { at: 5.8, dur: 3.36, who: 'hamoudi', file: 'audio/l2.wav', text: 'لااا! النت گطع! يمعود هسه وقتها؟!', hi: ['النت', 'گطع!'] },
    { at: 9.3, dur: 2.84, who: 'mama', file: 'audio/l3.wav', text: 'زين سوّوا! الوزاري باچر وانت تلعب ببجي!', hi: ['الوزاري', 'ببجي!'] },
  ];
  const markers = {
    freeze: { t: ev.freeze, sync: 'av' }, // the game freezes: glitch hit
    back: { t: ev.back, sync: 'a' },      // connected again: ping (picture: cut + flash on the same frame, measured +0f but ambiguous)
    dinner: { t: ev.dinner, sync: 'av' }, // the chicken dinner sting
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
