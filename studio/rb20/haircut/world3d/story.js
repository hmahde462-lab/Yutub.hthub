// الحلاقة بالبيت — "Why go to the barber? I'll cut it!"… "Light, Mama, light!"… bzzz… "oooh." … "What oooh?!"
// the mirror: a bald stripe down the middle. "Mama!!" — "That's the fashion now!" t ∈ [0, 15.3]
import { avatar, pose, place, composer, camera } from './rbx.js';
import { THREE, scene, cams, mesh, group, room, part, cubeBurst, burst, clamp, ease, hsh, M } from './kit.js';
import { cinema, glossAll, shaft, practical } from './look.js';

scene.background = new THREE.Color(0x0E1428);
const R = room({ wall: '#9FBFB2', floor: '#6B4A32', night: true });
scene.add(new THREE.HemisphereLight(0xD8E4FF, 0x3A2E24, 0.75));
// the one bare bulb over the chair: cord, shade, practical with shadow, a soft cone of light
mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), M('#222'), 0, 9.4, -1);
mesh(new THREE.ConeGeometry(0.9, 0.6, 24, 1, true), M('#2F3A36', { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.35 }), 0, 8.7, -1);
mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0xFFF2D0, emissive: 0xFFE2A0, emissiveIntensity: 3 }), 0, 8.45, -1);
const BULB = practical(0xFFDDA0, 22, 0, 8.3, -1, { dist: 20, shadow: true, halo: 1.2 });
const CONE = shaft([0, 8.4, -1], [0, 0, -1], { r0: 0.6, r1: 3.2, col: 0xFFE2B0, a: 0.06, dust: 50 });
// chair + a wall mirror + a sheet of newspaper on the floor
const CHAIR = group(0, 0, -0.6); part(1.8, 0.3, 1.8, '#5A3A22', { y: 1.35, studs: false, parent: CHAIR }); part(1.8, 2.2, 0.25, '#5A3A22', { y: 2.5, z: -0.85, studs: false, parent: CHAIR });
for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) part(0.2, 1.3, 0.2, '#4A2E1A', { x, y: 0.65, z, studs: false, parent: CHAIR });
part(5, 0.04, 4, '#E8E2D0', { x: 0, y: 0.02, z: -0.6, studs: false, rough: 0.95 });
// hand mirror
const HM = group(); mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 28), M('#D4AF37', { metalness: 0.85, roughness: 0.25 }), 0, 0, 0, HM).rotation.x = Math.PI / 2;
mesh(new THREE.CircleGeometry(0.47, 28), new THREE.MeshStandardMaterial({ color: 0xDDE8F0, metalness: 1, roughness: 0.05 }), 0, 0, 0.045, HM); mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), M('#D4AF37', { metalness: 0.85, roughness: 0.25 }), 0, -0.9, 0, HM);
// the POV frame (gold oval hugging the edges when we look "through" the mirror)
const FRAME = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 10, 48), M('#D4AF37', { metalness: 0.85, roughness: 0.25 })); FRAME.scale.set(0.3, 0.5, 0.5); FRAME.castShadow = false; scene.add(FRAME);
// clipper
const CLIP = group(); part(0.36, 0.95, 0.26, '#2B2B30', { studs: false, parent: CLIP, rough: 0.3 }); part(0.38, 0.12, 0.28, '#C9CED6', { y: 0.53, studs: false, parent: CLIP, metal: 0.9, rough: 0.2 });
const LED = mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: 0x40FF60, emissive: 0x40FF60, emissiveIntensity: 3 }), 0, 0.2, 0.14, CLIP);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#FDD835', pants: '#37474F', tag: 'حمودي 😬', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#00897B', pants: '#1B1A22', tag: 'ماما ✂️', tagCol: '#FFD23A' });
// the cape (only once seated) and the bald stripe
const CAPE = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 2.0, 2.4, 28, 1, true), M('#9FB4C8', { side: THREE.DoubleSide, roughness: 0.85 })); CAPE.position.y = 1.4; CAPE.castShadow = true; HAM.root.add(CAPE);
const skinMat = [].concat(HAM.headG.children.find((o) => o.isMesh && Array.isArray(o.material)).material)[0];
const STRIPE = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.47, 1.36), skinMat); STRIPE.position.set(0, 0.51, -0.02); HAM.headG.add(STRIPE);
const SPIKES = HAM.headG.children.filter((o) => o.isMesh && o.geometry.type === 'ConeGeometry');
const HAIR = cubeBurst(40, ['#15110E', '#2A1F18'], 0.13);
const L = cinema({ key: [7, 12, 9], keyCol: 0xA8C0FF, keyInt: 55, keyTarget: [0, 3, -1], fill: 0.4, rimCol: 0xFFC890, rimInt: 1.8, bloomK: [0.5, 0.45, 0.92], exposure: 0.98 });
glossAll();
const T = { mama: 0.2, sit: 2.8, buzz: 5.0, oops: 7.5, mirror: 10.3, smug: 12.0, end: 14.4 };
const _d = new THREE.Vector3();
window.renderAt = (t) => {
  CONE.update(t);
  const seated = t >= T.sit;
  // Hamoudi: standing, nervous → on the chair under the bulb
  if (!seated) { place(HAM, 2.6, 0, 1.6, -0.35); pose(HAM, {}); HAM.aL.rotation.x = HAM.aR.rotation.x = -0.3 + Math.sin(t * 6) * 0.1; }
  else { place(HAM, 0, 0.85, -0.4, 0); pose(HAM, { sit: 1 }); HAM.aL.rotation.x = HAM.aR.rotation.x = -0.3; }
  CAPE.visible = seated;
  const holding = t >= T.mirror - 0.4; HM.visible = holding;
  if (holding) { HAM.aR.rotation.x = -1.7; HM.position.set(0.55, 4.0, 1.3); HM.rotation.set(0, Math.PI, 0); }
  const cut = t >= T.oops; STRIPE.visible = cut; SPIKES.forEach((s, i) => { s.visible = !(cut && (i === 3 || i === 4 || i === 2)); });
  HAM.face(t < T.sit ? 'hamScared' : t < T.buzz ? 'hamSus' : t < T.oops ? 'hamCool' : t < 8.3 ? 'hamSus' : t < T.mirror ? 'hamShock' : 'hamCry');
  HAM.headG.rotation.x = t >= T.buzz && t < T.oops ? Math.sin(t * 50) * 0.015 : 0;
  HAM.tag.visible = t > 1.5 && t < 2.7;
  // Mama: waves the clipper → behind him, buzzing → freezes → smug
  const mx = seated ? -1.9 : -2.2, mz = seated ? -2.6 : 0.8; const mry = seated ? Math.atan2(0 - mx, -0.4 - mz) : 0.6;
  place(MAMA, mx, 0, mz, mry); pose(MAMA, t >= T.smug ? { akimbo: 1 } : t < T.sit ? { wave: t * 6 } : {});
  const buzzing = t >= T.buzz && t < T.oops;
  if (seated && t < T.smug) { MAMA.aR.rotation.x = buzzing ? -2.25 + Math.sin(t * 9) * 0.1 : -1.6; MAMA.aL.rotation.x = -1.2; }
  MAMA.face(t < T.oops ? 'mamaSmug' : t < T.mirror ? 'mamaShock' : t < T.smug ? 'mamaShock' : 'mamaSmug');
  MAMA.tag.visible = t > 0.3 && t < 1.45;
  // the clipper: in her hand; over his head while buzzing (vibrating, sweeping front → back)
  CLIP.visible = t < T.smug + 0.6;
  if (buzzing) { const s = Math.sin((t - T.buzz) * 3.2); CLIP.position.set(Math.sin(t * 60) * 0.02, 5.05, -0.4 + s * 0.55); CLIP.rotation.set(Math.PI / 2 - 0.3, 0, 0); }
  else { _d.set(Math.sin(mry), 0, Math.cos(mry)); CLIP.position.set(mx + _d.x * 1.3 + 0.6 * Math.cos(mry), seated ? 3.9 : (t < T.sit ? 5.6 + Math.sin(t * 6) * 0.3 : 3.6), mz + _d.z * 1.3 - 0.6 * Math.sin(mry)); CLIP.rotation.set(0, mry, 0.2); }
  LED.material.emissiveIntensity = buzzing ? 3 : 0.3;
  for (let g = 0; g < 4; g++) burst(HAIR.slice(g * 10, g * 10 + 10), T.buzz + 0.1 + g * 0.6, t, [0, 5.1, -0.4], { speed: 2.5, up: 2.5, g: 8, life: 1.0, spin: 7 });
  BULB.intensity = 16 * (t >= T.oops && t < T.oops + 0.12 ? 0.35 : 1);
  cams(t, [
    { t: [0, T.sit], p: [0.4, 6.6, 11.4], p2: [0.2, 6.2, 10.0], l: [0, 4.0, 0.2], fov: 52 },                                   // "I'll cut it for you!"
    { t: [T.sit, T.buzz], p: [0.8, 5.8, 8.2], p2: [0.4, 5.6, 7.2], l: [-0.6, 4.2, -1.2], fov: 46 },                           // "light, Mama, light!"
    { t: [T.buzz, T.oops], p: [4.2, 8.6, 3.8], p2: [-4.0, 8.4, 3.4], l: [0, 4.6, -0.6], fov: 44, hand: 0.008 },                // bzzz (orbit above the head)
    { t: [T.oops, 8.4], p: [0.6, 6.8, 2.6], p2: [0.5, 6.7, 2.3], l: [-1.9, 4.8, -2.6], fov: 42, hand: 0.006 },               // "oooh."
    { t: [8.4, T.mirror], p: [0, 6.6, 6.8], p2: [0, 6.4, 5.8], l: [0, 4.2, -0.6], fov: 42 },                                 // "what oooh?!"
    { t: [T.mirror, T.smug], p: [0.5, 5.4, 2.4], p2: [0.5, 5.3, 2.2], l: [0, 4.4, -0.4], fov: 50, hand: 0.008 },             // the mirror (POV)
    { t: [T.smug, 30], p: [-3.6, 6.6, 9.6], p2: [-3.0, 6.3, 8.6], l: [-0.8, 4.2, -1.4], fov: 50 },                            // "that's the fashion now!"
  ], [{ at: T.oops, amp: 0.08, dur: 0.25 }, { at: T.mirror, amp: 0.12, dur: 0.35 }]);
  // the gold frame rides 1 unit in front of the lens during the mirror shot
  const pov = t >= T.mirror && t < T.smug; FRAME.visible = pov; HM.visible = holding && !pov;
  if (pov) { camera.getWorldDirection(_d); FRAME.position.copy(camera.position).addScaledVector(_d, 1.0); FRAME.quaternion.copy(camera.quaternion); }
  cinema.update(t, [0, 4.2, -0.6]);
  composer.render(); return true;
};
window.READY = true;
