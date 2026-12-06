// أول مطرة — "rain! tomorrow's a holiday!"… dances under the street lamp… "official school day"… lies in the puddle "I'm sick"… Mama: "go to school even if you drown!" t ∈ [0, 15.3]
import { avatar, pose, place, composer, camera } from './rbx.js';
import { street } from './sets.js';
import { THREE, scene, cams, mesh, group, part, phone, cubeBurst, burst, clamp, ease, hsh, M } from './kit.js';
import { cinema, glossAll, shaft, practical, wetFloor } from './look.js';

scene.background = new THREE.Color(0x0A1020); scene.fog = new THREE.FogExp2(0x101828, 0.022);
street({ len: 70 });
const MOONL = new THREE.HemisphereLight(0x5A70A8, 0x1A1A22, 0.6); scene.add(MOONL);
// wet asphalt + sidewalk sheen, puddle under the lamp
wetFloor(70, 10, { x: 25, y: 0.02, z: 0, col: 0x1A1E28, rough: 0.08 }); wetFloor(70, 4, { x: 25, y: 0.62, z: -7, col: 0x2A2C34, rough: 0.12 });
const PUD = mesh(new THREE.CircleGeometry(2.8, 40), new THREE.MeshStandardMaterial({ color: 0x0C1220, roughness: 0.03, metalness: 0.6 }), 20.5, 0.04, -0.6); PUD.rotation.x = -Math.PI / 2; PUD.material.userData.glossed = true;
const RIPS = Array.from({ length: 10 }, (_, i) => { const r = mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 24), new THREE.MeshBasicMaterial({ color: 0x9FB4D8, transparent: true, opacity: 0.5 }), 0, 0.06, 0); r.rotation.x = Math.PI / 2; r.castShadow = r.receiveShadow = false; return r; });
// the street lamp (sodium orange): head, spot, halo and a light shaft through the rain
part(0.5, 9, 0.5, '#3A3A40', { x: 22, y: 4.5, z: -5.4, studs: false, metal: 0.5, rough: 0.35 }); part(0.3, 0.3, 3.2, '#3A3A40', { x: 22, y: 9, z: -4.0, studs: false });
part(1.4, 0.4, 0.9, '#22222A', { x: 22, y: 8.8, z: -2.6, studs: false, metal: 0.5 }); part(1.1, 0.12, 0.7, '#FFD9A0', { x: 22, y: 8.56, z: -2.6, studs: false, emissive: 3 });
const LAMP = new THREE.SpotLight(0xFFB060, 260, 30, 0.62, 0.55, 1.5); LAMP.position.set(22, 8.4, -2.6); LAMP.target.position.set(20.8, 0, -0.8); LAMP.castShadow = true; LAMP.shadow.mapSize.set(2048, 2048); LAMP.shadow.bias = -0.0004; scene.add(LAMP, LAMP.target);
practical(0xFFB060, 0, 22, 8.4, -2.6, { halo: 1.6 });
const CONE = shaft([22, 8.5, -2.6], [20.8, 0, -0.8], { r0: 0.5, r1: 3.4, col: 0xFFB870, a: 0.12, dust: 0 });
// porch light at Hamoudi's door
practical(0xFFD8A0, 6, 11.5, 4.4, -8.2, { dist: 9, halo: 0.6 });
// rain: thin streaks, deterministic fall, wrapped in a box around the action
const RN = 1400, RAIN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.75, 0.018), new THREE.MeshBasicMaterial({ color: 0xBFD4FF, transparent: true, opacity: 0.38, depthWrite: false }), RN); scene.add(RAIN);
const R0 = Array.from({ length: RN }, (_, i) => [6 + hsh(i) * 28, hsh(i + 1) * 16, -9 + hsh(i + 2) * 17, 15 + hsh(i + 3) * 6]); const dummy = new THREE.Object3D();
const SPL = cubeBurst(26, ['#CFE0FF', '#9FB8E8', '#FFFFFF'], 0.18);
const PH = phone(); PH.scale.setScalar(0.85);
const drawPhone = (on) => { const { g, t } = PH.screen; g.fillStyle = '#101418'; g.fillRect(0, 0, 256, 480); if (on) { g.fillStyle = '#25D366'; g.fillRect(14, 150, 228, 170); g.fillStyle = '#FFF'; g.font = '900 44px "Noto Naskh Arabic", sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('وزارة التربية', 128, 205); g.font = '900 52px "Noto Naskh Arabic", sans-serif'; g.fillText('الدوام رسمي ✅', 128, 280); } t.needsUpdate = true; };
const UMB = group(); { const c = mesh(new THREE.ConeGeometry(2.4, 1.0, 10, 1, true), M('#C62828', { side: THREE.DoubleSide, roughness: 0.3 }), 0, 0, 0, UMB); mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), M('#222'), 0, -1.3, 0, UMB); }
const BOLT = new THREE.DirectionalLight(0xCFE0FF, 0); BOLT.position.set(-20, 40, 20); scene.add(BOLT);
const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي 🌧️', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
cinema({ key: [8, 14, 12], keyCol: 0x8FA8E0, keyInt: 35, keyTarget: [18, 2, -2], fill: 0.35, rimCol: 0xFFC080, rimInt: 1.6, bloomK: [0.55, 0.5, 0.9], exposure: 0.92, ao: false });
glossAll();
const T = { look: 0.2, run: 2.8, splash: 4.2, ping: 6.4, bolt: 8.8, lie: 9.1, mama: 11.6, end: 14.4 };
let lastPh = null;
window.renderAt = (t) => {
  CONE.update(t);
  RIPS.forEach((r, i) => { const ph = (t * 1.3 + hsh(i) * 7) % 1; r.position.set(20.5 + (hsh(i + 4) - 0.5) * 4, 0.06, -0.6 + (hsh(i + 8) - 0.5) * 4); r.scale.setScalar(0.4 + ph * 2.2); r.material.opacity = 0.5 * (1 - ph); });
  // lightning (eye-comfort: a short, soft flash)
  const fl = (a) => Math.max(0, 1 - Math.abs(t - a) / 0.09); const bolt = Math.max(fl(0.18) * 0.6, fl(T.bolt)); BOLT.intensity = bolt * 6; scene.background.setRGB(0.04 + bolt * 0.35, 0.06 + bolt * 0.38, 0.12 + bolt * 0.45);
  { const top = t >= T.bolt && t < T.mama; CONE.visible = !top; LAMP.intensity = top ? 110 : 260; }
  burst(SPL, T.splash, t, [20.5, 0.2, -0.4], { speed: 4, up: 6, g: 14, life: 0.9 });
  // Hamoudi: doorway → runs to the lamp → jump + splash → dances → phone → lies down in the puddle
  HAM.root.rotation.set(0, 0, 0);
  let hx = 11.5, hz = -8.2, hy = 0.6, hr = 0.0;
  if (t >= T.run && t < T.splash) { const k = ease(clamp((t - T.run) / 1.2)); hx = 11.5 + 9 * k; hz = -8.2 + 7.8 * k; hy = 0.6 * (1 - clamp((t - T.run) / 0.4)) + Math.max(0, Math.sin(clamp((t - 3.85) / 0.35) * Math.PI)) * 1.6; hr = Math.atan2(9, 7.8); }
  else if (t >= T.splash) { hx = 20.5; hz = -0.4; hy = 0; hr = t < T.ping ? Math.sin((t - T.splash) * 3) * 0.9 : 0.25; }
  if (t >= T.lie) { const k = ease(clamp((t - T.lie) / 0.35)); hx = 20.5; hz = -0.4 + 2.4 * k; hr = 0; place(HAM, hx, 0.55 * k, hz, hr); HAM.root.rotation.x = -Math.PI / 2 * k; pose(HAM, {}); HAM.aL.rotation.x = HAM.aR.rotation.x = -0.2; HAM.aL.rotation.z = -0.5 * k; HAM.aR.rotation.z = 0.5 * k; }
  else { place(HAM, hx, hy, hz, hr); const run = t >= T.run && t < 3.85; const dance = t >= T.splash && t < T.ping;
    pose(HAM, run ? { walk: 1.2, ph: t * 13 } : dance ? { armsUp: 0.5 + 0.5 * Math.sin(t * 8), jump: Math.abs(Math.sin(t * 8)) } : t < T.run ? { armsUp: t > 0.5 ? 0.9 + Math.sin(t * 10) * 0.1 : 0 } : {});
    if (dance) HAM.root.position.y = Math.abs(Math.sin(t * 8)) * 0.5; if (t >= T.ping) { HAM.aR.rotation.x = -1.5; HAM.aL.rotation.x = -0.3; } }
  HAM.face(t < T.ping ? 'hamCool' : t < T.lie ? 'hamShock' : t < T.mama + 0.6 ? 'hamWet' : 'hamScared'); HAM.tag.visible = t > 0.3 && t < 2.4;
  PH.visible = t >= T.ping - 0.1 && t < T.lie; if (PH.visible) { const on = t >= T.ping; if (on !== lastPh) { drawPhone(on); lastPh = on; } const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); PH.position.set(hp.x + Math.sin(hr) * 1.9 + 0.2, hp.y + 0.1, hp.z + Math.cos(hr) * 1.9); PH.rotation.set(0, hr + Math.PI, 0); }
  // Mama with the umbrella
  MAMA.root.visible = t >= T.mama - 0.2; const mk = ease(clamp((t - T.mama) / 0.9)); const mx = 11.5 + 6.6 * mk, mz = -8.2 + 6.2 * mk;
  place(MAMA, mx, 0.6 * (1 - clamp((t - T.mama) / 0.4)), mz, mk < 1 ? Math.atan2(6.6, 6.2) : Math.atan2(20.5 - mx, 0.6 - mz)); pose(MAMA, mk > 0 && mk < 1 ? { walk: 1, ph: t * 9 } : { akimbo: 1 });
  MAMA.aL.rotation.x = -2.0; MAMA.face(t < T.end - 1.4 ? 'mamaSmug' : 'mamaRage'); MAMA.tag.visible = t > T.mama + 0.2 && t < T.mama + 1.4;
  UMB.visible = MAMA.root.visible; UMB.position.set(MAMA.root.position.x, MAMA.root.position.y + 7.4, MAMA.root.position.z); UMB.rotation.set(0.1, 0, 0.12);
  const H = HAM.root.position;
  cams(t, [
    { t: [0, T.run], p: [16.0, 2.2, 2.6], p2: [15.2, 2.6, 1.4], l: [11.5, 4.4, -8.2], fov: 46 },                                     // low angle: Hamoudi in the doorway, rain in front
    { t: [T.run, T.splash], p: [13.6, 3.6, 9.0], p2: [19.0, 3.4, 9.4], l: [H.x, 3.6, H.z], fov: 52, hand: 0.01 },                     // tracking the run
    { t: [T.splash, T.ping], p: [16.0, 1.6, 7.6], p2: [16.8, 2.0, 6.6], l: [20.6, 5.2, -1.6], fov: 58 },                              // hero low angle under the lamp: rain + light cone
    { t: [T.ping, T.bolt], p: [16.6, 5.6, 6.0], p2: [17.0, 5.4, 5.4], l: [20.4, 4.4, -0.4], fov: 44 },                                 // the message
    { t: [T.bolt, T.mama], p: [20.6, 13.5, 4.6], p2: [20.6, 12.0, 3.8], l: [20.5, 0.5, -0.2], fov: 54, hand: 0.006 },                  // overhead: lying in the puddle, the lamp in the water
    { t: [T.mama, 30], p: [27.5, 2.6, 9.6], p2: [26.8, 2.8, 8.8], l: [19.6, 3.4, -0.4], fov: 52 },                                    // Mama with the umbrella
  ], [{ at: T.splash, amp: 0.1, dur: 0.3 }, { at: T.bolt, amp: 0.06, dur: 0.3 }]);
  { const C = camera; for (let i = 0; i < RN; i++) { const [x, y0, z, v] = R0[i]; dummy.position.set(x + Math.sin(i) * 0.2, ((y0 - t * v) % 16 + 16) % 16, z); dummy.rotation.set(0, 0, 0.06); dummy.scale.setScalar(dummy.position.distanceTo(C.position) < 3.2 ? 0 : 1); dummy.updateMatrix(); RAIN.setMatrixAt(i, dummy.matrix); } RAIN.instanceMatrix.needsUpdate = true; }
  cinema.update(t, [H.x, 3, H.z]);
  composer.render(); return true;
};
window.READY = true;
