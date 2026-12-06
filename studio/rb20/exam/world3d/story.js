// ليلة الامتحان — "exam tomorrow, I'll study till morning!"… "just one minute of TikTok"… 3am… Mama bursts in… he grabs the book: upside down. t ∈ [0, 15.3]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, part, bedroom, bigText, phone, clamp, ease, hsh, M } from './kit.js';
import { cinema, glossAll, shaft, practical } from './look.js';

scene.background = new THREE.Color(0x070B1C);
const B = bedroom({ night: true, wall: '#6F86A6' }); B.monitor.material.emissiveIntensity = 0.15;
// cut a real doorway into the right wall (z 1.4..4.6, up to y 7) so the hall light and Mama come through it
{ const wall = scene.children.find((o) => o.isMesh && Math.abs(o.position.x - 11) < 0.01 && o.geometry.parameters && o.geometry.parameters.depth === 18); const mat = wall.material; scene.remove(wall);
  const seg = (z0, z1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, y1 - y0, z1 - z0), mat); m.position.set(11, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; scene.add(m); };
  seg(-10, 1.4, 0, 10); seg(4.6, 8, 0, 10); seg(1.4, 4.6, 7, 10);
  part(6, 0.4, 14, '#3A3530', { x: 16, y: -0.2, z: 3, studs: false, r: 0 }); part(0.5, 10, 14, '#9C8A70', { x: 19, y: 5, z: 3, studs: false, r: 0 }); }
// desk lamp (the key light of the scene): base, arm, shade + warm practical with a hard shadow
const LAMP = group(8.1, 2.55, -6.4); part(0.9, 0.15, 0.9, '#2A2A30', { studs: false, parent: LAMP, metal: 0.6, rough: 0.3 });
mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), M('#2A2A30', { metalness: 0.7, roughness: 0.3 }), 0, 0.9, 0, LAMP).rotation.z = 0.35;
const shade = mesh(new THREE.ConeGeometry(0.55, 0.7, 20, 1, true), M('#1F5F4A', { side: THREE.DoubleSide, metalness: 0.3, roughness: 0.35 }), -0.5, 1.75, 0.4, LAMP); shade.rotation.z = 0.5;
const LAMPL = practical(0xFFC27A, 11, 7.6, 4.0, -6.0, { dist: 16, shadow: true, halo: 0.5 });
// chair, book, phone, wall clock
const CHAIR = group(6.5, 0, -3.9); part(1.8, 0.3, 1.8, '#5A3A22', { y: 1.35, studs: false, parent: CHAIR }); part(1.8, 2.2, 0.25, '#5A3A22', { y: 2.5, z: 0.85, studs: false, parent: CHAIR });
for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) part(0.2, 1.3, 0.2, '#4A2E1A', { x, y: 0.65, z, studs: false, parent: CHAIR });
const BOOK = group(); { const cover = document.createElement('canvas'); cover.width = 512; cover.height = 680; const g = cover.getContext('2d'); g.fillStyle = '#1565C0'; g.fillRect(0, 0, 512, 680); g.fillStyle = '#FFD23A'; g.fillRect(0, 70, 512, 140);
  g.fillStyle = '#0D2A55'; g.font = '900 104px "Noto Naskh Arabic", sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('رياضيات', 256, 175); g.fillStyle = '#FFFFFF'; g.font = '900 170px sans-serif'; g.fillText('∑ x²', 256, 470);
  const t = new THREE.CanvasTexture(cover); t.colorSpace = THREE.SRGBColorSpace; const side = M('#F4EFE2'); const back = M('#1565C0');
  mesh(new THREE.BoxGeometry(1.5, 2.0, 0.3), [side, side, side, side, new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }), back], 0, 0, 0, BOOK); }
const PH = phone(); PH.scale.setScalar(0.8);
const drawPhone = (t) => { const { g, t: tx } = PH.screen; const k = Math.floor(t * 3); g.fillStyle = ['#FF2D6F', '#2DD4FF', '#FFB02D', '#8B5CF6'][k % 4]; g.fillRect(0, 0, 256, 480); g.fillStyle = '#000A'; g.fillRect(0, 380, 256, 100); g.fillStyle = '#FFF'; g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.fillText(['😂', '🔥', '🤣', '💃'][k % 4], 128, 250); g.font = '700 34px sans-serif'; g.fillText('♥ ' + (12 + k * 7) + 'K', 128, 440); tx.needsUpdate = true; };
const CLOCK = bigText('10:00', { w: 2.4, h: 1.1, bg: '#101014', fg: '#FF4A4A', size: 150, font: 'monospace', border: '#333' }); CLOCK.position.set(-1.2, 7.4, -7.95);
const HALLP = practical(0xFFE2B0, 0, 15, 6.5, 3, { dist: 14, halo: 0 });
const PHL = practical(0x7FB8FF, 0, 6.5, 4.6, -5.4, { dist: 6, halo: 0 });
const HALL = new THREE.SpotLight(0xFFE2B0, 0, 40, 0.55, 0.5, 1.2); HALL.position.set(16, 7, 3.2); HALL.target.position.set(4, 0, -2); HALL.castShadow = true; HALL.shadow.mapSize.set(2048, 2048); scene.add(HALL, HALL.target);
const HAM = avatar({ kind: 'ham', shirt: '#F57C00', pants: '#37474F', tag: 'حمودي 📚', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const MOON = shaft([3, 6.2, -8.4], [0.5, 0, -2.5], { r0: 1.5, r1: 3.4, col: 0x9FC0FF, a: 0.07, dust: 50 });
const L = cinema({ key: [12, 9, -1], keyCol: 0x9FB8FF, keyInt: 60, keyTarget: [6, 3, -4], fill: 0.3, rimCol: 0xA8C8FF, rimInt: 1.6, bloomK: [0.5, 0.45, 0.92], exposure: 0.98 });
glossAll();
const T = { study: 0.2, phone: 3.4, lapse: 5.4, door: 7.6, grab: 10.0, flip: 12.6, end: 14.4 };
const TIMES = ['10:00', '11:30', '12:45', '1:30', '2:15', '3:00'];
let lastClk = '';
window.renderAt = (t) => {
  MOON.update(t);
  // clock: 10:00 until the lapse, then races to 3:00
  const lk = clamp((t - T.lapse) / 1.8); const clk = t < T.lapse ? '10:00' : TIMES[Math.min(5, Math.floor(lk * 6))]; if (clk !== lastClk) { CLOCK.redraw(clk); lastClk = clk; }
  // Hamoudi on the chair facing the desk (-z); turns to Mama after the door
  const turn = ease(clamp((t - (T.door + 0.4)) / 0.5)); const ry = Math.PI + (0.35 - Math.PI) * turn;
  place(HAM, 6.5, 0.85, -4.4, ry); pose(HAM, { sit: 1 });
  const phoneOn = t >= T.phone && t < T.grab;
  HAM.face(t < T.phone ? 'hamSus' : t < T.door ? (t > T.lapse + 0.6 ? 'hamSleep' : 'hamCool') : t < T.flip ? 'hamScared' : 'hamShock');
  HAM.aL.rotation.x = HAM.aR.rotation.x = t < T.phone ? -1.0 + Math.sin(t * 5) * 0.08 : t < T.grab ? -1.35 : -1.75;
  HAM.tag.visible = t > 0.3 && t < 2.2;
  // the book: on the desk → held up in front of his face, upside down
  const fx = Math.sin(ry), fz = Math.cos(ry);
  if (t < T.grab) { BOOK.position.set(6.3, 2.72, -5.9); BOOK.rotation.set(-Math.PI / 2, 0, 0.2); BOOK.visible = t < T.phone || t >= T.phone + 0.3; }
  else { const k = ease(clamp((t - T.grab) / 0.35)); BOOK.position.set(6.5 + fx * 1.25, 2.72 + (4.55 - 2.72) * k, -4.4 + fz * 1.25 + (1 - k) * -1.5 * fz); BOOK.rotation.set(-Math.PI / 2 * (1 - k), ry, Math.PI * k); }
  // the phone: in his hands at face level, glowing on him; dropped on the grab
  PH.visible = t >= T.phone - 0.1 && t < T.grab + 0.4; if (PH.visible) { drawPhone(t); const k = t < T.grab ? 0 : clamp((t - T.grab) / 0.4);
    PH.position.set(6.5 + fx * 1.15, 2.95 - k * 0.6, -4.4 + fz * 1.15); PH.rotation.set(-1.0 + k * 2, ry + Math.PI, 0); }
  PHL.intensity = phoneOn ? 4 + Math.sin(t * 9) * 1 : 0; PHL.position.set(6.5 + fx * 1.0, 3.4, -4.4 + fz * 1.0);
  // the lamp dims through the night (battery of a student), then the hall light floods in
  LAMPL.intensity = t < T.lapse ? 11 : 11 - 4 * clamp((t - T.lapse) / 2);
  // Mama: the door swings open → silhouette → walks in, slipper at the end
  const dk = ease(clamp((t - T.door) / 0.25)); B.door.rotation.y = -dk * 1.7; HALL.intensity = dk * 900; HALLP.intensity = dk * 60;
  MAMA.root.visible = t >= T.door; const mk = ease(clamp((t - T.door - 0.6) / 1.2));
  const mx = 11.5 - mk * 3.6, mz = 3.0 - mk * 2.6; place(MAMA, mx, 0, mz, Math.atan2(6.5 - mx, -4.4 - mz)); pose(MAMA, mk > 0 && mk < 1 ? { walk: 1, ph: t * 9 } : { akimbo: t < T.flip ? 1 : 0 });
  MAMA.face(t < T.grab ? 'mamaSmug' : t < T.flip ? 'mamaShock' : 'mamaRage'); MAMA.ex.slipper.visible = t >= T.flip + 0.4; if (t >= T.flip + 0.4) MAMA.aR.rotation.x = -2.8 + Math.sin(t * 8) * 0.15;
  MAMA.tag.visible = t > T.door + 0.3 && t < T.door + 1.6;
  const hx = 6.5 + fx * 1.25, hz = -4.4 + fz * 1.25;
  cams(t, [
    { t: [0, T.phone], p: [-2.4, 7.6, 4.6], p2: [-0.4, 7.0, 2.8], l: [6.6, 3.6, -5.2], fov: 50 },                         // the study corner in the lamp pool
    { t: [T.phone, T.lapse], p: [4.4, 5.4, -7.4], p2: [4.6, 5.3, -7.3], l: [6.5, 3.5, -4.4], fov: 64, hand: 0.01 },     // phone glow on his face (low, from the desk)
    { t: [T.lapse, T.door], p: [9.6, 9.6, 0.6], p2: [1.6, 9.4, 0.4], l: [5.0, 3.4, -5.4], fov: 54, hand: 0.005 },      // the night races (orbit, the clock on the wall)
    { t: [T.door, T.grab], p: [3.6, 5.0, -3.4], p2: [4.2, 4.9, -2.8], l: [11.0, 4.4, 2.6], fov: 50 },                 // the door: Mama backlit in the doorway
    { t: [T.grab, T.flip], p: [-6.0, 6.6, -1.5], p2: [-4.6, 6.3, -1.6], l: [7.2, 4.0, -2.0], fov: 44 },                   // "I'm studying!"
    { t: [T.flip, T.flip + 0.9], p: [hx + fx * 2.6 + 0.4, 4.8, hz + fz * 2.6], l: [hx, 4.55, hz], fov: 36, hand: 0.008 }, // the upside-down book
    { t: [T.flip + 0.9, 30], p: [-4.4, 6.6, -0.6], p2: [-3.4, 6.4, -0.8], l: [7.2, 4.0, -1.6], fov: 54 },                 // the slipper
  ], [{ at: T.door, amp: 0.1, dur: 0.3 }, { at: T.flip, amp: 0.08, dur: 0.25 }]);
  cinema.update(t, [6.5, 4, -4.4]);
  composer.render(); return true;
};
window.READY = true;
