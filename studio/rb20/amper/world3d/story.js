// الأمبيرات — the generator man cuts the power mid-game; Mama walks out and turns it back on with one look. t ∈ [0, 8.6]
import { avatar, pose, place, composer } from './rbx.js';
import { street } from './sets.js';
import { THREE, scene, cams, mesh, group, phone, part, pointL, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x0B1430); scene.fog = new THREE.Fog(0x0B1430, 40, 120);
street({ len: 60 });
const HEMI = new THREE.HemisphereLight(0x8090D0, 0x2A2018, 0.9); scene.add(HEMI);
const moon = new THREE.DirectionalLight(0xA9C4FF, 0.8); moon.position.set(-10, 30, 20); scene.add(moon);
// lit windows on the houses (off during the cut)
const WIN = []; for (let i = 0; i < 6; i++) for (const wx of [-2, 2]) { const h = 8 + (i % 3) * 3; const w = mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ color: 0xFFD27A }), -6 + i * 9 + wx, h * 0.6, -8.7); WIN.push(w); }
const STREETL = [pointL(0xFFD9A0, 30, 2, 7, -3, 26), pointL(0xFFD9A0, 30, 20, 7, -3, 26)];
// the generator across the street
const GEN = group(12.5, 0.6, 8.0); part(5, 3.4, 2.6, '#2E7D32', { y: 1.7, studs: false, parent: GEN, metal: 0.3 }); part(0.4, 2.4, 0.4, '#555', { x: 1.8, y: 4.4, studs: false, parent: GEN });
const GBOX = part(1.6, 0.6, 0.1, '#111', { x: -1.2, y: 2.4, z: 1.32, studs: false, parent: GEN }); const GLED = mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0x330000 }), -1.8, 2.4, 1.4, GEN);
const SMOKE = []; for (let i = 0; i < 10; i++) { const s = mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0x777777, transparent: true, opacity: 0.6 }), 0, -50, 0); SMOKE.push(s); }
part(1.6, 1.4, 1.6, '#6B4226', { x: 9.2, y: 1.3, z: 7.0, studs: false });
const PH = phone(); PH.scale.setScalar(0.45);
const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي 🎮', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const GUY = avatar({ kind: 'noob', shirt: '#455A64', pants: '#263238', tag: 'المولدجي', tagCol: '#FFFFFF' });
const EYES = []; for (const sx of [-1, 1]) EYES.push(mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), new THREE.MeshBasicMaterial({ color: 0xFF2020 }), sx * 0.27, 0.12, 0.64, MAMA.headG));
const EYEL = pointL(0xFF2020, 0, 0, 0, 0, 6);
const T = { cut: 1.0, out: 2.4, arrive: 4.4, stare: 4.6, pull: 6.0, start: 6.6, end: 8.6 };
window.renderAt = (t) => {
  const on = t < T.cut || t >= T.start;
  WIN.forEach((w, i) => (w.visible = on || (i % 5 === 2 && t > 1.6))); STREETL.forEach((l) => (l.intensity = on ? 30 : 0)); HEMI.intensity = on ? 0.9 : 0.5;
  GLED.material.color.setHex(on ? 0x30FF50 : 0x330000);
  GEN.position.x = 12.5 + (t >= T.start ? Math.sin(t * 60) * 0.04 : 0);
  SMOKE.forEach((s, i) => { const d = (t - T.start) * 1.2 - i * 0.18; s.visible = t >= T.start && d > 0; if (s.visible) { const ph = d % 1.6; s.position.set(14.3 + ph * 0.6, 7.0 + ph * 2.4, 8.0 + Math.sin(i) * 0.3); s.scale.setScalar(0.6 + ph); s.material.opacity = 0.6 * (1 - ph / 1.6); } });
  // Hamoudi on the doorstep with his phone
  place(HAM, 0.8, 0.6, -6.4, 0.2); pose(HAM, t >= T.start ? { armsUp: 1 } : {}); if (t < T.start) HAM.aL.rotation.x = HAM.aR.rotation.x = -1.2;
  HAM.face(t < T.cut ? 'hamCool' : t < T.start ? 'hamCry' : 'hamCool'); HAM.body.position.y = t >= T.start ? Math.abs(Math.sin(t * 12)) * 0.4 : 0; HAM.tag.visible = t < T.cut;
  PH.visible = t < T.start; PH.position.set(1.0, 3.3, -5.0); PH.rotation.set(-0.5, Math.PI + 0.2, 0);
  { const g = PH.screen.g, c = PH.screen.c; g.fillStyle = on ? '#14223A' : '#000'; g.fillRect(0, 0, c.width, c.height); if (on) { g.fillStyle = '#FFD23A'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; g.fillText('WIN', c.width / 2, 260); } PH.screen.t.needsUpdate = true; }
  // Mama: out the door → across the street → the look
  MAMA.root.visible = t >= T.out - 0.2;
  const wk = clamp((t - T.out) / (T.arrive - T.out)); const mx = 2.5 + (8.0 - 2.5) * wk, mz = -8.2 + (4.4 + 8.2) * wk;
  place(MAMA, mx, wk < 0.15 ? 0.6 : wk > 0.85 ? 0.6 : 0, mz, wk < 1 ? Math.atan2(8.0 - 2.5, 4.4 + 8.2) : 0.9); pose(MAMA, wk < 1 ? { walk: 1, ph: t * 9 } : { akimbo: 1 });
  MAMA.face(t < T.stare ? 'mamaRage' : t < T.start ? 'mamaRage' : 'mamaSmug'); MAMA.tag.visible = t > T.out && t < T.out + 1.2;
  const glare = t >= T.stare && t < T.start; EYES.forEach((e) => (e.visible = glare)); EYEL.intensity = glare ? 3 : 0; if (glare) { const hp = new THREE.Vector3(); MAMA.headG.getWorldPosition(hp); EYEL.position.set(hp.x + 0.6, hp.y, hp.z + 0.8); }
  // the generator man: dozing → terrified → pulls the cord
  place(GUY, 9.2, 0.6 + 1.3, 7.0, -2.4); pose(GUY, t >= T.pull && t < T.start + 0.3 ? {} : { sit: 1 }); GUY.tag.visible = t > T.out + 0.4 && t < T.arrive;
  if (t >= T.pull && t < T.start + 0.3) { place(GUY, 10.6, 0.6, 9.4, -1.9); GUY.aR.rotation.x = -1.6 + Math.sin((t - T.pull) * 14) * 0.9; }
  GUY.face(t < T.arrive ? 'hamSleep' : t < T.start ? 'hamScared' : 'hamShock');
  const MP = MAMA.root.position;
  cams(t, [
    { t: [0, T.cut], p: [1.4, 5.8, 1.4], p2: [1.3, 5.6, 0.6], l: [0.8, 4.0, -6.4], fov: 52 },                                  // gaming on the doorstep
    { t: [T.cut, T.out], p: [6.0, 8.0, 15.0], l: [6.0, 4.0, -4.0], fov: 60 },                                                       // the whole street goes dark
    { t: [T.out, T.arrive], p: [MP.x - 3, 6.2, MP.z + 9], l: [MP.x + 1, 4.2, MP.z], fov: 54 },                                     // Mama crosses the street
    { t: [T.arrive, T.pull], p: [10.4, 7.8, 9.0], p2: [10.2, 7.6, 8.6], l: [8.0, 4.9, 4.4], fov: 40, hand: 0.01 },                   // THE LOOK
    { t: [T.pull, T.start], p: [3.6, 5.8, 15.5], l: [11.0, 3.6, 8.6], fov: 48 },                                                    // he pulls the cord
    { t: [T.start, 20], p: [5.0, 7.4, 17.0], p2: [5.0, 7.0, 16.0], l: [5.0, 4.0, -3.0], fov: 60 },                                  // power's back
  ], [{ at: T.start, amp: 0.15, dur: 0.4 }]);
  composer.render(); return true;
};
window.READY = true;
