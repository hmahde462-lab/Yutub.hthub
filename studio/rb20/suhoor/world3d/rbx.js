// Shared blocky-world kit for the Hamoudi & Mama Roblox-style shorts (built from scratch, no Roblox assets).
// Renderer + bloom, studded parts, R6 avatars (Hamoudi, Mama in abaya/hijab, a masked thief, noobs), faces, nametags, poses.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE, RoundedBoxGeometry };

export const W = 1080, H = 1920;
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
export const scene = new THREE.Scene();
renderer.toneMappingExposure = 1.0;
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3; }
export const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 900);
export const composer = new EffectComposer(renderer); composer.setPixelRatio(window.devicePixelRatio || 1);
composer.addPass(new RenderPass(scene, camera));
export const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.45, 0.94); composer.addPass(bloom);
composer.addPass(new OutputPass());

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => x * x * (3 - 2 * x);
export const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function lookCam(px, py, pz, tx, ty, tz, roll = 0, fov = 50) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(tx, ty, tz); }

export function studTex(col, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = 32 + i * 64, y = 32 + j * 64;
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.arc(x + 3, y + 4, 19, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rep[0], rep[1]); return t;
}
export function noiseTex(base, dots, n = 400, seed = 1) { // dirt / plaster / wood grain
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; const s = 4 + hsh(i + seed) * 14; g.fillRect(hsh(i * 3 + seed) * 256, hsh(i * 7 + seed) * 256, s, s); }
  g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function part(w, h, d, col, { x = 0, y = 0, z = 0, studs = true, map = null, emissive = 0, rough = 0.6, metal = 0, r = 0.1, parent = scene } = {}) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal });
  if (map) { mat.map = map; mat.color.set(0xffffff); }
  else if (studs) { mat.map = studTex(col, [Math.max(1, w / 2), Math.max(1, d / 2)]); mat.color.set(0xffffff); }
  if (emissive) { mat.emissive = new THREE.Color(col); mat.emissiveIntensity = emissive; }
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

// ---------- faces ----------
const SKIN = '#C98E5A';
export function faceTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = kind === 'noob' ? '#F5CD30' : SKIN; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#111'; g.strokeStyle = '#111'; g.lineCap = 'round';
  const eye = (x, y, rx, ry, col = '#111') => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - rx * 0.3, y - ry * 0.35, rx * 0.35, 0, 7); g.fill(); g.fillStyle = '#111'; };
  const brows = (ang) => { g.lineWidth = 10; g.beginPath(); g.moveTo(66, 84 - ang); g.lineTo(114, 100); g.moveTo(190, 84 - ang); g.lineTo(142, 100); g.stroke(); };
  switch (kind) {
    case 'ham': eye(92, 112, 14, 22); eye(164, 112, 14, 22); g.lineWidth = 9; g.beginPath(); g.arc(128, 150, 40, 0.2, Math.PI - 0.2); g.stroke(); break;
    case 'hamCool': g.lineWidth = 9; g.beginPath(); g.moveTo(88, 170); g.quadraticCurveTo(130, 200, 172, 160); g.stroke(); break; // with glasses
    case 'hamShock': eye(92, 108, 18, 28); eye(164, 108, 18, 28); g.beginPath(); g.ellipse(128, 182, 22, 30, 0, 0, 7); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(68, 66); g.lineTo(108, 76); g.moveTo(188, 66); g.lineTo(148, 76); g.stroke(); break;
    case 'hamScared': eye(92, 112, 12, 16); eye(164, 112, 12, 16); g.lineWidth = 7; g.beginPath(); g.moveTo(70, 80); g.lineTo(110, 70); g.moveTo(186, 80); g.lineTo(146, 70); g.stroke(); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(88 + i * 10, 176 + (i % 2 ? -8 : 8)); g.stroke(); break;
    case 'mama': eye(92, 120, 13, 18); eye(164, 120, 13, 18); brows(0); g.lineWidth = 8; g.beginPath(); g.arc(128, 196, 30, Math.PI + 0.4, -0.4); g.stroke(); break;
    case 'mamaRage': eye(92, 120, 15, 15, '#FF1E1E'); eye(164, 120, 15, 15, '#FF1E1E'); brows(14); g.fillStyle = '#111'; g.beginPath(); g.ellipse(128, 184, 34, 14, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, 176, 56, 7); break;
    case 'mamaSmug': g.lineWidth = 9; g.beginPath(); g.moveTo(74, 116); g.lineTo(112, 120); g.moveTo(144, 120); g.lineTo(182, 116); g.stroke(); brows(-6); g.lineWidth = 8; g.beginPath(); g.moveTo(96, 178); g.quadraticCurveTo(140, 200, 170, 164); g.stroke(); break;
    case 'thief': g.fillStyle = '#1A1A1A'; g.fillRect(0, 60, 256, 90); eye(92, 104, 14, 18, '#111'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(92, 104, 22, 24, 0, 0, 7); g.ellipse(164, 104, 22, 24, 0, 0, 7); g.fill(); eye(92, 106, 10, 14); eye(164, 106, 10, 14); g.lineWidth = 7; g.beginPath(); g.moveTo(100, 196); g.quadraticCurveTo(128, 178, 160, 196); g.stroke(); break;
    case 'thiefScared': g.fillStyle = '#1A1A1A'; g.fillRect(0, 60, 256, 90); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(92, 104, 26, 30, 0, 0, 7); g.ellipse(164, 104, 26, 30, 0, 0, 7); g.fill(); eye(92, 108, 7, 9); eye(164, 108, 7, 9); g.fillStyle = '#111'; g.beginPath(); g.ellipse(128, 196, 24, 30, 0, 0, 7); g.fill(); break;
    case 'hamCry': g.lineWidth = 9; g.beginPath(); g.moveTo(74, 110); g.lineTo(112, 116); g.moveTo(144, 116); g.lineTo(182, 110); g.stroke(); g.fillStyle = '#5AB4FF'; g.fillRect(84, 120, 14, 70); g.fillRect(160, 120, 14, 70); g.fillStyle = '#111'; g.beginPath(); g.arc(128, 200, 30, Math.PI + 0.3, -0.3); g.lineWidth = 8; g.stroke(); break;
    case 'hamSleep': g.lineWidth = 8; g.beginPath(); g.arc(92, 112, 16, 0.2, Math.PI - 0.2); g.moveTo(180, 112); g.arc(164, 112, 16, 0.2, Math.PI - 0.2); g.stroke(); g.beginPath(); g.ellipse(128, 176, 12, 10, 0, 0, 7); g.fill(); break;
    case 'hamWet': eye(92, 112, 14, 18); eye(164, 112, 14, 18); g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(84 + i * 9, 178 + (i % 2 ? -7 : 7)); g.stroke(); g.fillStyle = '#7CC8FF'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 34, 20 + (i % 2) * 20, 8, 22); break;
    case 'spider': g.fillStyle = '#C62828'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#3A0A0A'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 200, 128 + Math.sin(a) * 200); g.stroke(); } for (let r = 30; r < 200; r += 34) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 18, 120); g.quadraticCurveTo(128 + s * 70, 70, 128 + s * 96, 112); g.quadraticCurveTo(128 + s * 60, 150, 128 + s * 18, 120); g.fill(); g.stroke(); } break;
    case 'santa': eye(96, 100, 11, 13); eye(160, 100, 11, 13); g.fillStyle = '#E8A0A0'; g.beginPath(); g.arc(128, 132, 16, 0, 7); g.fill(); g.fillStyle = '#F5F5F5'; g.beginPath(); g.moveTo(20, 140); g.quadraticCurveTo(128, 300, 236, 140); g.lineTo(236, 256); g.lineTo(20, 256); g.fill(); g.fillStyle = '#EEE'; g.fillRect(70, 136, 116, 18); break;
    case 'santaFull': g.lineWidth = 8; g.beginPath(); g.arc(96, 100, 12, Math.PI + 0.2, -0.2); g.moveTo(172, 100); g.arc(160, 100, 12, Math.PI + 0.2, -0.2); g.stroke(); g.fillStyle = '#E8A0A0'; g.beginPath(); g.arc(128, 132, 16, 0, 7); g.fill(); g.fillStyle = '#F5F5F5'; g.beginPath(); g.moveTo(20, 140); g.quadraticCurveTo(128, 300, 236, 140); g.lineTo(236, 256); g.lineTo(20, 256); g.fill(); break;
    case 'mamaKind': g.lineWidth = 8; g.beginPath(); g.arc(92, 122, 13, Math.PI + 0.3, -0.3); g.moveTo(177, 122); g.arc(164, 122, 13, Math.PI + 0.3, -0.3); g.stroke(); g.beginPath(); g.arc(128, 170, 30, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = 'rgba(230,110,110,0.5)'; g.beginPath(); g.arc(70, 160, 18, 0, 7); g.arc(186, 160, 18, 0, 7); g.fill(); break;
    case 'hamSus': g.lineWidth = 9; g.beginPath(); g.moveTo(74, 112); g.lineTo(112, 116); g.moveTo(144, 116); g.lineTo(182, 112); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(70, 92); g.lineTo(112, 100); g.moveTo(186, 86); g.lineTo(144, 96); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(100, 176); g.lineTo(156, 170); g.stroke(); break;
    case 'mamaShock': eye(92, 116, 16, 22); eye(164, 116, 16, 22); g.lineWidth = 8; g.beginPath(); g.moveTo(70, 78); g.lineTo(112, 84); g.moveTo(186, 78); g.lineTo(144, 84); g.stroke(); g.beginPath(); g.ellipse(128, 190, 18, 24, 0, 0, 7); g.fill(); break;
    case 'kid': eye(96, 112, 14, 20); eye(160, 112, 14, 20); g.lineWidth = 8; g.beginPath(); g.ellipse(128, 176, 20, 24, 0, 0, 7); g.stroke(); break;
    default: eye(96, 112, 12, 18); eye(160, 112, 12, 18); g.lineWidth = 8; g.beginPath(); g.arc(128, 150, 36, 0.25, Math.PI - 0.25); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const FACES = {};
for (const k of ['ham', 'hamCool', 'hamShock', 'hamScared', 'hamCry', 'hamSleep', 'hamWet', 'spider', 'santa', 'santaFull', 'mamaKind', 'kid', 'hamSus', 'mamaShock', 'mama', 'mamaRage', 'mamaSmug', 'thief', 'thiefScared', 'noob']) FACES[k] = faceTex(k);

export function nameTag(text, col = '#FFFFFF') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  g.font = '700 120px "Noto Naskh Arabic", "Noto Sans Arabic", "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  g.lineWidth = 22; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(text, 512, 130); g.fillStyle = col; g.fillText(text, 512, 130);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(6, 1.5, 1); s.renderOrder = 10; return s;
}

// ---------- avatars (R6-style) ----------
export const GOLD = new THREE.MeshStandardMaterial({ color: 0xFFC83A, metalness: 1, roughness: 0.18, emissive: 0x6B4A00, emissiveIntensity: 0.4 });
const mat = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, ...o });
const box = (w, h, d, m, r = 0.08) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m); b.castShadow = true; b.receiveShadow = true; return b; };
export function avatar({ kind, shirt, pants, tag, tagCol = '#FFFFFF', hijab = '#14131A' }) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skinM = mat(kind === 'noob' ? '#F5CD30' : SKIN), shirtM = mat(shirt), legM = mat(pants);
  const limb = (m, hand) => { const p = new THREE.Group(); const l = box(1, 2, 1, m); l.position.y = -1; p.add(l); if (hand) { const h = box(0.98, 0.55, 0.98, skinM); h.position.y = -1.75; p.add(h); } return p; };
  const lL = limb(legM), lR = limb(legM); lL.position.set(-0.5, 2, 0); lR.position.set(0.5, 2, 0); body.add(lL, lR);
  const torso = box(2, 2, 1, shirtM); torso.position.y = 3; body.add(torso);
  const sleeves = kind === 'mama' || kind === 'thief' || kind === 'santa';
  const aL = limb(sleeves ? shirtM : skinM, sleeves), aR = limb(sleeves ? shirtM : skinM, sleeves);
  if (!sleeves) for (const p of [aL, aR]) { const s = box(1.02, 0.8, 1.02, shirtM); s.position.y = -0.4; p.add(s); }
  aL.position.set(-1.5, 4, 0); aR.position.set(1.5, 4, 0); body.add(aL, aR);
  const headG = new THREE.Group(); headG.position.y = 4.65; body.add(headG);
  const faceM = new THREE.MeshStandardMaterial({ map: FACES[{ mama: 'mama', ham: 'ham', thief: 'thief', santa: 'santa' }[kind] || 'noob'], roughness: 0.6 });
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.25, 1.25, 3, 0.25), [skinM, skinM, skinM, skinM, faceM, skinM]); head.castShadow = true; headG.add(head);
  const ex = { faceM };
  if (kind === 'ham') {
    const hair = mat('#15110E'); const cap = box(1.32, 0.45, 1.32, hair); cap.position.set(0, 0.5, -0.02); headG.add(cap);
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 4), hair); s.position.set(-0.55 + i * 0.18, 0.85, -0.1 + (i % 2) * 0.2); s.rotation.z = (i - 3) * 0.12; s.castShadow = true; headG.add(s); }
    const gl = new THREE.Group(); const gm = mat('#050505', { roughness: 0.15, metalness: 0.5 });
    for (const s of [-1, 1]) { const l = box(0.48, 0.3, 0.06, gm, 0.05); l.position.set(s * 0.3, 0.1, 0.66); gl.add(l); } const br = box(1.3, 0.07, 0.06, gm, 0.02); br.position.set(0, 0.2, 0.66); gl.add(br); gl.visible = false; headG.add(gl); ex.glasses = gl;
  }
  if (kind === 'mama') {
    const hij = box(1.5, 1.6, 1.4, mat(hijab, { roughness: 0.8 }), 0.3); hij.position.set(0, -0.08, -0.12); headG.add(hij);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.45, 2.1, 4, 1), mat('#1B1A22', { roughness: 0.85 })); skirt.rotation.y = Math.PI / 4; skirt.position.y = 1.05; skirt.scale.set(1, 1, 0.72); skirt.castShadow = true; body.add(skirt);
    lL.visible = lR.visible = false;
    const trim = box(0.12, 2.0, 0.05, mat('#D4A73A', { metalness: 0.7, roughness: 0.3 }), 0.02); trim.position.set(0, 3, 0.52); body.add(trim);
    const slM = new THREE.MeshStandardMaterial({ color: 0x2E74D6, roughness: 0.4, emissive: 0x2E74D6, emissiveIntensity: 0 });
    const sl = box(0.5, 0.18, 1.3, slM, 0.08); sl.position.set(0, -2.05, 0.4); aR.add(sl); ex.slipper = sl; ex.slipperM = slM;
  }
  if (kind === 'santa') {
    const red = mat('#C62828'), white = mat('#F5F5F5', { roughness: 0.9 });
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 4), red); hat.rotation.y = Math.PI / 4; hat.position.set(0, 1.3, 0); hat.rotation.z = 0.25; headG.add(hat);
    const brim = box(1.4, 0.3, 1.4, white, 0.12); brim.position.y = 0.66; headG.add(brim); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), white); pom.position.set(0.35, 1.95, 0); headG.add(pom);
    const beard = box(1.3, 0.9, 0.3, white, 0.2); beard.position.set(0, -0.45, 0.62); headG.add(beard);
    const belt = box(2.05, 0.35, 1.05, mat('#151515'), 0.05); belt.position.y = 2.3; body.add(belt); const buckle = box(0.45, 0.4, 0.1, GOLD, 0.03); buckle.position.set(0, 2.3, 0.55); body.add(buckle);
    const trimF = box(0.35, 2.0, 1.04, white, 0.05); trimF.position.set(0, 3, 0.02); body.add(trimF);
    ex.belly = torso;
  }
  if (kind === 'thief') {
    const bm = mat('#111114'); const beanie = box(1.34, 0.55, 1.34, bm, 0.2); beanie.position.set(0, 0.48, 0); headG.add(beanie);
    const bag = new THREE.Group(); const sack = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), mat('#C8B48A', { roughness: 0.9 })); sack.scale.set(1, 1.15, 0.9); bag.add(sack);
    const knot = box(0.4, 0.4, 0.4, mat('#A8946A'), 0.1); knot.position.y = 1.05; bag.add(knot);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2E7D32'; g.font = '900 100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 70);
    const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: tt, transparent: true })); lab.position.set(0, 0, 0.88); bag.add(lab);
    bag.traverse((m) => { m.castShadow = true; }); bag.position.set(0, 3.4, -1.1); body.add(bag); ex.bag = bag;
  }
  const tagS = nameTag(tag, tagCol); tagS.position.y = 6.4; root.add(tagS);
  scene.add(root);
  return { root, body, lL, lR, aL, aR, headG, ex, tag: tagS, face: (k) => { faceM.map = FACES[k]; } };
}
export function pose(a, { walk = 0, ph = 0, jump = 0, armsUp = 0, akimbo = 0, wave = 0, sit = 0, sneak = 0, throwK = -1 } = {}) {
  const s = Math.sin(ph) * 0.8 * walk;
  a.lL.rotation.set(s - sit * 1.5, 0, 0); a.lR.rotation.set(-s - sit * 1.5, 0, 0);
  a.aL.rotation.set(-s - armsUp * 2.9 - sneak * 1.2, 0, -akimbo * 0.5); a.aR.rotation.set(s - armsUp * 2.9 - sneak * 1.2, 0, akimbo * 0.5);
  if (wave) { a.aR.rotation.x = -2.6; a.aR.rotation.z = 0.35 + Math.sin(wave) * 0.35; }
  if (throwK >= 0) { a.aR.rotation.x = throwK < 0.5 ? -3.0 * (throwK / 0.5) - 0.2 : -3.2 + 4.2 * ease((throwK - 0.5) / 0.5); a.aR.rotation.z = 0.15; }
  a.lL.rotation.x += jump * 0.5; a.lR.rotation.x -= jump * 0.3;
  a.body.rotation.x = sneak * 0.25;
  a.body.position.y = -sit * 1.4;
}
export function place(a, x, y, z, ry = 0) { a.root.position.set(x, y, z); a.root.rotation.y = ry; }

export function cubeBurst(n, colors, size = 0.35) {
  const g = new RoundedBoxGeometry(size, size, size, 1, size * 0.2), out = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.5, transparent: true })); m.castShadow = true; m.visible = false; scene.add(m); out.push(m); }
  return out;
}
