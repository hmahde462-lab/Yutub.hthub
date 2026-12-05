// rb20 kit: camera shot lists, extra sets (kitchen, bedroom, market, obby, rooftop, yard) and props for the
// 20 Roblox-style Hamoudi & Mama shorts. Everything is a pure function of t.
import { THREE, RoundedBoxGeometry, scene, camera, part, noiseTex, lookCam, clamp, ease, hsh, cubeBurst, GOLD } from './rbx.js';
import { canvasTex, signMesh } from './sets.js';

// ---------- cameras: a shot list with moves, cuts, gentle handheld and impact shakes ----------
// shots: [{ t: [t0, t1], p: [x,y,z], p2?: [x,y,z], l: [x,y,z], l2?: [x,y,z], fov?: 50, fov2?, roll?: 0, hand?: 0.02 }]
// shakes: [{ at, amp, dur }]
export function cams(t, shots, shakes = []) {
  let s = shots[shots.length - 1];
  for (const sh of shots) if (t >= sh.t[0] && t < sh.t[1]) { s = sh; break; }
  const k = ease(clamp((t - s.t[0]) / Math.max(0.01, s.t[1] - s.t[0])));
  const L = (a, b) => (b ? a.map((v, i) => v + (b[i] - v) * k) : a);
  const p = L(s.p, s.p2), l = L(s.l, s.l2), fov = s.fov2 ? (s.fov || 50) + (s.fov2 - (s.fov || 50)) * k : s.fov || 50;
  const hand = s.hand ?? 0.025; let sx = Math.sin(t * 1.3) * hand * 3, sy = Math.sin(t * 1.7 + 1) * hand * 2;
  for (const q of shakes) { const d = t - q.at; if (d >= 0 && d < (q.dur || 0.3)) { const a = q.amp * (1 - d / (q.dur || 0.3)); sx += Math.sin(t * 61) * a; sy += Math.cos(t * 47) * a; } }
  lookCam(p[0] + sx, p[1] + sy, p[2], l[0], l[1], l[2], s.roll || 0, fov);
}

// ---------- materials / helpers ----------
const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
export function group(x = 0, y = 0, z = 0, parent = scene) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
export function lights({ sky = 0xCFE8FF, ground = 0x5A4A3A, hemi = 1.1, sun = 2.2, sunPos = [-20, 40, 25], warm = 0xFFF1D6, shadow = 40 } = {}) {
  scene.add(new THREE.HemisphereLight(sky, ground, hemi));
  const d = new THREE.DirectionalLight(warm, sun); d.position.set(...sunPos); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 200 }); d.shadow.bias = -0.0005; d.shadow.normalBias = 0.03; scene.add(d, d.target);
  return d;
}
export function pointL(col, int, x, y, z, dist = 20, decay = 1.4) { const l = new THREE.PointLight(col, int, dist, decay); l.position.set(x, y, z); scene.add(l); return l; }

// ---------- sets ----------
// generic room box (x -10..10, z -8..6), coloured plaster, wooden floor, ceiling + window on the back wall
export function room({ wall = '#C9B08E', floor = '#7A4E2D', night = false, window: win = true, winX = -3, door = true } = {}) {
  const o = {};
  const wood = noiseTex(floor, ['#6B4226', '#8A5A34', '#5E3A20'], 500, 3); wood.repeat.set(6, 6);
  part(22, 0.5, 18, floor, { y: -0.25, z: -1, map: wood, r: 0 });
  const pl = noiseTex(wall, [wall, '#00000010'], 260, 5); pl.repeat.set(3, 1.5);
  const W = (w, h, x, y, z, rotY = false) => part(rotY ? 0.6 : w, h, rotY ? w : 0.6, wall, { x, y, z, map: pl, r: 0 });
  W(18, 10, -11, 5, -1, true); W(18, 10, 11, 5, -1, true); part(22, 0.5, 18, '#EEE8DC', { y: 10.2, z: -1, r: 0, studs: false });
  if (win) { W(22 / 2 + winX - 2.5, 10, (-11 + winX - 2.5) / 2, 5, -8.3); W(11 - winX - 2.5, 10, (11 + winX + 2.5) / 2, 5, -8.3); W(5, 3, winX, 1.5, -8.3); W(5, 2.6, winX, 8.7, -8.3);
    o.sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshBasicMaterial({ color: night ? 0x0B1430 : 0x8CC8FF, fog: false })); o.sky.position.set(0, 8, -40); scene.add(o.sky);
    for (const [x, y, w, h] of [[winX, 3.1, 5.2, 0.3], [winX, 7.4, 5.2, 0.3], [winX - 2.5, 5.25, 0.3, 4.6], [winX + 2.5, 5.25, 0.3, 4.6]]) part(w, h, 0.8, '#E8E2D4', { x, y, z: -8.1, studs: false });
    for (let i = 0; i < 10; i++) { const h = 4 + hsh(i) * 10; part(3 + hsh(i + 1) * 3, h, 3, night ? '#151B2E' : '#C7B79A', { x: -16 + i * 3.4, y: h / 2 - 4, z: -30, studs: false }); }
  } else W(22, 10, 0, 5, -8.3);
  if (door) { o.door = group(10.6, 0, 4.6); part(0.3, 7, 3.2, '#8A5A34', { y: 3.5, z: -1.6, studs: false, parent: o.door }); }
  return o;
}
export function sofa(x, z, ry = 0, col = '#8A2232') { const g = group(x, 0, z); g.rotation.y = ry; part(6, 1.4, 2.6, col, { y: 0.9, studs: false, parent: g }); part(6, 2.4, 0.8, col, { y: 2.4, z: -1.1, studs: false, parent: g }); for (const sx of [-3.2, 3.2]) part(0.8, 2.1, 2.6, col, { x: sx, y: 1.3, studs: false, parent: g }); return g; }
export function tvSet(x, y, z, ry = 0) { const g = group(x, y, z); g.rotation.y = ry; part(5.6, 3.3, 0.3, '#0B0B10', { studs: false, parent: g }); const s = canvasTex(640, 384); const m = mesh(new THREE.PlaneGeometry(5.2, 2.9), new THREE.MeshBasicMaterial({ map: s.t }), 0, 0, 0.17, g); g.screen = s; return g; }
export function kitchen() {
  const o = room({ wall: '#E6D8B8', floor: '#9A8A72' });
  // counter + stove + fridge + cabinets
  part(12, 3, 2.6, '#F0EEE8', { x: -3, y: 1.5, z: -6.8, studs: false }); part(12.2, 0.3, 2.8, '#6E6E70', { x: -3, y: 3.15, z: -6.8, studs: false });
  o.stove = part(3, 3.1, 2.7, '#D9D9DE', { x: 4.5, y: 1.55, z: -6.8, studs: false, metal: 0.4 }); part(2.8, 0.15, 2.4, '#1A1A1A', { x: 4.5, y: 3.15, z: -6.8, studs: false });
  part(3, 7, 2.6, '#F5F5F5', { x: 8.6, y: 3.5, z: -6.8, studs: false, rough: 0.3 }); for (let i = 0; i < 4; i++) part(2.6, 2.2, 1.4, '#C9A06A', { x: -7 + i * 3, y: 7.4, z: -7.6, studs: false });
  // the pot
  o.pot = group(4.5, 3.25, -6.6); mesh(new THREE.CylinderGeometry(0.95, 0.85, 1.3, 24), M('#8A8F98', { metalness: 0.7, roughness: 0.3 }), 0, 0.65, 0, o.pot); o.lid = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 24), M('#9AA0A8', { metalness: 0.7, roughness: 0.3 }), 0, 1.36, 0, o.pot);
  o.table = part(5, 0.3, 3, '#8A5A34', { x: -3, y: 2.6, z: -1, studs: false }); for (const [dx, dz] of [[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.2], [2.2, 1.2]]) part(0.3, 2.6, 0.3, '#6B4226', { x: -3 + dx, y: 1.3, z: -1 + dz, studs: false });
  return o;
}
export function bedroom({ night = false, wall = '#A8C8E0' } = {}) {
  const o = room({ wall, night, winX: 3 });
  part(5, 1.2, 8, '#6B4226', { x: -6.5, y: 0.8, z: -3.5, studs: false }); part(4.6, 0.6, 7.6, '#F5F5F5', { x: -6.5, y: 1.6, z: -3.5, studs: false }); part(5, 3, 0.5, '#6B4226', { x: -6.5, y: 2, z: -7.6, studs: false });
  o.blanket = part(4.7, 0.5, 4.6, '#1E88E5', { x: -6.5, y: 2.0, z: -1.9, studs: false }); part(2.4, 0.6, 1.4, '#FFFFFF', { x: -6.5, y: 2.1, z: -6.6, studs: false });
  part(2, 2, 2, '#8A5A34', { x: -2.6, y: 1, z: -6.8, studs: false });
  part(4, 0.3, 2, '#2B2B33', { x: 6.5, y: 2.4, z: -6.6, studs: false }); part(3, 1.8, 0.2, '#111', { x: 6.5, y: 3.6, z: -7.3, studs: false }); o.monitor = part(2.7, 1.5, 0.05, '#3A6FD6', { x: 6.5, y: 3.6, z: -7.18, studs: false, emissive: 0.8 });
  return o;
}
export function market() {
  const o = {};
  part(80, 0.5, 30, '#B9AC94', { y: -0.25, studs: false, r: 0 });
  const cols = ['#E53935', '#1E88E5', '#43A047', '#FB8C00', '#8E24AA'];
  o.stalls = [];
  for (let i = 0; i < 6; i++) { const g = group(-15 + i * 6.5, 0, -4); part(5, 2.4, 2.6, '#8A5A34', { y: 1.2, studs: false, parent: g }); for (const x of [-2.3, 2.3]) part(0.25, 5, 0.25, '#5A3A22', { x, y: 2.5, z: 1.2, studs: false, parent: g });
    const awn = part(5.6, 0.3, 3.4, cols[i % 5], { y: 5.1, z: 0.4, studs: false, parent: g }); awn.rotation.x = 0.18;
    for (let k = 0; k < 9; k++) mesh(new THREE.SphereGeometry(0.32, 12, 8), M(['#E53935', '#FDD835', '#43A047', '#FB8C00'][k % 4]), -1.8 + (k % 5) * 0.9, 2.7, -0.6 + Math.floor(k / 5) * 0.8, g);
    o.stalls.push(g); }
  for (let i = 0; i < 8; i++) { const h = 8 + hsh(i) * 6; part(7, h, 6, ['#D8C4A0', '#E3D3B5', '#C9B08E'][i % 3], { x: -24 + i * 7, y: h / 2, z: -12, studs: false }); }
  // string lights
  o.bulbs = []; for (let i = 0; i < 26; i++) { const b = mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFD27A }), -18 + i * 1.5, 6.8 - Math.sin(i * 0.6) * 0.4, -2); o.bulbs.push(b); }
  return o;
}
export function obby() {
  const o = { pts: [] };
  scene.background = new THREE.Color(0x7FC0FF); scene.fog = new THREE.Fog(0xBFE2FF, 80, 300);
  const COLS = ['#E53935', '#1E88E5', '#43A047', '#FDD835', '#8E24AA', '#FB8C00', '#00ACC1', '#EC407A'];
  part(10, 1, 10, '#5E6B7A', { y: -0.5 }); o.pts.push([0, 0, 0]);
  for (let i = 0; i < 12; i++) { const x = 9 + i * 7, y = Math.round(i * 1.2 + Math.sin(i * 1.7)), z = Math.sin(i * 1.3) * 2.5; part(4, 1, 4, COLS[i % 8], { x, y: y - 0.5, z }); o.pts.push([x, y, z]); part(1, 1, 5, '#FF1E1E', { x: x + 3.5, y: y - 2.2, z, studs: false, emissive: 1.4 }); }
  for (let i = 0; i < 20; i++) { const g = group(-60 + (i * 37) % 160, -20 - (i % 4) * 3, -70 + (i * 23) % 60); for (let k = 0; k < 4; k++) mesh(new RoundedBoxGeometry(6, 3, 5, 2, 1.2), M('#EEF4FA', { roughness: 1 }), (k - 1.5) * 3.5, (k % 2) * 0.8, 0, g); }
  return o;
}
export function rooftop(RY = 10) {
  const brick = noiseTex('#D8C4A0', ['#CBB590', '#E3D3B5', '#BFA27A'], 400, 4); brick.repeat.set(3, 2);
  part(24, RY, 18, '#D8C4A0', { x: 0, y: RY / 2, z: -2, map: brick, r: 0 });
  for (const [x, z, w, d] of [[0, 6.8, 24, 0.5], [0, -10.8, 24, 0.5], [-11.8, -2, 0.5, 18], [11.8, -2, 0.5, 18]]) part(w, 1.2, d, '#BFA27A', { x, y: RY + 0.6, z, studs: false });
  for (let i = 0; i < 22; i++) { const h = 6 + hsh(i) * 14; part(8, h, 8, ['#D8C4A0', '#E3D3B5', '#C9B08E', '#BFA27A'][i % 4], { x: -60 + (i % 11) * 12, y: h / 2, z: -30 - Math.floor(i / 11) * 14, studs: false }); }
  part(4, 3.4, 4, '#C9B08E', { x: -8, y: RY + 1.7, z: -7, map: brick, r: 0 });
}

// ---------- props ----------
export function cash(n = 12) { const g = group(); for (let i = 0; i < n; i++) { const b = mesh(new THREE.BoxGeometry(1.2, 0.06, 0.6), M(i % 3 ? '#4CAF50' : '#2E7D32'), 0, i * 0.065, 0, g); b.rotation.y = (hsh(i) - 0.5) * 0.4; } return g; }
export function bills(n = 20) { return cubeBurst(n, ['#4CAF50', '#66BB6A', '#2E7D32'], 0.5).map((m) => { m.scale.set(1.6, 0.12, 0.8); return m; }); }
export function roach() {
  const g = group(); mesh(new THREE.SphereGeometry(0.55, 16, 12), M('#5D3A1A', { roughness: 0.35 }), 0, 0, 0, g).scale.set(1, 0.45, 1.6);
  mesh(new THREE.SphereGeometry(0.28, 12, 8), M('#3E2410'), 0, 0.05, 0.85, g);
  g.legs = []; for (let i = 0; i < 6; i++) { const l = mesh(new THREE.BoxGeometry(0.9, 0.05, 0.06), M('#2A1808'), (i % 2 ? 1 : -1) * 0.55, -0.05, -0.4 + Math.floor(i / 2) * 0.4, g); g.legs.push(l); }
  for (const s of [-1, 1]) { const a = mesh(new THREE.BoxGeometry(0.03, 0.03, 1.2), M('#2A1808'), s * 0.15, 0.15, 1.4, g); a.rotation.x = -0.4; a.rotation.y = s * 0.3; }
  g.wings = []; for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(0.7, 1.4), new THREE.MeshStandardMaterial({ color: 0xC8A070, transparent: true, opacity: 0.7, side: THREE.DoubleSide }), s * 0.3, 0.3, -0.1, g); w.rotation.x = -Math.PI / 2; g.wings.push(w); }
  return g;
}
export function bigText(text, { w = 4, h = 2, bg = '#111', fg = '#FF3B3B', size = 200, font = 'monospace', border = null } = {}) {
  const c = canvasTex(1024, Math.round(1024 * h / w)); const g = c.g; g.fillStyle = bg; g.fillRect(0, 0, c.c.width, c.c.height); if (border) { g.strokeStyle = border; g.lineWidth = 24; g.strokeRect(12, 12, c.c.width - 24, c.c.height - 24); }
  g.fillStyle = fg; g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, c.c.width / 2, c.c.height / 2 + 6); c.t.needsUpdate = true;
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: c.t, transparent: true })); m.redraw = (s, col = fg) => { g.fillStyle = bg; g.fillRect(0, 0, c.c.width, c.c.height); if (border) { g.strokeStyle = border; g.lineWidth = 24; g.strokeRect(12, 12, c.c.width - 24, c.c.height - 24); } g.fillStyle = col; g.fillText(s, c.c.width / 2, c.c.height / 2 + 6); c.t.needsUpdate = true; }; return m;
}
export function thermometer() { const g = group(); mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 12), new THREE.MeshStandardMaterial({ color: 0xE8F4FF, transparent: true, opacity: 0.6 }), 0, 1.1, 0, g); g.bulb = mesh(new THREE.SphereGeometry(0.22, 12, 8), M('#E53935', { emissive: 0xE53935, emissiveIntensity: 0.5 }), 0, 0, 0, g); g.col = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), M('#E53935', { emissive: 0xE53935, emissiveIntensity: 0.6 }), 0, 0.5, 0, g); return g; }
export function heater(x, z) { const g = group(x, 0, z); part(1.8, 0.4, 1.8, '#3B3F46', { y: 0.2, studs: false, parent: g }); const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 2.6, 20), M('#5A6068'), 0, 1.7, 0, g); g.glow = mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.8, 20), new THREE.MeshStandardMaterial({ color: 0xFF7A2A, emissive: 0xFF5A1A, emissiveIntensity: 2.2 }), 0, 1.7, 0.18, g); g.light = new THREE.PointLight(0xFF7A3A, 14, 10, 1.6); g.light.position.set(0, 2, 1); g.add(g.light); return g; }
export function paper(lines, { w = 2.4, h = 3.2, color = '#222' } = {}) {
  const c = canvasTex(512, Math.round(512 * h / w)); const g = c.g; const draw = (ls) => { g.fillStyle = '#FBFAF4'; g.fillRect(0, 0, c.c.width, c.c.height); g.strokeStyle = '#C62828'; g.lineWidth = 6; g.strokeRect(10, 10, c.c.width - 20, c.c.height - 20); g.textAlign = 'center'; g.direction = 'rtl';
    ls.forEach(([s, size, col, y]) => { g.fillStyle = col || color; g.font = `900 ${size}px "Noto Naskh Arabic", sans-serif`; g.fillText(s, c.c.width / 2, y); }); c.t.needsUpdate = true; };
  draw(lines); const side = M('#FBFAF4'); const m = mesh(new THREE.BoxGeometry(w, h, 0.04), [side, side, side, side, new THREE.MeshStandardMaterial({ map: c.t, roughness: 0.9 }), side]); m.redraw = draw; return m;
}
export function phone() { const g = group(); part(0.9, 1.7, 0.12, '#15151A', { studs: false, parent: g }); const s = canvasTex(256, 480); g.screen = s; mesh(new THREE.PlaneGeometry(0.8, 1.55), new THREE.MeshBasicMaterial({ map: s.t }), 0, 0, 0.07, g); return g; }
export function fire(n = 18) { return cubeBurst(n, ['#FF6A00', '#FFB300', '#FF3D00', '#FFE082'], 0.4).map((m) => { m.material.emissive = m.material.color.clone(); m.material.emissiveIntensity = 2.4; return m; }); }
export function smoke(n = 24) { return cubeBurst(n, ['#5E5E5E', '#7A7A7A', '#9E9E9E'], 1.0); }
export function fan(x, y, z) { const g = group(x, y, z); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8), M('#BDBDBD'), 0, 0.6, 0, g); const hub = group(0, 0, 0, g); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16), M('#E0E0E0'), 0, 0, 0, hub); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(2.6, 0.06, 0.6), M('#8A5A34'), 1.5, 0, 0, group(0, 0, 0, hub)); b.parent.rotation.y = i * Math.PI / 2; } g.hub = hub; return g; }
export function roses() { const g = group(); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const st = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), M('#2E7D32'), Math.cos(a) * 0.18, 0.6, Math.sin(a) * 0.18, g); st.rotation.z = Math.cos(a) * 0.15; mesh(new THREE.SphereGeometry(0.2, 12, 8), M('#D81B60', { roughness: 0.4 }), Math.cos(a) * 0.26, 1.3, Math.sin(a) * 0.26, g); } mesh(new THREE.ConeGeometry(0.45, 0.9, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xF8BBD0, side: THREE.DoubleSide }), 0, 0.45, 0, g).rotation.x = Math.PI; return g; }
export function toyCar(scale = 1) { const g = group(); part(1.2, 0.35, 0.6, '#E53935', { y: 0.3, studs: false, parent: g }); part(0.7, 0.3, 0.55, '#E53935', { x: -0.1, y: 0.6, studs: false, parent: g }); for (const [x, z] of [[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]]) { const w = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), M('#111'), x, 0.14, z, g); w.rotation.x = Math.PI / 2; } g.scale.setScalar(scale); return g; }
export function bigCar() { const g = group(); part(5, 1.4, 2.6, '#E53935', { y: 1.1, studs: false, parent: g }); part(3, 1.2, 2.4, '#E53935', { x: -0.3, y: 2.3, studs: false, parent: g }); part(2.8, 1.0, 2.5, '#2E4A66', { x: -0.3, y: 2.3, studs: false, parent: g }); for (const [x, z] of [[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]]) { const w = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), M('#111'), x, 0.55, z, g); w.rotation.x = Math.PI / 2; } return g; }
export function ringLight() { const g = group(); const r = mesh(new THREE.TorusGeometry(1.1, 0.12, 12, 40), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xFFFFFF, emissiveIntensity: 2 }), 0, 4.6, 0, g); mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), M('#222'), 0, 2.1, 0, g); g.light = new THREE.PointLight(0xFFFFFF, 18, 10, 1.6); g.light.position.set(0, 4.6, 0.6); g.add(g.light); return g; }
export function router() { const g = group(); part(1.6, 0.35, 1.0, '#F5F5F5', { studs: false, parent: g }); for (const x of [-0.5, 0.5]) part(0.08, 0.9, 0.08, '#222', { x, y: 0.6, z: -0.4, studs: false, parent: g }); g.leds = []; for (let i = 0; i < 4; i++) g.leds.push(mesh(new THREE.BoxGeometry(0.08, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: 0x4CFF6A }), -0.45 + i * 0.3, 0.05, 0.51, g)); return g; }
export function rocket() { const g = group(); mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.0, 12), M('#E53935'), 0, 0.5, 0, g); mesh(new THREE.ConeGeometry(0.2, 0.4, 12), M('#FDD835'), 0, 1.2, 0, g); g.flame = mesh(new THREE.ConeGeometry(0.15, 0.6, 10), new THREE.MeshBasicMaterial({ color: 0xFFB300 }), 0, -0.3, 0, g); g.flame.rotation.x = Math.PI; return g; }
export function sparks(n = 60) { return cubeBurst(n, ['#FFE45A', '#FF5AC8', '#5AE0FF', '#FFFFFF', '#7CFF7C'], 0.22).map((m) => { m.material.emissive = m.material.color.clone(); m.material.emissiveIntensity = 2.5; return m; }); }
export function burst(arr, at, t, origin, { speed = 8, up = 6, g = 9, life = 1.4, spin = 6 } = {}) {
  if (origin.isVector3) origin = [origin.x, origin.y, origin.z];
  const d = t - at; arr.forEach((m, i) => { if (d < 0 || d > life) { m.visible = false; return; } m.visible = true; const a = hsh(i) * Math.PI * 2, b = (hsh(i + 7) - 0.3) * Math.PI, sp = speed * (0.4 + hsh(i + 3) * 0.6);
    m.position.set(origin[0] + Math.cos(a) * Math.cos(b) * sp * d, origin[1] + (Math.sin(b) * sp + up * hsh(i + 5)) * d - g * d * d, origin[2] + Math.sin(a) * Math.cos(b) * sp * d); m.rotation.set(d * spin * hsh(i), d * spin, 0); if (m.material.transparent !== undefined) { m.material.transparent = true; m.material.opacity = 1 - d / life; } });
}
export function calendar() { const p = paper([['1', 300, '#C62828', 380]], { w: 1.8, h: 2.2 }); return p; }
export { THREE, scene, camera, part, clamp, ease, hsh, cubeBurst, GOLD, canvasTex, signMesh, M };
