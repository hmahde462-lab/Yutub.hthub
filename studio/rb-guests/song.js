// THE SOUND: urgent Mama, a sped-up chiptune with a whoosh per item flying into the wardrobe, a door SLAM, the doorbell, a CRASH when the kid opens it, a dun-dun + heartbeat on Mama.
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

for (let k = 0; k < 4; k++) add(fx, I.pulse(m('E5') + k, 0.1, { duty: 0.25, decay: 10 }), 0.1 + k * 0.6, 0.06);
Genre.play('chiptune', { clock: { ...clock, T: (b, bt = 0) => clock.T(b, bt) * 0.6 }, from: ev.clean, to: ev.slam - 0.05, chordAt, buses: { drums, bass, pad, keys }, gain: 0.5 });
for (let i = 0; i < 34; i++) add(fx, I.noiseSweep(0.12, 900, 5000, { q: 1.4, pink: true }), 3.3 + (i / 34) * 1.75, 0.05);
add(fx, I.thwack(), ev.slam, 0.9); add(fx, I.thud(80, 0.12, 6), ev.slam, 0.6);
for (const [dt, n] of [[0, 'E5'], [0.35, 'C5']]) add(fx, I.bell(m(n) > 0 ? 440 * Math.pow(2, (m(n) - 69) / 12) : 660, 0.4), ev.guests + dt, 0.25);
add(fx, I.thwack(), ev.open, 0.8); add(fx, I.subBoom(0.8, 70, 30), ev.open, 0.6); for (let k = 0; k < 14; k++) add(fx, I.woodTick(0.5 + (k % 5) * 0.25), ev.open + 0.05 + k * 0.04, 0.22, (k % 2) - 0.5);
for (const [dt, n, g] of [[0, 'D2', 0.45], [0.18, 'D2', 0.45], [0.4, 'C#2', 0.65]]) add(bass, I.bass(m(n), 0.4, { bright: 0.6, sub: 1 }), ev.rage + dt, g);
for (let tt = ev.rage + 0.7; tt < ev.end - 0.2; tt += 0.45) add(fx, I.heartbeat(), tt, 0.35);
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
