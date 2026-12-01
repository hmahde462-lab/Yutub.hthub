// THE SONG: action-comedy groove + sirens, engine, slipper whoosh, explosion, 7th-star sting, and the voice lines.
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), brass = bus(), fx = bus(), vox = bus(), verb = bus(), dly = bus();

// ---------- helpers ----------
function siren(len, f0, f1, rate) { // two-tone police siren
  const n = Math.floor(len * SR), o = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = Math.floor(t * rate) % 2 ? f1 : f0; ph += f / SR; const e = Math.min(1, t / 0.1, (len - t) / 0.2); o[i] = (Math.sin(2 * Math.PI * ph) * 0.7 + Math.sin(4 * Math.PI * ph) * 0.2) * e; }
  return o;
}
function rumble(len, f) { // engine / rotor drone
  const n = Math.floor(len * SR), o = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += (f + 6 * Math.sin(t * 3)) / SR; const e = Math.min(1, t / 0.15, (len - t) / 0.2); o[i] = (((ph % 1) * 2 - 1) * 0.5 + Math.sin(2 * Math.PI * ph * 0.5) * 0.5) * e; }
  return o;
}
function chop(len, rate) { // helicopter blades: noise chopped at `rate`
  const n = Math.floor(len * SR), o = new Float32Array(n); let s = 7;
  for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; const t = i / SR, g = Math.pow(Math.max(0, Math.sin(Math.PI * t * rate)), 6); const e = Math.min(1, t / 0.2, (len - t) / 0.2); o[i] = ((s / 4294967296) * 2 - 1) * g * e; }
  return o;
}

// ---------- drums: light groove in the room, full on in the chase, stop for the hit ----------
const K = I.kick({ punch: 1.1 }), SN = I.snare(), CL = I.clap(), HC = I.hat(false, 11), HO = I.hat(true, 14), CR = I.crash(18);
const kicks = [];
const gap = (t) => (t > ev.hit - BEAT / 2 && t < ev.hit + 0.02) || (t > ev.seven - BEAT / 2 && t < ev.seven + 0.02) || t >= ev.end + 1.6;
clock.eachStep(0, 12, 16, (t, b, s) => {
  if (t >= DURATION || gap(t)) return;
  const chase = t >= ev.game && t < ev.react, big = t >= ev.seven;
  if (t < ev.game) { // room: tiptoe groove
    if (s % 8 === 0) { drums.addMono(K, t, 0.55); kicks.push(t); }
    if (s % 8 === 4) drums.addMono(I.rim(1, s), t, 0.25);
    if (s % 4 === 2) drums.addMono(HC, t, 0.1);
    return;
  }
  if (s % 4 === 0) { drums.addMono(K, t, chase ? 0.9 : 0.75); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(SN, t, 0.45); drums.addMono(CL, t, 0.3); verb.addMono(CL, t, 0.2); }
  if (chase || big) { drums.addMono(HC, t, s % 2 ? 0.16 : 0.09, -0.3); if (s % 4 === 2) drums.addMono(HO, t, 0.1, 0.3); }
});
drums.addMono(CR, ev.game, 0.35); drums.addMono(CR, ev.hit, 0.55, -0.2); drums.addMono(CR, ev.seven, 0.5, 0.2);

// ---------- bass + pads ----------
clock.eachStep(0, 12, 8, (t, b, s) => {
  if (t >= ev.end + 1.6 || gap(t)) return; const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12, chase = t >= ev.game;
  if (chase) bass.addMono(I.bass(s % 2 ? R + 12 : R, BEAT / 2 * 0.8, { sub: 0.8, bright: 0.5 }), t, 0.5);
  else if (s % 4 === 0) bass.addMono(I.bass(R, BEAT * 0.9), t, 0.45);
});
for (const c of sc.chords) {
  if (c.t0 >= ev.end + 1.6) continue;
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0, { cutoff: c.t0 >= ev.game ? 2200 : 900, attack: 0.1 }); pad.addStereo(L, R, c.t0, 0.06); }
}

// ---------- brass stabs (action comedy) ----------
const stab = (t, notes, g = 0.25) => { for (const n of notes) { const a = I.brassNote(m(n), 0.25, { stab: true }); brass.addStereo(a.L, a.R, t, g); verb.addStereo(a.L, a.R, t, 0.06); } };
stab(ev.game, ['A3', 'C4', 'E4']); stab(ev.game + BEAT * 1.5, ['A3', 'C4', 'E4'], 0.18);
stab(ev.lean, ['F3', 'A3', 'C4']); stab(ev.hit, ['E3', 'G#3', 'B3', 'E4'], 0.35);
stab(ev.seven, ['A3', 'C4', 'E4', 'A4'], 0.38); stab(ev.seven + BEAT, ['C4', 'E4', 'G4'], 0.25); stab(ev.seven + BEAT * 2, ['E4', 'G#4', 'B4', 'E5'], 0.3);
stab(ev.end, ['A3', 'C4', 'E4', 'A4'], 0.3);

// ---------- fx ----------
for (const t of ev.stars) { const x = I.marimba(m('E5') + ev.stars.indexOf(t) * 2); fx.addMono(x, t, 0.32); verb.addMono(x, t, 0.12); }
fx.addMono(siren(ev.react - ev.game, 760, 980, 2.2), ev.game, 0.12, 0.35);
fx.addMono(rumble(ev.react - ev.game, 55), ev.game, 0.2);
fx.addMono(chop(ev.hit - ev.game, 13), ev.game, 0.14, -0.3);
fx.addMono(I.noiseSweep(0.3, 400, 4000, { q: 1.2 }), ev.game - 0.3, 0.3); // whip into the game
fx.addMono(I.noiseSweep(0.7, 600, 3200, { q: 2 }), ev.throw, 0.35);       // slipper whoosh
fx.addMono(I.thwack(), ev.hit, 0.8);                                        // "طاخ!"
fx.addMono(I.subBoom(1.8), ev.hit, 0.9);
fx.addMono(I.fireworkBurst(5, 1.4), ev.hit + 0.02, 0.55);
fx.addMono(I.noiseSweep(1.2, 5000, 200, { q: 0.7, pink: true }), ev.hit, 0.35); // debris falling
fx.addMono(I.noiseSweep(0.3, 300, 5000, { q: 1 }), ev.react - 0.25, 0.25);
fx.addMono(I.subBoom(1.4), ev.seven, 0.6);
const bell = I.bell(1320, 1.4, 2.5, 3.5); fx.addMono(bell, ev.seven, 0.3); verb.addMono(bell, ev.seven, 0.3); dly.addMono(bell, ev.seven, 0.15);
fx.addMono(I.boing(), ev.l5 + 1.15, 0.25);

// ---------- voices ----------
for (const l of sc.vo) { const b = MIX.loadAudio(l.file, { length: l.dur + 0.2 }); vox.addStereo(b.L, b.R, l.at, l.who === 'mama' ? 1.0 : 1.0); }

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.game));
const music = [drums, bass, pad, brass];
MIX.duck(music, vox, { depth: 0.55, attack: 0.03, release: 0.25 });
const stems = { drums, bass, pad, brass, fx, vox, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.85, bass: 0.8, pad: 0.8, brass: 0.75, fx: 0.9, vox: 1.6, verb: 0.6, dly: 0.5 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? 'out' : null });
MIX.highpass(mix, 30);
MIX.gate(mix, ev.hit - 0.12, ev.hit - 0.005);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const res = MIX.master(mix, 0.8, 0.84, { lufs: Number(process.env.LUFS || -14) });
MIX.writeWav('out/music.wav', mix);
console.log('out/music.wav', DURATION.toFixed(2) + 's', res && res.lufs ? `LUFS ${res.lufs.toFixed(1)}` : '');
