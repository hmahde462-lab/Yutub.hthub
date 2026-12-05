// المخبأ — Hamoudi hides his bad report card on top of the ceiling fan… then Mama switches the fan on. t ∈ [0, 9.0]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, fan, bigText, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 14; R.hemi.intensity = 1.05;
{ const g = R.screen.g; g.fillStyle = '#1B3A5C'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
const FAN = fan(3.0, 8.2, -2.0);
const CHAIR = group(5.6, 0, -2.0); part(2.0, 0.3, 2.0, '#8A5A34', { y: 1.9, studs: false, parent: CHAIR }); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) part(0.25, 1.9, 0.25, '#6B4226', { x, y: 0.95, z, studs: false, parent: CHAIR });
const CARD = bigText('3/10 ❌', { w: 1.5, h: 1.0, bg: '#F2EEE2', fg: '#C62828', size: 120, border: '#C62828' });
CARD.traverse((m) => { if (m.material) m.material.side = THREE.DoubleSide; });
const REMOTE = part(0.3, 0.7, 0.15, '#222', { studs: false });
const HAM = avatar({ kind: 'ham', shirt: '#43A047', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const T = { climb: 0.2, hide: 1.8, mama: 3.2, on: 4.0, fly: 5.0, land: 6.0, end: 9.0 };
const fanAng = (t) => t < T.on ? 0.3 : t < T.on + 1 ? 0.3 + Math.pow(t - T.on, 2) * 6 : 6.3 + (t - T.on - 1) * 12;
const cardOnBlade = (ang) => new THREE.Vector3(3.0 + Math.cos(-ang) * 2.4, 8.3, -2.0 + Math.sin(-ang) * 2.4);
window.renderAt = (t) => {
  const ang = fanAng(t); FAN.hub.rotation.y = ang;
  // Hamoudi: on the chair, hides it → innocent on the sofa → busted
  HAM.root.rotation.set(0, 0, 0);
  if (t < T.hide + 0.4) { place(HAM, 5.6, 2.05, -2.0, -Math.PI / 2 - 0.3); pose(HAM, {}); HAM.aR.rotation.x = t < T.hide ? -2.9 : -0.4; HAM.face(t < T.hide ? 'hamSus' : 'hamCool'); }
  else { place(HAM, -8.3, 0.9, -1.0, Math.PI / 2); pose(HAM, { sit: 1 }); HAM.face(t < T.land ? 'hamCool' : 'hamScared'); if (t < T.land) { HAM.aL.rotation.x = HAM.aR.rotation.x = -0.8; } }
  HAM.tag.visible = t > 0.2 && t < 1.6;
  // the card: in his hand → on the blade → flies → in Mama's hand
  const MH = new THREE.Vector3(); MAMA.headG.getWorldPosition(MH);
  const inHand = new THREE.Vector3(-1.0 + 1.3, MH.y - 0.6, 1.5 + 0.1);
  if (t < 1.2) { const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); CARD.position.set(hp.x - 0.2, hp.y + 2.0, hp.z); CARD.rotation.set(0, -Math.PI / 2, 0); }
  else if (t < T.fly) { const k = ease(clamp((t - 1.2) / 0.4)); const b = cardOnBlade(ang); const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); CARD.position.set(hp.x - 0.2 + (b.x - hp.x + 0.2) * k, hp.y + 2.0 + (b.y - hp.y - 2.0) * k, hp.z + (b.z - hp.z) * k); CARD.rotation.set(-Math.PI / 2 * k, k ? ang : -Math.PI / 2, 0); }
  else if (t < T.land) { const k = (t - T.fly) / (T.land - T.fly); const b = cardOnBlade(fanAng(T.fly)); const r = 3.0 * (1 - k); const a = ang * 0.6; CARD.position.set(b.x + (inHand.x - b.x) * k + Math.cos(a) * r * 0.5, b.y + (inHand.y - b.y) * k + Math.sin(k * Math.PI) * 1.0, b.z + (inHand.z - b.z) * k + Math.sin(a) * r * 0.5); CARD.rotation.set(t * 9, t * 7, t * 5); }
  else { CARD.position.copy(inHand); CARD.rotation.set(0, Math.PI / 2, 0); }
  // Mama: comes in with the remote → fan on → reads the card
  MAMA.root.visible = t >= T.mama; const mk = ease(clamp((t - T.mama) / 0.7));
  place(MAMA, -6.0 + mk * 5.0, 0, 1.5, Math.PI / 2); pose(MAMA, mk < 1 ? { walk: 1, ph: t * 9 } : {});
  MAMA.aR.rotation.x = t >= T.on - 0.1 && t < T.fly ? -1.6 : t >= T.land ? -1.4 : -0.2; MAMA.aL.rotation.x = t >= T.land ? -1.4 : -0.2;
  MAMA.face(t < T.fly ? 'mamaKind' : t < T.land ? 'mamaShock' : 'mamaRage'); MAMA.tag.visible = t > T.mama + 0.2 && t < T.on;
  REMOTE.visible = t >= T.mama && t < T.land; if (REMOTE.visible) { const hp = new THREE.Vector3(); MAMA.aR.getWorldPosition(hp); const up = t >= T.on - 0.1 && t < T.fly; REMOTE.position.set(hp.x + (up ? 1.9 : 0.1), hp.y + (up ? 0 : -1.9), hp.z); }
  cams(t, [
    { t: [0, T.hide], p: [2.6, 5.0, 4.0], p2: [2.8, 5.2, 3.6], l: [4.8, 7.4, -2.2], fov: 56 },                              // "nobody will find it here."
    { t: [T.hide, T.mama], p: [-3.2, 6.0, 3.6], p2: [-3.4, 5.9, 3.2], l: [-8.0, 4.6, -1.0], fov: 50 },                        // innocent
    { t: [T.mama, T.fly], p: [6.4, 7.2, 9.4], p2: [6.0, 7.0, 8.8], l: [1.4, 6.2, -1.2], fov: 60 },                             // the fan goes on
    { t: [T.fly, T.land], p: [-1.2, 5.0, 7.6], l: [CARD.position.x, CARD.position.y, CARD.position.z], fov: 56 },                                                    // the card flies
    { t: [T.land, 20], p: [3.4, 5.6, 3.2], p2: [3.0, 5.5, 2.9], l: [-1.0, 4.8, 1.3], fov: 50 },                                // "why is the card in the fan?"
  ], [{ at: T.land, amp: 0.1, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
