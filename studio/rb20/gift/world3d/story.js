// هدية الدرجة الكاملة — "get 100 and you get a car!"… he gets 100… and the car fits in his hand. t ∈ [0, 9.2]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, bigText, toyCar, bigCar, sparks, burst, pointL, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 15; R.hemi.intensity = 1.05;
{ const g = R.screen.g; g.fillStyle = '#1B3A5C'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
const HAM = avatar({ kind: 'ham', shirt: '#E53935', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const CARD = bigText('100 ✅', { w: 3.2, h: 2.0, bg: '#E6DFCB', fg: '#1B5E20', size: 150, font: '"Noto Naskh Arabic", sans-serif', border: '#2E7D32' });
const DREAM = bigCar(); DREAM.position.set(41, 0, -1); DREAM.rotation.y = 0.35; DREAM.userData.s = 1.6;
const DFLOOR = mesh(new THREE.PlaneGeometry(60, 60), M('#F48FB1', { roughness: 0.8 }), 40, 0.01, 0); DFLOOR.rotation.x = -Math.PI / 2;
const SKY0 = new THREE.Color(0x8CC8FF), SKYD = new THREE.Color(0xFFD27A);
const GOLD = pointL(0xFFF0C0, 0, 40, 9, 6, 30);
const SPK = sparks(50);
const BOX = group(0.2, 0, 3.0); part(1.5, 1.3, 1.5, '#D32F2F', { y: 0.65, studs: false, parent: BOX }); part(0.3, 1.32, 1.52, '#FFD23A', { y: 0.65, studs: false, parent: BOX });
const LID = group(0, 1.3, 0, BOX); part(1.7, 0.3, 1.7, '#C62828', { y: 0.15, studs: false, parent: LID }); part(0.32, 0.32, 1.72, '#FFD23A', { y: 0.15, studs: false, parent: LID });
const TOY = toyCar(1.3);
const T = { run: 0.2, show: 1.4, promise: 2.4, dream: 3.8, box: 5.6, open: 6.4, ask: 7.0, end: 9.2 };
window.renderAt = (t) => {
  // Hamoudi runs in with his 100 → dreams of the car → holds the toy
  const rk = ease(clamp((t - T.run) / 1.2));
  if (t < T.box) { place(HAM, -9 + 7.4 * rk, rk > 0.98 && t > T.dream ? Math.abs(Math.sin(t * 9)) * 0.5 : 0, 1.2, Math.PI / 2 - 0.4); pose(HAM, rk < 1 ? { walk: 1, ph: t * 11 } : t >= T.dream ? { armsUp: 1 } : {}); }
  else { place(HAM, -1.6, 0, 1.2, Math.PI / 2 - 0.4); pose(HAM, {}); }
  if (t >= T.dream && t < T.box) { place(HAM, 37.4, Math.abs(Math.sin(t * 9)) * 0.5, 4.4, 0.5); pose(HAM, { armsUp: 1 }); }
  scene.background.copy(t >= T.dream && t < T.box ? SKYD : SKY0); if (R.sky) R.sky.material.color.copy(scene.background);
  if (t >= T.show && t < T.dream) { HAM.aL.rotation.x = HAM.aR.rotation.x = -2.9; HAM.aL.rotation.z = 0.5; HAM.aR.rotation.z = -0.5; }
  if (t >= T.ask) { HAM.aR.rotation.x = -1.4; HAM.aL.rotation.x = -0.3; }
  HAM.face(t < T.promise ? 'hamCool' : t < T.dream ? 'hamShock' : t < T.box ? 'hamCool' : t < T.ask ? 'hamSus' : 'hamCry'); HAM.tag.visible = t > 0.3 && t < 1.3;
  CARD.visible = t >= T.show && t < T.dream; if (CARD.visible) { const hp = new THREE.Vector3(); HAM.headG.getWorldPosition(hp); CARD.position.set(hp.x, hp.y + 2.0, hp.z); CARD.rotation.y = 0.15; }
  // Mama: proud promise → the box
  place(MAMA, 1.8, 0, 1.2, -Math.PI / 2 + 0.4); pose(MAMA, {});
  if (t >= T.promise && t < T.dream) { MAMA.aR.rotation.x = -2.6; }
  if (t >= T.box && t < T.open) { MAMA.aL.rotation.x = MAMA.aR.rotation.x = -1.0; }
  MAMA.face(t < T.promise ? 'mamaShock' : t < T.box ? 'mamaKind' : 'mamaSmug'); MAMA.tag.visible = t > 2.4 && t < 3.6;
  // the dream car (pops in, pops out)
  const dk = clamp((t - T.dream) / 0.25); DREAM.visible = t >= T.dream && t < T.box; DREAM.scale.setScalar(ease(dk) * 1.6 * (t > T.box - 0.2 ? Math.max(0.01, (T.box - t) / 0.2) : 1));
  GOLD.intensity = DREAM.visible ? 20 : 0;
  burst(SPK, T.dream, t, new THREE.Vector3(41, 3.0, -1), { speed: 6, up: 6, g: 5, life: 1.5 });
  // the gift box: appears → lid flies → the toy car rolls out
  BOX.visible = t >= T.box; BOX.scale.setScalar(ease(clamp((t - T.box) / 0.25)) || 0.001);
  const ok = clamp((t - T.open) / 0.6); LID.position.set(0, 1.3 + ok * 3.2 - ok * ok * 1.5, ok * -1.0); LID.rotation.x = -ok * 2.2; LID.visible = t < T.open + 0.6;
  TOY.visible = t >= T.open;
  if (t < T.ask) { const k = ease(clamp((t - T.open) / 0.5)); TOY.position.set(0.2 - k * 1.2, 1.3 * (1 - k), 3.0 - k * 1.0); TOY.rotation.set(0, Math.PI - 0.4, 0); }
  else { const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); const fw = new THREE.Vector3(Math.sin(Math.PI / 2 - 0.4), 0, Math.cos(Math.PI / 2 - 0.4)); TOY.position.set(hp.x + fw.x * 1.7, hp.y - 0.25, hp.z + fw.z * 1.7); TOY.rotation.set(0, 0.4 + Math.sin(t * 2) * 0.1, 0); }
  cams(t, [
    { t: [0, T.promise], p: [-2.4, 6.4, 10.4], p2: [-1.6, 6.2, 9.6], l: [-1.2, 5.0, 1.2], fov: 52 },                     // "Mama! I got 100!"
    { t: [T.promise, T.dream], p: [-2.6, 5.8, 5.4], p2: [-2.4, 5.7, 4.8], l: [1.8, 4.7, 1.2], fov: 44 },                  // "you deserve a car!"
    { t: [T.dream, T.box], p: [39.0, 7.2, 18.5], p2: [39.4, 6.8, 16.8], l: [39.8, 3.4, 0.4], fov: 56 },                     // the dream
    { t: [T.box, T.ask], p: [0.6, 8.6, 9.6], p2: [0.5, 8.4, 9.0], l: [-0.3, 1.6, 2.2], fov: 50 },                          // the box…
    { t: [T.ask, 20], p: [1.2, 5.0, 6.2], p2: [1.0, 5.0, 5.8], l: [-0.3, 4.2, 1.8], fov: 50 },                            // "this… is the car?"
  ], [{ at: T.dream, amp: 0.1, dur: 0.3 }, { at: T.open, amp: 0.08, dur: 0.2 }]);
  composer.render(); return true;
};
window.READY = true;
