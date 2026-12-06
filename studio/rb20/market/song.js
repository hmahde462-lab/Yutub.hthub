// THE SOUND: a bazaar desi groove; a clock tick-tock through the time-lapse; a hit when he gives up the whole stall; wheels rumbling away.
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
Genre.play('desi', { clock, from: 0, to: 2.5, chordAt, buses: { drums, bass, pad, keys }, gain: 0.42 });
Genre.play('desi', { clock, from: 7.5, to: 9.55, chordAt, buses: { drums, bass, pad, keys }, gain: 0.42 });
add(fx, I.thwack(), ev.night, 0.5); add(fx, I.subBoom(0.4, 80, 30), ev.night, 0.4);
for (let tt = ev.night + 0.2; tt < ev.plead; tt += 0.25) add(fx, I.woodTick(1 + ((tt * 4) % 2) * 0.3), tt, 0.18);
add(fx, I.thwack(), ev.give, 0.7); add(fx, I.subBoom(0.5, 75, 28), ev.give, 0.6);
for (let i = 0; i < 8; i++) add(fx, I.thud(90 + (i % 2) * 20, 0.08, i), ev.drag + 0.1 + i * 0.2, 0.25);
for (const l of sc.vo) { const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION }); for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; } }
MIX.duck([drums, bass, pad, keys], voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const mix = MIX.mixdown({ drums, bass, pad, keys, fx, voice, verb: room }, { drums: 0.8, bass: 0.7, pad: 0.8, keys: 0.9, fx: 1, voice: 1.45, verb: 0.3 }, { stemDir: null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 0.35, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
