// "Hamoudi thinks he is Spider-Man" — Baghdad rooftops, Mama's slipper, the neighbour's water tank (Roblox-style 3D, 9:16).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 9.5;
  const ev = {"jump": 1.8, "mama": 2.4, "release": 3.6, "hit": 4.5, "splash": 5.3, "pop": 5.8, "end": 8.6};
  const vo = [{"at": 0.2, "dur": 1.21, "who": "hamoudi", "file": "audio/l1.wav", "text": "آني سبايدرمان!", "hi": ["سبايدرمان!"]}, {"at": 2.5, "dur": 2.02, "who": "mama", "file": "audio/l2.wav", "text": "حمودي! انزل من السطح!", "hi": ["السطح!"]}, {"at": 6.0, "dur": 1.71, "who": "hamoudi", "file": "audio/l3.wav", "text": "ماما... الماي بارد!", "hi": ["بارد!"]}];
  const cfg = {"frames": 258, "knots": [[0, 0], [8.6, 8.6]], "hook": "حمودي صار سبايدرمان 🕷️", "hookOut": 1.7, "pops": [{"at": 4.55, "dur": 0.7, "text": "OOF 💀", "y": 560, "col": "#FFFFFF", "size": 130}, {"at": 7.8, "dur": 0.8, "text": "سبايدرمان العراقي 💀", "y": 520, "col": "#FFD23A", "size": 84}], "flashes": [{"at": 4.5, "dur": 0.14, "a": 0.85}], "end": ["منو سوّاها وهو صغير؟ 😂", "اكتبها بالتعليقات 👇"]};
  const markers = {"hit": {"t": 4.5, "sync": "av"}, "splash": {"t": 5.3, "sync": "a"}, "end": 8.6};
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
