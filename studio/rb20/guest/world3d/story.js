// الضيف الثقيل — "just five minutes!" — "stay for dinner!" — three days later he's still on the sofa… and hangs his own portrait. t ∈ [0, 9.4]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, bigText, clamp, ease, hsh, M } from './kit.js';

const DAYC = new THREE.Color(0x8CC8FF), NIGHTC = new THREE.Color(0x0B1430);
scene.background = DAYC.clone();
const R = livingRoom({ night: false }); R.lamp.intensity = 18; R.hemi.intensity = 1.1;
const drawTV = (s) => { const g = R.screen.g; g.fillStyle = '#1B3A5C'; g.fillRect(0, 0, 640, 384); g.fillStyle = '#FFFFFF'; g.font = '900 80px sans-serif'; g.textAlign = 'center'; g.fillText(s, 320, 220); R.screen.t.needsUpdate = true; };
drawTV('⚽ 2 - 1');
const CAL = bigText('اليوم 1', { w: 2.4, h: 1.4, bg: '#FBFAF4', fg: '#C62828', size: 190, font: '"Noto Naskh Arabic", sans-serif', border: '#C62828' }); CAL.position.set(1.0, 6.2, -7.95);
const PORTRAIT = bigText('صاحب البيت 🏠', { w: 3.6, h: 2.4, bg: '#3A2A1A', fg: '#FFD23A', size: 130, font: '"Noto Naskh Arabic", sans-serif', border: '#C9A24A' }); PORTRAIT.position.set(8.4, 5.6, -7.95);
// the guest: a noob in a grey suit with a moustache, and his tea glass
const GUEST = avatar({ kind: 'noob', shirt: '#607D8B', pants: '#37474F', tag: 'الضيف', tagCol: '#FFFFFF' });
part(0.8, 0.14, 0.1, '#1A1A1A', { x: 0, y: -0.1, z: 0.64, studs: false, parent: GUEST.headG });
const TEA = mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xB5651D, transparent: true, opacity: 0.85 }), 0, -50, 0);
const HAM = avatar({ kind: 'ham', shirt: '#E53935', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const T = { arrive: 0.2, stay: 1.8, days: 3.4, ask: 6.0, frame: 8.3, end: 9.4 };
let lastCal = '', lastTv = '';
window.renderAt = (t) => {
  // three days in a time-lapse: the calendar flips, day ↔ night
  const day = t < T.days ? 1 : Math.min(3, 1 + Math.floor((t - T.days) / 0.85) + 1);
  const cs = `اليوم ${day}`; if (cs !== lastCal) { CAL.redraw(cs); lastCal = cs; }
  const tl = t >= T.days && t < T.ask ? (t - T.days) / 0.85 : 0; const nightK = tl ? (Math.sin(tl * Math.PI * 2 - Math.PI / 2) + 1) / 2 : 0;
  scene.background.copy(DAYC).lerp(NIGHTC, nightK); R.sky.material.color.copy(scene.background); R.lamp.intensity = 18 - nightK * 6;
  const tv = t < T.days ? '⚽ 2 - 1' : t < T.ask ? (Math.floor(t * 3) % 2 ? '📺 مسلسل' : '⚽ 0 - 0') : '🍲 طبخ'; if (tv !== lastTv) { drawTV(tv); lastTv = tv; }
  PORTRAIT.visible = t >= T.frame;
  // guest
  if (t < T.days) { const k = ease(clamp((t - T.arrive) / 1.0)); place(GUEST, 0, 0, 8.5 - 4.3 * k, Math.PI); pose(GUEST, k < 1 ? { walk: 1, ph: t * 9 } : {}); GUEST.aR.rotation.x = t > 1.0 && t < T.stay ? -1.2 + Math.sin(t * 10) * 0.2 : -0.2; GUEST.face('ham'); }
  else { place(GUEST, -8.3, 0.9, -1.0, Math.PI / 2); pose(GUEST, { sit: 1 }); GUEST.aR.rotation.x = -1.3; GUEST.face(t < T.ask ? 'hamCool' : t < T.frame ? 'ham' : 'hamCool'); GUEST.lL.rotation.x = -1.5; GUEST.lR.rotation.x = -1.2; }
  GUEST.tag.visible = t > 0.4 && t < T.stay;
  TEA.visible = t >= T.days; if (TEA.visible) { const hp = new THREE.Vector3(); GUEST.aR.getWorldPosition(hp); TEA.position.set(hp.x + 1.6, hp.y - 0.4, hp.z); }
  // Mama: insists he stays → serves dinner during the time-lapse
  if (t < T.days) { place(MAMA, 1.8, 0, 0.8, 0.15); pose(MAMA, {}); MAMA.face('mamaKind'); MAMA.aR.rotation.x = t >= T.stay ? -1.6 + Math.sin(t * 8) * 0.25 : -0.2; MAMA.aL.rotation.x = t >= T.stay ? -1.4 : -0.2; }
  else { const k = ((t - T.days) / 0.85) % 1; place(MAMA, -4.0 + Math.sin(k * Math.PI) * 1.4, 0, 4.2, -Math.PI / 2); pose(MAMA, { walk: 0.6, ph: t * 9 }); MAMA.aL.rotation.x = MAMA.aR.rotation.x = -1.4; MAMA.face(t < T.ask ? 'mamaKind' : 'mamaShock'); }
  MAMA.root.visible = t < T.ask; MAMA.tag.visible = t > T.stay && t < T.days;
  // Hamoudi
  if (t < T.ask) { place(HAM, -2.0, 0, 0.8, -0.15); pose(HAM, {}); HAM.face(t < T.days ? 'ham' : 'hamSus'); }
  else { place(HAM, -5.2, 0, -1.0, -Math.PI / 2); pose(HAM, { akimbo: 1 }); HAM.face(t < T.frame ? 'hamSus' : 'hamShock'); }
  HAM.root.visible = t < T.days || t >= T.ask; HAM.tag.visible = false;
  cams(t, [
    { t: [0, T.stay], p: [0.0, 7.4, -5.0], p2: [0.0, 7.2, -4.2], l: [0.0, 4.4, 5.2], fov: 50 },                         // "just five minutes!"
    { t: [T.stay, T.days], p: [-0.6, 5.6, 8.4], p2: [-0.4, 5.5, 7.6], l: [1.8, 4.6, 0.8], fov: 44 },                    // "stay for dinner!"
    { t: [T.days, T.ask], p: [-1.0, 8.0, 2.8], p2: [-1.6, 7.8, 2.4], l: [-8.2, 4.0, -1.0], fov: 54 },                      // day 1… 2… 3…
    { t: [T.ask, T.frame], p: [-9.6, 6.6, 4.6], p2: [-9.4, 6.5, 4.0], l: [-6.6, 4.4, -1.0], fov: 50 },                   // "uncle… do you live here?"
    { t: [T.frame, 20], p: [4.2, 5.8, -1.2], p2: [4.6, 5.8, -2.2], l: [8.4, 5.6, -7.9], fov: 50 },                       // his portrait on our wall
  ], [{ at: T.frame, amp: 0.12, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
