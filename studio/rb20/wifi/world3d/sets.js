// Shared sets for the Roblox-style shorts: an Iraqi living room / bedroom (blocky), Baghdad street + rooftops.
import { THREE, scene, part, noiseTex, hsh } from './rbx.js';

export function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), t }; }
export function signMesh(lines, w, h, { bg = '#F2E6C9', fg = '#C62828', border = '#C62828', sub = '#222' } = {}) {
  const { c, g, t } = canvasTex(1024, Math.round(1024 * h / w));
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = border; g.lineWidth = 28; g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  lines.forEach((ln, i) => { g.fillStyle = i ? sub : fg; g.font = `900 ${i ? 80 : 112}px "Noto Naskh Arabic", "Noto Sans Arabic", sans-serif`; g.fillText(ln, c.width / 2, c.height * (lines.length === 1 ? 0.5 : i ? 0.74 : 0.38)); });
  const side = new THREE.MeshStandardMaterial({ color: 0x5A3A22 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [side, side, side, side, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), side]); m.castShadow = true; scene.add(m); return m;
}

// ---------- the living room: x -10..10, z -8..6, height 10. Back wall at z=-8.3 ----------
export function livingRoom({ night = true, tvWall = 'right' } = {}) {
  const o = {};
  const wood = noiseTex('#7A4E2D', ['#6B4226', '#8A5A34', '#5E3A20'], 500, 3); wood.repeat.set(6, 6);
  part(22, 0.5, 18, '#7A4E2D', { y: -0.25, z: -1, map: wood, r: 0 });
  const plaster = noiseTex('#C9B08E', ['#BEA584', '#D4BC9A'], 300, 5); plaster.repeat.set(3, 1.5);
  const wall = (w, h, x, y, z, d = 0.6, dz = false) => part(dz ? d : w, h, dz ? w : d, '#C9B08E', { x, y, z, map: plaster, r: 0 });
  wall(18, 10, -11, 5, -1, 0.6, true); wall(18, 10, 11, 5, -1, 0.6, true);
  part(22, 0.5, 18, '#B8A080', { y: 10.2, z: -1, map: plaster, r: 0 });
  // back wall with a window (x -6..-1) and the air cooler hole (x 3..6)
  wall(5, 10, -8.5, 5, -8.3); wall(4, 10, 1, 5, -8.3); wall(5, 10, 8.5, 5, -8.3);
  wall(5, 3, -3.5, 1.5, -8.3); wall(5, 2.6, -3.5, 8.7, -8.3);
  wall(3, 4.4, 4.5, 2.2, -8.3); wall(3, 3.4, 4.5, 8.3, -8.3);
  // sky outside
  o.sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshBasicMaterial({ color: night ? 0x0B1430 : 0x8CC8FF, fog: false })); o.sky.position.set(0, 8, -40); scene.add(o.sky);
  if (night) { const moon = new THREE.Mesh(new THREE.SphereGeometry(2, 24, 12), new THREE.MeshBasicMaterial({ color: 0xFFF6D8, fog: false })); moon.position.set(-6, 10, -38); scene.add(moon); for (let i = 0; i < 50; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); s.position.set(-30 + hsh(i) * 60, hsh(i + 3) * 25, -39); scene.add(s); } }
  for (let i = 0; i < 14; i++) { const h = 4 + hsh(i) * 10; part(3 + hsh(i + 1) * 3, h, 3, night ? '#151B2E' : '#C7B79A', { x: -20 + i * 3.4, y: h / 2 - 4, z: -30, studs: false }); }
  for (const [x, y, w, h] of [[-3.5, 3.1, 5.2, 0.3], [-3.5, 7.4, 5.2, 0.3], [-6, 5.25, 0.3, 4.6], [-1, 5.25, 0.3, 4.6], [-3.5, 5.25, 0.2, 4.2]]) part(w, h, 0.8, '#E8E2D4', { x, y, z: -8.1, studs: false });
  for (const x of [-6.8, -0.2]) part(1.1, 6, 0.4, '#7A1F2B', { x, y: 5.6, z: -7.7, studs: false });
  // the air cooler (مبردة): a box sticking into the room with a grille
  { const { c, g, t } = canvasTex(256, 256); g.fillStyle = '#D9D4C7'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9E978A'; for (let i = 0; i < 14; i++) g.fillRect(20, 20 + i * 16, 216, 8);
    const sideM = new THREE.MeshStandardMaterial({ color: 0xD9D4C7, roughness: 0.6 }); o.cooler = new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 2.2), [sideM, sideM, sideM, sideM, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), sideM]); o.cooler.position.set(4.5, 5.7, -7.6); o.cooler.castShadow = true; scene.add(o.cooler); }
  // sofa on the left wall facing +x, TV on the right wall facing -x
  o.sofa = new THREE.Group(); scene.add(o.sofa);
  part(3, 1.4, 7, '#8A2232', { x: -8.6, y: 0.9, z: -1, studs: false, parent: o.sofa }); part(0.9, 2.6, 7, '#9E2A3B', { x: -9.9, y: 2.4, z: -1, studs: false, parent: o.sofa });
  for (const z of [-4.8, 2.8]) part(3, 2.2, 0.9, '#A12A3C', { x: -8.6, y: 1.3, z, studs: false, parent: o.sofa });
  part(2.2, 1.6, 6, '#6B4226', { x: 9.6, y: 0.8, z: -1, studs: false });
  o.tvFrame = part(0.3, 3.4, 5.8, '#0B0B10', { x: 10.2, y: 3.6, z: -1, studs: false });
  o.screen = canvasTex(640, 384);
  o.tv = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.0), new THREE.MeshBasicMaterial({ map: o.screen.t })); o.tv.position.set(10.0, 3.6, -1); o.tv.rotation.y = -Math.PI / 2; scene.add(o.tv);
  o.tvLight = new THREE.PointLight(0x7FA8FF, 14, 16, 1.4); o.tvLight.position.set(7.5, 3.8, -1); scene.add(o.tvLight);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 7), new THREE.MeshStandardMaterial({ color: 0x8E2333, roughness: 0.9 })); rug.position.set(0, 0.04, -1); rug.receiveShadow = true; scene.add(rug);
  part(1.6, 0.3, 1.6, '#C9A24A', { x: 0, y: 9.6, z: -1, studs: false, metal: 0.4 }); const bulb = part(0.7, 0.5, 0.7, '#FFF2C8', { x: 0, y: 9.2, z: -1, studs: false, emissive: 2 }); o.bulb = bulb;
  o.lamp = new THREE.PointLight(0xFFD6A0, 30, 30, 1.3); o.lamp.position.set(0, 8.5, -1); o.lamp.castShadow = true; o.lamp.shadow.mapSize.set(1024, 1024); scene.add(o.lamp);
  // wall clock + photo + coffee table
  part(1.6, 1.6, 0.2, '#FBF6EA', { x: 8, y: 7.4, z: -8.0, studs: false }); part(2.6, 1.8, 0.2, '#C9A24A', { x: -9, y: 6.8, z: -8.0, studs: false, metal: 0.4 });
  o.table = part(3.4, 1.0, 2.2, '#6B4226', { x: -4.4, y: 0.5, z: -1, studs: false });
  o.hemi = new THREE.HemisphereLight(night ? 0x6A80C0 : 0xFFF1D8, 0x2A2018, night ? 0.9 : 1.4); scene.add(o.hemi);
  o.moon = new THREE.DirectionalLight(night ? 0xA9C4FF : 0xFFF1D6, night ? 0.9 : 2.2); o.moon.position.set(-10, 14, -30); o.moon.castShadow = true; o.moon.shadow.mapSize.set(2048, 2048); Object.assign(o.moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); o.moon.shadow.bias = -0.0005; o.moon.shadow.normalBias = 0.03; scene.add(o.moon);
  // the door on the right wall (front part)
  part(0.65, 7, 3.4, '#5A3A22', { x: 10.85, y: 3.5, z: 4, studs: false });
  return o;
}

// ---------- Baghdad street: houses on both sides, a road along x ----------
export function street({ len = 120 } = {}) {
  const o = {};
  part(len, 0.5, 10, '#3A3A40', { x: len / 2 - 10, y: -0.25, z: 0, studs: false, r: 0 });
  for (let i = 0; i < len / 6; i++) part(2.5, 0.06, 0.4, '#F2F2F2', { x: -8 + i * 6, y: 0.03, z: 0, studs: false, r: 0 });
  part(len, 0.6, 4, '#BDB3A0', { x: len / 2 - 10, y: 0.3, z: -7, studs: false, r: 0 }); part(len, 0.6, 4, '#BDB3A0', { x: len / 2 - 10, y: 0.3, z: 7, studs: false, r: 0 });
  const cols = ['#D8C4A0', '#C9B08E', '#E3D3B5', '#BFA27A', '#D6B98F'];
  for (let i = 0; i < len / 9; i++) { const h = 8 + (i % 3) * 3, x = -6 + i * 9; part(8, h, 6, cols[i % 5], { x, y: h / 2, z: -12, studs: false }); for (const wx of [-2, 2]) part(1.6, 2, 0.3, '#2E4A66', { x: x + wx, y: h * 0.6, z: -8.9, studs: false }); part(1.8, 3.2, 0.3, '#6B4226', { x: x - 0.5, y: 1.6, z: -8.9, studs: false }); }
  for (let i = 0; i < 6; i++) { const x = 4 + i * 18; part(0.5, 9, 0.5, '#555', { x, y: 4.5, z: -5.4, studs: false }); }
  // power cables
  for (let i = 0; i < 5; i++) { const x = 4 + i * 18; const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 18, 6), new THREE.MeshStandardMaterial({ color: 0x111111 })); cab.rotation.z = Math.PI / 2; cab.position.set(x + 9, 8.6, -5.4); scene.add(cab); }
  return o;
}
export function car(x, z, col = '#E53935', rot = 0) {
  const g = new THREE.Group(); part(5, 1.4, 2.6, col, { y: 1.1, studs: false, parent: g }); part(3, 1.2, 2.4, col, { x: -0.3, y: 2.3, studs: false, parent: g }); part(2.8, 1.0, 2.5, '#2E4A66', { x: -0.3, y: 2.3, studs: false, parent: g });
  for (const [wx, wz] of [[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0x111 })); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.55, wz); g.add(w); }
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); return g;
}
export function tuktuk(x, z) {
  const g = new THREE.Group(); part(3.2, 2.6, 2.2, '#F2C23B', { y: 1.8, studs: false, parent: g }); part(3.4, 0.25, 2.4, '#1A1A1A', { y: 3.2, studs: false, parent: g }); part(1.4, 1.6, 2.0, '#2E4A66', { x: 1.0, y: 2.2, studs: false, parent: g });
  for (const [wx, wz] of [[-1.1, 1.1], [-1.1, -1.1], [1.4, 0]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 14), new THREE.MeshStandardMaterial({ color: 0x111 })); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.45, wz); g.add(w); }
  g.position.set(x, 0, z); scene.add(g); return g;
}
