// "Late for school!" — a speedrun across Baghdad... Mama forgot it is Friday (Roblox-style 3D, 9:16).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 11.8;
  const ev = {"up": 1.4, "street": 2.6, "jump1": 3.45, "jump2": 4.55, "gate": 6.2, "ring": 8.3, "faint": 10.5, "end": 10.9};
  const vo = [{"at": 0.25, "dur": 1.68, "who": "mama", "file": "audio/l1.wav", "text": "گوم! تأخرت عالمدرسة!", "hi": ["تأخرت"]}, {"at": 6.35, "dur": 1.84, "who": "hamoudi", "file": "audio/l2.wav", "text": "وصلت بالوقت!", "hi": ["بالوقت!"]}, {"at": 8.55, "dur": 1.92, "who": "mama", "file": "audio/l3.wav", "text": "حمودي... نسيت، اليوم جمعة!", "hi": ["جمعة!"]}];
  const cfg = {"frames": 327, "knots": [[0, 0], [10.9, 10.9]], "hook": "تأخرت عالمدرسة 💀", "hookOut": 2.4, "pops": [{"at": 2.65, "dur": 3.4, "text": "⏰ 07:59", "y": 300, "col": "#FF4A4A", "size": 92}, {"at": 8.3, "dur": 0.9, "text": "📱 ماما تتصل...", "y": 520, "col": "#FFFFFF", "size": 78}, {"at": 10.55, "dur": 0.35, "text": "💀", "y": 560, "col": "#FFFFFF", "size": 180}], "flashes": [], "end": ["أمك سوتها بيك هيچ؟", "اكتبها بالتعليقات 👇"]};
  const markers = {"street": {"t": 2.6, "sync": "av"}, "ring": {"t": 8.3, "sync": "a"}, "faint": {"t": 10.5, "sync": "a"}, "end": 10.9};
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
