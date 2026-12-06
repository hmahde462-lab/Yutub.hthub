// THE SOUND: a playful barbershop-ish chiptune; the clipper buzzes on; snips; it cuts out on the oops; a dramatic sting on the mirror.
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
const { chordAt } = makeChords(clock, { Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' } }, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'C'], [7, 0, 4, 'G']]);
Genre.play('chiptune', { clock, from: Math.floor(0 / clock.BAR), to: Math.ceil(4.9 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.36 });
Genre.play('chiptune', { clock, from: Math.floor(12.0 / clock.BAR), to: Math.ceil(14.3 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.36 });
{ const W = [[0, 4.9], [12.0, 14.3]], F = 0.03 * SR; for (const b of [drums, bass, pad, keys]) for (let i = 0; i < N; i++) { let g = 0; for (const [a, z] of W) g = Math.max(g, Math.min(1, (i - a * SR) / F + 1, (z * SR - i) / F)); g = Math.max(0, g); b.L[i] *= g; b.R[i] *= g; } }
add(fx, I.thwack(), ev.buzz, 0.55);
for (let i = 0; i < 25; i++) add(fx, I.noiseSweep(0.1, 180, 220, { q: 6, pink: false, shape: (x) => 1 }), ev.buzz + 0.05 + i * 0.098, 0.12);
add(fx, I.thwack(), ev.oops, 0.7); add(fx, I.tvClick(), ev.oops + 0.02, 0.3);
for (let i = 0; i < 4; i++) add(fx, I.heartbeat(), ev.oops + 1.0 + i * 0.4, 0.22);
add(fx, I.thwack(), ev.mirror, 0.85); add(fx, I.subBoom(0.6, 70, 28), ev.mirror, 0.5);
add(fx, I.boing(), ev.smug + 1.1, 0.3);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
