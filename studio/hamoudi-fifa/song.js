// THE SOUND of part 4: a stadium (crowd bed + chants), an epic orchestral build to the penalty, heartbeat + held breath,
// Mama's calm line over a soft room tone, a SPARK + click that kills everything, dead silence, the heater whoosh-igniting,
// his scream, a final whistle + sad trombone on the scoreboard, and a warm end chord.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const U = require('./engine/util');
const sc = require('./score');
const { DURATION, m, ev, clock } = sc;
const { makeChords } = require('./engine/music');

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), crowd = bus(), verb = bus(), voice = bus();
const rng = U.mulberry32(9);
const { chordAt } = makeChords(clock, {
  Dm: { notes: ['D4', 'F4', 'A4'], bass: 'D2' }, Bb: { notes: ['D4', 'F4', 'Bb4'], bass: 'Bb1' }, F: { notes: ['F4', 'A4', 'C5'], bass: 'F2' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' },
}, [[0, 0, 4, 'Dm'], [1, 0, 4, 'Bb'], [2, 0, 4, 'F'], [7, 0, 4, 'Dm']]);

// stadium: a pink-noise crowd bed (louder on the TV shots), random shouts
crowd.addMono(I.noiseSweep(ev.mama, 500, 900, { q: 0.5, pink: true, shape: () => 1 }), 0, 0.22);
for (let i = 0; i < 22; i++) { const t = rng() * (ev.mama - 0.4); crowd.addMono(I.voice(m('A3') + Math.floor(rng() * 8), 0.3 + rng() * 0.3, { syl: rng() < 0.5 ? 'o' : 'e', type: 'tenor', seed: 40 + i, glide: 2, breath: 0.25, shout: 1.2 }), t, 0.05, (rng() - 0.5) * 1.4); }
// orchestral build into the penalty: timpani rolls + brass swell
Genre.play('orchestral', { clock, from: 0, to: 2.2, chordAt, buses: { drums, bass, pad, keys }, gain: 0.55 });
for (let t = ev.pen; t < ev.mama - 0.1; t += 0.42) fx.addMono(I.heartbeat(), t, 0.7);
fx.addMono(I.noiseSweep(ev.mama - ev.pen, 200, 4000, { q: 1.2, pink: true, shape: (x) => x * x }), ev.pen, 0.18);
// whooshes on the cuts
for (const at of [ev.face, ev.pen, ev.mama, ev.socket]) fx.addMono(I.noiseSweep(0.22, 700, 5000, { q: 1.4, pink: true }), at - 0.09, 0.2);
// Mama: soft room tone + a lamp hum
fx.addMono(I.noiseSweep(ev.socket - ev.mama, 120, 160, { q: 4, pink: true, shape: () => 1 }), ev.mama, 0.06);
// THE UNPLUG: spark crackle + a hard click + a sub drop; everything else cuts out
fx.addMono(I.tvClick(), ev.unplug, 1.0);
fx.addMono(I.noiseSweep(0.25, 7000, 2000, { q: 0.6, shape: (x) => Math.exp(-x * 6) }), ev.unplug, 0.6);
for (let k = 0; k < 6; k++) fx.addMono(I.pop(4000 + k * 300, 70 + k), ev.unplug + 0.02 + k * 0.035, 0.25, (k % 2) - 0.5);
fx.addMono(I.subBoom(0.6, 70, 28), ev.unplug, 0.7);
// the heater ignites: a soft whoosh + a warm low drone
fx.addMono(I.noiseSweep(0.8, 200, 1400, { q: 0.8, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.scream + 0.05, 0.25);
fx.addMono(I.subBoom(2.8, 55, 45), ev.scream + 0.3, 0.2);
// FINAL WHISTLE + scoreboard slam + sad trombone, then a warm chord for the end card
fx.addMono(I.whistle(0.7), ev.score, 0.55);
fx.addMono(I.thwack(), ev.score, 0.8); fx.addMono(I.subBoom(0.8, 90, 40), ev.score, 0.5);
fx.addMono(I.bwomp(), ev.score + 0.8, 0.35);
for (const n of [m('D4'), m('F4'), m('A4'), m('D5')]) { const { L, R } = I.harmonium(n, 1.3, { attack: 0.05, release: 0.9, bright: 0.9, seed: n }); keys.addStereo(L, R, ev.end, 0.07); }

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const music = [drums, bass, pad, keys, crowd];
for (const b of music) MIX.gate(b, ev.unplug, ev.end - 0.01, 0.004); // the unplug kills the game audio
MIX.duck(music, voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const stems = { drums, bass, pad, keys, fx, crowd, voice, verb: room };
const GAIN = { drums: 0.8, bass: 0.6, pad: 0.8, keys: 0.9, fx: 1, crowd: 1, voice: 1.45, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 0.45, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
