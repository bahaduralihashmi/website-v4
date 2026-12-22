// Draws a tyre in 3D from its real size (width / sidewall / rim) with an original tread pattern.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const S = 720;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(S, S * 0.75); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const fract = (x) => x - Math.floor(x);

// Groove depth (0..1). u = position around the tyre in pattern repeats, v = -1..1 across the tread.
function groove(type, seed, u, v) {
  const a = Math.abs(v), k = seed % 4;
  const line = (d, w) => (Math.abs(d) < w ? 1 : 0);
  if (type === 'SUV & 4x4' && k < 2) {
    const zig = 0.07 * (fract(u) < 0.5 ? 1 : -1);
    const main = line(a - 0.3 - zig, 0.045) || line(a - 0.68 + zig, 0.05);
    const cut = a > 0.68 ? line(fract(u * 1 + 0.2 * Math.sign(v)) - 0.5, 0.13) : a > 0.3 ? line(fract(u + a * 0.9) - 0.5, 0.09) : line(fract(u * 1 + v) - 0.5, 0.07);
    return main || cut ? 1 : 0;
  }
  if (type === 'Performance') {
    const main = line(v + 0.55, 0.06) || line(v + 0.12, 0.075) || line(v - 0.34, 0.065);
    const cut = v > 0.42 ? line(fract(u + v * (0.5 + 0.2 * k)) - 0.5, 0.06) : v < -0.62 ? line(fract(u - v * 0.7) - 0.5, 0.07) : v > -0.06 && v < 0.28 ? 0.7 * line(fract(u + v * 1.6) - 0.5, 0.04) * (v > 0.1 ? 1 : 0) : 0;
    return Math.max(main, cut);
  }
  if (type === 'Van & pickup') {
    const z = 0.03 * Math.asin(Math.sin(u * Math.PI * 2));
    return line(a - 0.22 - z, 0.045) || line(a - 0.64 + z, 0.045) || (a > 0.8 ? line(fract(u) - 0.5, 0.08) : 0);
  }
  const c1 = 0.2 + 0.03 * k, c2 = 0.62 + 0.02 * k;
  const main = line(a - c1, 0.05) || line(a - c2, 0.05);
  const slope = [0.5, -0.6, 0.9, 0.25][k];
  const cut = a > c2 ? line(fract(u + slope * a) - 0.5, 0.06) : a > c1 ? 0.7 * line(fract(u + slope * v * 1.4 + 0.25) - 0.5, 0.045) : k % 2 ? 0.45 * line(fract(u * 2 + v) - 0.5, 0.05) : 0;
  return Math.max(main, cut);
}

function sidewallTexture(text, rimR, outR) {
  const n = 2048, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.fillStyle = '#29292b'; g.fillRect(0, 0, n, n); g.translate(n / 2, n / 2);
  const px = n / 2 / outR, h = (outR - rimR) * px, mid = rimR * px + h * 0.5;
  g.strokeStyle = '#3d3d40'; g.lineWidth = 3; for (const f of [0.14, 0.2, 0.8, 0.86]) { g.beginPath(); g.arc(0, 0, rimR * px + h * f, 0, 7); g.stroke(); }
  g.fillStyle = '#e2e2e4'; const fs = Math.min(h * 0.38, 88); g.font = `800 ${fs}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const start of [-Math.PI / 2, Math.PI / 2]) {
    const total = g.measureText(text).width / mid * 1.12; let ang = start - total / 2;
    for (const ch of text) { const w = g.measureText(ch).width / mid * 1.12; ang += w / 2; g.save(); g.rotate(ang + Math.PI / 2); g.translate(0, -mid); g.fillText(ch, 0, 0); g.restore(); ang += w / 2; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function surface(profile, segs, opts) { // profile: [radius, axial][]; revolve about Z
  const n = profile.length, pos = [], uv = [], col = [], idx = [], maxR = opts.outR;
  for (let i = 0; i <= segs; i++) {
    const th = i / segs * Math.PI * 2;
    for (let j = 0; j < n; j++) {
      let [r, z] = profile[j]; let shade = 1;
      if (opts.depth) { const d = opts.depth(i / segs, j / (n - 1) * 2 - 1); r -= d * opts.deep; shade = 1 - 0.8 * d; }
      pos.push(r * Math.cos(th), r * Math.sin(th), z); uv.push(0.5 + r / maxR * Math.cos(th) / 2, 0.5 + r / maxR * Math.sin(th) / 2); col.push(shade, shade, shade);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

window.draw = ({brand, model, size, type}) => {
  const m = size.match(/^(\d+)(?:\/(\d+))?R(\d+)/), W = +m[1] / 100, H = W * (+(m[2] || 82)) / 100, R = +m[3] * 0.127, O = R + H;
  const seed = hash(brand + model);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#ececee'); scene.environment = env; scene.environmentIntensity = 0.85;
  const wheel = new THREE.Group();
  const tw = W * 0.43, crown = (v) => O - 0.035 * W * v * v - (Math.abs(v) > 0.86 ? (Math.abs(v) - 0.86) * 0.5 * W * 0.6 : 0);
  const reps = Math.round(2 * Math.PI * O / (type === 'SUV & 4x4' ? 0.52 : type === 'Van & pickup' ? 0.42 : 0.36));
  const N = 150, tread = []; for (let j = 0; j <= N; j++) { const v = j / N * 2 - 1; tread.push([crown(v), v * tw]); }
  const rubber = new THREE.MeshStandardMaterial({color: '#262628', roughness: 0.82, vertexColors: true, side: THREE.DoubleSide});
  wheel.add(new THREE.Mesh(surface(tread, reps * 36, {outR: O, deep: 0.085, depth: (u, v) => (Math.abs(v) > 0.985 ? 0 : groove(type, seed, u * reps, v))}), rubber));
  const e = crown(1), side = (s) => { const p = []; for (let k = 0; k <= 40; k++) { const t = k / 40; const r = R * 0.985 + (e - R * 0.985) * t; const z = W * (0.4 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.02) ** 0.9) + 0.03 * t); p.push([r, s * Math.min(z, W * 0.5)]); } p[40] = [e, s * tw]; return p; };
  const swMat = new THREE.MeshStandardMaterial({map: sidewallTexture(size.replace('R', ' R'), R, e), roughness: 0.68, side: THREE.DoubleSide});
  wheel.add(new THREE.Mesh(surface(side(1), 256, {outR: e}), swMat));
  wheel.add(new THREE.Mesh(surface(side(-1), 256, {outR: e}), new THREE.MeshStandardMaterial({color: '#1b1b1c', roughness: 0.7, side: THREE.DoubleSide})));
  // rim
  const metal = new THREE.MeshStandardMaterial({color: '#e3e5e8', metalness: 0.9, roughness: 0.27, side: THREE.DoubleSide});
  const dark = new THREE.MeshStandardMaterial({color: '#3a3b3e', metalness: 0.7, roughness: 0.5, side: THREE.DoubleSide});
  const z0 = W * 0.4;
  wheel.add(new THREE.Mesh(surface([[R * 1.015, z0 + 0.02], [R * 0.99, z0 + 0.07], [R * 0.955, z0 + 0.05], [R * 0.93, z0 - 0.06], [R * 0.92, z0 - 0.3]], 160, {outR: O}), metal));
  wheel.add(new THREE.Mesh(surface([[R * 0.92, z0 - 0.3], [R * 0.86, 0], [R * 0.92, -W * 0.42]], 160, {outR: O}), dark));
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.6, R * 0.6, 0.08, 64), new THREE.MeshStandardMaterial({color: '#77797d', metalness: 0.9, roughness: 0.45})); disc.rotation.x = Math.PI / 2; disc.position.z = -W * 0.1; wheel.add(disc);
  const back = new THREE.Mesh(new THREE.CircleGeometry(R * 0.9, 64), new THREE.MeshStandardMaterial({color: '#161617', roughness: 0.9, side: THREE.DoubleSide})); back.position.z = -W * 0.3; wheel.add(back);
  const style = type === 'SUV & 4x4' ? [6, 0.17, 0.2] : type === 'Performance' ? [10, 0.07, 0.1] : type === 'Van & pickup' ? [8, 0.17, 0.12] : [[5, 0.2, 0.2], [7, 0.12, 0.15], [9, 0.09, 0.1], [5, 0.13, 0.24]][seed % 4];
  for (let i = 0; i < style[0]; i++) {
    const sh = new THREE.Shape(), a = R * 0.13, b = R * 0.95, w1 = R * style[1] * 0.75, w2 = R * style[2] * 0.75; sh.moveTo(a, -w1); sh.lineTo(b, -w2); sh.lineTo(b, w2); sh.lineTo(a, w1); sh.closePath();
    const sp = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.13, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3}), metal); sp.rotation.z = i / style[0] * Math.PI * 2 + Math.PI / 2; sp.position.z = z0 - 0.24; sp.castShadow = true; wheel.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.24, 0.2, 48), metal); hub.rotation.x = Math.PI / 2; hub.position.z = z0 - 0.12; wheel.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.11, R * 0.11, 0.05, 40), new THREE.MeshStandardMaterial({color: '#d71920', roughness: 0.35, metalness: 0.2})); cap.rotation.x = Math.PI / 2; cap.position.z = z0; wheel.add(cap);
  for (let i = 0; i < 5; i++) { const nut = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.022, R * 0.022, 0.03, 12), dark); nut.rotation.x = Math.PI / 2; const t = i / 5 * Math.PI * 2 + 0.3; nut.position.set(Math.cos(t) * R * 0.155, Math.sin(t) * R * 0.155, z0 - 0.01); wheel.add(nut); }
  wheel.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  wheel.rotation.y = -0.72; wheel.scale.setScalar(3.2 / O); scene.add(wheel); // fitted to the frame, proportions kept
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity: 0.16})); floor.rotation.x = -Math.PI / 2; floor.position.y = -3.2; floor.receiveShadow = true; scene.add(floor);
  const sun = new THREE.DirectionalLight('#fff', 2.6); sun.position.set(5, 9, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, far: 40}); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 6; scene.add(sun);
  const rake = new THREE.DirectionalLight('#fff', 2.4); rake.position.set(9, 3, -1); scene.add(rake);
  const cam = new THREE.PerspectiveCamera(24, 4 / 3, 0.1, 100); cam.position.set(1.2, 1.6, 18.5); cam.lookAt(0, -0.05, 0);
  renderer.render(scene, cam); const url = renderer.domElement.toDataURL('image/webp', 0.86);
  scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); return url;
};
