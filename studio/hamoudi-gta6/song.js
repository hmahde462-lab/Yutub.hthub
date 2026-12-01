// THE SOUND of part 5: a Vice City synthwave groove (808 + pads), police sirens rising with the wanted level,
// a TV news sting for Mama's POV, a freeze-frame hit on the character intro, a tension drone under the angry line,
// the slipper whoosh + THWACK on WASTED, then the death tone.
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
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), fx = bus(), siren = bus(), verb = bus(), voice = bus();
const { chordAt } = makeChords(clock, {
  Am: { notes: ['C4', 'E4', 'A4'], bass: 'A1' }, F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' }, C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
}, [[0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'Am']]);

// Vice City groove until Mama walks in, then it drops to pads; back for the intro card
Genre.play('edm', { clock, from: 0, to: 2.7, chordAt, buses: { drums, bass, pad, keys }, gain: 0.5 });
Genre.play('edm', { clock, from: 4.47, to: 5.5, chordAt, buses: { drums, bass, pad, keys }, gain: 0.45 });
// police sirens: a wailing two-tone sweep while the stars climb and on the chase shots
function wail(t0, dur, g) {
  const n = Math.round(dur * SR), b = new Float32Array(n);
  let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, f = 700 + 350 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.9 * t)); ph += 2 * Math.PI * f / SR; b[i] = Math.sin(ph) * 0.4 * Math.min(1, t * 4, (dur - t) * 4); }
  siren.addMono(b, t0, g, 0.3);
}
wail(ev.stars, ev.mama - ev.stars, 0.18);
wail(ev.news, ev.back - ev.news, 0.1);
// news sting for Mama's POV
for (const [dt, n] of [[0, 'E5'], [0.12, 'B5'], [0.24, 'E6']]) { const { L, R } = I.brassNote(m(n), 0.25, { stab: true, bright: 1.1, seed: dt * 100 }); keys.addStereo(L, R, ev.news + dt, 0.1); }
// freeze-frame hit on the character intro + a cool synth line under it
fx.addMono(I.thwack(), ev.intro, 0.9); fx.addMono(I.subBoom(0.9, 90, 40), ev.intro, 0.6);
fx.addMono(I.noiseSweep(0.3, 5000, 400, { q: 0.8, shape: (x) => Math.exp(-x * 5) }), ev.intro, 0.35);
for (const [i, n] of ['A4', 'C5', 'E5', 'A5'].entries()) fx.addMono(I.ting(m(n), { gap: 0.1 }), ev.intro + 0.3 + i * 0.25, 0.12);
// angry Mama: tension drone + heartbeat
fx.addMono(I.subBoom(2.6, 50, 42), ev.angry, 0.25);
for (let t = ev.angry + 0.1; t < ev.wasted - 0.5; t += 0.5) fx.addMono(I.heartbeat(), t, 0.45);
// the slipper flies (whoosh) and lands: THWACK + WASTED tone
fx.addMono(I.noiseSweep(0.4, 400, 5000, { q: 1.2, pink: true, shape: (x) => x }), ev.wasted - 0.42, 0.35);
fx.addMono(I.thwack(), ev.wasted, 1.0); fx.addMono(I.subBoom(1.4, 70, 25), ev.wasted, 0.7);
for (const n of [m('A2'), m('E3')]) { const { L, R } = I.harmonium(n, 1.2, { attack: 0.01, release: 0.8, bright: 0.5, seed: n }); keys.addStereo(L, R, ev.wasted + 0.05, 0.08); }
// whooshes on cuts
for (const at of [ev.face, ev.chase, ev.mama, ev.news, ev.back, ev.angry]) fx.addMono(I.noiseSweep(0.2, 700, 5000, { q: 1.4, pink: true }), at - 0.08, 0.16);

// ---------- the voices ----------
for (const l of sc.vo) {
  const b = MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, length: DURATION });
  for (let i = 0; i < N; i++) { voice.L[i] += b.L[i] || 0; voice.R[i] += b.R[i] || 0; }
}
// ---------- mix ----------
const music = [drums, bass, pad, keys, siren];
MIX.duck(music, voice, { depth: 0.6 });
const room = reverb(verb, { room: 0.4, damp: 0.5 });
const stems = { drums, bass, pad, keys, fx, siren, voice, verb: room };
const GAIN = { drums: 0.8, bass: 0.6, pad: 0.8, keys: 0.9, fx: 1, siren: 1, voice: 1.45, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 0.45, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS`);
