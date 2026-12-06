// الفاتورة — a 500,000 phone bill… "ROBUX"… and Mama chases him through an obby (and out-jumps him). t ∈ [0, 9.4]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, paper, phone, obby, clamp, ease, hsh, M } from './kit.js';

const SKY = new THREE.Color(0x8CC8FF), OBSKY = new THREE.Color(0x7FC0FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 18; R.hemi.intensity = 1.1;
{ const g = R.screen.g; g.fillStyle = '#1B3A5C'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
// the obby lives far away (z -300) so the two sets never meet
const n0 = scene.children.length; const OB = obby(); const OBFOG = scene.fog; scene.fog = null;
const DZ = -300; scene.children.slice(n0).forEach((c) => { c.position.z += DZ; }); const PTS = OB.pts.map(([x, y, z]) => [x, y, z + DZ]);
// props
const BILL = paper([['فاتورة الموبايل', 50, '#1E3A8A', 90], ['500,000', 120, '#C62828', 290], ['دينار', 60, '#222', 400]], { w: 2.4, h: 2.6 }); BILL.material[4].color.set(0xDDD7C8);
const PH = phone(); PH.scale.setScalar(0.5);
const drawPhone = (robux) => { const g = PH.screen.g, c = PH.screen.c; g.fillStyle = robux ? '#0B3D1E' : '#14223A'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.fillStyle = robux ? '#7CFF7C' : '#FFFFFF'; g.font = '900 64px sans-serif'; g.fillText(robux ? 'ROBUX' : 'GAME', c.width / 2, 170); g.font = '900 54px sans-serif'; g.fillStyle = '#FFD23A'; g.fillText(robux ? 'x10,000' : '▶', c.width / 2, 270); g.fillStyle = '#FFFFFF'; g.font = '800 40px sans-serif'; if (robux) g.fillText('✔ تم الشراء', c.width / 2, 360); PH.screen.t.needsUpdate = true; };
// cast
const HAM = avatar({ kind: 'ham', shirt: '#1E88E5', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 🧾', tagCol: '#FFD23A' });
const T = { grab: 2.4, robux: 3.2, explain: 4.0, chase: 5.8, leap: 7.6, land: 8.3, end: 9.4 };
// a hop along the obby: s = platform index (fractional), arc height h
const hop = (s, h = 3) => { const i = Math.max(0, Math.min(PTS.length - 2, Math.floor(s))), f = s - i, a = PTS[i], b = PTS[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * h, a[2] + (b[2] - a[2]) * f]; };
let lastRobux = null;
window.renderAt = (t) => {
  const inObby = t >= T.chase;
  scene.background = inObby ? OBSKY : SKY; scene.fog = inObby ? OBFOG : null;
  const robux = t >= T.robux - 0.1; if (robux !== lastRobux) { drawPhone(robux); lastRobux = robux; }
  MAMA.ex.slipper.visible = t >= T.explain;
  if (!inObby) {
    // living room
    place(MAMA, -0.6, 0, -0.6, 0.35); pose(MAMA, {}); MAMA.aL.rotation.x = -1.3; MAMA.face(t < T.grab ? 'mamaShock' : t < T.explain ? 'mamaShock' : 'mamaRage');
    MAMA.aR.rotation.x = t >= T.grab ? -1.3 : -0.2; if (t >= T.explain) { MAMA.aR.rotation.x = -2.6; MAMA.aR.rotation.z = 0.2; }
    const lh = new THREE.Vector3(); MAMA.aL.getWorldPosition(lh); BILL.position.set(-0.05, 3.9, 0.9); BILL.rotation.set(-0.1, 0.35, 0); BILL.visible = t < T.robux + 0.3;
    const back = clamp((t - T.explain) / 1.4); place(HAM, 3.4 + back * 1.4, 0, 0.6 + back * 0.6, -0.9); pose(HAM, back > 0 && back < 1 ? { walk: 0.6, ph: t * 9 } : {});
    HAM.face(t < T.grab ? 'hamCool' : t < T.explain ? 'hamShock' : 'hamScared'); HAM.aL.rotation.x = HAM.aR.rotation.x = t < T.grab ? -1.2 : t >= T.explain ? -1.5 : -0.2;
    // the phone: Hamoudi's hands → Mama's right hand
    const hh = new THREE.Vector3(); HAM.aR.getWorldPosition(hh); const mh = new THREE.Vector3(); MAMA.aR.getWorldPosition(mh);
    const pk = ease(clamp((t - T.grab) / 0.3)); const from = new THREE.Vector3(hh.x - 0.9, hh.y - 0.9, hh.z + 1.4), to = new THREE.Vector3(-0.1, 4.7, 1.3);
    PH.visible = t < T.explain; PH.position.copy(from.lerp(to, pk)); PH.rotation.set(-0.3, 0.3, 0);
  } else {
    // the obby chase
    PH.visible = false; BILL.visible = false;
    const sH = Math.min(5, 1 + (t - T.chase) * 1.6), hs = hop(sH, 2.6); place(HAM, hs[0], hs[1], hs[2], Math.PI / 2); pose(HAM, sH < 5 ? { walk: 1, ph: t * 12, jump: Math.sin((sH % 1) * Math.PI) } : { armsUp: 0.6 }); HAM.face(t < T.land ? 'hamScared' : 'hamShock');
    let ms;
    if (t < T.leap) { ms = hop(Math.max(0, (t - T.chase) * 1.6 - 0.2), 3.2); place(MAMA, ms[0], ms[1], ms[2], Math.PI / 2); pose(MAMA, { walk: 1, ph: t * 12 }); MAMA.root.rotation.x = 0; }
    else { const k = clamp((t - T.leap) / (T.land - T.leap)); const a = hop((T.leap - T.chase) * 1.6 - 0.2, 0), b = PTS[6]; ms = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 9, a[2] + (b[2] - a[2]) * k]; place(MAMA, ms[0], ms[1], ms[2], k < 1 ? Math.PI / 2 : -Math.PI / 2); pose(MAMA, k < 1 ? { armsUp: 1 } : {}); MAMA.root.rotation.x = k < 1 ? -k * Math.PI * 2 : 0; if (k >= 1) { MAMA.aR.rotation.x = -2.6; } }
    MAMA.face(t < T.land ? 'mamaRage' : 'mamaSmug');
  }
  HAM.tag.visible = !inObby && t < 1.0; MAMA.tag.visible = !inObby && t > 0.2 && t < T.grab;
  // cameras
  const H = HAM.root.position, MM = MAMA.root.position;
  cams(t, [
    { t: [0, 1.0], p: [0.6, 4.3, 5.0], p2: [0.5, 4.2, 4.5], l: [-0.05, 3.9, 0.9], fov: 44 },                               // the bill
    { t: [1.0, T.grab], p: [0.4, 5.2, 4.0], p2: [0.2, 5.1, 3.4], l: [-0.6, 4.8, -0.6], fov: 42 },                          // Mama: "500,000?!"
    { t: [T.grab, T.robux], p: [2.2, 5.4, 7.6], l: [1.4, 4.0, 0.0], fov: 52 },                                             // she snatches the phone
    { t: [T.robux, T.explain], p: [PH.position.x - 0.2, PH.position.y + 0.1, PH.position.z + 1.5], l: [PH.position.x, PH.position.y, PH.position.z], fov: 40, hand: 0.01 }, // ROBUX
    { t: [T.explain, T.chase], p: [6.4, 5.4, 7.0], p2: [6.0, 5.3, 6.4], l: [0.6, 4.4, -0.4], fov: 52 },                  // "let me explain!" — slipper up
    { t: [T.chase, T.leap], p: [H.x - 9, H.y + 6, H.z + 17], l: [H.x - 3.5, H.y + 2, H.z], fov: 54 },                         // tracking the chase
    { t: [T.leap, T.land], p: [PTS[4][0], PTS[4][1] + 6, PTS[4][2] + 24], l: [MM.x, MM.y + 2, MM.z], fov: 55 },        // Mama's flip
    { t: [T.land, 20], p: [(H.x + MM.x) / 2, H.y + 6, H.z + 19], p2: [(H.x + MM.x) / 2, H.y + 5.5, H.z + 17], l: [(H.x + MM.x) / 2, H.y + 3.4, (H.z + MM.z) / 2], fov: 56 }, // face to face
  ], [{ at: T.land, amp: 0.15, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
