// HAMOUDI & MAMA: "Mama joined Roblox to keep an eye on me... and got better than me" (9:16, 17.5s).
// Hook = Mama's blocky avatar (abaya, hijab, slipper) standing in the game, frame 0 doubles as the thumbnail.
// She asks who's chatting with her son, an hour later she speedruns the whole obby and gets the crown,
// Hamoudi cries; at 3 AM the roles flip: he begs her to sleep, she says "one more round".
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
  const DURATION = 17.5;

  const ev = {
    jump: 0.35,     // Hamoudi's avatar jumps back in shock
    ping: 2.6,      // cut: Mama on the sofa, a chat message pings in
    run: 6.15,      // "an hour later": Mama's speedrun (3D)
    crown: 8.5,     // she reaches the top: crown + confetti
    cry: 9.2,       // Hamoudi breaks down
    night: 11.75,   // 3 AM: Hamoudi, half asleep
    shut: 14.8,     // Mama: "shush! one more round"
    end: 16.5,
  };
  const vo = [
    { at: 0.25, dur: 2.16, who: 'hamoudi', file: 'audio/l1.wav', text: 'ماما؟! شدتسوين بروبلوكس؟!', hi: ['بروبلوكس؟!'] },
    { at: 2.95, dur: 3.10, who: 'mama', file: 'audio/l2.wav', text: 'دخلت أراقبك... منو هذا اللي ديحچي وياك؟!', hi: ['أراقبك...', 'منو'] },
    { at: 9.3, dur: 2.34, who: 'hamoudi', file: 'audio/l4.wav', text: 'ماما! صرتي أقوى مني؟!', hi: ['أقوى'] },
    { at: 11.85, dur: 2.83, who: 'hamoudi', file: 'audio/l5.wav', text: 'ماما نامي... الساعة ثلاثة!', hi: ['ثلاثة!'] },
    { at: 14.8, dur: 1.53, who: 'mama', file: 'audio/l6.wav', text: 'اسكت! بس جولة وحدة!', hi: ['جولة', 'وحدة!'] },
  ];
  const markers = {
    ping: { t: ev.ping, sync: 'av' },     // hard cut + chat ping
    crown: { t: ev.crown, sync: 'av' },   // crown lands: fanfare + flash
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
