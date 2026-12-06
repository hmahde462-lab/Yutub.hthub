// السحور — "get up for suhoor!"… "five more minutes"… he wakes up and asks if suhoor is here: it's sunset. t ∈ [0, 9.6]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, part, bedroom, bigText, pointL, clamp, ease, hsh, M } from './kit.js';

const B = bedroom({ night: true, wall: '#8FA8C0' });
B.blanket.position.y = 3.65; B.blanket.scale.set(1, 1, 1.15);
const SKY = [[0, 0x0B1430], [0.25, 0x3A4A8A], [0.45, 0x8CC8FF], [0.75, 0x9AD0FF], [1, 0xFF8A3D]].map(([k, c]) => [k, new THREE.Color(c)]);
const skyAt = (k, out) => { for (let i = 1; i < SKY.length; i++) if (k <= SKY[i][0]) { const [a, ca] = SKY[i - 1], [b, cb] = SKY[i]; return out.copy(ca).lerp(cb, (k - a) / (b - a)); } return out.copy(SKY[SKY.length - 1][1]); };
const SUN = pointL(0xFFD9A0, 0, 3, 7, -6, 30);
const HEMI = scene.children.find((c) => c.isHemisphereLight);
const CLOCK = bigText('3:00', { w: 2.6, h: 1.3, bg: '#14141A', fg: '#FF4A4A', size: 150, font: 'monospace', border: '#333' }); CLOCK.position.set(-6.5, 5.6, -7.7);
const ZZ = [0, 1, 2].map((i) => { const z = bigText('Z', { w: 0.8, h: 0.8, bg: '#00000000', fg: '#FFFFFF', size: 200 }); return z; });
const HAM = avatar({ kind: 'ham', shirt: '#E53935', pants: '#37474F', tag: 'حمودي 😴', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const PLATE = group(); mesh(new THREE.CylinderGeometry(0.8, 0.6, 0.12, 20), M('#F5F5F5'), 0, 0, 0, PLATE); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.16, 10, 8), M('#5D3A1A', { roughness: 0.4 }), Math.cos(i) * 0.45 * hsh(i + 1), 0.12, Math.sin(i) * 0.45 * hsh(i + 1), PLATE).scale.set(1, 0.7, 1.6);
const T = { wake: 0.2, sleep: 1.8, lapse: 2.4, up: 5.6, answer: 8.4, end: 9.6 };
const TIMES = ['3:00', '4:30', '7:00', '10:00', '1:00', '3:30', '6:30'];
let lastClk = '';
window.renderAt = (t) => {
  // the day passes outside the window
  const lk = clamp((t - T.lapse) / (T.up - T.lapse)); const col = skyAt(lk, new THREE.Color()); scene.background = col; if (B.sky) B.sky.material.color.copy(col);
  const day = Math.sin(Math.min(lk, 0.95) * Math.PI); if (HEMI) { HEMI.intensity = 0.55 + day * 0.7; HEMI.color.copy(col).lerp(new THREE.Color(0xFFFFFF), 0.5); } SUN.intensity = lk > 0.2 ? 6 + day * 14 : 0; SUN.color.setHex(lk > 0.85 ? 0xFF9A50 : 0xFFE6B0);
  const clk = t < T.lapse ? '3:00' : TIMES[Math.min(TIMES.length - 1, Math.floor(lk * TIMES.length))]; if (clk !== lastClk) { CLOCK.redraw(clk); lastClk = clk; }
  B.blanket.position.set(-6.5, t < T.up ? 3.65 : 2.3, t < T.up ? -1.9 : -0.6);
  // Hamoudi: asleep in bed → bolts upright
  HAM.root.rotation.set(0, 0, 0);
  if (t < T.up) { place(HAM, -6.5, 2.9, -1.0, 0); pose(HAM, {}); HAM.root.rotation.x = -Math.PI / 2; HAM.root.rotation.z = t > T.sleep ? Math.sin(t * 2) * 0.05 + 0.3 : 0; HAM.face(t > 0.9 && t < T.sleep ? 'hamSus' : 'hamSleep'); }
  else { const k = ease(clamp((t - T.up) / 0.25)); place(HAM, -6.5, 2.2, -1.0 - k * 1.6, 0); pose(HAM, { sit: k }); HAM.root.rotation.x = -Math.PI / 2 * (1 - k); HAM.face(t < T.answer ? 'hamSus' : 'hamShock'); }
  HAM.tag.visible = t > T.lapse && t < T.lapse + 1.2;
  ZZ.forEach((z, i) => { const ph = ((t - T.sleep) * 0.8 + i / 3) % 1; z.visible = t > T.sleep && t < T.up; z.position.set(-6.2 + ph * 1.2, 4.0 + ph * 2.4, -5.2); z.scale.setScalar(0.6 + ph); });
  // Mama: shakes him at 3am → back at sunset with the dates
  if (t < T.lapse) { place(MAMA, -3.0, 0, -3.6, -Math.PI / 2 - 0.2); pose(MAMA, {}); MAMA.aL.rotation.x = MAMA.aR.rotation.x = t < 1.6 ? -1.3 + Math.sin(t * 18) * 0.25 : -0.2; MAMA.face(t < 1.6 ? 'mamaKind' : 'mamaShock'); }
  else { const k = ease(clamp((t - 7.4) / 0.8)); place(MAMA, 1.0 - k * 2.4, 0, 1.8 - k * 1.2, -Math.PI / 2 - 0.5); pose(MAMA, k < 1 ? { walk: 1, ph: t * 9 } : {}); MAMA.aL.rotation.x = MAMA.aR.rotation.x = -1.2; MAMA.face(t < T.answer ? 'mamaKind' : 'mamaSmug'); }
  MAMA.root.visible = t < T.lapse || t >= 7.4; MAMA.tag.visible = t > 0.3 && t < 1.6;
  PLATE.visible = t >= 7.4; if (PLATE.visible) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); const a = MAMA.root.rotation.y; PLATE.position.set(hp.x + Math.sin(a) * 1.8 - Math.cos(a) * 0.7, hp.y - 0.4, hp.z + Math.cos(a) * 1.8 + Math.sin(a) * 0.7); }
  cams(t, [
    { t: [0, T.lapse], p: [-8.8, 7.4, 3.2], p2: [-8.6, 7.2, 2.6], l: [-4.2, 3.8, -4.4], fov: 50 },                     // "get up for suhoor!"
    { t: [T.lapse, T.up], p: [-3.4, 8.6, 3.0], p2: [-3.8, 8.4, 2.4], l: [-6.4, 3.6, -5.6], fov: 54 },                    // the whole day passes
    { t: [T.up, T.answer], p: [-3.4, 6.4, 4.6], p2: [-3.6, 6.3, 4.0], l: [-6.4, 4.4, -2.6], fov: 50 },                  // "Mama… is suhoor here?"
    { t: [T.answer, 20], p: [-8.4, 7.6, 7.4], p2: [-8.2, 7.4, 6.8], l: [-4.0, 4.0, -1.0], fov: 64 },                    // "it's sunset!"
  ], [{ at: T.up, amp: 0.1, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
