// THE SOUND: a game groove until the blackout cuts everything (power-down + sub), silence and crickets, the candle chord, three sputtering pulls, the generator roars, a sad trombone on GAME OVER.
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

Genre.play('edm', { clock, from: 0, to: ev.cut - 0.02, chordAt, buses: { drums, bass, pad, keys }, gain: 0.5 });
for (let i = 0; i < 8; i++) add(fx, I.pulse(m('C6') + (i % 4) * 2, 0.07, { duty: 0.25, decay: 22 }), 1.8 + i * 0.17, 0.08);
// blackout
add(fx, I.noiseSweep(0.6, 3000, 80, { q: 0.9, pink: true, shape: (x) => Math.exp(-x * 3) }), ev.cut, 0.5); add(fx, I.subBoom(0.9, 70, 25), ev.cut, 0.8); add(fx, I.tvClick(), ev.cut, 0.7);
for (let tt = ev.cut + 0.6; tt < ev.mama; tt += 0.45) add(fx, I.ting(m('E7') + (Math.round(tt * 10) % 2), { gap: 0.02 }), tt, 0.03);
// candle
for (const n of [m('A3'), m('C4'), m('E4')]) add(keys, I.harmonium(n, 1.2, { attack: 0.2, release: 0.6, bright: 0.6, seed: n }), ev.mama, 0.06);
// the pulls + start
for (const p of [ev.pull1, ev.pull2, ev.pull3]) { add(fx, I.noiseSweep(0.25, 400, 2500, { q: 1.2, pink: true, shape: (x) => x }), p, 0.25); for (let k = 0; k < 4; k++) add(fx, I.thud(60 + k * 8, 0.06, k + 2), p + 0.18 + k * 0.07, 0.35 - k * 0.07); }
add(fx, I.subBoom(1.0, 55, 40), ev.start, 0.7); add(fx, I.thwack(), ev.start, 0.5);
for (let tt = ev.start; tt < ev.back; tt += 0.05) add(fx, I.thud(55, 0.04, 5), tt, 0.18);
// game over
add(fx, I.bwomp(), ev.back + 0.1, 0.45);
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
