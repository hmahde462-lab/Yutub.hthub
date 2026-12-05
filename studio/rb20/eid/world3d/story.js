// العيدية — Hamoudi counts 100k Eid money, Mama "keeps it for him"… a year later: "what Eidiya?". renderAt(t), t ∈ [0, 9.8]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, cash, bills, burst, bigText, part, clamp, ease, hsh, M, pointL } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 18; R.hemi.intensity = 1.1;
{ const g = R.screen.g; g.fillStyle = '#0E5A3A'; g.fillRect(0, 0, 640, 384); g.fillStyle = '#FFD23A'; g.font = '900 90px "Noto Naskh Arabic", sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('عيد مبارك', 320, 220); R.screen.t.needsUpdate = true; }
// Eid decorations: lanterns + garland + balloons
const LANT = []; for (let i = 0; i < 5; i++) { const g = group(-7 + i * 3.4, 8.6 - (i % 2) * 0.6, -6.5); mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.9, 6), new THREE.MeshStandardMaterial({ color: 0xFFC83A, emissive: 0xFF9A1A, emissiveIntensity: 1.4 }), 0, 0, 0, g); mesh(new THREE.ConeGeometry(0.4, 0.4, 6), M('#C9A24A', { metalness: 0.6 }), 0, 0.65, 0, g); LANT.push(g); }
for (let i = 0; i < 30; i++) mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: [0xFFD23A, 0x43A047, 0xE53935][i % 3] }), -9 + i * 0.62, 9.3 - Math.sin(i * 0.5) * 0.4, -7.6);
const BAL = []; for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(0.55, 16, 12), M(['#E53935', '#43A047', '#FDD835', '#1E88E5'][i % 4], { roughness: 0.25 }), -8 + i * 0.7, 6.5 + (i % 3) * 0.6, 2.5 - (i % 2)); b.scale.y = 1.2; BAL.push(b); }
const cal = bigText('2026', { w: 2.2, h: 1.4, bg: '#FBFAF4', fg: '#C62828', size: 300, border: '#C62828' }); cal.position.set(7.6, 5.0, -7.98);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#2E7D32', pants: '#1E3A8A', tag: 'حمودي 💸', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const STACK = cash(18); HAM.aR.add(STACK); STACK.position.set(0, -2.15, 0.6); STACK.rotation.x = -1.2;
const FLY = bills(26), POCKET = cash(6); MAMA.body.add(POCKET); POCKET.position.set(0.55, 2.2, 0.55); POCKET.rotation.set(1.3, 0, 0.4);
const T = { give: 3.6, year: 4.6, ask: 5.6, innocent: 8.0, end: 9.8 };
window.renderAt = (t) => {
  const shot = t < T.give ? 1 : t < T.year ? 2 : t < T.ask ? 3 : t < T.innocent ? 4 : 5;
  LANT.forEach((l, i) => (l.rotation.y = Math.sin(t * 1.2 + i) * 0.2)); BAL.forEach((b, i) => (b.position.y = 6.5 + (i % 3) * 0.6 + Math.sin(t * 1.5 + i) * 0.15));
  cal.redraw(t < T.year + 0.5 ? '2026' : '2027');
  // Hamoudi
  place(HAM, 1.2, 0, -1.5, shot >= 4 ? 0.35 : 0.2);
  if (t < T.give) { pose(HAM, { walk: 0 }); HAM.aR.rotation.x = -1.7 + Math.sin(t * 6) * 0.15; HAM.aL.rotation.x = -0.4 - Math.abs(Math.sin(t * 6)) * 0.4; HAM.face('ham'); HAM.body.position.y = Math.abs(Math.sin(t * 5)) * 0.3; }
  else if (t < T.year) { pose(HAM, {}); HAM.aR.rotation.x = -1.6; HAM.face('hamScared'); HAM.body.position.y = 0; }
  else { pose(HAM, { akimbo: 0.8 }); HAM.face(shot === 5 ? 'hamShock' : 'hamSus'); HAM.body.position.y = 0; }
  STACK.visible = t < T.give + 0.25; HAM.tag.visible = shot === 1;
  burst(FLY, 0.2, t, [1.2, 5.6, -1.2], { speed: 5, up: 7, g: 6, life: 2.2 });
  // Mama
  MAMA.root.visible = t >= 2.3;
  const mk = ease(clamp((t - 2.3) / 0.6)); place(MAMA, 6.5 - 2.5 * mk, 0, -3.2, -1.08);
  pose(MAMA, {}); MAMA.aR.rotation.x = t < T.give + 0.3 ? -1.4 : -0.2; MAMA.face(shot === 5 ? 'mamaKind' : 'mamaSmug');
  POCKET.visible = shot === 5; MAMA.tag.visible = shot === 2;
  if (shot === 5) { place(MAMA, 3.6, 0, 0, -1.0); MAMA.headG.rotation.z = Math.sin(t * 2) * 0.08; }
  cams(t, [
    { t: [0, 1.3], p: [3.4, 2.2, 4.4], p2: [2.8, 2.6, 3.6], l: [1.2, 4.2, -1.4], fov: 46 },                      // low angle: the cash
    { t: [1.3, 2.4], p: [-2.5, 5.2, 7.5], p2: [-1.2, 5, 7], l: [1.2, 3.6, -1.4], fov: 52 },                        // wide, festive room
    { t: [2.4, T.give], p: [2.0, 4.8, 7.0], p2: [2.4, 4.6, 6.0], l: [2.4, 4.0, -0.8], fov: 50 },                    // over Hamoudi's shoulder → Mama
    { t: [T.give, T.year], p: [2.8, 4.0, 4.6], p2: [2.6, 4.0, 4.0], l: [2.4, 3.6, -0.6], fov: 46 },                 // the money changes hands
    { t: [T.year, T.ask], p: [7.6, 5.0, -3.6], p2: [7.6, 5.0, -4.6], l: [7.6, 5.0, -8], fov: 40, hand: 0 },              // the calendar flips
    { t: [T.ask, T.innocent], p: [2.2, 4.6, 4.2], p2: [1.8, 4.6, 3.2], l: [1.2, 4.6, -1.5], fov: 42 },              // close: suspicious Hamoudi
    { t: [T.innocent, 20], p: [1.8, 4.8, 3.6], p2: [2.2, 4.8, 2.8], l: [3.6, 4.4, 0], fov: 40 },                    // close: innocent Mama
  ]);
  composer.render(); return true;
};
window.READY = true;
