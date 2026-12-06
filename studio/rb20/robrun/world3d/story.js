// روب رن — Hamoudi runs the obby, Mama chases with the slipper, flips past him, he misses a jump… she catches him mid-air. t ∈ [0, 8.8]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, obby, clamp, ease, hsh, M } from './kit.js';

const OB = obby(); const P = OB.pts;
scene.add(new THREE.HemisphereLight(0xEAF4FF, 0x6A7A8A, 1.2));
const sun = new THREE.DirectionalLight(0xFFF1D8, 2.0); sun.position.set(-20, 40, 25); scene.add(sun);
// a glowing lava floor under the gap he misses
const LAVA = mesh(new THREE.BoxGeometry(14, 0.6, 10), new THREE.MeshStandardMaterial({ color: 0xFF3D00, emissive: 0xFF3D00, emissiveIntensity: 1.2 }), (P[4][0] + P[5][0]) / 2, P[4][1] - 7, P[4][2]);
const HAM = avatar({ kind: 'ham', shirt: '#43A047', pants: '#37474F', tag: 'حمودي 🏃', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🩴', tagCol: '#FFD23A' });
const T = { mama: 1.2, flip: 3.4, land: 4.4, fall: 5.2, dive: 5.6, catch: 6.4, safe: 7.2, end: 8.8 };
const hop = (s, h = 2.6) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(s))), f = s - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * h, a[2] + (b[2] - a[2]) * f]; };
const fallAt = (t) => { const d = t - T.fall; return [P[4][0] + 3.2 * d, P[4][1] + 3.5 * d - 7 * d * d, P[4][2]]; };
window.renderAt = (t) => {
  HAM.root.rotation.set(0, 0, 0); MAMA.root.rotation.set(0, 0, 0);
  LAVA.material.emissiveIntensity = 1.1 + Math.sin(t * 6) * 0.2;
  // Hamoudi
  let h;
  if (t < T.fall) { h = hop(Math.min(4, t * 0.82)); place(HAM, ...h, Math.PI / 2); pose(HAM, { walk: 1, ph: t * 13, jump: Math.sin(((t * 0.82) % 1) * Math.PI) }); HAM.headG.rotation.y = t < 2.4 ? 2.2 : 0; HAM.face(t < T.flip ? 'hamScared' : 'hamShock'); }
  else if (t < T.catch) { h = fallAt(t); place(HAM, ...h, Math.PI / 2); pose(HAM, { armsUp: 1 }); HAM.headG.rotation.y = 0; HAM.face('hamShock'); HAM.root.rotation.z = Math.sin(t * 9) * 0.3; }
  HAM.tag.visible = t > 0.2 && t < 1.4;
  // Mama
  let m;
  if (t < T.mama) { m = [P[0][0] - 20, -50, 0]; }
  else if (t < T.flip) { m = hop(Math.max(0, (t - T.mama) * 0.9)); place(MAMA, ...m, Math.PI / 2); pose(MAMA, { walk: 1, ph: t * 13 }); MAMA.root.rotation.set(0, 0, 0); MAMA.aR.rotation.x = -2.6; }
  else if (t < T.land) { const k = (t - T.flip) / (T.land - T.flip), a = hop((T.flip - T.mama) * 0.9, 0), b = P[4]; m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 10, a[2] + (b[2] - a[2]) * k]; place(MAMA, ...m, Math.PI / 2); pose(MAMA, { armsUp: 1 }); MAMA.root.rotation.z = -k * Math.PI * 4; }
  else if (t < T.dive) { m = [...P[4]]; place(MAMA, ...m, Math.PI / 2); MAMA.root.rotation.set(0, 0, 0); pose(MAMA, {}); MAMA.aR.rotation.x = -2.6; }
  else if (t < T.catch) { const k = ease((t - T.dive) / (T.catch - T.dive)), c = fallAt(T.catch); m = [P[4][0] + (c[0] - 0.9 - P[4][0]) * k, P[4][1] + (c[1] + 0.4 - P[4][1]) * k + Math.sin(k * Math.PI) * 1.5, P[4][2]]; place(MAMA, ...m, Math.PI / 2); pose(MAMA, { armsUp: 0.7 }); MAMA.root.rotation.z = -k * 0.6; }
  if (t >= T.catch) {
    // she grabs him and they arc to the next platform together
    const k = ease(clamp((t - T.catch) / (T.safe - T.catch))), c = fallAt(T.catch), b = P[5];
    m = [c[0] - 0.9 + (b[0] - 0.8 - c[0] + 0.9) * k, c[1] + 0.4 + (b[1] - c[1] - 0.4) * k + Math.sin(k * Math.PI) * 4, c[2] + (b[2] - c[2]) * k];
    place(MAMA, ...m, Math.PI / 2); MAMA.root.rotation.set(0, 0, 0); pose(MAMA, {}); MAMA.aR.rotation.x = -2.9;
    const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); h = [hp.x + 1.6, hp.y - 2.2 + (t > T.safe ? 1.5 : 0), hp.z]; place(HAM, ...h, -Math.PI / 2); HAM.root.rotation.z = 0; pose(HAM, {}); HAM.lL.rotation.x = Math.sin(t * 12) * 0.5; HAM.lR.rotation.x = -Math.sin(t * 12) * 0.5; HAM.face(t < T.safe ? 'hamShock' : 'hamCry');
  }
  MAMA.root.visible = t >= T.mama; MAMA.face(t < T.catch ? 'mamaRage' : 'mamaSmug'); MAMA.tag.visible = t > T.mama && t < 2.6;
  const H = HAM.root.position, MM = MAMA.root.position;
  cams(t, [
    { t: [0, T.mama], p: [H.x + 6, H.y + 4, H.z + 6], l: [H.x, H.y + 3.5, H.z], fov: 50 },                                           // ahead of him, he looks back
    { t: [T.mama, T.flip], p: [(H.x + MM.x) / 2, H.y + 6, H.z + 17], l: [(H.x + MM.x) / 2, (H.y + MM.y) / 2 + 2.5, H.z], fov: 56 },                                   // side: the chase
    { t: [T.flip, T.land], p: [P[3][0], P[3][1] + 2, P[3][2] + 18], l: [MM.x, MM.y + 2, MM.z], fov: 58 },                              // low: Mama flips over him
    { t: [T.land, T.fall], p: [P[4][0] + 2, P[4][1] + 6, P[4][2] + 14], l: [P[4][0] - 2.5, P[4][1] + 3, P[4][2]], fov: 52 },              // she lands ahead
    { t: [T.fall, T.catch], p: [P[4][0] + 4, P[4][1] + 9, P[4][2] + 11], l: [H.x, H.y + 1, H.z], fov: 58 },                            // he falls toward the lava
    { t: [T.catch, T.safe], p: [MM.x + 1, MM.y + 5, MM.z + 11], l: [MM.x + 1, MM.y + 3, MM.z], fov: 54 },                              // CAUGHT
    { t: [T.safe, 20], p: [P[5][0] + 2.4, P[5][1] + 6.0, P[5][2] + 11], p2: [P[5][0] + 2.2, P[5][1] + 5.8, P[5][2] + 9.6], l: [MM.x + 1.6, MM.y + 5.2, MM.z], fov: 56 }, // dangling
  ], [{ at: T.catch, amp: 0.15, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
