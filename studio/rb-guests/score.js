// "Guests are coming, clean your room!" — everything goes in the wardrobe... until the guest kid opens it (Roblox-style 3D, 9:16).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 10.1;
  const ev = {"clean": 3.2, "slam": 5.2, "guests": 5.5, "open": 7.0, "rage": 7.8, "end": 9.2};
  const vo = [{"at": 0.2, "dur": 2.89, "who": "mama", "file": "audio/l1.wav", "text": "حمودي! اجونا خطار، نظّف غرفتك!", "hi": ["خطار،"]}, {"at": 7.95, "dur": 0.63, "who": "mama", "file": "audio/l3.wav", "text": "حمودي!", "hi": ["حمودي!"]}];
  const cfg = {"frames": 276, "knots": [[0, 0], [9.2, 9.2]], "hook": "اجونا خطار 😱", "hookOut": 3.0, "pops": [{"at": 3.25, "dur": 1.85, "text": "⏩ x10", "y": 300, "col": "#FF8A1E", "size": 92}, {"at": 5.3, "dur": 0.9, "text": "خلصت ✅", "y": 520, "col": "#7CFF7C", "size": 100}, {"at": 7.05, "dur": 0.5, "text": "💥", "y": 520, "col": "#FFFFFF", "size": 180}], "flashes": [{"at": 7.0, "dur": 0.12, "a": 0.6}], "end": ["منو يدس الغراض بالكنتور؟ 🙋", "اكتبها بالتعليقات 👇"]};
  const markers = {"slam": {"t": 5.2, "sync": "av"}, "open": {"t": 7.0, "sync": "av"}, "end": 9.2};
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
