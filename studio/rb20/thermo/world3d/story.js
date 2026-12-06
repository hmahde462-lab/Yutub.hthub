// الترمومتر — Hamoudi fakes being sick, warms the thermometer on the heater… it reads 70. t ∈ [0, 9.6]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, bedroom, thermometer, heater, bigText, cubeBurst, clamp, ease, hsh, M, pointL, part } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const B = bedroom({ night: false, wall: '#B8D0E8' });
scene.add(new THREE.HemisphereLight(0xFFF1D8, 0x5A4A3A, 1.15));
const sun = new THREE.SpotLight(0xFFF1C8, 70, 40, 0.6, 0.6, 1); sun.position.set(3, 12, 6); sun.target.position.set(-5, 0, -3); sun.castShadow = true; scene.add(sun, sun.target);
pointL(0xFFE2B0, 14, 0, 8.5, -1, 26);
const H = heater(-2.6, -1.4);
// cast
const HAM = avatar({ kind: 'ham', shirt: '#7E57C2', pants: '#2F5DA8', tag: 'حمودي 🤒', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const TH = thermometer(); TH.scale.setScalar(0.9);
const READ = bigText('37°', { w: 1.8, h: 0.9, bg: '#0D0F16', fg: '#7CFF7C', size: 300 });
const SWEAT = cubeBurst(4, ['#9FD8FF'], 0.16);
const T = { give: 1.8, leave: 3.2, heat: 3.9, grin: 5.0, back: 5.6, read: 6.4, freeze: 8.7, end: 9.6 };
window.renderAt = (t) => {
  H.glow.material.emissiveIntensity = 2 + 0.4 * Math.sin(t * 9); H.light.intensity = 12 + 3 * Math.sin(t * 9);
  // Hamoudi in bed (lying) → sits up to reach the heater → back under the blanket
  const reaching = t >= T.heat && t < T.back;
  if (!reaching) { place(HAM, -6.5, 2.2, -1.4, 0); HAM.root.rotation.x = -Math.PI / 2; pose(HAM, {}); HAM.face(t < T.heat ? 'hamScared' : t < T.freeze ? 'hamScared' : 'hamShock'); HAM.aR.rotation.x = t >= T.give - 0.2 && t < T.heat ? -1.0 : 0; }
  else { place(HAM, -5.0, 1.8, -2.4, Math.PI / 2 + 0.3); HAM.root.rotation.x = 0; pose(HAM, { sit: 1 }); HAM.aR.rotation.x = -1.5; HAM.aR.rotation.z = 0.2; HAM.face(t < T.grin ? 'hamSus' : 'hamCool'); }
  B.blanket.visible = !reaching; HAM.tag.visible = false; HAM.ex.glasses.visible = false;
  HAM.body.position.x = t < T.give ? Math.sin(t * 22) * 0.04 * (Math.sin(t * 3) > 0 ? 1 : 0) : 0; // coughing shake
  // the thermometer: in Mama's hand → Hamoudi's hand by the heater → Mama's hand again
  const col = t < T.heat ? 0.3 : clamp((t - T.heat) / 1.0) * 2.0 + 0.3; TH.col.scale.y = col; TH.col.position.y = col / 2;
  if (t < T.give) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); TH.position.set(hp.x, hp.y - 1.9, hp.z + 0.3); TH.rotation.set(0, 0, 0.2); }
  else if (t < T.heat) { TH.position.set(-6.0, 3.2, -4.8); TH.rotation.set(Math.PI / 2, 0, 0); }
  else if (t < T.back) { TH.position.set(-3.0, 3.0, -1.4); TH.rotation.set(0, 0, -0.3); }
  else { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); TH.position.set(hp.x, hp.y - 1.6, hp.z + 0.4); TH.rotation.set(0, 0, 0.1); }
  const deg = t < T.heat ? 37 : Math.min(70, Math.round(37 + (t - T.heat) * 33)); READ.redraw(`${deg}°`, deg >= 60 ? '#FF3B3B' : deg >= 45 ? '#FFB300' : '#7CFF7C');
  READ.visible = t >= T.heat; READ.position.copy(TH.position).add(new THREE.Vector3(0.9, 1.4, 0.3)); READ.lookAt(TH.position.clone().add(new THREE.Vector3(0, 0, 10)));
  // Mama
  MAMA.root.visible = t < T.leave + 0.7 || t >= T.back;
  if (t < T.leave) { place(MAMA, -4.4, 0, 1.4, Math.PI - 0.25); pose(MAMA, {}); MAMA.aR.rotation.x = t < T.give + 0.3 ? -1.4 : -0.2; MAMA.face('mamaKind'); }
  else if (t < T.back) { const k = clamp((t - T.leave) / 0.7); place(MAMA, -4.4 + 11 * k, 0, 1.4 + 2.5 * k, Math.PI / 2); pose(MAMA, { walk: 1, ph: t * 10 }); }
  else { place(MAMA, -3.0, 0, 0.6, 0.45); pose(MAMA, {}); MAMA.aR.rotation.x = -1.6; MAMA.face(t < T.read ? 'mama' : 'mamaShock'); MAMA.body.position.y = t >= T.read && t < T.read + 0.3 ? Math.sin((t - T.read) / 0.3 * Math.PI) * 0.6 : 0; }
  MAMA.tag.visible = t > 1.0 && t < T.give;
  SWEAT.forEach((d, i) => { d.visible = t >= T.freeze; if (d.visible) { const ph = (t * 1.5 + i / 4) % 1; d.position.set(-6.5 + 0.6 - i * 0.3, 3.6 - ph * 0.8, -5.2 + i * 0.2); } });
  cams(t, [
    { t: [0, T.give], p: [-6.5, 7.2, -3.2], p2: [-6.5, 6.8, -3.6], l: [-6.5, 2.6, -6.2], fov: 42 },
    { t: [T.give, T.heat], p: [-3.4, 6.0, -7.4], p2: [-3.6, 6.0, -7.0], l: [-5.0, 3.6, 0.6], fov: 56 },
    { t: [T.heat, T.grin], p: [0.2, 4.2, 2.0], p2: [-0.4, 4.0, 1.4], l: [-2.9, 3.2, -1.4], fov: 46 },
    { t: [T.grin, T.back], p: [-0.6, 4.7, -3.8], l: [-5.0, 4.0, -2.4], fov: 52 },
    { t: [T.back, T.freeze], p: [-1.4, 4.9, 4.6], p2: [-1.8, 4.9, 3.8], l: [-3.0, 4.6, 0.6], fov: 44 },
    { t: [T.freeze, 20], p: [-6.5, 6.6, -3.6], p2: [-6.5, 6.2, -4.0], l: [-6.5, 2.6, -6.2], fov: 38 },
  ], [{ at: T.read, amp: 0.12, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
