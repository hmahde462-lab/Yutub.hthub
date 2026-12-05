// THE SOUND: a homey lofi tune; a ding for each new day; tea glass clinks; a framed-picture clunk and a dramatic sting at the end.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { DURATION, m, ev, clock } = sc;
const { makeChords } = require('./engine/music');
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus(), voice = bus();
const add = (b, s, at, g, pan = 0) => { if (s && s.L) b.addStereo(s.L, s.R, at, g); else b.addMono(s, at, g, pan); };
const { chordAt } = makeChords(clock, { C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' }, Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' } }, [[0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'], [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F']]);
Genre.play('lofi', { clock, from: 0, to: 3.3, chordAt, buses: { drums, bass, pad, keys }, gain: 0.42 });
Genre.play('lofi', { clock, from: 8.4, to: 9.35, chordAt, buses: { drums, bass, pad, keys }, gain: 0.42 });
add(fx, I.woodTick(1.2), ev.arrive, 0.3); add(fx, I.woodTick(1.0), ev.arrive + 0.2, 0.3);
for (let i = 0; i < 3; i++) { add(fx, I.ting(m('E6') + i * 3, { gap: 0.04 }), ev.days + i * 0.85, 0.25); add(fx, I.pop(1600, i), ev.days + i * 0.85 + 0.4, 0.2); }
add(fx, I.thwack(), ev.days, 0.5); add(fx, I.subBoom(0.4, 80, 30), ev.days, 0.4);
add(fx, I.thwack(), ev.frame, 0.7); add(fx, I.subBoom(0.6, 65, 28), ev.frame, 0.6); add(fx, I.bwomp(), ev.frame + 0.3, 0.35);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
