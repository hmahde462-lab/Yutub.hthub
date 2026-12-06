// THE SOUND: a sleepy lo-fi study beat; a phone unlock chime; a fast clock tick time-lapse; the door bangs open; a record stop on the upside-down book.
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
Genre.play('lofi', { clock, from: Math.floor(0 / clock.BAR), to: Math.ceil(3.3 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.36 });
Genre.play('lofi', { clock, from: Math.floor(3.5 / clock.BAR), to: Math.ceil(7.5 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.36 });
{ const W = [[0, 3.3], [3.5, 7.5]], F = 0.03 * SR; for (const b of [drums, bass, pad, keys]) for (let i = 0; i < N; i++) { let g = 0; for (const [a, z] of W) g = Math.max(g, Math.min(1, (i - a * SR) / F + 1, (z * SR - i) / F)); g = Math.max(0, g); b.L[i] *= g; b.R[i] *= g; } }
add(fx, I.woodTick(1.3), ev.study + 0.6, 0.2); add(fx, I.paperFwip(1, 3), ev.study + 1.6, 0.25);
add(fx, I.thwack(), ev.phone, 0.6); for (let i = 0; i < 3; i++) add(fx, I.ting(m('E6') + i * 4, { gap: 0.03 }), ev.phone + 0.12 + i * 0.07, 0.12);
for (let i = 0; i < 16; i++) add(fx, I.woodTick(1.6 + (i % 2) * 0.3), ev.lapse + 0.15 + i * 0.12, 0.16);
add(fx, I.thwack(), ev.door, 0.85); add(fx, I.subBoom(0.4, 80, 30), ev.door, 0.4);
add(fx, I.paperFwip(1.2, 5), ev.grab - 0.05, 0.35);
add(fx, I.thwack(), ev.flip, 0.8); add(fx, I.scratch(0.3), ev.flip + 0.35, 0.3);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
