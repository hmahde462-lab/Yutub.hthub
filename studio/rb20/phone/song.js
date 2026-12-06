// THE SOUND: an epic angelic reveal as the box opens; a calm tea tune; a slow-motion whoosh as he trips; a plop into the tea; sad violin; Mama shrugs.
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
const { chordAt } = makeChords(clock, { C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' }, Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' } }, [[0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'], [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F']]);
Genre.play('orchestral', { clock, from: Math.floor(2.8 / clock.BAR), to: Math.ceil(5.7 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.38 });
Genre.play('orchestral', { clock, from: Math.floor(5.8 / clock.BAR), to: Math.ceil(8.5 / clock.BAR), chordAt, buses: { drums, bass, pad, keys }, gain: 0.38 });
{ const W = [[2.8, 5.7], [5.8, 8.5]], F = 0.03 * SR; for (const b of [drums, bass, pad, keys]) for (let i = 0; i < N; i++) { let g = 0; for (const [a, z] of W) g = Math.max(g, Math.min(1, (i - a * SR) / F + 1, (z * SR - i) / F)); g = Math.max(0, g); b.L[i] *= g; b.R[i] *= g; } }
add(fx, I.noiseSweep(1.2, 400, 3000, { q: 1.4, pink: true, shape: (x) => x * x }), ev.open - 1.2, 0.15);
add(fx, I.thwack(), ev.open, 0.6); for (let i = 0; i < 6; i++) add(fx, I.ting(m('C6') + [0, 4, 7, 12, 16, 19][i], { gap: 0.04 }), ev.open + 0.08 + i * 0.09, 0.14);
add(fx, I.woodTick(1.1), ev.walk, 0.2);
add(fx, I.thud(90, 0.1, 5), ev.trip, 0.5); add(fx, I.noiseSweep(1.3, 300, 1500, { q: 0.8, pink: true }), ev.trip + 0.1, 0.25);
add(fx, I.thwack(), ev.splash, 0.75); add(fx, I.noiseSweep(0.35, 2500, 500, { q: 0.8, pink: true }), ev.splash + 0.02, 0.35);
add(fx, I.thud(70, 0.15, 4), ev.rice, 0.35);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
