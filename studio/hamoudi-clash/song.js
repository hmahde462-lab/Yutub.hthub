// THE SOUND: a light chiptune game groove under ElevenLabs voices (audio/l1..l3.wav), a ticking time-lapse + riser,
// the chest boom on ev.open, a sad trombone on the duplicate, and the slipper thwack on ev.whack.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const U = require('./engine/util');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;
const { makeChords } = require('./engine/music');

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), verb = bus(), voice = bus();

const { chordAt } = makeChords(clock, {
  C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G2' },
  Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F2' },
}, [[0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'], [5, 0, 4, 'G'], [6, 0, 4, 'F'], [7, 0, 4, 'C']]);

// bars 0-2: playful game groove; the time-lapse (ev.wait..ev.open) swaps drums for ticking + a riser
Genre.play('chiptune', { clock, from: 0, to: 2, chordAt, buses: { drums, bass, pad, keys }, gain: 0.5, chords: false });
for (let t = ev.wait; t < ev.open - 0.05; t += 0.12) fx.addMono(I.woodTick(1 + 0.35 * ((t * 8) % 2)), t, 0.2, ((t * 8) % 2) - 0.5);
fx.addMono(I.noiseSweep(ev.open - ev.wait, 200, 7000, { q: 1.1, pink: true, shape: (x) => x * x }), ev.wait, 0.2);
// the chest bursts: boom + chime + a shimmer
fx.addMono(I.subBoom(1.2, 90, 36), ev.open, 0.6);
fx.addMono(I.crash ? I.crash(2) : I.pop(1200), ev.open, 0.3);
for (const [dt, n] of [[0, 'E5'], [0.07, 'G5'], [0.14, 'C6']]) fx.addMono(I.ting(m(n), { gap: 0.05 }), ev.open + dt, 0.28);
// the duplicate card: a sad trombone
fx.addMono(I.bwomp(), ev.reveal + 0.6, 0.5);
// shot cuts: whooshes; the card lands; the DUPLICATE stamp slams; a sad descending line while he cries
for (const at of [ev.face, ev.wait, ev.cry, ev.walk]) fx.addMono(I.noiseSweep(0.22, 600, 5000, { q: 1.4, pink: true }), at - 0.08, 0.22);
fx.addMono(I.whistle ? I.whistle(0.3) : I.pop(1500), ev.reveal, 0.08);
fx.addMono(I.pop(900), ev.land, 0.35);
fx.addMono(I.thwack(), ev.stamp, 0.8); fx.addMono(I.subBoom(0.7, 70, 30), ev.stamp, 0.6);
for (const [i, n] of ['E5', 'D5', 'C5', 'B4', 'A4'].entries()) fx.addMono(I.ting(m(n), { gap: 0.2 }), ev.cry + 0.15 + i * 0.32, 0.12);
// Mama appears: a dramatic sting
fx.addMono(I.subBoom(1.4, 55, 28), ev.mama, 0.7); fx.addMono(I.noiseSweep(0.6, 3000, 200, { q: 1, pink: true }), ev.mama, 0.25);
// mama's footsteps and the slipper
for (let t = ev.walk; t < ev.walk + 0.6; t += 0.2) fx.addMono(I.woodTick(0.5), t, 0.18, 0.4);
fx.addMono(I.whistle ? I.whistle(0.45) : I.pop(900), ev.raise - 0.1, 0.12);
fx.addMono(I.thwack(), ev.whack, 1.0);
fx.addMono(I.subBoom(0.5, 120, 50), ev.whack, 0.5);
fx.addMono(I.boing(), ev.whack + 0.3, 0.3);

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const music = [drums, bass, pad, keys];
MIX.duck(music, voice, { depth: 0.6 });
const stems = { drums, bass, pad, keys, fx, voice, verb: room };
const GAIN = { drums: 0.8, bass: 0.6, pad: 0.8, keys: 0.9, fx: 1, voice: 1.4, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 0.4, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
