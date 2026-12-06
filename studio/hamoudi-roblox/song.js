// THE SOUND: a bright chiptune/EDM obby groove under the game shots, a "boing" on the avatar's jump, a chat ping on
// the cut to Mama (the music drops to a sneaky bass), a hop sound per platform in the speedrun, a fanfare + firework on
// the crown, a sad trombone on the tears, a ticking clock at 3 AM, a hit on "shush!" and a record scratch on the freeze.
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
  C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' }, Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' },
}, [[0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'], [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'C']]);
const addAny = (b, s, at, g, pan = 0) => { if (s && s.L) b.addStereo(s.L, s.R, at, g); else b.addMono(s, at, g, pan); };

// game groove: chiptune in the hook, EDM for the speedrun
Genre.play('chiptune', { clock, from: 0, to: ev.ping - 0.05, chordAt, buses: { drums, bass, pad, keys }, gain: 0.5 });
Genre.play('edm', { clock, from: ev.run, to: ev.crown - 0.05, chordAt, buses: { drums, bass, pad, keys }, gain: 0.55 });
// game join chime at the start + the jump boing
for (const [dt, n] of [[0.02, 'C6'], [0.1, 'E6'], [0.18, 'G6']]) addAny(fx, I.ting(m(n), { gap: 0.03 }), dt, 0.18);
addAny(fx, I.boing(), ev.jump, 0.55);
// the chat ping on the cut + a sneaky bass line while Mama investigates
for (const [dt, n] of [[0, 'A6'], [0.09, 'E7']]) addAny(fx, I.ting(m(n), { gap: 0.02 }), ev.ping + dt, 0.42);
addAny(fx, I.pop(1800), ev.ping, 0.5);
for (let i = 0; i < 12; i++) { const n = ['A2', 'C3', 'E3', 'D#3', 'D3', 'C3'][i % 6]; addAny(bass, I.bass(m(n), 0.2, { bright: 0.5, sub: 1 }), ev.ping + 0.4 + i * 0.27, 0.35); }
for (let i = 0; i < 6; i++) addAny(keys, I.pizz(m(['A4', 'C5', 'E5', 'D#5', 'D5', 'C5'][i]), { seed: i }), ev.ping + 0.53 + i * 0.54, 0.12);
addAny(fx, I.pop(2600), 4.75, 0.25); // her reply pops into the chat
// speedrun: whoosh in, a hop per platform
addAny(fx, I.noiseSweep(0.3, 600, 6000, { q: 1.2, pink: true, shape: (x) => x }), ev.run - 0.2, 0.3);
for (let k = 0; k < 9; k++) addAny(fx, I.pulse(m('C5') + k, 0.12, { duty: 0.25, decay: 18, slide: 12 }), ev.run + 0.15 + k * 0.245, 0.16);
// the crown: hit + fanfare + fireworks
addAny(fx, I.thwack(), ev.crown, 0.8); addAny(fx, I.subBoom(0.9, 90, 38), ev.crown, 0.6);
for (const n of ['C4', 'E4', 'G4', 'C5']) addAny(keys, I.brassNote(m(n), 0.7, { stab: false, bright: 1.1, seed: m(n) }), ev.crown + 0.02, 0.12);
for (const [dt, n] of [[0.05, 'C6'], [0.12, 'E6'], [0.19, 'G6'], [0.26, 'C7']]) addAny(fx, I.ting(m(n), { gap: 0.04 }), ev.crown + dt, 0.16);
addAny(fx, I.fireworkBurst(29, 1), ev.crown + 0.15, 0.35);
// tears: sad trombone
addAny(fx, I.bwomp(), ev.cry + 0.05, 0.42);
// 3 AM: low drone + the clock ticking
addAny(fx, I.subBoom(3.0, 48, 40), ev.night, 0.18);
for (let tt = ev.night + 0.1; tt < ev.shut - 0.1; tt += 0.5) addAny(fx, I.woodTick(1.2), tt, 0.22);
// shush!: punch-in hit
addAny(fx, I.thwack(), ev.shut - 0.1, 0.45);
// the freeze: record scratch + a chord under the end card
addAny(fx, I.scratch(0.3), ev.end - 0.08, 0.6);
for (const n of [m('C4'), m('E4'), m('G4')]) addAny(keys, I.harmonium(n, 0.9, { attack: 0.03, release: 0.6, bright: 0.9, seed: n }), ev.end + 0.25, 0.07);
// whooshes on cuts
for (const at of [ev.run, ev.cry, ev.night, ev.shut - 0.1]) addAny(fx, I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), at - 0.08, 0.15);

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
