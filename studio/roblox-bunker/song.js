// THE SOUND: a chill lo-fi beat + game blips in the bunker, a rumble, the ceiling BURSTS (thwack + sub + debris),
// Mama lands (thud), a dun-dun on Hamoudi's shock, a smug ting, a record scratch on the freeze.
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
const { chordAt } = makeChords(clock, { Fmaj7: { notes: ['E4', 'A4', 'C5'], bass: 'F1' }, Em7: { notes: ['D4', 'G4', 'B4'], bass: 'E1' }, Dm7: { notes: ['C4', 'F4', 'A4'], bass: 'D2' }, Cmaj7: { notes: ['B3', 'E4', 'G4'], bass: 'C2' } }, [[0, 0, 4, 'Fmaj7'], [1, 0, 4, 'Em7'], [2, 0, 4, 'Dm7'], [3, 0, 4, 'Cmaj7'], [4, 0, 4, 'Fmaj7'], [5, 0, 4, 'Em7']]);
Genre.play('lofi', { clock, from: 0, to: ev.rumble, chordAt, buses: { drums, bass, pad, keys }, gain: 0.55 });
for (let i = 0; i < 6; i++) add(fx, I.pulse(m('E6') + (i % 3) * 3, 0.08, { duty: 0.25, decay: 20 }), 0.6 + i * 0.55, 0.06);
// rumble
add(fx, I.subBoom(0.85, 45, 38), ev.rumble, 0.5); add(fx, I.noiseSweep(0.8, 80, 400, { q: 0.7, pink: true, shape: (x) => x }), ev.rumble, 0.3);
// the ceiling bursts
add(fx, I.thwack(), ev.brk, 1.0); add(fx, I.subBoom(1.0, 80, 30), ev.brk, 0.7);
for (let k = 0; k < 10; k++) add(fx, I.woodTick(0.6 + (k % 4) * 0.2), ev.brk + 0.12 + k * 0.035, 0.2, (k % 2) - 0.5);
// Mama lands
add(fx, I.thud(70, 0.16, 7), ev.land, 0.9); add(fx, I.subBoom(0.6, 60, 30), ev.land, 0.5);
// Hamoudi's shock: dun-dun-DUN
for (const [dt, n, g] of [[0, 'D2', 0.45], [0.2, 'D2', 0.45], [0.45, 'C#2', 0.65]]) add(bass, I.bass(m(n), 0.4, { bright: 0.6, sub: 1 }), ev.shock + dt, g);
add(fx, I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), ev.shock - 0.08, 0.15);
add(fx, I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), ev.smug - 0.08, 0.15);
for (const [dt, n] of [[0, 'G6'], [0.08, 'D7']]) add(fx, I.ting(m(n), { gap: 0.03 }), ev.smug + dt, 0.18);
add(fx, I.scratch(0.3), ev.end - 0.05, 0.55);
for (const n of [m('F3'), m('A3'), m('C4')]) add(keys, I.harmonium(n, 0.8, { attack: 0.03, release: 0.6, bright: 0.9, seed: n }), ev.end + 0.25, 0.07);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
