// البرد — Mama dresses him in seven sweaters before school; he turns into a ball and rolls down the stairs. t ∈ [0, 9.6]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0xBFD6E8);
const R = livingRoom({ night: false }); R.lamp.intensity = 16; R.hemi.intensity = 1.15;
{ const g = R.screen.g; g.fillStyle = '#2A4A6C'; g.fillRect(0, 0, 640, 384); g.fillStyle = '#FFFFFF'; g.font = '900 90px sans-serif'; g.textAlign = 'center'; g.fillText('3°C ❄', 320, 220); R.screen.t.needsUpdate = true; }
// landing + stairs down along +x (front of the room)
const SZ = 3.2; part(7.6, 4, 4.4, '#9A7A5A', { x: -6.8, y: 2, z: SZ, studs: false });
for (let i = 0; i < 10; i++) part(1.0, 4 - i * 0.4, 4.4, i % 2 ? '#A8886A' : '#9A7A5A', { x: -2.5 + i, y: (4 - i * 0.4) / 2, z: SZ, studs: false });
for (let i = 0; i < 10; i++) part(0.15, 2.4, 0.15, '#5E3A20', { x: -2.5 + i, y: 4 - i * 0.4 + 1.2, z: SZ + 2.1, studs: false });
// cast
const PIV = group(); const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي 🥶', tagCol: '#FFFFFF' }); PIV.add(HAM.root);
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🧶', tagCol: '#FFD23A' });
const COLS = ['#E53935', '#FDD835', '#43A047', '#8E24AA', '#FB8C00', '#00ACC1', '#EC407A'];
const LAYERS = COLS.map((c, i) => { const s = 1 + (i + 1) * 0.2; const m = mesh(new THREE.BoxGeometry(2.1 * s, 2.1 + i * 0.18, 1.1 * s + i * 0.12), M(c, { roughness: 0.9 }), 0, 2.95 - i * 0.1, 0, HAM.body); m.visible = false; return m; });
const SCARF = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.6, 16), M('#C62828', { roughness: 0.9 }), 0, 4.15, 0, HAM.body); SCARF.scale.set(1.6, 1, 1.4);
const SWEATER = part(2.4, 2.0, 0.3, COLS[0], { studs: false });
const T = { dress: 1.7, step: 0.36, stuck: 4.4, tip: 6.8, land: 8.6, end: 9.6 };
const nOn = (t) => Math.max(0, Math.min(7, Math.floor((t - T.dress) / T.step) + 1));
window.renderAt = (t) => {
  const n = t < T.dress ? 0 : nOn(t);
  LAYERS.forEach((l, i) => (l.visible = i < n)); SCARF.visible = n >= 7;
  const puff = 1 + n * 0.12;
  HAM.aL.position.x = -1.5 * puff; HAM.aR.position.x = 1.5 * puff; HAM.aL.scale.setScalar(1 + n * 0.08); HAM.aR.scale.setScalar(1 + n * 0.08);
  // Mama hands over the next sweater
  place(MAMA, -8.4, 4, SZ, Math.PI / 2); pose(MAMA, {}); MAMA.face(t < T.tip ? 'mamaKind' : 'mamaShock'); MAMA.tag.visible = t > 0.2 && t < T.dress;
  const handing = t >= T.dress - 0.4 && t < T.dress + 7 * T.step; MAMA.aR.rotation.x = MAMA.aL.rotation.x = handing ? -1.4 + Math.sin(t * 17) * 0.2 : -0.2;
  SWEATER.visible = handing && n < 7; if (SWEATER.visible) { const ph = ((t - T.dress + 0.4) % T.step) / T.step; SWEATER.material.color.set(COLS[Math.min(6, n)]); SWEATER.position.set(-7.0 + ph * 1.8, 7.2, SZ); SWEATER.rotation.set(0, Math.PI / 2, ph * 0.6); }
  // Hamoudi: on the landing → tips over → rolls down the stairs → a ball on the floor
  pose(HAM, {}); HAM.root.rotation.set(0, 0, 0);
  if (t < T.tip) {
    PIV.position.set(-4.6, 4 + 2.8, SZ); PIV.rotation.set(0, 0, 0); place(HAM, 0, -2.8, 0, -0.25);
    HAM.aL.rotation.z = -0.35 * n / 7; HAM.aR.rotation.z = 0.35 * n / 7; HAM.body.rotation.z = t >= T.stuck ? Math.sin(t * 5) * 0.06 : 0;
    HAM.face(t < T.dress ? 'hamSleep' : t < T.stuck ? 'hamShock' : 'hamCry');
  } else {
    HAM.body.rotation.z = 0; const k = clamp((t - T.tip) / (T.land - T.tip)); const x = -4.6 + 12 * ease(k);
    const stepY = Math.max(0, 4 - Math.max(0, x + 3) * 0.4);
    PIV.position.set(x, stepY + 2.8 + Math.abs(Math.sin(k * Math.PI * 9)) * 0.5 * (1 - k), SZ); PIV.rotation.set(0, 0, t >= T.land ? 0 : -Math.min(1, (t - T.tip) / 0.3) * Math.PI / 2 - ease(k) * Math.PI * 6); if (t >= T.land) PIV.rotation.z = Math.sin((t - T.land) * 9) * 0.15 * Math.max(0, 1 - (t - T.land));
    place(HAM, 0, -2.8, 0, t >= T.land ? -0.5 : -Math.PI / 2); HAM.face(t < T.land ? 'hamShock' : 'hamCry');
  }
  HAM.tag.visible = false;
  const P = PIV.position;
  cams(t, [
    { t: [0, T.dress], p: [-6.4, 7.6, 12.0], p2: [-6.4, 7.4, 11.0], l: [-6.4, 6.8, SZ], fov: 46 },                             // "dress warm, it's cold!"
    { t: [T.dress, T.stuck], p: [-4.2, 7.8, 11.4], l: [-4.8, 7.0, SZ], fov: 40, fov2: 54 },                                      // layer… after layer…
    { t: [T.stuck, T.tip], p: [-4.4, 8.8, 9.4], p2: [-4.5, 8.8, 8.6], l: [-4.6, 8.4, SZ], fov: 42, hand: 0.01 },                  // "I can't move!"
    { t: [T.tip, T.land], p: [2.4, 6.6, 18.0], l: [P.x, 3.6, SZ], fov: 56 },                                                       // rolling down the stairs
    { t: [T.land, 20], p: [5.0, 6.8, 12.0], p2: [5.4, 6.6, 11.0], l: [7.4, 4.6, SZ], fov: 46 },                                    // a ball on the floor
  ], [{ at: T.land, amp: 0.18, dur: 0.35 }]);
  composer.render(); return true;
};
window.READY = true;
