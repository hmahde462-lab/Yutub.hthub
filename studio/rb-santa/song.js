// THE SOUND: a music-box Jingle Bells (public domain) as Santa squeezes in, a sting when Mama arrives, a warm chord when she softens, chomping + a bouncy groove for the meal, a THUD + boing when he gets stuck.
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

const JB = [['E5',0],['E5',0.25],['E5',0.5],['E5',1.0],['E5',1.25],['E5',1.5],['E5',2.0],['G5',2.25],['C5',2.5],['D5',2.75]];
for (const [n, dt] of JB) add(keys, I.musicBox(m(n), { seed: dt * 10 }), 0.1 + dt * 0.9, 0.22);
for (let k = 0; k < 6; k++) add(fx, I.bell(1800 + k * 120, 0.18), 0.1 + k * 0.36, 0.05);
add(fx, I.thwack(), ev.mama, 0.5); add(fx, I.subBoom(0.8, 70, 32), ev.mama, 0.5);
for (const n of [m('F3'), m('A3'), m('C4')]) add(keys, I.harmonium(n, 1.4, { attack: 0.15, release: 0.6, bright: 0.7, seed: n }), ev.soft, 0.07);
Genre.play('chiptune', { clock, from: ev.eat, to: ev.stuck - 0.05, chordAt, buses: { drums, bass, pad, keys }, gain: 0.45 });
for (let tt = ev.eat + 0.1; tt < ev.stuck - 0.1; tt += 0.22) add(fx, I.pop(700 + (Math.round(tt * 10) % 3) * 120), tt, 0.18);
add(fx, I.thud(70, 0.16, 7), ev.stuck, 0.9); add(fx, I.subBoom(0.6, 60, 30), ev.stuck, 0.5); add(fx, I.boing(), ev.stuck + 0.1, 0.35);
for (let k = 0; k < 6; k++) add(fx, I.woodTick(1.4), ev.stuck + 0.5 + k * 0.4, 0.12);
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
