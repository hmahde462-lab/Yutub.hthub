// الحرامي جزء 2 — the thief comes back with his gang… Mama comes out with her sisters and their slippers. t ∈ [0, 9.0]
import { avatar, pose, place, composer } from './rbx.js';
import { street } from './sets.js';
import { THREE, scene, cams, mesh, group, part, pointL, burst, cubeBurst, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x0B1430); scene.fog = new THREE.Fog(0x0B1430, 40, 120);
street({ len: 60 });
const HEMI = new THREE.HemisphereLight(0x8090D0, 0x2A2018, 1.0); scene.add(HEMI);
const moon = new THREE.DirectionalLight(0xA9C4FF, 0.9); moon.position.set(-10, 30, 20); scene.add(moon);
for (let i = 0; i < 6; i++) for (const wx of [-2, 2]) { const h = 8 + (i % 3) * 3; mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xFFD27A : 0x2A3550 }), -6 + i * 9 + wx, h * 0.6, -8.7); }
pointL(0xFFD9A0, 30, 2, 7, -3, 26); pointL(0xFFD9A0, 26, 14, 7, -3, 26);
const DOORL = pointL(0xFFC870, 0, 2.5, 3.0, -7.0, 10);
const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const THIEVES = [0, 1, 2, 3].map((i) => avatar({ kind: 'thief', shirt: '#222228', pants: '#151518', tag: i === 0 ? 'الحرامي 🦹' : '', tagCol: '#FFFFFF' }));
const SIS = [['#1B1A22', '#1B1A22', 'ماما'], ['#4A148C', '#311B92', ''], ['#1B5E20', '#1B3A1B', ''], ['#5D4037', '#3E2723', '']].map(([sh, h, tag], i) => avatar({ kind: 'mama', shirt: sh, pants: sh, hijab: i ? h : undefined, tag: tag || '', tagCol: '#FFD23A' }));
// flying slippers (one per sister)
const FLY = SIS.map(() => { const g = group(); part(0.5, 0.18, 1.3, '#7B4A2A', { studs: false, parent: g }); return g; });
const STARS = cubeBurst(16, ['#FFE45A', '#FFFFFF'], 0.2);
const T = { come: 0.2, door: 3.6, throw: 5.4, hit: 6.0, flee: 6.8, end: 9.0 };
const SPOT = (i) => [3.0 + i * 1.8, 2.0 + (i % 2) * 1.4];            // where each thief stops
window.renderAt = (t) => {
  DOORL.intensity = t >= T.door - 0.2 ? 10 : 0;
  // the gang walks in from the right → gets slippered → runs
  THIEVES.forEach((A, i) => {
    const [sx, sz] = SPOT(i); A.root.rotation.set(0, 0, 0); A.tag.visible = !!A.tag && i === 0 && t > 0.3 && t < 1.8;
    if (t < T.flee) {
      const k = ease(clamp((t - T.come - i * 0.15) / 2.6)); place(A, sx + 14 * (1 - k), 0, sz, k < 1 ? -Math.PI / 2 : -Math.PI / 2 - 0.9); pose(A, k < 1 ? { walk: 1, ph: t * 8 + i } : {});
      A.face(t < T.door ? 'thief' : 'thiefScared');
      if (t >= T.hit) { const d = t - T.hit; A.root.rotation.z = Math.sin(d * 30) * 0.12 * Math.max(0, 1 - d * 2); A.headG.rotation.z = 0.3; }
      else A.headG.rotation.z = 0;
    } else {
      const d = t - T.flee; place(A, sx + d * (11 + i), 0, sz + d * 0.5, Math.PI / 2); pose(A, { walk: 1.4, ph: t * 14 + i }); A.face('thiefScared'); A.headG.rotation.z = 0;
    }
  });
  // Hamoudi: on the doorstep → hides behind the sisters
  if (t < T.door) { place(HAM, 0.2, 0.6, -6.4, 0.5); pose(HAM, {}); HAM.face(t < 0.8 ? 'ham' : 'hamScared'); HAM.aL.rotation.x = HAM.aR.rotation.x = t > 0.8 ? -1.0 + Math.sin(t * 20) * 0.1 : -0.2; }
  else { place(HAM, -1.6, 0.6, -6.8, 1.0); pose(HAM, t >= T.flee ? { armsUp: 1 } : {}); HAM.face(t < T.flee ? 'hamScared' : 'hamCool'); HAM.body.position.y = t >= T.flee ? Math.abs(Math.sin(t * 10)) * 0.4 : 0; }
  HAM.tag.visible = t > 0.3 && t < 1.8 && false;
  // the sisters come out of the door in a line → throw → smug
  SIS.forEach((A, i) => {
    const k = ease(clamp((t - T.door - i * 0.18) / 0.7)); A.root.visible = t >= T.door + i * 0.18;
    const x = 2.5 - 1.3 + i * 1.3 - k * 0.6, z = -8.4 + k * (3.4 + (i % 2) * 0.6);
    place(A, x, z < -5 ? 0.6 : 0, z, k < 1 ? 0 : 0.4); pose(A, k < 1 ? { walk: 1, ph: t * 9 + i } : t >= T.flee ? { akimbo: 1 } : {});
    A.face(t < T.flee ? 'mamaRage' : 'mamaSmug'); A.tag.visible = i === 0 && t > T.door + 0.2 && t < T.throw;
    const wind = t >= T.throw - 0.35 && t < T.throw; A.aR.rotation.x = wind ? -2.8 : t >= T.throw && t < T.throw + 0.25 ? -1.2 : A.aR.rotation.x;
    A.ex.slipper.visible = t < T.throw || t >= T.flee;
    const [tx, tz] = SPOT(i); const fk = clamp((t - T.throw) / (T.hit - T.throw)); const F = FLY[i];
    F.visible = t >= T.throw && t < T.hit;
    if (F.visible) { const sx0 = A.root.position.x, sz0 = A.root.position.z; F.position.set(sx0 + (tx - sx0) * fk, 5.0 + Math.sin(fk * Math.PI) * 2.6 - fk * 0.6, sz0 + (tz - sz0) * fk); F.rotation.set(fk * 14, fk * 3, 0); }
  });
  burst(STARS, T.hit, t, new THREE.Vector3(5.0, 5.0, 0.5), { speed: 6, up: 5, g: 9, life: 0.9 });
  cams(t, [
    { t: [0, 1.8], p: [-3.0, 5.0, 6.0], p2: [-2.6, 5.0, 5.4], l: [10.0, 4.2, 0.0], fov: 52 },                            // the gang arrives
    { t: [1.8, T.door], p: [2.6, 5.8, -0.4], p2: [2.4, 5.7, -1.0], l: [0.2, 4.6, -6.4], fov: 50 },                         // "Mama… he came back with his gang!"
    { t: [T.door, T.throw], p: [0.2, 3.8, 1.0], p2: [0.4, 3.8, 0.6], l: [2.0, 4.8, -5.0], fov: 54 },                     // "and I brought my sisters."
    { t: [T.throw, T.flee], p: [-7.6, 9.4, -1.2], l: [4.6, 3.0, -1.2], fov: 66 },                                           // the slipper barrage
    { t: [T.flee, 20], p: [-4.2, 9.0, -2.6], p2: [-3.8, 8.8, -2.4], l: [10.0, 3.6, 2.0], fov: 56 },                          // they run
  ], [{ at: T.hit, amp: 0.15, dur: 0.35 }]);
  composer.render(); return true;
};
window.READY = true;
