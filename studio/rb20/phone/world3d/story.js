// الموبايل الجديد — the new phone arrives (golden unboxing), Mama calls him for tea, he walks staring at it, trips,
// the phone flies in slow motion… into the tea glass. "Noooo!" Mama: "never mind… put it in rice!" t ∈ [0, 15.3]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, room, sofa, phone, part, cubeBurst, sparks, burst, bigText, clamp, ease, hsh, M } from './kit.js';
import { cinema, glossAll, shaft, practical } from './look.js';

scene.background = new THREE.Color(0x9CCBFF);
const R = room({ wall: '#D9C7A6', floor: '#7A4E2D' });
scene.add(new THREE.HemisphereLight(0xFFF1D8, 0x5A4A3A, 1.05));
const SUNL = new THREE.DirectionalLight(0xFFE6C0, 2.2); SUNL.position.set(-6, 18, -22); SUNL.target.position.set(0, 0, 0); SUNL.castShadow = true; SUNL.shadow.mapSize.set(4096, 4096);
Object.assign(SUNL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); scene.add(SUNL, SUNL.target);
const WIN = shaft([-3, 6.5, -8.6], [-1.8, 0, -2.4], { r0: 1.8, r1: 3.6, col: 0xFFE2B0, a: 0.07, dust: 60 });
sofa(-1, -6.2, 0, '#2E5E8C');
// rug (the thing he trips on: a lifted corner)
part(9, 0.08, 6, '#8E2430', { x: 0, y: 0.04, z: 0, studs: false, rough: 0.9 }); const CORNER = part(1.4, 0.08, 1.4, '#8E2430', { x: -1.2, y: 0.25, z: -2.4, studs: false, rough: 0.9 }); CORNER.rotation.z = 0.35;
// side table + the box
part(2.6, 0.25, 2.0, '#6B4226', { x: -5, y: 2.5, z: -0.4, studs: false }); for (const [dx, dz] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]]) part(0.2, 2.5, 0.2, '#5A3A22', { x: -5 + dx, y: 1.25, z: -0.4 + dz, studs: false });
const BOX = group(-5, 2.63, -0.4); part(1.3, 0.5, 2.1, '#DCDCE2', { y: 0.25, studs: false, parent: BOX, rough: 0.3 }); const LID = group(0, 0.5, 1.05, BOX); part(1.34, 0.18, 2.14, '#FFFFFF', { y: 0.09, z: -1.05, studs: false, parent: LID, rough: 0.25 });
// coffee table + istikan of tea on a saucer
part(3.6, 0.3, 2.2, '#5A3A22', { x: 2.6, y: 1.6, z: 0.4, studs: false, rough: 0.35 }); for (const [dx, dz] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) part(0.22, 1.5, 0.22, '#4A2E1A', { x: 2.6 + dx, y: 0.75, z: 0.4 + dz, studs: false });
const GLASS = group(); mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24), M('#FFFFFF', { roughness: 0.2 }), 0, 0.03, 0, GLASS);
mesh(new THREE.CylinderGeometry(0.42, 0.3, 1.2, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, transmission: 0.0, transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide }), 0, 0.66, 0, GLASS);
const TEA = mesh(new THREE.CylinderGeometry(0.39, 0.3, 1.0, 24), M('#9A2E08', { roughness: 0.12, transparent: true, opacity: 0.88, emissive: 0x4A1200, emissiveIntensity: 0.4 }), 0, 0.56, 0, GLASS); GLASS.scale.setScalar(1.25);
const TRAY = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 28), M('#D8C27A', { metalness: 0.85, roughness: 0.25 }));
const DROPS = cubeBurst(34, ['#9A2E08', '#B8481A', '#7A2206'], 0.18);
// the phone (no brand: glowing screen with a sparkle)
const PH = phone(); PH.scale.setScalar(0.85);
{ const { g, t: tx } = PH.screen; const gr = g.createLinearGradient(0, 0, 256, 480); gr.addColorStop(0, '#7B2FF7'); gr.addColorStop(0.5, '#F107A3'); gr.addColorStop(1, '#FFB86B'); g.fillStyle = gr; g.fillRect(0, 0, 256, 480);
  g.fillStyle = '#FFF'; g.font = '900 140px sans-serif'; g.textAlign = 'center'; g.fillText('✨', 128, 280); g.font = '700 40px sans-serif'; g.fillText('12:00', 128, 110); tx.needsUpdate = true; }
const GOLDL = practical(0xFFD27A, 0, -5, 4.6, -0.4, { dist: 12, halo: 0.8 });
const GOLDS = shaft([-5, 10, -0.4], [-5, 2.7, -0.4], { r0: 0.4, r1: 1.6, col: 0xFFD890, a: 0.0, dust: 40 });
const SPK = sparks(40);
// rice sack
const SACK = group(); part(1.6, 2.0, 1.0, '#EFE6D2', { y: 1.0, studs: false, parent: SACK, rough: 0.95 }); part(1.2, 0.5, 0.8, '#E3D6BC', { y: 2.2, studs: false, parent: SACK, rough: 0.95 });
const LBL = bigText('تمن', { w: 1.3, h: 0.7, bg: '#2E7D32', fg: '#FFFFFF', size: 170, font: '"Noto Naskh Arabic", sans-serif' }); LBL.position.set(0, 1.1, 0.52); SACK.add(LBL);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#43A047', pants: '#37474F', tag: 'حمودي 📦', tagCol: '#FFFFFF' }); HAM.root.rotation.order = 'YXZ';
const MAMA = avatar({ kind: 'mama', shirt: '#AD1457', pants: '#1B1A22', tag: 'ماما ☕', tagCol: '#FFD23A' });
const L = cinema({ key: [-10, 15, 12], keyCol: 0xFFE2B8, keyInt: 120, keyTarget: [-1, 2, -1], fill: 0.5, rimCol: 0xFFE0B0, rimInt: 2.2, bloomK: [0.5, 0.45, 0.9], exposure: 0.95 });
glossAll();
const T = { box: 0.2, open: 2.8, tea: 5.8, walk: 7.6, trip: 8.6, splash: 10.0, cry: 10.3, rice: 12.2, end: 14.4 };
const GT = new THREE.Vector3(2.6, 1.75, 0.4);   // glass on the table
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
window.renderAt = (t) => {
  WIN.update(t); GOLDS.update(t);
  // the golden unboxing
  const ok = ease(clamp((t - T.open) / 0.45)); LID.rotation.x = ok * 2.4; LID.position.set(-ok * 4, 0.5 + Math.sin(ok * Math.PI) * 2.5 - ok * 3, 1.05); LID.visible = ok < 0.99;
  const glow = clamp((t - T.open + 0.1) / 0.2) * (1 - clamp((t - 4.2) / 0.5)); GOLDL.intensity = glow * 7; GOLDL.halo.visible = glow > 0.02; GOLDS.material.uniforms.a.value = glow * 0.1;
  burst(SPK, T.open, t, [-5, 3.4, -0.4], { speed: 3, up: 6, g: 2, life: 1.8, spin: 4 });
  // Hamoudi: at the box → walks toward Mama staring at the phone → trips → face-down → up crying
  let hx = -5, hz = -2.6, hry = 0, walk = false;
  if (t >= T.walk) { const k = clamp((t - T.walk) / (T.trip - T.walk)); hx = -5 + 3.6 * k; hry = Math.PI / 2; walk = t < T.trip; }
  const fall = ease(clamp((t - T.trip) / 0.55)), up = ease(clamp((t - T.cry + 0.15) / 0.35)); const tilt = fall * (1 - up);
  if (t >= T.trip) hx = -1.4 + fall * 0.8 + up * 0.2;
  if (t >= T.cry) hry = Math.PI / 2 * (1 - ease(clamp((t - T.cry - 0.1) / 0.4))) + 0.25;
  place(HAM, hx, tilt * 0.45, hz, hry); pose(HAM, walk ? { walk: 1, ph: t * 7 } : {}); HAM.root.rotation.x = tilt * Math.PI / 2 * 0.98;
  const fx = Math.sin(hry), fz = Math.cos(hry);
  if (t < T.open) { HAM.aL.rotation.x = HAM.aR.rotation.x = -0.9; }
  else if (t < T.trip) { HAM.aR.rotation.x = -1.4; HAM.aL.rotation.x = t < T.walk ? -1.2 : -0.2; }
  else if (t < T.cry) { HAM.aL.rotation.x = HAM.aR.rotation.x = -2.9 * fall; }
  else { HAM.aL.rotation.x = HAM.aR.rotation.x = -1.0 + Math.sin(t * 9) * 0.25; HAM.aL.rotation.z = -0.5; HAM.aR.rotation.z = 0.5; }
  HAM.face(t < T.open ? 'hamSus' : t < T.trip ? 'hamCool' : t < T.splash ? 'hamShock' : 'hamCry');
  HAM.tag.visible = t > 0.3 && t < 2.4;
  // the phone: rises from the box → in his hand → slow-motion flight → into the tea → into the rice
  const hand = _a.set(hx + fx * 1.25, 3.0, hz + fz * 1.25);
  if (t < T.open) PH.visible = false;
  else if (t < 4.3) { PH.visible = true; const k = ease(clamp((t - T.open) / 1.0)); PH.position.set(-5, 2.9 + k * 2.0, -0.4); PH.rotation.set(0, t * 2.2, 0); }
  else if (t < 4.9) { const k = ease(clamp((t - 4.3) / 0.6)); PH.position.set(-5, 4.9, -0.4).lerp(hand, k); PH.rotation.set(-0.5 * k, (1 - k) * 4.3 * 2.2 + k * (hry + Math.PI), 0); }
  else if (t < T.trip + 0.05) { PH.position.copy(hand); PH.rotation.set(-0.6, hry + Math.PI, 0); }
  else if (t < T.splash) { const k = clamp((t - T.trip - 0.05) / (T.splash - T.trip - 0.05)); const P0 = _b.set(-1.4 + 1.25, 3.0, -2.6); const top = GT.clone().add(new THREE.Vector3(0, 1.6, 0));
    PH.position.copy(P0).lerp(top, k); PH.position.y += Math.sin(k * Math.PI) * 2.6; PH.rotation.set(k * 7.5, hry + Math.PI + k * 2, k * 3); }
  else if (t < 13.0) { PH.position.copy(GT).add(new THREE.Vector3(0, 1.45, 0)); PH.rotation.set(0.15, 0.3, 0.12); }
  else { const k = ease(clamp((t - 13.0) / 0.45)); const S = new THREE.Vector3(4.0, 3.3, 1.9); PH.position.copy(GT).add(new THREE.Vector3(0, 1.45, 0)).lerp(S, k); PH.position.y += Math.sin(k * Math.PI) * 1.4; PH.rotation.set(k * 6, 0.3, 0.12); PH.visible = k < 0.98; }
  TEA.scale.y = t >= T.splash ? 0.85 : 1;
  burst(DROPS, T.splash, t, [GT.x, GT.y + 1.6, GT.z], { speed: 4, up: 6, g: 14, life: 0.9, spin: 6 });
  // Mama: arrives with the tea tray, puts the istikan down, later the rice sack
  const mk = ease(clamp((t - (T.tea - 0.9)) / 0.9)); const mx = 9.5 - mk * 4.1, mz = 1.2;
  MAMA.root.visible = t >= T.tea - 0.9; place(MAMA, mx, 0, mz, -Math.PI / 2 + (t > T.trip ? -0.35 : 0)); pose(MAMA, mk > 0 && mk < 1 ? { walk: 1, ph: t * 9 } : t >= T.splash && t < T.rice ? { akimbo: 1 } : {});
  const trayOn = t < 6.9 || false; TRAY.visible = t >= T.tea - 0.9 && t < 7.3;
  if (t < T.splash) { MAMA.aL.rotation.x = MAMA.aR.rotation.x = TRAY.visible ? -0.95 : 0; }
  if (t >= T.rice) { MAMA.aL.rotation.x = MAMA.aR.rotation.x = -1.3; }
  TRAY.position.set(mx - 1.3, 2.45, mz);
  const put = ease(clamp((t - 6.9) / 0.4)); GLASS.position.set(mx - 1.3, 2.5, mz).lerp(GT, t < 6.9 ? 0 : put); if (t >= 7.3) GLASS.position.copy(GT);
  GLASS.visible = t >= T.tea - 0.9;
  SACK.visible = t >= T.rice; SACK.position.set(mx - 1.5, 2.0 - (1 - ease(clamp((t - T.rice) / 0.35))) * 0.8, mz + 0.5); SACK.rotation.y = -Math.PI / 2 + 0.6;
  MAMA.face(t < T.splash ? 'mamaKind' : t < T.rice ? 'mamaShock' : 'mamaSmug');
  MAMA.tag.visible = t > T.tea && t < T.tea + 1.5;
  cams(t, [
    { t: [0, T.open], p: [-2.4, 6.6, 6.8], p2: [-3.2, 6.2, 5.4], l: [-5, 3.8, -1.6], fov: 46 },                                     // the box
    { t: [T.open, 4.6], p: [-0.6, 4.6, 4.4], p2: [-9.4, 4.8, 3.6], l: [-5, 4.2, -0.6], fov: 46, hand: 0.006 },                       // golden reveal orbit
    { t: [4.6, T.tea], p: [-3.4, 6.0, 6.0], p2: [-3.8, 5.8, 5.2], l: [-5, 4.4, -2.2], fov: 44 },                                     // in love
    { t: [T.tea, T.walk], p: [0.4, 7.0, 10.4], p2: [0.9, 6.7, 9.4], l: [4.4, 3.8, 0.8], fov: 56 },                                   // Mama with the tea
    { t: [T.walk, T.trip], p: [-3.0, 6.2, 10.2], p2: [-1.2, 6.0, 9.6], l: [-4.2, 3.8, -2.0], l2: [-1.4, 3.4, -1.4], fov: 48 },       // walking, eyes on the phone
    { t: [T.trip, T.splash], p: [1.8, 3.6, 7.2], p2: [2.2, 3.3, 6.2], l: [0.0, 4.6, -1.4], l2: [2.6, 3.4, 0.4], fov: 50, hand: 0.004 }, // slow motion
    { t: [T.splash, T.cry], p: [2.2, 3.9, 3.9], l: [2.6, 3.0, 0.4], fov: 44, hand: 0.01 },                                          // plop
    { t: [T.cry, T.rice], p: [-0.2, 6.4, 8.6], p2: [-0.5, 6.2, 7.6], l: [-1.0, 4.0, -2.0], fov: 46 },                               // "Noooo!"
    { t: [T.rice, 30], p: [1.2, 8.0, 12.8], p2: [1.6, 7.6, 11.4], l: [3.0, 3.4, -0.2], fov: 54 },                                     // the rice
  ], [{ at: T.splash, amp: 0.1, dur: 0.3 }, { at: T.trip + 0.5, amp: 0.06, dur: 0.25 }]);
  cinema.update(t, [hx, 4, hz]);
  composer.render(); return true;
};
window.READY = true;
