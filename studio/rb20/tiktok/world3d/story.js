// ماما والتيك توك — Mama opens TikTok to spy on Hamoudi… and goes viral with a million likes. t ∈ [0, 9.4]
import { avatar, pose, place, composer } from './rbx.js';
import { livingRoom } from './sets.js';
import { THREE, scene, cams, mesh, group, part, phone, ringLight, sparks, burst, pointL, clamp, ease, hsh, M } from './kit.js';

scene.background = new THREE.Color(0x8CC8FF);
const R = livingRoom({ night: false }); R.lamp.intensity = 14; R.hemi.intensity = 1.0;
{ const g = R.screen.g; g.fillStyle = '#123'; g.fillRect(0, 0, 640, 384); R.screen.t.needsUpdate = true; }
const HAM = avatar({ kind: 'ham', shirt: '#E53935', pants: '#37474F', tag: 'حمودي', tagCol: '#FFFFFF' });
const MAMA = avatar({ kind: 'mama', shirt: '#1B1A22', pants: '#1B1A22', tag: 'ماما 📱', tagCol: '#FFD23A' }); MAMA.ex.slipper.visible = false;
const SHADES = group(0, 0.15, 0.66, MAMA.headG); for (const sx of [-1, 1]) part(0.42, 0.24, 0.06, '#0A0A0A', { x: sx * 0.26, studs: false, parent: SHADES }); part(0.2, 0.06, 0.06, '#0A0A0A', { studs: false, parent: SHADES });
const RING = ringLight(); RING.position.set(2.0, 0, 2.4);
const PH = phone(); PH.scale.setScalar(0.7);
const HP = phone(); HP.scale.setScalar(0.45);
const HEARTS = sparks(40).map((m) => { m.material.color.setHex(0xFF2D6F); m.material.emissive.setHex(0xFF2D6F); m.material.emissiveIntensity = 0.9; m.scale.setScalar(0.7); return m; });
// fans at the door with their phones up
const FANS = [0, 1, 2, 3].map((i) => avatar({ kind: 'noob', shirt: ['#00BCD4', '#8BC34A', '#FF9800', '#9C27B0'][i], pants: '#37474F' }));
const FPH = FANS.map(() => { const p = phone(); p.scale.setScalar(0.4); return p; });
const FLASH = pointL(0xFFFFFF, 0, 0, 6, 6, 14);
const T = { spy: 0.2, dance: 2.0, viral: 4.2, ask: 5.6, fans: 7.6, end: 9.4 };
const fmt = (n) => n >= 1e6 ? '1,000,000' : Math.floor(n).toLocaleString('en-US');
let lastScr = '';
function drawPhone(mode, likes) {
  const key = mode + '|' + fmt(likes); if (key === lastScr) return; lastScr = key;
  const g = PH.screen.g, c = PH.screen.c; g.fillStyle = '#0B0B10'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center';
  if (mode === 'rec') { g.fillStyle = '#FF2D55'; g.beginPath(); g.arc(60, 60, 22, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.font = '900 44px sans-serif'; g.fillText('REC', 150, 76); g.font = '120px sans-serif'; g.fillText('👀', 128, 300); }
  else { g.fillStyle = '#FF2D55'; g.font = '150px sans-serif'; g.fillText('❤️', 128, 230); g.fillStyle = '#FFFFFF'; g.font = '900 38px sans-serif'; g.fillText(fmt(likes), 128, 320); g.fillStyle = '#25F4EE'; g.font = '900 32px sans-serif'; g.fillText('🔥 TREND', 128, 400); }
  PH.screen.t.needsUpdate = true;
}
window.renderAt = (t) => {
  // Hamoudi: on the sofa gaming → stands up shocked → pushed aside by fans
  HAM.root.rotation.set(0, 0, 0);
  if (t < T.ask) { place(HAM, -8.3, 0.9, -1.0, Math.PI / 2); pose(HAM, { sit: 1 }); HAM.aL.rotation.x = HAM.aR.rotation.x = -1.3; HAM.face(t < T.viral ? 'hamCool' : 'hamSus'); }
  else { place(HAM, -2.6, 0, 0.6, Math.PI / 2 - 0.3); pose(HAM, {}); HAM.face('hamShock'); HAM.aL.rotation.x = HAM.aR.rotation.x = t < T.fans ? -0.9 : -0.2; }
  HAM.tag.visible = false;
  HP.visible = t < T.ask; if (HP.visible) { const hp = new THREE.Vector3(); HAM.aR.getWorldPosition(hp); HP.position.set(hp.x + 1.2, hp.y - 0.6, hp.z - 0.4); HP.rotation.set(-0.6, -Math.PI / 2, 0); }
  // Mama: spying with the phone → dancing at the ring light → a star in shades
  if (t < T.dance) {
    place(MAMA, -3.0, 0, 3.6, -2.3); pose(MAMA, {}); MAMA.aL.rotation.x = MAMA.aR.rotation.x = -1.5; MAMA.face('mamaSmug');
    const hp = new THREE.Vector3(); MAMA.headG.getWorldPosition(hp); PH.position.set(hp.x - 0.9, hp.y - 0.9, hp.z - 0.7); PH.rotation.set(0, -2.3 + Math.PI, 0); drawPhone('rec', 0);
  } else {
    const dk = t - T.dance; place(MAMA, 2.0, Math.abs(Math.sin(dk * 7)) * 0.25, -2.6, Math.sin(dk * 5) * 0.35);
    pose(MAMA, t < T.fans ? {} : { akimbo: 1 });
    if (t < T.fans) { MAMA.aL.rotation.x = -1.2 + Math.sin(dk * 7) * 1.0; MAMA.aR.rotation.x = -1.2 - Math.sin(dk * 7) * 1.0; }
    MAMA.face(t < T.viral ? 'mamaKind' : t < T.fans ? 'mamaShock' : 'mamaSmug');
    PH.position.set(2.0, 4.6, 2.5); PH.rotation.set(0, t >= T.viral && t < T.ask ? 0 : Math.PI, 0);
    const likes = t < T.viral ? 0 : 1e6 * Math.min(1, Math.pow((t - T.viral) / 1.1, 2)); drawPhone('likes', likes);
  }
  if (t >= T.fans) MAMA.root.position.set(2.0, 0, -2.6);
  SHADES.visible = t >= T.fans; MAMA.tag.visible = false;
  RING.visible = t >= T.dance && t < T.fans; RING.children[0].material.emissiveIntensity = 0.9; PH.visible = t < T.fans; RING.light.intensity = RING.visible ? 10 : 0;
  burst(HEARTS, T.viral, t, new THREE.Vector3(2.0, 4.8, 0.6), { speed: 4, up: 3, g: 3, life: 1.3 });
  // fans pour in at the end
  FANS.forEach((F, i) => {
    const k = ease(clamp((t - T.fans - i * 0.12) / 0.6)); F.root.visible = t >= T.fans;
    place(F, 6.5 - k * 2.0 + (i % 2) * 1.6, 0, -0.4 + i * 1.3, -Math.PI / 2 - 0.4); pose(F, k < 1 ? { walk: 1, ph: t * 10 + i } : {}); F.face(i % 2 ? 'hamShock' : 'ham'); F.tag.visible = false;
    F.aR.rotation.x = -2.2; FPH[i].visible = F.root.visible; if (FPH[i].visible) { const hp = new THREE.Vector3(); F.aR.getWorldPosition(hp); FPH[i].position.set(hp.x - 0.7, hp.y + 1.4, hp.z); FPH[i].rotation.set(0, -Math.PI / 2, 0); }
  });
  const fl = t >= T.fans + 0.5 ? Math.max(0, 1 - ((t - T.fans) * 4 % 1.3) * 6) : 0; FLASH.intensity = fl * 6; FLASH.position.set(4.5, 6.5, 1.5);
  cams(t, [
    { t: [0, T.dance], p: [-6.4, 5.4, 0.2], p2: [-6.0, 5.3, 0.6], l: [-3.0, 4.3, 3.6], fov: 48 },                         // spying over Mama's shoulder
    { t: [T.dance, T.viral], p: [4.6, 5.8, 4.8], p2: [4.3, 5.7, 4.2], l: [1.9, 4.4, -2.6], fov: 50 },                      // the dance in the ring light
    { t: [T.viral, T.ask], p: [2.2, 4.8, 5.4], p2: [2.1, 4.7, 4.4], l: [2.0, 4.6, 2.5], fov: 40 },                        // a million likes
    { t: [T.ask, T.fans], p: [2.6, 5.8, 4.8], p2: [2.2, 5.7, 4.4], l: [-2.6, 4.4, 0.6], fov: 50 },                         // "Mama! you're trending?!"
    { t: [T.fans, 20], p: [-4.6, 7.4, 10.4], p2: [-4.0, 7.2, 9.8], l: [3.2, 4.0, 0.0], fov: 60 },                          // the fans
  ], [{ at: T.viral, amp: 0.1, dur: 0.3 }]);
  composer.render(); return true;
};
window.READY = true;
