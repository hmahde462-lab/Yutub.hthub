// المفاصلة — Mama haggles over one tomato for hours until the seller gives her the whole stall. t ∈ [0, 9.6]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, market, lights, part, cubeBurst, clamp, ease, hsh, M } from './kit.js';

const DAY = new THREE.Color(0x8CC8FF), DUSK = new THREE.Color(0x1A2450);
scene.background = DAY.clone();
const SUN = lights({ hemi: 1.15, sun: 2.0 }); const HEMI = scene.children.find((c) => c.isHemisphereLight); const L = { sun: SUN, hemi: HEMI };
const MK = market(); const ST = MK.stalls[2]; // the stall: group at (-2, 0, -4)
MK.stalls.forEach((g) => g.children.forEach((c) => { if (Math.abs(c.position.y - 5.1) < 0.01) c.visible = false; }));
ST.children.forEach((c) => { if (Math.abs(c.position.y - 5.1) < 0.01 || Math.abs(c.position.y - 2.5) < 0.01) c.visible = false; }); // no awning over her stall: keep faces in view
const HAM = avatar({ kind: 'ham', shirt: '#43A047', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🍅', tagCol: '#FFD23A' });
const SELL = avatar({ kind: 'noob', shirt: '#F5F5F5', pants: '#6D4C41', tag: 'البيّاع', tagCol: '#FFFFFF' });
part(0.8, 0.14, 0.1, '#1A1A1A', { x: 0, y: -0.1, z: 0.64, studs: false, parent: SELL.headG }); MAMA.ex.slipper.visible = false;
const TOM = mesh(new THREE.SphereGeometry(0.45, 16, 12), M('#E53935', { roughness: 0.4 }), 0, -50, 0);
const SWEAT = cubeBurst(5, ['#9FD8FF'], 0.16);
const T = { night: 2.6, plead: 4.6, give: 7.4, drag: 7.9, end: 9.6 };
window.renderAt = (t) => {
  // time-lapse: day → night
  const dk = ease(clamp((t - T.night) / 1.2)); scene.background.copy(DAY).lerp(DUSK, dk);
  L.hemi.intensity = 1.15 - dk * 0.75; L.sun.intensity = 2.0 - dk * 1.9; MK.bulbs.forEach((b, i) => b.material.color.setHex(dk > 0.3 ? (i % 2 ? 0xFFD27A : 0xFFB347) : 0x8A7A5A));
  // the stall slides to Mama on "take it all"
  const gk = ease(clamp((t - T.give) / 0.5)), dg = clamp((t - T.drag) / 1.7);
  ST.position.set(-2 + dg * 6, 0, -4 + gk * 1.4); ST.rotation.y = dg * 0.08 * Math.sin(t * 9);
  // seller
  place(SELL, -2, 0, -6.2 + gk * 0.0, 0); pose(SELL, {}); SELL.face(t < T.night ? 'ham' : t < T.give ? 'hamScared' : 'hamCry');
  if (t >= T.plead && t < T.give + 0.4) { SELL.aL.rotation.x = SELL.aR.rotation.x = -1.6 + Math.sin(t * 7) * 0.2; }
  if (t >= T.give && t < T.give + 0.6) { SELL.aL.rotation.x = SELL.aR.rotation.x = -1.4; }
  SELL.body.position.y = t >= T.give ? -Math.min(1, (t - T.give) * 2) * 1.0 : 0; SELL.tag.visible = false;
  SWEAT.forEach((d, i) => { d.visible = t >= 3.4 && t < T.give + 1; if (d.visible) { const ph = (t * 1.5 + i / 5) % 1; d.position.set(-2 + (i - 2) * 0.35, 6.2 - ph * 1.2, -5.4); } });
  // Mama: holding up one tomato → pulls the whole stall away
  if (t < T.drag) { place(MAMA, 1.4, 0, -2.2, -2.2); pose(MAMA, {}); MAMA.aR.rotation.x = t < T.give ? -2.0 : -0.4; MAMA.face(t < T.give ? 'mamaSmug' : 'mamaKind'); MAMA.aL.rotation.x = t >= T.night && t < T.give ? -0.9 + Math.sin(t * 6) * 0.3 : -0.2; }
  else { place(MAMA, -2 + dg * 6 + 3.0, 0, -0.2, Math.PI / 2); pose(MAMA, { walk: 1, ph: t * 9 }); MAMA.aL.rotation.x = -1.4; MAMA.aL.rotation.z = -0.4; MAMA.face('mamaSmug'); }
  MAMA.tag.visible = t > 0.4 && t < 2.2;
  TOM.visible = t < T.give; if (TOM.visible) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); TOM.position.set(hp.x, hp.y + 0.2, hp.z - 1.0); }
  // Hamoudi: bored → asleep on the ground → following with bags
  if (t < T.drag) { place(HAM, -5.6, 0, -0.6, 2.4); pose(HAM, t >= 3.4 ? { sit: 1 } : {}); HAM.face(t < T.night ? 'ham' : t < T.give ? 'hamSleep' : 'hamShock'); }
  else { place(HAM, -2 + dg * 6 - 2.6, 0, 0.6, Math.PI / 2); pose(HAM, { walk: 1, ph: t * 9 + 1 }); HAM.face('hamShock'); }
  HAM.tag.visible = false;
  cams(t, [
    { t: [0, T.night], p: [-4.4, 9.4, -9.4], p2: [-4.0, 9.2, -8.8], l: [1.2, 4.2, -2.2], fov: 46 },                         // "for a thousand? no — five hundred!"
    { t: [T.night, T.plead], p: [-2.0, 9.4, 11.0], p2: [-2.0, 9.0, 10.0], l: [-2.0, 4.8, -4.0], fov: 56 },                    // time-lapse into the night
    { t: [T.plead, T.give], p: [-2.6, 4.5, -1.6], p2: [-2.5, 4.5, -2.0], l: [-2.0, 4.6, -6.2], fov: 46 },                 // the seller begs
    { t: [T.give, T.drag], p: [3.0, 5.8, -8.6], l: [-0.2, 3.8, -3.0], fov: 56 },                                           // "take it all!"
    { t: [T.drag, 20], p: [8.6, 5.4, 8.4], p2: [9.4, 5.4, 7.8], l: [3.0, 3.4, -1.6], fov: 56 },                            // Mama leaves with the shop
  ], [{ at: T.give, amp: 0.12, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
