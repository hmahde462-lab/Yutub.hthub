// THE SOUND of part 2: a calm chiptune cave loop + pickaxe hits, diamond chime, PC fan hum that dies on the power cut,
// dead silence, moonlight drone, candle scene tension, power back (hum + click), creeper hiss -> explosion, sad death notes.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { DURATION, m, ev, clock, hits } = sc;
const { makeChords } = require('./engine/music');

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), amb = bus(), verb = bus(), voice = bus();
const { chordAt } = makeChords(clock, {
  Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F2' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G2' },
}, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [5, 0, 4, 'C'], [6, 0, 4, 'Am']]);

// the game music until the power dies
Genre.play('chiptune', { clock, from: 0, to: 2, chordAt, buses: { drums, bass, pad, keys }, gain: 0.45, chords: false });
// pickaxe hits: a stony tick + crunch
for (const h of hits) { fx.addMono(I.woodTick(0.55), h, 0.45); fx.addMono(I.noiseSweep(0.09, 2500, 600, { q: 0.8 }), h, 0.25); }
fx.addMono(I.thwack(), ev.reveal, 0.5);
for (const [dt, n] of [[0, 'E6'], [0.08, 'B6'], [0.16, 'E7']]) fx.addMono(I.ting(m(n), { gap: 0.04 }), ev.reveal + 0.05 + dt, 0.22);
// PC fan hum while the power is on
amb.addMono(I.noiseSweep(ev.cut, 180, 220, { q: 3, pink: true, shape: () => 1 }), 0, 0.08);
amb.addMono(I.noiseSweep(DURATION - ev.power, 180, 220, { q: 3, pink: true, shape: () => 1 }), ev.power, 0.08);
// POWER CUT: a hard click, the fan winds down, then silence
fx.addMono(I.tvClick ? I.tvClick() : I.pop(400), ev.cut, 0.9);
fx.addMono(I.subBoom(0.4, 90, 30), ev.cut, 0.5);
fx.addMono(I.noiseSweep(0.9, 400, 60, { q: 2, pink: true, shape: (x) => 1 - x }), ev.cut, 0.2);
// the scream scene: a low moonlight drone; the candle: tense heartbeat
fx.addMono(I.subBoom(2.5, 50, 40), ev.scream, 0.25);
for (let t = ev.mama + 0.1; t < ev.power - 0.2; t += 0.75) fx.addMono(I.heartbeat ? I.heartbeat() : I.subBoom(0.3, 60, 40), t, 0.45);
// POWER BACK: a click + rising hum
fx.addMono(I.tvClick ? I.tvClick() : I.pop(600), ev.power, 0.8);
fx.addMono(I.noiseSweep(0.5, 80, 900, { q: 2, pink: true }), ev.power, 0.3);
Genre.play('chiptune', { clock, from: 5.45, to: 6.2, chordAt, buses: { drums, bass, pad, keys }, gain: 0.35, chords: false });
// creeper hiss -> explosion
fx.addMono(I.noiseSweep(ev.boom - ev.hiss, 3000, 6000, { q: 0.7, shape: (x) => Math.min(1, x * 3) }), ev.hiss, 0.35);
fx.addMono(I.subBoom(1.6, 70, 25), ev.boom, 1.0);
fx.addMono(I.noiseSweep(1.0, 4000, 200, { q: 0.6, shape: (x) => Math.exp(-x * 4) }), ev.boom, 0.7);
fx.addMono(I.thwack(), ev.boom, 0.6);
// death: sad descending notes
for (const [i, n] of ['E5', 'C5', 'A4', 'E4'].entries()) fx.addMono(I.ting(m(n), { gap: 0.25 }), ev.died + 0.1 + i * 0.3, 0.14);
// whooshes on the cuts
for (const at of [ev.face, ev.mine, ev.mama]) fx.addMono(I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), at - 0.08, 0.18);

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const music = [drums, bass, pad, keys];
for (const b of [...music, amb]) MIX.gate(b, ev.cut + 0.01, ev.power - 0.01, 0.005); // the dead silence of a power cut
MIX.duck(music, voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const stems = { drums, bass, pad, keys, fx, amb, voice, verb: room };
const GAIN = { drums: 0.8, bass: 0.6, pad: 0.8, keys: 0.9, fx: 1, amb: 1, voice: 1.4, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
