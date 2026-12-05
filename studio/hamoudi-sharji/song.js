// THE SOUND: a bouncy trap/comedy groove under the hook, a cash-register + stamp SLAM on the price, a dolly-zoom
// "dun-dun" sting on Mama, a sneaky pizzicato line while she plots, a magical reveal on the bootleg disc,
// a broken-console boot chime, a sad trombone + rain on the tears, and a record scratch on the final freeze.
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
const { chordAt } = makeChords(clock, {
  Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
}, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'C'], [7, 0, 4, 'G']]);

// hook groove (boombap) then a sneaky groove while Mama plots
Genre.play('boombap', { clock, from: 0, to: 1.85, chordAt, buses: { drums, bass, pad, keys }, gain: 0.55 });
for (let i = 0; i < 10; i++) { const n = ['A4', 'C5', 'E5', 'C5', 'A4', 'G4', 'A4', 'E5', 'D5', 'C5'][i]; const p = I.pizz(m(n), { seed: i }); if (p.L) keys.addStereo(p.L, p.R, ev.smug + 0.15 + i * 0.25, 0.14); else keys.addMono(p, ev.smug + 0.15 + i * 0.25, 0.14); }
// the price: stamp SLAM + cash register
fx.addMono(I.thwack(), ev.stamp, 1.0); fx.addMono(I.subBoom(0.7, 90, 38), ev.stamp, 0.6);
for (const [dt, n] of [[0.08, 'E6'], [0.16, 'C7']]) fx.addMono(I.ting(m(n), { gap: 0.03 }), ev.stamp + dt, 0.3);
// Mama's shock: dun-dun-DUN
for (const [dt, n, g] of [[0, 'D2', 0.5], [0.22, 'D2', 0.5], [0.5, 'C#2', 0.7]]) bass.addMono(I.bass(m(n), 0.4, { bright: 0.6, sub: 1 }), ev.mama + dt, g);
fx.addMono(I.noiseSweep(1.3, 300, 3000, { q: 1.1, pink: true, shape: (x) => x }), ev.mama, 0.2);
// the disc reveal: whoosh + shimmer + hit
fx.addMono(I.thwack(), ev.later, 0.8); fx.addMono(I.subBoom(0.8, 80, 35), ev.later, 0.5);
for (const [dt, n] of [[0.05, 'C6'], [0.12, 'E6'], [0.19, 'G6'], [0.26, 'C7']]) fx.addMono(I.ting(m(n), { gap: 0.04 }), ev.later + dt, 0.2);
// the boot: a cheap, slightly detuned console chime, then glitchy blips at 7 fps
for (const [dt, n] of [[0, 'G5'], [0.11, 'C6'], [0.22, 'E6']]) fx.addMono(I.ting(m(n) - 0.4, { gap: 0.05 }), ev.boot + dt, 0.3);
fx.addMono(I.pop(1500), ev.boot, 0.6);
for (let k = 0; k < 7; k++) fx.addMono(I.pop(2500 + k * 120, 50 + k), ev.boot + 0.6 + k / 7, 0.12, (k % 2) - 0.5);
// tears: sad trombone + rain
fx.addMono(I.bwomp(), ev.cry + 0.1, 0.45);
fx.addMono(I.noiseSweep(ev.punch - ev.cry, 3000, 3500, { q: 0.4, shape: () => 1 }), ev.cry, 0.06);
// the final freeze: record scratch
fx.addMono(I.scratch(0.3), ev.end - 0.25, 0.6);
for (const n of [m('A3'), m('C4'), m('E4')]) { const { L, R } = I.harmonium(n, 1.0, { attack: 0.03, release: 0.7, bright: 0.9, seed: n }); keys.addStereo(L, R, ev.end + 0.05, 0.07); }
// whooshes on cuts
for (const at of [ev.mama, ev.smug, ev.boot, ev.cry, ev.punch]) fx.addMono(I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), at - 0.08, 0.16);

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const music = [drums, bass, pad, keys];
MIX.duck(music, voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const stems = { drums, bass, pad, keys, fx, voice, verb: room };
const GAIN = { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
