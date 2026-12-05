// "The power cut out one hit before I won" (Roblox-style 3D, 9:16). Iraq's daily power cuts + the generator.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 }); const { T, BEAT } = clock;
  const DURATION = 11.5;
  const ev = {"cut": 3.2, "mama": 5.8, "yard": 7.2, "pull1": 7.6, "pull2": 8.1, "pull3": 8.6, "start": 9.0, "back": 9.5, "end": 10.6};
  const vo = [{"at": 0.2, "dur": 2.32, "who": "hamoudi", "file": "audio/l1.wav", "text": "بقت ضربة وحدة وأفوز!", "hi": ["وحدة", "وأفوز!"]}, {"at": 3.4, "dur": 2.32, "who": "hamoudi", "file": "audio/l2.wav", "text": "لااااا! الكهرباء!", "hi": ["الكهرباء!"]}, {"at": 6.0, "dur": 1.03, "who": "mama", "file": "audio/l3.wav", "text": "روح شغّل المولدة.", "hi": ["المولدة."]}];
  const cfg = {"frames": 318, "knots": [[0, 0], [10.6, 10.6]], "hook": "انطفت الكهرباء بآخر ثانية 💀", "hookOut": 3.0, "pops": [{"at": 7.25, "dur": 0.8, "text": "بعد دقيقة... 🔧", "y": 520, "col": "#FFFFFF", "size": 84}, {"at": 9.05, "dur": 0.4, "text": "اشتغلت! ⚡", "y": 520, "col": "#FFD23A", "size": 100}, {"at": 9.6, "dur": 0.95, "text": "خسرت 💀", "y": 560, "col": "#FF4A4A", "size": 130}], "flashes": [{"at": 9.0, "dur": 0.14, "a": 0.8, "col": "255,240,200"}], "end": ["الكهرباء تنطفي عدكم بنص اللعبة؟", "اكتبها بالتعليقات 👇"]};
  const markers = {"cut": {"t": 3.2, "sync": "av"}, "start": {"t": 9.0, "sync": "av"}, "end": 10.6};
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, m, ev, vo, cfg, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
