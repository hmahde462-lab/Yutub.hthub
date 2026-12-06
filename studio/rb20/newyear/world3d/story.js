// رأس السنة — Hamoudi's rooftop fireworks: the first one is perfect… the second goes straight into Mama's room. t ∈ [0, 8.8]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, part, rooftop, rocket, sparks, smoke, burst, pointL, bigText, clamp, ease, hsh, M } from './kit.js';

const RY = 10;
scene.background = new THREE.Color(0x0A1230); scene.fog = new THREE.Fog(0x0A1230, 60, 160);
rooftop(RY);
const HEMI = new THREE.HemisphereLight(0x8494D6, 0x2A2018, 1.0); scene.add(HEMI);
const moon = new THREE.DirectionalLight(0xB0C8FF, 0.9); moon.position.set(-10, 40, 20); scene.add(moon);
// Mama's room: the stair-room's lit window + door
const WIN = mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ color: 0xFFD27A }), -6.9, RY + 2.2, -4.97);
part(1.2, 2.4, 0.1, '#6B4226', { x: -8.9, y: RY + 1.2, z: -4.95, studs: false });
const WINL = pointL(0xFFB060, 6, -6.9, RY + 2.2, -4.2, 8);
// the city's own lit windows
for (let i = 0; i < 30; i++) mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: hsh(i) > 0.4 ? 0xFFD27A : 0x2A3550 }), -60 + (i % 11) * 12 + (hsh(i + 2) - 0.5) * 4, 4 + hsh(i + 5) * 8, -25.9 - Math.floor(i / 11) * 14);
const SIGN = bigText('2027 🎆', { w: 4.4, h: 1.6, bg: '#00000000', fg: '#FFD23A', size: 150, font: '"Noto Naskh Arabic", sans-serif' }); SIGN.position.set(1.0, 19, -24); SIGN.scale.setScalar(4);
const HAM = avatar({ kind: 'ham', shirt: '#43A047', pants: '#37474F', tag: 'حمودي 🎆', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const SOOT = []; for (let i = 0; i < 6; i++) SOOT.push(part(0.3 + hsh(i) * 0.2, 0.2, 0.05, '#151515', { x: (hsh(i + 1) - 0.5) * 0.9, y: (hsh(i + 2) - 0.5) * 0.8, z: 0.64, studs: false, parent: MAMA.headG }));
const BOT = mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x2E7D32, transparent: true, opacity: 0.8 }), 3.4, RY + 0.45, -1.8);
const R1 = rocket(), R2 = rocket();
const FW = [sparks(70), sparks(60), sparks(60)]; FW.flat().forEach((m) => { m.scale.setScalar(5); m.material.emissiveIntensity = 1.6; });
const SM = smoke(26); const FIRE = sparks(30);
const FLASH = pointL(0xFFFFFF, 0, 0, 26, -30, 90);
const T = { light: 0.4, launch: 2.2, burst: 3.0, rocket2: 4.0, crash: 5.2, mama: 6.2, end: 8.8 };
const P0 = new THREE.Vector3(3.4, RY + 0.9, -1.8), PB = new THREE.Vector3(1.0, 27, -32), PW = new THREE.Vector3(-6.9, RY + 2.2, -5.0);
window.renderAt = (t) => {
  // rocket 1: straight up → BOOM over the city
  const k1 = clamp((t - T.launch) / (T.burst - T.launch)); R1.visible = t < T.burst; R1.position.lerpVectors(P0, PB, t < T.launch ? 0 : ease(k1)); R1.rotation.set(-0.5 * k1, 0, 0.05 * k1); R1.flame.visible = t >= T.launch;
  FW.forEach((f, i) => burst(f, T.burst + i * 0.35, t, new THREE.Vector3(PB.x + (i - 1) * 9, PB.y - i * 2, PB.z), { speed: 14, up: 3, g: 3, life: 1.8 }));
  FLASH.intensity = t >= T.burst ? Math.max(0, 1 - ((t - T.burst) % 0.35) / 0.35) * 40 * (t < T.burst + 1.2 ? 1 : 0) : 0;
  SIGN.visible = t >= T.burst + 0.2 && t < T.rocket2 + 0.6;
  // rocket 2: tips over… straight into Mama's window
  R2.visible = t < T.crash; const k2 = clamp((t - T.rocket2) / (T.crash - T.rocket2));
  if (t < T.rocket2) { R2.position.copy(P0); R2.rotation.set(0, 0, 0); R2.flame.visible = false; }
  else { const wob = Math.sin(k2 * 30) * 0.3 * (1 - k2); R2.position.set(P0.x + (PW.x - P0.x) * k2 + wob, P0.y + Math.sin(k2 * Math.PI) * 3 + (PW.y - P0.y) * k2, P0.z + (PW.z - P0.z) * k2); R2.rotation.set(0, 0, 1.3 + Math.sin(k2 * 24) * 0.4); R2.flame.visible = true; }
  burst(FIRE, T.crash, t, PW, { speed: 5, up: 4, g: 8, life: 0.8 });
  SM.forEach((s, i) => { const d = t - T.crash - i * 0.06; s.visible = d > 0 && d < 3; if (s.visible) { s.position.set(PW.x + (hsh(i) - 0.5) * 2, PW.y + d * 1.6, PW.z + 0.6 + hsh(i + 4) * 1.4); s.scale.setScalar(0.6 + d * 0.8); s.material.opacity = 0.75 * (1 - d / 3); s.material.transparent = true; } });
  WIN.material.color.setHex(t >= T.crash && t < T.crash + 0.3 ? 0xFFFFFF : t >= T.crash ? 0x553311 : 0xFFD27A); WINL.intensity = t >= T.crash && t < T.crash + 0.5 ? 30 : t >= T.crash ? 2 : 6;
  // Hamoudi
  place(HAM, 2.0, RY, 0.4, t < T.rocket2 ? Math.PI : t < T.mama ? Math.PI + 0.9 : -0.3); pose(HAM, t >= T.burst && t < T.rocket2 + 0.4 ? { armsUp: 1 } : {});
  if (t < T.launch) { HAM.aR.rotation.x = -1.1; }
  HAM.body.position.y = t >= T.burst && t < T.rocket2 ? Math.abs(Math.sin(t * 10)) * 0.5 : 0;
  HAM.face(t < T.burst ? 'hamCool' : t < T.rocket2 ? 'hamShock' : t < T.crash ? 'hamScared' : t < T.mama ? 'hamShock' : 'hamScared'); HAM.tag.visible = t > 0.2 && t < 1.8;
  // Mama: out of the smoke, covered in soot
  MAMA.root.visible = t >= T.mama; const mk = ease(clamp((t - T.mama) / 1.1));
  place(MAMA, -8.9 + mk * 6.4, RY, -4.4 + mk * 3.0, mk < 1 ? 1.15 : 0.7); pose(MAMA, mk < 1 ? { walk: 1, ph: t * 10 } : { akimbo: 1 }); MAMA.face('mamaRage'); MAMA.tag.visible = false;
  cams(t, [
    { t: [0, T.launch], p: [6.2, 16.4, -7.4], p2: [5.8, 16.2, -6.8], l: [2.6, 13.2, -0.4], fov: 52 },                        // "happy new year, Iraq!"
    { t: [T.launch, T.rocket2], p: [6.4, 15.0, 8.0], p2: [6.0, 15.4, 7.0], l: [0.4, 21.0, -28.0], fov: 60 },                  // the fireworks
    { t: [T.rocket2, T.mama], p: [9.0, 17.0, 10.0], p2: [8.6, 16.6, 9.4], l: [-2.6, 11.6, -3.0], fov: 56 },                   // the second one…
    { t: [T.mama, 20], p: [0.6, 16.2, 11.4], p2: [0.4, 15.8, 10.4], l: [-1.6, 12.6, -0.8], fov: 50 },                           // "HAMOUDI!"
  ], [{ at: T.crash, amp: 0.18, dur: 0.4 }]);
  composer.render(); return true;
};
window.READY = true;
