// الواي فاي — Mama changed the Wi-Fi password; 100 tries; the password is "حمودي_ما_يلعب"… connected… and she unplugs the router. t ∈ [0, 10.2]
import { avatar, pose, place, composer } from './rbx.js';
import { THREE, scene, cams, mesh, group, bedroom, router, bigText, part, clamp, ease, hsh, M, pointL } from './kit.js';

scene.background = new THREE.Color(0x05070F);
const B = bedroom({ night: true, wall: '#8FA8C0' });
scene.add(new THREE.HemisphereLight(0x8090C8, 0x2A2018, 1.0));
pointL(0xFFC88A, 11, -2.6, 4.5, -6.0, 18); part(0.8, 1.2, 0.8, '#F2C23B', { x: -1.6, y: 2.6, z: -6.8, studs: false, emissive: 0.8 });
const monL = pointL(0x6FA8FF, 16, 6.5, 3.8, -5.6, 12);
pointL(0xFFE2B0, 8, 2, 8.5, 0, 24);
const SCR = bigText('', { w: 2.7, h: 1.5, bg: '#14223A', fg: '#FFFFFF', size: 64, font: '"Noto Naskh Arabic", sans-serif' }); SCR.position.set(6.5, 3.6, -7.14);
const RT = router(); RT.position.set(-2.6, 2.2, -6.8);
const PLUG = part(0.3, 0.3, 0.5, '#111', { x: -2.6, y: 2.2, z: -7.4, studs: false });
// cast
const HAM = avatar({ kind: 'ham', shirt: '#D62828', pants: '#2F5DA8', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🔐', tagCol: '#FFD23A' });
const T = { cut: 0.8, tries: 3.4, mama: 5.8, type: 7.0, connect: 8.8, unplug: 9.3, end: 10.2 };
const TRIES = ['12345678', 'hamoudi123', 'mama2026', 'iraq1234', 'roblox!!', 'password', '00000000', 'baghdad1'];
const PASS = 'حمودي_ما_يلعب';
let last = '';
const screen = (s, bg, fg) => { const key = s + bg; if (key === last) return; last = key; SCR.redraw(s, fg); };
window.renderAt = (t) => {
  // screen content
  let s, fg = '#FFFFFF', bg = '#14223A';
  if (t < T.cut) s = 'GAME ▶';
  else if (t < T.tries) { s = 'No Internet ❌'; fg = '#FF5A5A'; }
  else if (t < T.type) { const i = Math.floor((t - T.tries) * 6); s = `${TRIES[i % TRIES.length]} ❌`; fg = '#FF5A5A'; }
  else if (t < T.connect) { const n = Math.floor(clamp((t - T.type) / 1.5) * PASS.length); s = PASS.slice(0, n) + '|'; fg = '#FFD23A'; }
  else if (t < T.unplug) { s = 'متصل ✅'; fg = '#7CFF7C'; }
  else { s = 'No Internet ❌'; fg = '#FF5A5A'; }
  screen(s, bg, fg);
  monL.intensity = t >= T.connect && t < T.unplug ? 20 : 14;
  RT.leds.forEach((l, i) => l.material.color.setHex(t >= T.unplug ? 0x220000 : t >= T.cut && t < T.connect ? (i === 3 ? 0xFF3030 : 0x4CFF6A) : 0x4CFF6A));
  // Hamoudi at the desk
  place(HAM, 6.5, 0, -4.4, Math.PI); pose(HAM, t >= T.connect && t < T.unplug ? { armsUp: 1, sit: 1 } : { sit: 1 });
  if (!(t >= T.connect && t < T.unplug)) { HAM.aL.rotation.x = HAM.aR.rotation.x = -1.2 + (t >= T.tries && t < T.connect ? Math.abs(Math.sin(t * 30)) * 0.15 : 0); }
  HAM.face(t < T.cut ? 'hamCool' : t < T.mama ? 'hamShock' : t < T.connect ? 'hamSus' : t < T.unplug ? 'hamCool' : 'hamCry');
  HAM.body.position.y = t >= T.connect && t < T.unplug ? Math.abs(Math.sin(t * 14)) * 0.4 : 0;
  HAM.tag.visible = t < T.cut;
  // Mama by the router
  MAMA.root.visible = t >= T.mama;
  place(MAMA, -1.0, 0, -4.6, t >= T.unplug - 0.3 ? -2.5 : 1.5); pose(MAMA, {}); MAMA.face(t < T.unplug ? 'mamaSmug' : 'mamaKind');
  MAMA.aR.rotation.x = t >= T.unplug - 0.2 ? -1.5 : -0.2; MAMA.aL.rotation.x = -0.2; MAMA.tag.visible = t >= T.mama && t < T.type;
  if (t >= T.unplug) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); PLUG.position.set(hp.x - 0.3, hp.y - 1.8, hp.z - 0.6); } else PLUG.position.set(-2.6, 2.2, -7.4);
  cams(t, [
    { t: [0, T.cut], p: [9.4, 7.4, -2.8], p2: [9.2, 7.2, -3.2], l: [6.5, 3.6, -7.1], fov: 40 },                         // over his shoulder: gaming
    { t: [T.cut, T.tries], p: [7.8, 4.9, -6.6], p2: [7.6, 4.8, -6.4], l: [6.5, 4.4, -4.4], fov: 52 },                    // his face: NO INTERNET
    { t: [T.tries, T.mama], p: [6.5, 3.7, -5.0], p2: [6.5, 3.7, -5.4], l: [6.5, 3.6, -7.15], fov: 50, hand: 0.01 },      // the screen: wrong, wrong, wrong
    { t: [T.mama, T.type], p: [2.6, 5.2, -2.4], p2: [2.2, 5.1, -2.8], l: [-1.0, 4.6, -4.6], fov: 48 },                     // Mama, by the router
    { t: [T.type, T.connect], p: [9.4, 7.4, -3.0], l: [6.5, 3.6, -7.1], fov: 38, hand: 0.01 },                           // he types her password
    { t: [T.connect, T.unplug], p: [8.4, 6.0, -7.2], l: [6.5, 4.0, -4.4], fov: 72 },                                     // CONNECTED
    { t: [T.unplug, 9.75], p: [-0.4, 4.8, -7.2], p2: [-0.5, 4.8, -7.0], l: [-1.4, 4.2, -4.8], fov: 54 },                   // Mama pulls the plug
    { t: [9.75, 20], p: [7.8, 4.9, -6.6], p2: [7.6, 4.8, -6.4], l: [6.5, 4.4, -4.4], fov: 50 },                           // …crying
  ], [{ at: T.unplug, amp: 0.12, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
