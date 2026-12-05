// THE SOUND: a heroic brass fanfare, a slow-motion whoosh on the leap, the roof door bangs open, the slipper whooshes in, THWACK, a falling whistle, a big SPLASH, chattering teeth.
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

for (const [dt, n] of [[0, 'C4'], [0.2, 'G4'], [0.4, 'C5'], [0.7, 'E5'], [1.0, 'G5']]) add(keys, I.brassNote(m(n), 0.45, { stab: false, bright: 1.1, seed: dt * 40 }), 0.05 + dt, 0.14);
add(fx, I.timpani ? I.timpani(m('C2')) : I.subBoom(0.5, 60, 40), 0.05, 0.4);
add(fx, I.noiseSweep(2.0, 200, 1600, { q: 1.0, pink: true, shape: (x) => x }), ev.jump, 0.18);
add(fx, I.thud(90, 0.12, 4), ev.mama, 0.6);
add(fx, I.noiseSweep(0.9, 500, 6000, { q: 1.4, pink: true, shape: (x) => x * x }), ev.release, 0.35);
add(fx, I.thwack(), ev.hit, 1.0); add(fx, I.subBoom(0.8, 90, 34), ev.hit, 0.6);
add(fx, I.whistle(0.7), ev.hit + 0.1, 0.25);
add(fx, I.noiseSweep(0.8, 6000, 300, { q: 0.6, shape: (x) => Math.exp(-x * 4) }), ev.splash, 0.8); add(fx, I.subBoom(0.6, 70, 30), ev.splash, 0.5); for (let k = 0; k < 8; k++) add(fx, I.pop(900 + k * 150), ev.splash + 0.15 + k * 0.06, 0.12);
for (let tt = ev.l3 || 6.0; tt < 7.9; tt += 0.07) add(fx, I.woodTick(1.8), tt, 0.06);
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
