// "Santa came in through the air cooler... Mama fed him dolma until he got stuck" (Roblox-style 3D, 9:16).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 11.8;
  const ev = {"mama": 2.9, "soft": 3.35, "eat": 5.3, "stuck": 7.7, "end": 10.9};
  const vo = [{"at": 0.2, "dur": 2.56, "who": "hamoudi", "file": "audio/l1.wav", "text": "ماما! بابا نويل دخل من المبردة!", "hi": ["المبردة!"]}, {"at": 3.35, "dur": 1.85, "who": "mama", "file": "audio/l2.wav", "text": "يمّه ضعفان! تعال اكل دولمة!", "hi": ["دولمة!"]}, {"at": 8.0, "dur": 2.73, "who": "hamoudi", "file": "audio/l3.wav", "text": "بابا نويل علگ بالمبردة!", "hi": ["علگ"]}];
  const cfg = {"frames": 327, "knots": [[0, 0], [10.9, 10.9]], "hook": "بابا نويل دخل بيت عراقي 🎅", "hookOut": 2.7, "pops": [{"at": 5.35, "dur": 1.0, "text": "بعد ساعة... 🍽️", "y": 520, "col": "#FFFFFF", "size": 84}, {"at": 7.75, "dur": 0.8, "text": "علگ! 😭", "y": 520, "col": "#FFD23A", "size": 110}], "flashes": [{"at": 7.7, "dur": 0.12, "a": 0.6}], "end": ["شنو أطيب أكلة تسويها أمك؟", "اكتبها بالتعليقات 👇"]};
  const markers = {"mama": {"t": 2.9, "sync": "av"}, "stuck": {"t": 7.7, "sync": "av"}, "end": 10.9};
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
