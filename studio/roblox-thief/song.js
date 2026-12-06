// THE SOUND: tiptoe pizzicato + heartbeat while the thief sneaks, a red-eye sting on Mama, the slipper wind-up and
// whoosh, THWACK + glass shatter on the hit, a twinkle as he vanishes, the boomerang catch, a record scratch on the freeze.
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
const { chordAt } = makeChords(clock, { Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' } }, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F']]);
// sneaking: tiptoe pizz + soft heartbeat
for (let i = 0; i < 10; i++) add(keys, I.pizz(m(['A3', 'C4', 'E4', 'C4', 'A3', 'G#3', 'A3', 'E4', 'D4', 'C4'][i]), { seed: i }), 0.05 + i * 0.28, 0.16);
for (let tt = 0.3; tt < ev.mama - 0.2; tt += 0.75) add(fx, I.heartbeat(), tt, 0.3);
// Mama appears: red sting (low brass + sub)
add(fx, I.subBoom(1.2, 70, 32), ev.mama, 0.7); add(fx, I.thwack(), ev.mama, 0.5);
for (const n of ['A1', 'E2', 'A2']) add(keys, I.brassNote(m(n), 1.0, { stab: false, bright: 0.7, seed: m(n) }), ev.mama + 0.01, 0.18);
add(fx, I.noiseSweep(2.5, 200, 1200, { q: 1.0, pink: true, shape: (x) => x }), ev.mama + 0.2, 0.12);
// wind-up + throw
add(fx, I.noiseSweep(0.4, 300, 2500, { q: 1.2, pink: true, shape: (x) => x }), ev.wind, 0.25);
add(fx, I.noiseSweep(0.95, 500, 6000, { q: 1.4, pink: true, shape: (x) => x * x }), ev.release + 0.03, 0.35);
add(fx, I.whistle(0.8), ev.release + 0.12, 0.15);
// the hit
add(fx, I.thwack(), ev.hit, 1.0); add(fx, I.subBoom(1.0, 90, 34), ev.hit, 0.7); add(fx, I.boing(), ev.hit + 0.12, 0.3);
add(fx, I.glass(3, { size: 1.2 }), ev.hit + 0.2, 0.6);
for (const [dt, n] of [[1.1, 'E7'], [1.18, 'B7']]) add(fx, I.ting(m(n), { gap: 0.02 }), ev.hit + dt, 0.25);
// boomerang back + catch, then a victory chiptune under Mama's line
add(fx, I.noiseSweep(0.18, 4000, 600, { q: 1.2, pink: true }), ev.back, 0.25); add(fx, I.pop(900), ev.catchT, 0.6);
Genre.play('chiptune', { clock, from: ev.catchT + 0.1, to: ev.end - 0.05, chordAt, buses: { drums, bass, pad, keys }, gain: 0.45 });
add(fx, I.scratch(0.3), ev.end - 0.05, 0.55);
for (const n of [m('A3'), m('C4'), m('E4')]) add(keys, I.harmonium(n, 0.8, { attack: 0.03, release: 0.6, bright: 0.9, seed: n }), ev.end + 0.25, 0.07);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
