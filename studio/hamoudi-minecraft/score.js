// HAMOUDI & MAMA, part 2: Minecraft + the Iraqi power cut (9:16, ~14s).
// Three hours of mining, finally diamonds, the pickaxe is one hit away... the national grid cuts out. No save.
// Mama with a candle: "I told you to subscribe to the generator!" Power returns: spawn point, a creeper, BOOM.
// Real Minecraft textures (assets/mc), realistic AI heads on cartoon bodies (assets/heads), ElevenLabs voices.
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
  const DURATION = 14.2;

  const ev = {
    reveal: 0.9,    // stone breaks: diamond ore behind it
    face: 1.7,      // cut: Hamoudi's realistic face lit by the monitor
    mine: 3.7,      // back to the game: mining the diamond ore
    cut: 4.6,       // POWER CUT: everything goes black
    scream: 4.95,   // moonlight: Hamoudi screams
    mama: 7.7,      // Mama with a candle
    power: 10.55,   // power returns: lights flash on
    spawn: 10.9,    // game reloaded at spawn: a creeper behind him
    hiss: 11.0,     // creeper hisses
    boom: 12.4,     // explosion
    died: 12.75,    // "you died" screen
    end: 13.45,
  };
  // pickaxe hits: first the stone (breaks at ev.reveal), then the diamond ore until the power cuts
  const hits = [0.1, 0.35, 0.6, 0.85, 3.75, 3.95, 4.15, 4.35];
  const vo = [
    { at: 0.3, dur: 3.28, who: 'hamoudi', file: 'audio/l1.wav', text: 'أخيراً! ألماس! بعد ثلاث ساعات تنقيب!', hi: ['ألماس!', 'ثلاث'] },
    { at: 5.0, dur: 2.6, who: 'hamoudi', file: 'audio/l2.wav', text: 'لا لا لا! الوطنية طفت! ما حافظت!', hi: ['الوطنية', 'حافظت!'] },
    { at: 7.85, dur: 2.53, who: 'mama', file: 'audio/l3.wav', text: 'گلتلك اشترك بالمولدة! هسه گوم نام!', hi: ['بالمولدة!'] },
  ];
  const markers = {
    cut: { t: ev.cut, sync: 'av' },     // power cut: click + black frame
    power: { t: ev.power, sync: 'av' }, // power back: hum + light flash
    boom: { t: ev.boom, sync: 'av' },   // creeper explosion
    end: ev.end,
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, hits, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
