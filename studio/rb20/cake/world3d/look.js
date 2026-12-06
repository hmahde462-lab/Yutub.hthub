// rb20 cinematic look (the 15 s shorts): key / rim / fill lighting, deeper soft shadows, glossy plastic with
// specular glints, contact shadows (GTAO), light shafts + dust, stronger bloom. Call cinema() after the set is built,
// then cinema.update(t, target) every frame (the rim light follows the camera so edges always shine).
import { THREE, scene, camera, renderer, composer, bloom } from './rbx.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { hsh } from './rbx.js';

const S = {};
export function cinema({ key = [-9, 15, 10], keyCol = 0xFFE2B8, keyInt = 260, keyTarget = [0, 2, -1], keyAngle = 0.62,
  rimCol = 0x9FC8FF, rimInt = 2.6, fill = 0.45, gloss = 0.62, env = 0.55, ao = true, bloomK = [0.42, 0.45, 0.95], exposure = 0.97 } = {}) {
  // 1. tame the flat ambient so shadows read (keep ~55%), sharpen every existing shadow map
  scene.traverse((o) => {
    if (o.isHemisphereLight || o.isAmbientLight) o.intensity *= fill;
    if (o.isDirectionalLight) { o.intensity *= 0.75; if (o.castShadow) { o.shadow.mapSize.set(4096, 4096); o.shadow.radius = 4; } }
  });
  // 2. key: a warm soft spotlight (big penumbra = soft but defined shadows)
  const k = new THREE.SpotLight(keyCol, keyInt, 0, keyAngle, 0.75, 2); k.position.set(...key); k.target.position.set(...keyTarget);
  k.castShadow = true; k.shadow.mapSize.set(4096, 4096); k.shadow.bias = -0.0002; k.shadow.normalBias = 0.02; k.shadow.radius = 5; k.shadow.camera.near = 2; k.shadow.camera.far = 80;
  scene.add(k, k.target); S.key = k;
  // 3. rim: cool backlight placed behind the subject, opposite the camera (moved in update)
  const r = new THREE.DirectionalLight(rimCol, rimInt); scene.add(r, r.target); S.rim = r;
  // 4. glossy plastic: lower roughness so highlights and env reflections show; brighter env map
  scene.environmentIntensity = env;
  S.gloss = gloss; glossAll();
  // 5. contact shadows + bloom
  bloom.strength = bloomK[0]; bloom.radius = bloomK[1]; bloom.threshold = bloomK[2];
  renderer.toneMappingExposure = exposure;
  if (ao) { const p = new GTAOPass(scene, camera, 1080, 1920); p.output = GTAOPass.OUTPUT.Default; p.blendIntensity = 0.85;
    p.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 }); p.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
    composer.insertPass(p, 1); S.ao = p; }
  return S;
}
// call again after adding meshes later (avatars made after cinema())
export function glossAll() {
  scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) {
    if (!m.isMeshStandardMaterial || m.userData.glossed) continue; m.userData.glossed = true;
    // plastic / props only: big tiled textures (plaster, wood, rugs) and very rough cloth stay matte
    if ((m.map && m.map.image && m.map.image.width !== 128) || m.roughness >= 0.85) continue;
    m.roughness = Math.max(0.14, m.roughness * S.gloss); m.envMapIntensity = 1.0;
  } });
}
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
cinema.update = (t, target = [0, 3, 0], { keyFollow = false } = {}) => {
  const T = _v.set(...target);
  // rim: from behind the subject (away from camera), up high, slightly to the side
  _d.copy(T).sub(camera.position).setY(0).normalize();
  S.rim.position.set(T.x + _d.x * 12 - _d.z * 4, T.y + 9, T.z + _d.z * 12 + _d.x * 4); S.rim.target.position.copy(T);
  if (keyFollow) S.key.target.position.copy(T);
};

// a soft light shaft (window / door / lamp): additive cone with a gradient that fades with length, plus dust
export function shaft(from, to, { r0 = 1.4, r1 = 4.2, col = 0xFFE6B0, a = 0.16, dust = 60 } = {}) {
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), len = A.distanceTo(B);
  const geo = new THREE.CylinderGeometry(r0, r1, len, 40, 1, true);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(col) }, a: { value: a } },
    vertexShader: 'varying float vy; varying vec3 vN; varying vec3 vV; void main(){ vy = uv.y; vec4 w = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix*w; }',
    fragmentShader: 'uniform vec3 col; uniform float a; varying float vy; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(col, a * edge * smoothstep(0., .9, vy)); }' });
  const m = new THREE.Mesh(geo, mat); m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(B).normalize()); m.renderOrder = 5; scene.add(m);
  const motes = [];
  const mg = new THREE.SphereGeometry(0.035, 6, 4), mm = new THREE.MeshBasicMaterial({ color: 0xFFF4D8, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < dust; i++) { const d = new THREE.Mesh(mg, mm); scene.add(d); motes.push(d); }
  m.update = (t) => { motes.forEach((d, i) => { const k = (hsh(i) + t * 0.02 * (0.5 + hsh(i + 9))) % 1, ang = hsh(i + 3) * 6.283 + t * 0.2 * (hsh(i + 5) - 0.5), rr = (r0 + (r1 - r0) * k) * Math.sqrt(hsh(i + 7)) * 0.85;
    const P = A.clone().lerp(B, k); d.position.set(P.x + Math.cos(ang) * rr, P.y + Math.sin(t * 0.7 + i) * 0.15, P.z + Math.sin(ang) * rr); }); };
  return m;
}
// a wet / polished floor: a glossy, slightly reflective plane over an existing floor
export function wetFloor(w, d, { x = 0, y = 0.02, z = 0, col = 0x222630, rough = 0.12 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0.2, transparent: true, opacity: 0.55 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.material.userData.glossed = true; scene.add(m); return m;
}
// a practical light you can see (lamp shade, candle, screen glow) with a soft halo sprite for bloom
export function practical(col, int, x, y, z, { dist = 14, shadow = false, halo = 0.8 } = {}) {
  const l = new THREE.PointLight(col, int, dist, 1.6); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; } scene.add(l);
  if (halo) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,230,180,0.5)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.setScalar(halo); sp.position.set(x, y, z); scene.add(sp); l.halo = sp; }
  return l;
}
