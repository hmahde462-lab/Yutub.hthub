// الخالة — "say hi to your aunt!": the hug, ten kisses, the cheek pinch… Hamoudi collapses covered in lipstick. t ∈ [0, 9.2]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 16; R.hemi.intensity = 1.1;
{ const g = R.screen.g; g.fillStyle = '#5A1E3A'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
const HAM = avatar({ kind: 'ham', shirt: '#FDD835', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const AUNT = avatar({ kind: 'mama', shirt: '#8E24AA', pants: '#4A148C', hijab: '#AD1457', tag: 'الخالة 💋', tagCol: '#FF80AB' });
AUNT.ex.slipper.visible = false; MAMA.ex.slipper.visible = false;
// lipstick marks on his face
const KM = new THREE.MeshBasicMaterial({ color: 0xE0115F });
const KISS = []; for (let i = 0; i < 10; i++) { const g = group((hsh(i) - 0.5) * 0.95, (hsh(i + 3) - 0.5) * 0.85, 0.63, HAM.headG); for (const dy of [0.06, -0.06]) { const l = mesh(new THREE.SphereGeometry(0.13, 12, 8), KM, 0, dy, 0, g); l.scale.set(1.3, 0.45, 0.2); } g.rotation.z = (hsh(i + 8) - 0.5) * 0.8; g.visible = false; KISS.push(g); }
const HEARTS = []; for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFF4F9A }), 0, -50, 0); HEARTS.push(h); }
const T = { aunt: 1.0, hello: 2.1, hug: 4.0, kiss: 4.4, pinch: 6.8, drop: 8.0, end: 9.2 };
window.renderAt = (t) => {
  // Mama watches, pleased
  place(MAMA, 3.6, 0, -1.6, -0.7); pose(MAMA, {}); MAMA.face('mamaKind'); MAMA.aR.rotation.x = t < 1.8 ? -1.0 : -0.2; MAMA.tag.visible = t > 0.2 && t < 1.6;
  // Aunt walks in → hug → kisses → pinch
  const ak = ease(clamp((t - T.aunt) / 1.0)); AUNT.root.visible = t >= T.aunt;
  place(AUNT, -9 + 8.0 * ak, 0, 1.6, Math.PI / 2 - 0.25); pose(AUNT, ak < 1 ? { walk: 1, ph: t * 10 } : {}); AUNT.tag.visible = t > T.aunt + 0.3 && t < T.hug;
  AUNT.face(t < T.hug ? 'mamaKind' : 'mamaSmug');
  if (t >= T.hello && t < T.hug) { AUNT.aL.rotation.x = AUNT.aR.rotation.x = -1.5 + Math.sin(t * 8) * 0.15; }
  if (t >= T.hug && t < T.drop) { AUNT.aL.rotation.x = AUNT.aR.rotation.x = -1.5; AUNT.aR.rotation.z = 0.7; AUNT.aL.rotation.z = -0.3; }
  const kissing = t >= T.kiss && t < T.pinch; const kp = kissing ? ((t - T.kiss) / 0.24) % 1 : 0;
  AUNT.headG.position.x = kissing ? Math.sin(kp * Math.PI) * 0.6 : 0; AUNT.headG.rotation.y = kissing ? 0.3 : 0;
  // Hamoudi
  HAM.root.rotation.set(0, 0, 0); HAM.headG.scale.set(1, 1, 1);
  if (t < T.drop) {
    place(HAM, 0.6, 0, 1.6, 0.15); pose(HAM, {});
    const squeeze = t >= T.hug ? 0.78 + Math.sin(t * 20) * 0.03 : 1; HAM.body.scale.set(squeeze, 1 / Math.sqrt(squeeze), 1);
    HAM.face(t < T.hello ? 'ham' : t < T.hug ? 'hamScared' : t < T.pinch ? 'hamShock' : 'hamCry');
    if (t >= T.pinch) { const s = 1 + 0.35 * Math.abs(Math.sin((t - T.pinch) * 6)); HAM.headG.scale.set(s, 1 / Math.sqrt(s), 1); }
  } else {
    const k = ease(clamp((t - T.drop) / 0.5)); place(HAM, 0.6, 0, 1.6 + k * 0.6, 0.15); HAM.body.scale.set(1, 1, 1); pose(HAM, { armsUp: 0.5 * k }); HAM.root.rotation.x = -k * Math.PI / 2; HAM.face('hamSleep');
  }
  HAM.tag.visible = t < 1.0;
  const nk = kissing ? Math.min(10, Math.floor((t - T.kiss) / 0.24) + 1) : t >= T.pinch ? 10 : 0; KISS.forEach((g, i) => (g.visible = i < nk));
  HEARTS.forEach((h, i) => { const d = t - T.kiss - i * 0.3; if (d < 0 || d > 1.2 || t > T.pinch) { h.visible = false; return; } h.visible = true; h.position.set(0.6 + (i % 2 ? 1 : -1) * (1.1 + hsh(i) * 0.5), 5.0 + d * 1.8, 2.4); h.scale.setScalar(1 + d); });
  cams(t, [
    { t: [0, T.hello], p: [-2.6, 6.4, 14.5], p2: [-2.0, 6.2, 13.5], l: [-2.0, 4.2, 0.6], fov: 60 },                     // "say hi to your aunt!"
    { t: [T.hello, T.hug], p: [2.8, 6.6, 7.4], p2: [2.6, 6.5, 6.8], l: [-0.6, 4.9, 1.6], fov: 44 },                        // "look how big you got!"
    { t: [T.hug, T.kiss], p: [-0.2, 5.6, 9.0], l: [-0.2, 4.4, 1.6], fov: 48 },                                              // the hug
    { t: [T.kiss, T.pinch], p: [0.9, 5.0, 6.0], p2: [0.8, 5.0, 5.4], l: [0.4, 4.8, 1.6], fov: 40, hand: 0.015 },           // kiss… kiss… kiss…
    { t: [T.pinch, T.drop], p: [0.8, 4.9, 4.4], l: [0.6, 4.7, 1.6], fov: 40 },                                              // the cheek pinch
    { t: [T.drop, 20], p: [0.4, 9.0, 6.4], p2: [0.4, 8.6, 6.0], l: [0.6, 0.8, 2.4], fov: 50 },                              // down, covered in lipstick
  ], [{ at: T.hug, amp: 0.12, dur: 0.3 }, { at: T.drop + 0.5, amp: 0.15, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
