// كيكة ماما — Hamoudi bakes Mama a birthday cake: the mixer explodes into flour, the oven smokes, lights off, candles,
// "happy birthday Mama!"… lights on: the kitchen is a white disaster. "Who's cleaning the kitchen?!" t ∈ [0, 15.3]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, kitchen, part, cubeBurst, burst, clamp, ease, hsh, M } from './kit.js';
import { cinema, glossAll, shaft, practical } from './look.js';

scene.background = new THREE.Color(0xF2B680);
const K = kitchen(); K.sky.material.color.set(0xF6A868);   // late afternoon through the window
scene.add(new THREE.HemisphereLight(0xFFF1D8, 0x5A4A3A, 1.1));
const CEIL = practical(0xFFE2B0, 10, -2, 8.6, 0, { dist: 24, halo: 0 });
part(1.6, 0.3, 1.6, '#F5F5F5', { x: -2, y: 9.85, z: 0, studs: false });
const SUN = shaft([-3, 7.2, -8.6], [-2.4, 0, -1.5], { r0: 1.6, r1: 3.6, col: 0xFFC890, a: 0.08, dust: 50 });
// bowl + stand mixer on the table
const BOWL = group(-2.6, 2.75, -1.5); mesh(new THREE.CylinderGeometry(0.85, 0.5, 0.75, 24, 1, true), M('#E8EEF4', { metalness: 0.8, roughness: 0.18, side: THREE.DoubleSide }), 0, 0.38, 0, BOWL);
mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.05, 24), M('#FFF8EE', { roughness: 0.9 }), 0, 0.55, 0, BOWL);
const MIX = group(-0.9, 2.75, -1.6); part(0.9, 0.3, 1.4, '#E53935', { y: 0.15, studs: false, parent: MIX, rough: 0.25 }); part(0.7, 1.9, 0.6, '#E53935', { y: 1.1, z: -0.4, studs: false, parent: MIX, rough: 0.25 });
const HEADM = group(0, 2.15, 0, MIX); part(0.8, 0.6, 1.8, '#E53935', { z: 0.2, studs: false, parent: HEADM, rough: 0.25 });
const BEAT = group(-0.0, -0.5, 0.2, HEADM); BEAT.position.x = -1.3; mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), M('#C0C4CC', { metalness: 0.9, roughness: 0.2 }), 0, -0.1, 0, BEAT); mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 14), M('#C0C4CC', { metalness: 0.9, roughness: 0.2 }), 0, -0.45, 0, BEAT).rotation.y = 1;
HEADM.position.set(0, 2.15, 0); BEAT.position.set(-1.3, -0.2, 0.35);
// the cake: lumpy dark sponge, drippy white icing, five candles with flames + one warm light
const CAKE = group(); mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.9, 28), M('#4A2C18', { roughness: 0.75 }), 0, 0.45, 0, CAKE);
mesh(new THREE.CylinderGeometry(1.2, 1.18, 0.22, 28), M('#FFF6F0', { roughness: 0.28 }), 0, 0.95, 0, CAKE);
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.16 + hsh(i) * 0.08, 10, 8), M('#FFF6F0', { roughness: 0.28 }), Math.cos(a) * 1.18, 0.78 - hsh(i + 3) * 0.2, Math.sin(a) * 1.18, CAKE).scale.y = 1.6; }
const FLAMES = []; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.62, z = Math.sin(a) * 0.62;
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), M(['#FF5AC8', '#5AE0FF', '#FFE45A', '#7CFF7C', '#FF8A3D'][i], { roughness: 0.3 }), x, 1.36, z, CAKE);
  const f = mesh(new THREE.ConeGeometry(0.085, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0xFFC060, emissive: 0xFFA030, emissiveIntensity: 4 }), x, 1.8, z, CAKE); f.castShadow = false; FLAMES.push(f); }
const CANDLE = practical(0xFFA54A, 0, 0, 0, 0, { dist: 16, halo: 1.4 });
// flour + oven smoke + the mess the lights reveal
const FLOUR = cubeBurst(70, ['#FFFFFF', '#F6F2EA', '#ECE6DC'], 0.3);
const CLOUD = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, roughness: 1, depthWrite: false }), -3.2, 3.6, -1.7); CLOUD.castShadow = false;
const SMOKE = cubeBurst(26, ['#3E3E3E', '#555555', '#6A6A6A'], 0.8);
const MESS = []; const splat = (w, d, x, y, z, rx = 0, rz = 0) => { const m = mesh(new THREE.BoxGeometry(w, 0.05, d), M('#FBFAF6', { roughness: 0.95 }), x, y, z); m.rotation.set(rx, hsh(MESS.length) * 3, rz); m.castShadow = false; MESS.push(m); };
for (let i = 0; i < 22; i++) splat(0.6 + hsh(i) * 1.6, 0.5 + hsh(i + 1) * 1.3, -3 + (hsh(i + 2) - 0.5) * 12, 0.03, -1 + (hsh(i + 3) - 0.5) * 9);   // floor
for (let i = 0; i < 6; i++) splat(0.5 + hsh(i + 9) * 0.9, 0.4 + hsh(i + 10) * 0.6, -3 + (hsh(i + 11) - 0.5) * 4.4, 2.92, -1 + (hsh(i + 12) - 0.5) * 2.4);   // table
for (let i = 0; i < 8; i++) splat(0.7 + hsh(i + 20) * 1.2, 0.6, -6 + i * 1.6, 3.33, -6.6);                                       // counter
for (let i = 0; i < 9; i++) splat(0.8 + hsh(i + 30) * 1.4, 0.7 + hsh(i + 31) * 1.2, -8 + i * 2 + hsh(i) , 4 + hsh(i + 32) * 4.5, -7.95, Math.PI / 2);  // back wall + cabinets
for (let i = 0; i < 8; i++) splat(0.9 + hsh(i + 40) * 1.6, 0.8 + hsh(i + 41) * 1.4, -3 + (hsh(i + 42) - 0.5) * 9, 9.93, -1.5 + (hsh(i + 43) - 0.5) * 7);   // ceiling
// cast
const HAM = avatar({ kind: 'ham', shirt: '#29B6F6', pants: '#37474F', tag: 'حمودي 👨‍🍳', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#6A1B9A', pants: '#1B1A22', tag: 'ماما 🎂', tagCol: '#FFD23A' });
const HAMM = []; HAM.root.traverse((o) => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !HAMM.find((q) => q.m === m)) HAMM.push({ m, c: m.color.clone() }); });
const L = cinema({ key: [-9, 14, 11], keyCol: 0xFFDCB0, keyInt: 120, keyTarget: [-2, 2, -2], fill: 0.5, rimCol: 0xFFD8A8, rimInt: 2.2, bloomK: [0.45, 0.45, 0.95], exposure: 0.9 });
glossAll();
const LIGHTS = []; scene.traverse((o) => { if (o.isLight && o !== CANDLE) LIGHTS.push([o, o.intensity]); });
const BG = new THREE.Color(0xF2B680), BGD = new THREE.Color(0x05060C), SKY = new THREE.Color(0xF6A868), SKYD = new THREE.Color(0x0A1024);
const T = { mix: 0.2, boom: 3.6, oven: 5.2, dark: 7.0, enter: 7.5, wish: 8.0, lights: 11.2, blow: 13.0, end: 14.4 };
const W = new THREE.Color(0xFFFFFF);
window.renderAt = (t) => {
  SUN.update(t);
  // lights off (7.0) → candlelight only → lights on (11.2)
  const dk = clamp((t - T.dark) / 0.001) * (1 - clamp((t - T.lights) / 0.001));
  for (const [l, b] of LIGHTS) l.intensity = b * (1 - dk * 0.94);
  scene.environmentIntensity = 0.55 * (1 - dk * 0.9); SUN.visible = dk < 0.5;
  scene.background.copy(BG).lerp(BGD, dk); K.sky.material.color.copy(SKY).lerp(SKYD, dk);
  // Hamoudi: mixing → walks to the oven → carries the cake back → behind the table
  let hx = -3, hz = -3.6, hry = 0, walking = false, carry = false;
  if (t >= 4.6 && t < 5.1) { const k = ease(clamp((t - 4.6) / 0.5)); hx = -3 + 7.5 * k; hry = Math.PI / 2; walking = true; }
  else if (t >= 5.1 && t < 5.7) { hx = 4.5; hry = Math.PI; carry = t >= 5.5; }
  else if (t >= 5.7 && t < 6.45) { const k = ease(clamp((t - 5.7) / 0.75)); hx = 4.5 - 7.5 * k; hry = -Math.PI / 2; walking = true; carry = true; }
  const lean = t >= T.blow ? ease(clamp((t - T.blow) / 0.25)) * (1 - clamp((t - T.blow - 0.9) / 0.3)) : 0;
  place(HAM, hx, 0, hz, hry); pose(HAM, walking ? { walk: 1, ph: t * 10 } : {}); HAM.body.rotation.x = lean * 0.35;
  if (t < T.boom) { HAM.aL.rotation.x = HAM.aR.rotation.x = -1.2 + Math.sin(t * 14) * 0.05; }
  else if (t < 4.6) { HAM.aL.rotation.x = HAM.aR.rotation.x = -2.6; HAM.aL.rotation.z = -0.3; HAM.aR.rotation.z = 0.3; }
  else if (carry) { HAM.aL.rotation.x = HAM.aR.rotation.x = -1.45; HAM.aL.rotation.z = HAM.aR.rotation.z = 0; }
  else if (t >= T.dark && t < T.lights) { HAM.aL.rotation.x = HAM.aR.rotation.x = -0.4 + Math.sin(t * 4) * 0.25; HAM.aL.rotation.z = HAM.aR.rotation.z = 0; }
  HAM.face(t < T.boom ? 'hamCool' : t < T.oven ? 'hamShock' : t < T.dark ? 'hamSus' : t < T.lights ? 'hamCool' : t < T.blow ? 'hamScared' : 'hamCool');
  HAM.tag.visible = t > 0.3 && t < 2.4;
  const fk = clamp((t - T.boom) / 0.25) * 0.42; for (const q of HAMM) q.m.color.copy(q.c).lerp(W, fk);   // floured
  // mixer: beaters whirl faster and faster until it blows
  MIX.visible = t < 6.4;
  BEAT.rotation.y = t * (12 + t * 6); HEADM.rotation.z = t < T.boom ? Math.sin(t * 40) * 0.02 * (t / T.boom) : 0.25;
  burst(FLOUR, T.boom, t, [-2.6, 3.5, -1.5], { speed: 8, up: 7, g: 7, life: 1.4, spin: 5 });
  const ck = clamp((t - T.boom) / 1.2); CLOUD.scale.setScalar(0.5 + ck * 5); CLOUD.material.opacity = t >= T.boom ? 0.75 * (1 - ck) : 0;
  MESS.forEach((m) => { m.visible = t >= T.boom + 0.15; });
  burst(SMOKE, T.oven, t, [4.5, 1.8, -5.0], { speed: 1.6, up: 5, g: -1.5, life: 1.8, spin: 2 });
  // the cake: in the oven → in his hands → on the table
  CAKE.visible = t >= 5.5;
  if (carry) { const fx = Math.sin(hry), fz = Math.cos(hry); CAKE.position.set(hx + fx * 1.6, 2.2, hz + fz * 1.6); }
  else CAKE.position.set(-3, 2.75, -1.3);
  const lit = t >= 6.8 && t < T.blow + 0.15; FLAMES.forEach((f, i) => { f.visible = lit; f.scale.set(1, 1 + Math.sin(t * 17 + i * 2) * 0.18, 1); });
  CANDLE.position.set(CAKE.position.x, CAKE.position.y + 2.1, CAKE.position.z); CANDLE.halo.position.copy(CANDLE.position); CANDLE.halo.visible = lit;
  CANDLE.intensity = lit ? (4 + dk * 9) * (1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.05) : 0;
  // Mama: the door opens in the dark, she walks to the table
  const dr = ease(clamp((t - T.enter) / 0.3)); K.door.rotation.y = -dr * 1.6;
  MAMA.root.visible = t >= T.enter + 0.1; const mk = ease(clamp((t - T.enter - 0.2) / 1.3));
  const mx = 10.2 - mk * 7.4, mz = 3.4 - mk * 1.8; place(MAMA, mx, 0, mz, mk < 1 ? -Math.PI / 2 + 0.2 : Math.atan2(-3 - mx, -1.5 - mz)); pose(MAMA, mk > 0 && mk < 1 ? { walk: 1, ph: t * 9 } : t >= T.lights + 0.3 ? { akimbo: 1 } : {});
  if (t >= 9.5 && t < T.lights) { MAMA.aL.rotation.x = MAMA.aR.rotation.x = -0.9; MAMA.aL.rotation.z = -0.5; MAMA.aR.rotation.z = 0.5; }
  MAMA.face(t < 9.5 ? 'mamaShock' : t < T.lights ? 'mamaKind' : t < T.lights + 0.3 ? 'mamaShock' : 'mamaRage');
  MAMA.tag.visible = t > T.enter + 0.6 && t < T.enter + 1.8;
  cams(t, [
    { t: [0, T.boom], p: [-5.6, 6.4, 6.8], p2: [-4.8, 6.0, 5.4], l: [-2.6, 3.8, -2.2], fov: 46 },                                   // Hamoudi the chef
    { t: [T.boom, 4.6], p: [1.6, 3.6, 3.6], p2: [2.0, 3.9, 4.3], l: [-3, 3.8, -2.4], fov: 54, hand: 0.01 },                         // poof
    { t: [4.6, 5.6], p: [-1.5, 7.0, 6.0], p2: [0.0, 6.8, 5.4], l: [-0.5, 3.6, -3.8], l2: [4.4, 3.2, -5.0], fov: 50 },                // to the oven: smoke
    { t: [5.6, T.dark - 0.2], p: [2.4, 6.4, 5.4], p2: [0.0, 6.6, 5.8], l: [3.6, 3.0, -3.8], l2: [-2.6, 3.2, -2.6], fov: 48 },      // the cake comes out
    { t: [T.dark - 0.2, T.enter], p: [-3, 5.8, 6.4], p2: [-3, 5.5, 5.4], l: [-3, 4.0, -2.0], fov: 44, hand: 0.006 },               // click: candlelight
    { t: [T.enter, 9.4], p: [-9.0, 6.6, -0.6], p2: [-8.4, 6.3, -0.2], l: [3.6, 4.0, 2.2], fov: 48, hand: 0.006 },                  // over his shoulder: Mama at the door
    { t: [9.4, T.lights], p: [-2.0, 5.6, -2.9], p2: [-1.6, 5.5, -2.5], l: [2.8, 4.6, 1.6], fov: 44, hand: 0.006 },                   // "my sweetheart…"
    { t: [T.lights, T.blow], p: [-9.6, 8.8, 7.6], p2: [-8.6, 8.3, 6.6], l: [0.5, 3.0, -2.8], fov: 60 },                            // lights on: the disaster
    { t: [T.blow, 30], p: [-3.6, 8.6, 6.4], p2: [-3.3, 8.2, 5.6], l: [-2.8, 4.2, -2.6], fov: 48 },                                // he just blows the candles
  ], [{ at: T.boom, amp: 0.14, dur: 0.35 }, { at: T.lights, amp: 0.08, dur: 0.25 }]);
  cinema.update(t, [-3, 4, -2]);
  composer.render(); return true;
};
window.READY = true;
