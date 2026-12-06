// عيد الحب — Hamoudi brings Mama roses… "what did you break?!"… the TV behind him has a football in it. t ∈ [0, 8.4]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, roses, cubeBurst, burst, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 15; R.hemi.intensity = 1.05;
const drawTV = (broken) => {
  const g = R.screen.g; g.fillStyle = broken ? '#08080C' : '#1B3A5C'; g.fillRect(0, 0, 640, 384);
  if (broken) { g.strokeStyle = '#E8E8E8'; g.lineWidth = 4; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + hsh(i) * 0.3; let x = 380, y = 170; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += Math.cos(a + (hsh(i + j) - 0.5) * 0.8) * 60; y += Math.sin(a + (hsh(i + j + 3) - 0.5) * 0.8) * 60; g.lineTo(x, y); } g.stroke(); } }
  else { g.fillStyle = '#FFFFFF'; g.font = '900 80px sans-serif'; g.textAlign = 'center'; g.fillText('⚽ FIFA', 320, 220); }
  R.screen.t.needsUpdate = true;
};
const BALL = group(9.55, 3.9, -0.6); mesh(new THREE.SphereGeometry(0.75, 20, 14), M('#F5F5F5', { roughness: 0.5 }), 0, 0, 0, BALL); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.22, 8, 6), M('#111'), Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.3 * (i % 2 ? 1 : -1), BALL); }
const GLASS = cubeBurst(14, ['#DDEEFF', '#FFFFFF'], 0.18);
const HAM = avatar({ kind: 'ham', shirt: '#E91E63', pants: '#37474F', tag: 'حمودي 🌹', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' });
const ROSES = roses(); ROSES.scale.setScalar(1.3);
const T = { enter: 0.2, give: 2.0, sus: 2.6, look: 4.0, reveal: 5.6, rage: 6.8, end: 8.4 };
let lastTv = null;
window.renderAt = (t) => {
  const broken = t >= T.reveal; if (broken !== lastTv) { drawTV(broken); lastTv = broken; } BALL.visible = broken;
  burst(GLASS, T.reveal, t, [9.6, 3.9, -0.6], { speed: 3, up: 2, g: 9, life: 0.8 });
  // Hamoudi: sweet entrance with the roses behind his back → presents them → busted
  const wk = ease(clamp((t - T.enter) / 1.6)); place(HAM, 7.0 - 7.0 * wk, 0, 2.6 - 2.1 * wk, -Math.PI / 2 + (t < T.look || t >= T.rage ? 0.55 : 0)); pose(HAM, wk < 1 ? { walk: 1, ph: t * 9 } : {});
  HAM.face(t < T.sus ? 'hamCool' : t < T.reveal ? 'ham' : 'hamScared'); HAM.tag.visible = t > 0.3 && t < 1.6;
  const giving = t >= T.give - 0.15 && t < T.reveal + 0.2; HAM.aR.rotation.x = giving ? -1.5 : 0.5; HAM.aL.rotation.x = giving ? -0.3 : 0.5;
  { const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); if (giving) ROSES.position.set(hp.x - 1.8, hp.y - 1.6, hp.z); else ROSES.position.set(hp.x + 1.1, hp.y - 2.6, hp.z); ROSES.rotation.set(0, 0, giving ? 0.25 : -0.3); }
  ROSES.visible = t < T.rage;
  // Mama: delighted → suspicious → leans to look → slipper up
  place(MAMA, -3.0, 0, 0.5, Math.PI / 2 - (t < T.look || t >= T.rage ? 0.55 : 0)); pose(MAMA, {}); MAMA.ex.slipper.visible = t >= T.rage;
  MAMA.face(t < T.sus ? 'mamaKind' : t < T.reveal ? 'mamaSmug' : 'mamaRage');
  const lean = t >= T.look && t < T.reveal + 0.6 ? ease(clamp((t - T.look) / 0.6)) : 0; MAMA.root.rotation.x = 0; MAMA.root.rotation.z = 0; MAMA.body.rotation.x = 0;
  MAMA.root.position.z = 0.5 - lean * 1.8; MAMA.headG.rotation.z = lean * 0.35;
  if (t >= T.rage) { MAMA.aR.rotation.x = -2.8 + Math.sin(t * 8) * 0.2; }
  MAMA.tag.visible = t > 0.3 && t < 1.8;
  cams(t, [
    { t: [0, T.give], p: [3.6, 6.0, 10.4], p2: [2.6, 5.8, 9.6], l: [2.6, 4.6, 1.2], fov: 56 },                             // the sweet entrance
    { t: [T.give, T.look], p: [-1.4, 6.4, 11.2], p2: [-1.4, 6.3, 10.6], l: [-1.4, 4.6, 0.5], fov: 54 },                     // "Mama, these roses are for you!" — "what did you break?!"
    { t: [T.look, T.reveal], p: [-5.4, 6.2, 1.2], p2: [-5.2, 6.0, -1.4], l: [6.0, 4.2, -0.6], fov: 44 },                    // she leans to look
    { t: [T.reveal, T.rage], p: [3.0, 5.0, 3.0], p2: [4.2, 4.8, 2.2], l: [9.8, 3.8, -0.8], fov: 50 },                       // the TV
    { t: [T.rage, 20], p: [-0.8, 6.2, 9.0], p2: [-0.9, 6.1, 8.4], l: [-1.0, 5.0, 0.2], fov: 54 },                           // the slipper
  ], [{ at: T.reveal, amp: 0.12, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
