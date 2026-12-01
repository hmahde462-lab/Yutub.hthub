// THE SOUND of part 3: battle tension (low pulse + ticking) under the final circle, a heartbeat in the close-up,
// glitch stutter while the ping climbs, a hard freeze hit, router beeps, Mama scene drone,
// a connection ping, the kill thud, and a victory fanfare for the WRONG player.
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
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), amb = bus(), verb = bus(), voice = bus();
const { chordAt } = makeChords(clock, {
  Dm: { notes: ['D4', 'F4', 'A4'], bass: 'D2' }, Bb: { notes: ['D4', 'F4', 'Bb4'], bass: 'Bb1' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, A: { notes: ['C#4', 'E4', 'A4'], bass: 'A1' },
  F: { notes: ['F4', 'A4', 'C5'], bass: 'F2' },
}, [[0, 0, 4, 'Dm'], [1, 0, 4, 'Bb'], [6, 0, 4, 'F'], [7, 0, 4, 'C']]);

// final circle tension: a low pulse on the beat and a clock tick on 8ths until the freeze
for (let t = 0; t < ev.freeze - 0.05; t += 0.5) bass.addMono(I.bass(m('D1'), 0.3, { bright: 0.3, sub: 1 }), t, 0.5);
for (let t = 0.25; t < ev.freeze - 0.05; t += 0.25) fx.addMono(I.woodTick(1.3), t, 0.1, (t * 4) % 2 ? 0.3 : -0.3);
fx.addMono(I.noiseSweep(ev.face, 200, 1200, { q: 1.5, pink: true, shape: (x) => x }), 0, 0.12);
// the killfeed pop
fx.addMono(I.pop(1600), ev.kill, 0.4);
// close-up heartbeat
for (let t = ev.face + 0.1; t < ev.aim; t += 0.42) fx.addMono(I.heartbeat ? I.heartbeat() : I.subBoom(0.3, 60, 40), t, 0.6);
// scope in
fx.addMono(I.noiseSweep(0.25, 800, 3000, { q: 2 }), ev.aim + 0.05, 0.2);
// lag: glitchy stutter blips that speed up
for (let i = 0; i < 12; i++) { const t = ev.lag + (ev.freeze - ev.lag) * Math.sqrt(i / 12); if (t < ev.freeze - 0.04) fx.addMono(I.pop(3200 - i * 150, 40 + i), t, 0.3, (i % 2) - 0.5); }
// FREEZE: a hard digital hit, then silence
fx.addMono(I.tvClick ? I.tvClick() : I.pop(500), ev.freeze, 0.9);
fx.addMono(I.subBoom(0.6, 80, 30), ev.freeze, 0.6);
fx.addMono(I.noiseSweep(0.3, 6000, 300, { q: 0.7, shape: (x) => Math.exp(-x * 5) }), ev.freeze, 0.4);
// no internet: error beep
fx.addMono(I.ting(m('A4'), { gap: 0.12 }), ev.noNet, 0.25);
// scream scene: router error beeps
for (let t = ev.scream + 0.1; t < ev.mama - 0.2; t += 0.5) fx.addMono(I.ting(m('E6'), { gap: 0.06 }), t, 0.05);
// mama scene: a low drone
fx.addMono(I.subBoom(3.0, 46, 40), ev.mama, 0.25);
// connection back: a bright ping
for (const [dt, n] of [[0, 'C6'], [0.07, 'G6']]) fx.addMono(I.ting(m(n), { gap: 0.04 }), ev.back + dt, 0.3);
fx.addMono(I.noiseSweep(0.4, 300, 4000, { q: 1.4, pink: true }), ev.back, 0.25);
// you were killed: a thud + sad bwomp
fx.addMono(I.thwack(), ev.dead, 0.6); fx.addMono(I.bwomp(), ev.dead + 0.02, 0.3);
// chicken dinner fanfare (for the other guy)
Genre.play('chiptune', { clock, from: 6.75, to: 7.4, chordAt, buses: { drums, bass, pad, keys }, gain: 0.6, chords: false });
for (const [dt, n] of [[0, 'C5'], [0.12, 'E5'], [0.24, 'G5'], [0.36, 'C6']]) { const { L, R } = I.brassNote(m(n), 0.3, { stab: true, bright: 1.2, seed: dt * 100 }); keys.addStereo(L, R, ev.dinner + dt, 0.12); }
fx.addMono(I.thwack(), ev.dinner, 0.9); fx.addMono(I.clap({ spread: 1.4 }), ev.dinner, 0.7); fx.addMono(I.subBoom(0.8, 90, 40), ev.dinner, 0.5);
// whooshes on the cuts
for (const at of [ev.face, ev.aim, ev.scream, ev.mama]) fx.addMono(I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), at - 0.08, 0.18);

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const music = [drums, bass, pad, keys];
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
