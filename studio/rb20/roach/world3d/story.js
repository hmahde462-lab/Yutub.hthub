// الصرصور — a flying cockroach, Hamoudi screams, Mama snipes it with her slipper from across the house. t ∈ [0, 9.0]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, bedroom, roach, burst, cubeBurst, clamp, ease, hsh, M, pointL, part } from './kit.js';

scene.background = new THREE.Color(0x05070F);
const B = bedroom({ night: true, wall: '#8FA8C0' });
scene.add(new THREE.HemisphereLight(0x6A80C0, 0x2A2018, 0.85));
const lamp = pointL(0xFFC88A, 26, -2.6, 4.5, -6.4, 18); part(0.8, 1.2, 0.8, '#F2C23B', { x: -2.6, y: 2.6, z: -6.8, studs: false, emissive: 0.8 });
const monL = pointL(0x6FA8FF, 16, 6.5, 3.8, -5.6, 12);
const moon = new THREE.DirectionalLight(0xA9C4FF, 0.7); moon.position.set(10, 14, -30); scene.add(moon);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#D62828', pants: '#2F5DA8', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🎯', tagCol: '#FFD23A' });
const R = roach(); R.scale.setScalar(0.9);
const SL = new THREE.Group(); scene.add(SL); { const s = mesh(new THREE.BoxGeometry(0.6, 0.22, 1.5), new THREE.MeshStandardMaterial({ color: 0x2E74D6, emissive: 0x2E74D6, emissiveIntensity: 0.8 }), 0, 0, 0, SL); }
const TRAIL = []; for (let i = 0; i < 7; i++) { const m = mesh(new THREE.BoxGeometry(0.6, 0.22, 1.5), new THREE.MeshBasicMaterial({ color: 0x6FB4FF, transparent: true, opacity: 0.22 * (1 - i / 7), blending: THREE.AdditiveBlending, depthWrite: false })); TRAIL.push(m); }
const SPLAT = cubeBurst(24, ['#5D3A1A', '#8A6A2A', '#3E2410'], 0.22);
const T = { jump: 0.9, fly: 2.0, mama: 3.4, land: 5.2, throw: 5.6, hit: 6.6, blow: 7.0, end: 9.0 };
const WALL = [-1.0, 5.6, -7.85], LAND = [-1.6, 6.4, -7.85];
const roachPos = (t) => {
  if (t < T.fly) return new THREE.Vector3(WALL[0], WALL[1] + t * 0.25, WALL[2]);
  if (t < T.land) { const k = (t - T.fly) / (T.land - T.fly); return new THREE.Vector3(WALL[0] + (LAND[0] - WALL[0]) * k + Math.sin(k * 9) * 1.6, WALL[1] + 0.5 + Math.sin(k * Math.PI) * 2.2 + Math.sin(k * 13) * 0.3, WALL[2] + Math.sin(k * Math.PI) * 6.5); }
  return new THREE.Vector3(...LAND);
};
const HAND = new THREE.Vector3(7.6, 6.2, 1.6);
const slipPath = (u) => HAND.clone().lerp(new THREE.Vector3(LAND[0], LAND[1], LAND[2] + 0.2), u).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * 1.4, 0));
window.renderAt = (t) => {
  // roach
  const rp = roachPos(t); R.position.copy(rp);
  const flying = t >= T.fly && t < T.land;
  if (flying) { R.rotation.set(-0.2, Math.sin(t * 4) * 0.6, 0); R.wings.forEach((w, i) => { w.rotation.x = -Math.PI / 2; w.rotation.z = (i ? 1 : -1) * (0.6 + Math.sin(t * 90) * 0.6); }); }
  else { R.rotation.set(Math.PI / 2, 0, 0); R.wings.forEach((w) => { w.rotation.z = 0; }); }
  R.wings.forEach((w) => (w.visible = flying));
  R.legs.forEach((l, i) => (l.rotation.y = Math.sin(t * 30 + i) * 0.4));
  R.visible = t < T.hit + 0.05; if (t >= T.hit) { R.visible = true; R.scale.set(1.3, 0.25, 1.3); R.position.set(LAND[0], LAND[1], LAND[2] + 0.05); R.rotation.set(Math.PI / 2, 0, 0); } else R.scale.setScalar(0.9);
  // Hamoudi: desk → leaps onto the bed → cowering → clapping
  if (t < T.jump) { place(HAM, 6.5, 0, -4.0, Math.PI); pose(HAM, { sit: 1 }); HAM.aL.rotation.x = HAM.aR.rotation.x = -1.1; HAM.face('ham'); }
  else if (t < T.fly) { const k = clamp((t - T.jump) / 0.8); place(HAM, 6.5 - 12.5 * ease(k), 2.1 * ease(k) + Math.sin(k * Math.PI) * 3, -4.0 + 1.0 * k, -Math.PI / 2); pose(HAM, { armsUp: 1, jump: 1 }); HAM.face('hamShock'); }
  else { place(HAM, -6.2, 2.1, -3.0, 0.6); pose(HAM, t < T.hit ? { armsUp: 0.9 } : {}); HAM.face(t < T.hit ? 'hamShock' : 'ham'); if (t >= T.blow) { HAM.aL.rotation.x = HAM.aR.rotation.x = -1.4 + Math.abs(Math.sin(t * 14)) * 0.5; HAM.aL.rotation.z = -0.4; HAM.aR.rotation.z = 0.4; } HAM.body.position.x = t < T.hit ? Math.sin(t * 50) * 0.05 : 0; }
  HAM.tag.visible = false;
  // Mama
  MAMA.root.visible = t >= T.mama;
  place(MAMA, 8.2, 0, 2.6, -2.2);
  const tk = clamp((t - (T.throw - 0.3)) / 0.3) * 0.5 + clamp((t - T.throw) / 0.2) * 0.5;
  pose(MAMA, t >= T.throw - 0.3 && t < T.blow ? { throwK: tk } : {});
  if (t < T.throw - 0.3) { MAMA.aR.rotation.x = -2.2; MAMA.aR.rotation.z = 0.2; MAMA.aL.rotation.x = -0.8; }
  if (t >= T.blow) { MAMA.aR.rotation.x = -2.0; MAMA.aR.rotation.z = -0.5; }
  MAMA.face(t >= T.blow ? 'mamaSmug' : 'mama'); MAMA.ex.slipper.visible = t < T.throw; MAMA.tag.visible = t >= T.mama && t < 4.5;
  // slipper flight + pinned on the wall
  const u = (t - T.throw) / (T.hit - T.throw);
  SL.visible = u >= 0; TRAIL.forEach((m) => (m.visible = u >= 0 && u <= 1));
  if (u >= 0 && u <= 1) { SL.position.copy(slipPath(u)); SL.rotation.set(u * 14, u * 4, 0); TRAIL.forEach((m, i) => { const uu = Math.max(0, u - (i + 1) * 0.04); m.position.copy(slipPath(uu)); m.rotation.set(uu * 14, uu * 4, 0); }); }
  else if (u > 1) { SL.position.set(LAND[0], LAND[1], LAND[2] + 0.2); SL.rotation.set(Math.PI / 2, 0, 0.4); }
  burst(SPLAT, T.hit, t, [LAND[0], LAND[1], LAND[2] + 0.3], { speed: 4, up: 2, g: 6, life: 0.9 });
  lamp.intensity = 26; monL.intensity = 14 + Math.sin(t * 20) * 2;
  cams(t, [
    { t: [0, T.jump], p: [-1.0, 5.8, -4.6], p2: [-1.0, 5.8, -5.2], l: [-1.0, 5.75, -7.9], fov: 42, hand: 0.01 },                 // macro: the roach on the wall
    { t: [T.jump, T.fly], p: [1.5, 7.0, 9.5], l: [0, 3.8, -3], fov: 62 },                                                       // wide: the leap onto the bed
    { t: [T.fly, T.mama], p: [-3.0, 5.4, 3.0], l: [-1.0, 6.0, -6.0], l2: [-0.5, 7.4, -2.0], fov: 46 },                            // the roach flies at us
    { t: [T.mama, 4.5], p: [6.4, 2.2, 0.4], p2: [6.6, 2.4, 0.9], l: [8.2, 5.2, 2.6], fov: 50 },                               // low angle: Mama arrives, slipper up
    { t: [4.5, T.throw], p: [9.6, 6.8, 4.6], l: [2.0, 6.0, -6.5], fov: 46 },                                                    // over her shoulder: the target
    { t: [T.throw, T.hit + 0.4], p: [4.6, 7.4, 6.0], p2: [2.8, 7.0, 2.2], l: [4.4, 6.2, -2.5], l2: [LAND[0], LAND[1], -6.5], fov: 50 }, // tracking the slipper
    { t: [T.hit + 0.4, 8.0], p: [4.8, 4.8, 0.0], p2: [5.2, 4.8, 0.5], l: [8.2, 4.8, 2.6], fov: 44 },
    { t: [8.0, 20], p: [-2.4, 6.0, 3.0], p2: [-2.8, 6.0, 2.4], l: [-6.2, 5.4, -3.0], fov: 48 },                           // the win
  ], [{ at: T.hit, amp: 0.18, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
