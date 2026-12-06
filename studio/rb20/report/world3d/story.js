// الشهادة — Hamoudi turns his 4 into a 9 with a blue pen… Mama has a magnifying glass. t ∈ [0, 9.2]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, paper, cubeBurst, clamp, ease, hsh, M, part, pointL } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 16; R.hemi.intensity = 1.1;
{ const g = R.screen.g; g.fillStyle = '#1B3A5C'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
// study desk + lamp
part(4, 0.3, 2.4, '#8A5A34', { x: 3, y: 2.6, z: -5.6, studs: false }); for (const [dx, dz] of [[-1.8, -1], [1.8, -1], [-1.8, 1], [1.8, 1]]) part(0.25, 2.6, 0.25, '#6B4226', { x: 3 + dx, y: 1.3, z: -5.6 + dz, studs: false });
part(0.7, 1.2, 0.7, '#F2C23B', { x: 4.4, y: 3.4, z: -6.2, studs: false, emissive: 0.6 }); pointL(0xFFD9A0, 6, 4.2, 4.2, -5.6, 8);
const LINES = (math, col) => [['الشهادة', 70, '#1E3A8A', 90], ['عربي: 8', 56, '#222', 230], ['علوم: 7', 56, '#222', 320], [`رياضيات: ${math}`, 64, col, 430], ['إنكليزي: 6', 56, '#222', 540]];
const CARD = paper(LINES('4', '#C62828'), { w: 2.4, h: 3.2 }); CARD.material[4].color.set(0xD8D2C4);
const PEN = group(); mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), M('#1E5BFF', { roughness: 0.3 }), 0, 0, 0, PEN); mesh(new THREE.ConeGeometry(0.06, 0.18, 10), M('#222'), 0, -0.78, 0, PEN);
const MAG = group(); mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), M('#C9A24A', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, MAG); mesh(new THREE.CircleGeometry(0.52, 32), new THREE.MeshStandardMaterial({ color: 0xCFE8FF, transparent: true, opacity: 0.25, roughness: 0, metalness: 0.2 }), 0, 0, 0.01, MAG); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 10), M('#5A3A22'), 0, -1.05, 0, MAG);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🔍', tagCol: '#FFD23A' });
const EYES = []; for (const sx of [-1, 1]) { const e = mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), new THREE.MeshBasicMaterial({ color: 0xFF2020 }), sx * 0.27, 0.12, 0.64, MAMA.headG); EYES.push(e); }
const SWEAT = cubeBurst(4, ['#9FD8FF'], 0.16);
const T = { write: 1.3, forged: 1.9, show: 2.3, mag: 4.6, look: 5.5, busted: 7.2, end: 9.2 };
window.renderAt = (t) => {
  CARD.redraw(t < T.forged ? LINES('4', '#C62828') : LINES('9', '#1E5BFF'));
  // Hamoudi: at the desk → runs to Mama → holds the card up
  if (t < T.show) { place(HAM, 3, 0, -3.4, Math.PI); pose(HAM, {}); HAM.aR.rotation.x = -1.2; HAM.face(t < T.forged ? 'hamScared' : 'hamSus'); }
  else { place(HAM, -4.8, 0, -1.0, -Math.PI / 2 + 0.15); pose(HAM, {}); HAM.aR.rotation.x = -2.4; HAM.aL.rotation.x = -2.4; HAM.face(t < T.busted ? 'ham' : 'hamScared'); HAM.body.position.y = t < T.mag ? Math.abs(Math.sin(t * 6)) * 0.25 : 0; }
  HAM.tag.visible = false;
  // the card: on the desk → raised in Hamoudi's hands
  if (t < T.show) { CARD.position.set(3, 2.77, -5.6); CARD.rotation.set(-Math.PI / 2, 0, 0); }
  else if (t < T.busted) { CARD.position.set(-6.3, 5.3, -1.2); CARD.rotation.set(0, -Math.PI / 2, 0); }
  else { const k = clamp((t - T.busted) / 0.45); CARD.position.set(-6.0, 5.3 - 5.2 * k * k, -0.6); CARD.rotation.set(-Math.PI / 2 * k, -Math.PI / 2 + k * 0.8, 0); HAM.aR.rotation.x = HAM.aL.rotation.x = -0.2; }
  // the pen writing
  PEN.visible = t >= T.write - 0.2 && t < T.show; const pk = (t - T.write) * 9; PEN.position.set(3.25 + Math.sin(pk) * 0.25, 3.3, -5.58 + 0.05 + Math.cos(pk * 1.3) * 0.12); PEN.rotation.set(0.3, 0, -0.35);
  // Mama on the sofa → leans in with the magnifier
  place(MAMA, -8.3, 0.9, -1.0, Math.PI / 2); pose(MAMA, { sit: 1 }); MAMA.face(t < T.look ? 'mamaKind' : t < T.busted ? 'mamaSmug' : 'mamaRage');
  MAMA.aR.rotation.x = t >= T.mag ? -1.7 : -0.6; EYES.forEach((e) => (e.visible = t >= T.busted)); MAMA.tag.visible = t > 2.5 && t < T.mag;
  MAG.visible = t >= T.mag; if (MAG.visible) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); const k = ease(clamp((t - T.mag) / 0.6)); MAG.position.set(-7.6 + 0.6 * k, 4.4 + 0.98 * k, -0.4 - 1.7 * k); MAG.rotation.set(0, Math.PI / 2, 0); }
  SWEAT.forEach((d, i) => { d.visible = t >= T.busted; if (d.visible) { const ph = (t * 1.6 + i / 4) % 1; d.position.set(-4.8 + 0.2 - i * 0.12, 5.6 - ph * 1.2, -1.0 + 0.7); } });
  cams(t, [
    { t: [0, T.write], p: [4.6, 6.2, -3.0], p2: [4.2, 5.8, -3.6], l: [3, 2.77, -5.6], fov: 40, hand: 0.01 },              // over his shoulder: the "4"
    { t: [T.write, T.show], p: [5.6, 5.4, -3.4], p2: [5.3, 5.2, -3.8], l: [3.1, 2.9, -5.6], fov: 42, hand: 0.01 },       // side macro: the blue pen
    { t: [T.show, T.mag], p: [-8.6, 5.8, 4.2], p2: [-8.2, 5.6, 3.4], l: [-5.6, 4.8, -1.0], fov: 50 },                    // from Mama's side: "I got a 9!"
    { t: [T.mag, T.look], p: [-4.6, 5.8, 3.4], p2: [-5.0, 5.6, 2.8], l: [-8.0, 4.8, -1.0], fov: 44 },                    // Mama raises the magnifier
    { t: [T.look, T.busted], p: [-8.2, 6.2, -2.8], p2: [-8.1, 6.1, -2.7], l: [-6.3, 4.9, -1.4], fov: 42, hand: 0.01 },   // over her shoulder through the glass
    { t: [T.busted, 20], p: [-6.4, 5.8, 6.2], p2: [-6.4, 5.4, 4.8], l: [-6.4, 4.2, -1.0], fov: 52 },                     // busted two-shot
  ]);
  composer.render(); return true;
};
window.READY = true;
