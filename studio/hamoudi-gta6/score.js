// HAMOUDI & MAMA, part 5: GTA 6 (9:16, 15.5s), cinematic level.
// GTA 6 is finally out. Hamoudi robs a Vice City bank, five stars, a police chase. GTA 6 looks so real that Mama
// walks in and thinks it is the evening news: "the police are chasing someone!". Hamoudi, proud: "that's me!"
// GTA-style character intro freeze-frame. Mama: "You?! A thief?!" ... the slipper ... WASTED.
// Real GTA VI screenshots (rockstargames.com/VI), cinematic 3D Hamoudi, Mama's realistic head, ElevenLabs voices.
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
  const DURATION = 15.5;

  const ev = {
    face: 2.3,      // cut: Hamoudi, lit by Vice City neon
    stars: 3.0,     // wanted level climbs: sirens wash red/blue over his face
    chase: 4.4,     // the TV: the police chase (real GTA VI screenshot) with the HUD
    mama: 5.45,     // Mama walks in, thinks it's the news
    news: 6.6,      // her POV: the same chase as a "BREAKING NEWS" broadcast
    back: 7.6,      // back on Mama
    intro: 8.95,    // FREEZE: GTA-style character intro card "Hamoudi"
    angry: 11.0,    // Mama: "You?! A thief?!"
    wasted: 13.75,  // the slipper lands: WASTED
    end: 14.6,
  };
  const vo = [
    { at: 0.3, dur: 3.04, who: 'hamoudi', file: 'audio/l1.wav', text: 'أخيراً جي تي أي ستة! هسه أنهب بنك فايس سيتي!', hi: ['ستة!', 'بنك'] },
    { at: 5.55, dur: 3.22, who: 'mama', file: 'audio/l2.wav', text: 'يمّه! هاي أخبار؟! الشرطة دتلاحگ واحد!', hi: ['أخبار؟!', 'الشرطة'] },
    { at: 9.05, dur: 1.93, who: 'hamoudi', file: 'audio/l3.wav', text: 'لا ماما... هذا آني!', hi: ['آني!'] },
    { at: 11.1, dur: 2.46, who: 'mama', file: 'audio/l4.wav', text: 'انت؟! حرامي؟! تعال هنا!', hi: ['حرامي؟!'] },
  ];
  const markers = {
    intro: { t: ev.intro, sync: 'av' },   // freeze-frame + whoosh-hit
    wasted: { t: ev.wasted, sync: 'av' }, // slipper thwack + WASTED
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
