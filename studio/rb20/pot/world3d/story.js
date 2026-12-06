// القدر — "watch the pot for five minutes"… the dolma burns, Mama storms in, Hamoudi grabs the extinguisher and foams… Mama. t ∈ [0, 9.4]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, kitchen, phone, part, cubeBurst, clamp, ease, hsh, M, pointL } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const K = kitchen();
scene.add(new THREE.HemisphereLight(0xFFF1D8, 0x5A4A3A, 1.15));
const sun = new THREE.SpotLight(0xFFF1C8, 60, 40, 0.7, 0.6, 1); sun.position.set(0, 12, 8); sun.target.position.set(0, 0, -3); sun.castShadow = true; scene.add(sun, sun.target);
pointL(0xFFE2B0, 10, -2, 8.5, 0, 24);
const fireL = pointL(0xFF7A20, 0, 4.5, 6.0, -5.6, 16);
// stool + phone
part(1.6, 2.0, 1.6, '#6B4226', { x: -2, y: 1.0, z: 1.5, studs: false });
const PH = phone(); PH.scale.setScalar(0.45);
const drawGame = (t) => { const g = PH.screen.g, c = PH.screen.c; g.fillStyle = '#12203A'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 6; i++) { g.fillStyle = ['#FF4A4A', '#FFD23A', '#43A047', '#1E88E5'][i % 4]; g.fillRect((i * 53 + t * 220) % c.width, 80 + i * 60, 40, 40); } g.fillStyle = '#FFFFFF'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('WIN ' + Math.floor(t * 7), c.width / 2, 440); PH.screen.t.needsUpdate = true; };
// extinguisher
const EXT = group(); mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.5, 16), M('#D32F2F', { roughness: 0.35 }), 0, 0, 0, EXT); mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 8), M('#222'), 0, 0.9, 0, EXT); const NOZ = mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.7, 8), M('#222'), 0.35, 1.0, 0, EXT); NOZ.rotation.z = -1.2;
EXT.position.set(-6.6, 0.75, -5.4);
// smoke detector on the ceiling
part(0.9, 0.25, 0.9, '#F5F5F5', { x: 0, y: 9.6, z: -3, studs: false }); const LED = mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0x330000 }), 0, 9.45, -2.55);
// fire + smoke
const FIRE = cubeBurst(22, ['#FF6A00', '#FFB300', '#FF3D00', '#FFE082'], 0.42); FIRE.forEach((m) => { m.material.emissive = m.material.color.clone(); m.material.emissiveIntensity = 1.3; });
const SMOKE = cubeBurst(30, ['#4E4E4E', '#6A6A6A', '#8A8A8A'], 1.0);
const FOAM = cubeBurst(34, ['#FFFFFF', '#EEF6FF'], 0.34);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#FB8C00', pants: '#2F5DA8', tag: 'حمودي 🎮', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🍲', tagCol: '#FFD23A' });
const BLOBS = []; for (let i = 0; i < 11; i++) { const b = mesh(new THREE.SphereGeometry(0.32 + hsh(i) * 0.22, 12, 10), M('#FFFFFF', { roughness: 0.6 }), (hsh(i + 2) - 0.5) * 2.0, i < 2 ? 5.5 + i * 0.2 : 2.3 + hsh(i + 5) * 1.9, 0.45 + hsh(i + 9) * 0.25, MAMA.body); BLOBS.push(b); }
const T = { leave: 2.0, burn: 3.4, mama: 5.4, grab: 7.2, spray: 7.8, foamed: 8.6, end: 9.4 };
const POT = new THREE.Vector3(4.5, 4.6, -6.6), NOZW = new THREE.Vector3(-0.9, 3.9, 1.5), MAMAC = new THREE.Vector3(2.5, 4.3, 0.9);
window.renderAt = (t) => {
  drawGame(t);
  // Hamoudi: gaming on the stool → jumps up with the extinguisher
  if (t < T.grab) { place(HAM, -2, 0, 1.5, 0.15); pose(HAM, { sit: 1 }); HAM.aL.rotation.x = HAM.aR.rotation.x = -1.25; HAM.face(t < T.mama ? 'hamCool' : 'hamShock'); HAM.body.position.x = t >= T.mama ? Math.sin(t * 40) * 0.04 : 0; }
  else { place(HAM, -2, 0, 1.5, Math.PI / 2 - 0.1); pose(HAM, {}); HAM.aL.rotation.x = HAM.aR.rotation.x = -1.4; HAM.face(t < T.foamed ? 'hamScared' : 'hamShock'); HAM.body.position.x = 0; }
  HAM.tag.visible = t > 0.4 && t < 1.8;
  PH.visible = t < T.grab; PH.position.set(-1.95, 3.3, 3.25); PH.rotation.set(-0.5, Math.PI + 0.15, 0);
  // extinguisher: on the floor by the counter → in his hands
  if (t >= T.grab) { EXT.position.set(-0.3, 2.9, 1.5); EXT.rotation.set(0, 0, -1.3); } else { EXT.position.set(-6.6, 0.75, -5.4); EXT.rotation.set(0, 0, 0); }
  // Mama: at the stove → leaves → storms back in → gets foamed
  MAMA.root.visible = t < T.leave + 1.0 || t >= T.mama;
  if (t < T.leave) { place(MAMA, 2.0, 0, -3.4, -0.66); pose(MAMA, {}); MAMA.aR.rotation.x = -1.6; MAMA.aR.rotation.z = 0.5; MAMA.face('mamaKind'); }
  else if (t < T.mama) { const k = clamp((t - T.leave) / 1.0); place(MAMA, 2.0 + 8 * k, 0, -3.4 + 5 * k, 1.1); pose(MAMA, { walk: 1, ph: t * 10 }); }
  else { const k = ease(clamp((t - T.mama) / 0.6)); place(MAMA, 9 - 6.5 * k, 0, 2.0 - 1.1 * k, -Math.PI / 2 - 0.2); pose(MAMA, k < 1 ? { walk: 1, ph: t * 12 } : { akimbo: 1 }); MAMA.face(t < T.foamed ? 'mamaRage' : 'mamaShock'); }
  MAMA.tag.visible = t > 0.3 && t < T.leave; if (MAMA.ex.slipper) MAMA.ex.slipper.visible = false;
  BLOBS.forEach((b, i) => (b.visible = t >= T.spray + 0.35 + i * 0.04));
  // fire + smoke + lid
  const heat = clamp((t - T.burn + 0.6) / 1.4);
  FIRE.forEach((m, i) => { const ph = (t * 1.9 + hsh(i)) % 1, a = hsh(i + 4) * 6.28; m.visible = heat > hsh(i + 1) && t < T.spray + 0.5; m.position.set(POT.x + Math.cos(a) * 0.7 * (1 - ph), POT.y - 0.3 + ph * 1.8 * heat, POT.z + Math.sin(a) * 0.6 * (1 - ph)); m.scale.setScalar((1 - ph) * 1.2 + 0.2); m.rotation.set(t * 3 + i, t * 2, 0); });
  const sm = clamp((t - 2.2) / 3.0);
  SMOKE.forEach((m, i) => { const ph = (t * 0.35 + hsh(i)) % 1; m.visible = sm > hsh(i + 2) * 0.9; m.position.set(POT.x - ph * 5 * hsh(i + 3) + Math.sin(t + i) * 0.4, POT.y + 0.6 + ph * 5, POT.z + ph * 4 * hsh(i + 6)); m.scale.setScalar(0.35 + ph * 1.3); });
  K.lid.position.y = 1.36 + (t > T.burn ? Math.abs(Math.sin(t * 34)) * 0.12 : 0); K.lid.rotation.z = t > T.burn ? Math.sin(t * 27) * 0.08 : 0;
  fireL.intensity = heat * (14 + Math.sin(t * 31) * 4) * (t < T.spray + 0.5 ? 1 : 0.2);
  LED.material.color.setHex(t > T.burn && Math.floor(t * 4) % 2 ? 0xFF2020 : 0x330000);
  // foam spray
  FOAM.forEach((m, i) => { const on = t >= T.spray && t < T.foamed; m.visible = on; if (!on) return; const u = ((t - T.spray) * 2.6 + i / FOAM.length) % 1; m.position.copy(NOZW).lerp(MAMAC, u).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * 0.5 + (hsh(i) - 0.5) * u * 1.2, (hsh(i + 3) - 0.5) * u * 1.2)); m.scale.setScalar(0.6 + u * 1.4); });
  cams(t, [
    { t: [0, T.leave], p: [-0.5, 5.6, 9.4], p2: [-0.6, 5.4, 8.8], l: [0.0, 3.8, -2.4], fov: 58 },                    // wide: "watch the pot!"
    { t: [T.leave, T.burn], p: [-4.8, 5.4, 6.8], p2: [-4.5, 5.3, 6.3], l: [0.2, 4.4, -3.0], fov: 54 },              // gaming, smoke behind him
    { t: [T.burn, 4.4], p: [1.8, 6.6, -1.4], p2: [2.2, 6.4, -2.0], l: [4.5, 4.8, -6.6], fov: 50, hand: 0.015 },      // the pot is on fire
    { t: [4.4, T.mama], p: [-4.8, 3.2, 6.2], l: [1.5, 5.0, -4.0], fov: 62 },                                         // low: oblivious, kitchen burning
    { t: [T.mama, T.grab], p: [-0.6, 5.2, 2.4], p2: [-0.2, 5.1, 2.0], l: [2.5, 4.6, 0.9], fov: 48 },                 // Mama storms in
    { t: [T.grab, T.spray], p: [-4.4, 5.8, 4.4], l: [0.5, 4.0, 1.2], fov: 52 },                                      // he grabs the extinguisher
    { t: [T.spray, T.foamed], p: [0.3, 5.2, 8.6], p2: [0.3, 5.0, 7.8], l: [0.3, 4.0, 1.0], fov: 56 },               // wide: FOAM
    { t: [T.foamed, 20], p: [-1.4, 5.4, 3.4], p2: [-1.0, 5.3, 3.0], l: [2.5, 4.2, 0.9], fov: 54 },                    // Mama, covered
  ], [{ at: T.spray, amp: 0.08, dur: 0.8 }]);
  composer.render(); return true;
};
window.READY = true;
