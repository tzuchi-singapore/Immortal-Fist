// Stages: painted xianxia backdrop + 3D stone arena floor + ambient life.
import * as THREE from 'three';
import { TEX } from './fx.js';

const STAGES = [
  { name: '青云峰 · Azure Cloud Summit', bg: 'assets/bg1.jpg', sky: 0xffc89a, ground: 0x6a4a5a, key: 0xfff0d8, rim: 0xff9a5a, fog: 0xd8a8b8, stone: ['#6f655c', '#5f574f', '#7a6f62'], seal: 0xffd27a, particles: 'petal' },
  { name: '幽冥界门 · Netherworld Gate', bg: 'assets/bg2.jpg', sky: 0x9ab8ff, ground: 0x2a2a4a, key: 0xcfe0ff, rim: 0x8a6aff, fog: 0x6a7aa8, stone: ['#4a4f62', '#40455a', '#565c70'], seal: 0x8fe3ff, particles: 'spirit' },
];
export const STAGE_LIST = STAGES;

function floorTexture(S) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = S.stone[0]; g.fillRect(0, 0, 2048, 1024);
  // flagstones in perspective-friendly rows
  let y = 0, row = 0;
  while (y < 1024) {
    const h = 90 + Math.random() * 50; let x = -(row % 2) * 80;
    while (x < 2048) {
      const w = 140 + Math.random() * 120;
      g.fillStyle = S.stone[(Math.random() * 3) | 0]; g.fillRect(x + 3, y + 3, w - 6, h - 6);
      const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, w - 6, h - 6);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.06})`; g.fillRect(x + Math.random() * w, y + Math.random() * h, 2 + Math.random() * 8, 2 + Math.random() * 8); }
      if (Math.random() < 0.25) { g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.beginPath(); let cx = x + Math.random() * w, cy = y + Math.random() * h; g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (Math.random() - 0.5) * 40; cy += (Math.random() - 0.5) * 30; g.lineTo(cx, cy); } g.stroke(); }
      x += w;
    }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, 2048, 3);
    y += h; row++;
  }
  // moss / frost
  for (let i = 0; i < 160; i++) { const r = 10 + Math.random() * 40; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, S.particles === 'spirit' ? 'rgba(200,230,255,0.25)' : 'rgba(70,110,60,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(Math.random() * 2048, Math.random() * 1024); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function fadeAlpha() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.7, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function buildStage(scene, idx) {
  const S = STAGES[idx % STAGES.length]; const root = new THREE.Group(); scene.add(root);
  scene.fog = new THREE.Fog(S.fog, 22, 70);
  scene.background = new THREE.Color(S.fog);
  // lights
  const hemi = new THREE.HemisphereLight(S.sky, S.ground, 1.0); root.add(hemi);
  const key = new THREE.DirectionalLight(S.key, 1.7); key.position.set(-4, 7, 8); root.add(key);
  const rim = new THREE.DirectionalLight(S.rim, 1.6); rim.position.set(3, 4, -6); root.add(rim);
  const amb = new THREE.AmbientLight(0xffffff, 0.1); root.add(amb);
  // backdrop
  const tex = new THREE.TextureLoader().load(S.bg); tex.colorSpace = THREE.SRGBColorSpace;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(112, 48), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false, depthWrite: false }));
  bg.position.set(0, 11.5, -55); bg.renderOrder = -10; root.add(bg);
  // mist layers
  const mists = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.smoke, color: S.fog, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    const s = 10 + Math.random() * 14; m.scale.set(s * 1.8, s * 0.6, 1); m.position.set((Math.random() - 0.5) * 60, -1.5 + Math.random() * 2.5, -12 - Math.random() * 22); m.userData.v = 0.3 + Math.random() * 0.6; root.add(m); mists.push(m);
  }
  // floor
  const ft = floorTexture(S); ft.repeat.set(5, 2);
  const floorMat = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85, metalness: 0.0, alphaMap: fadeAlpha(), transparent: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 14, 1, 1), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -1.5); floor.renderOrder = -1; root.add(floor);
  // floor edge (front cliff lip)
  const lip = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: new THREE.Color(S.stone[1]), roughness: 0.9 })); lip.position.set(0, -0.3, 4.2); root.add(lip);
  // glowing seal
  const seal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.seal, color: S.seal, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }));
  seal.rotation.x = -Math.PI / 2; seal.position.set(0, 0.015, -0.5); seal.scale.setScalar(6.5); root.add(seal);
  // pillars & lanterns
  const stoneMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(S.stone[2]), roughness: 0.9 });
  const lamps = [];
  for (const sx of [-1, 1]) for (const z of [-4.2, -7.5]) {
    const x = sx * (z < -5 ? 11 : 8.6);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 4.2, 10), stoneMat); p.position.set(x, 2.1, z); root.add(p);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 1.1), stoneMat); cap.position.set(x, 4.3, z); root.add(cap);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.5, 8), new THREE.MeshBasicMaterial({ color: idx ? 0x9adfff : 0xffb060 })); lan.position.set(x, 4.75, z); root.add(lan);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: idx ? 0x6ac8ff : 0xff9a40, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); gl.scale.setScalar(2.2); gl.position.copy(lan.position); root.add(gl); lamps.push(gl);
  }
  // ambient particles
  const N = 160, geo = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = -10 + Math.random() * 13; vel.push([(Math.random() - 0.3) * 0.6, S.particles === 'petal' ? -0.3 - Math.random() * 0.4 : 0.1 + Math.random() * 0.3, Math.random() * 6]); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: TEX.glow, color: S.particles === 'petal' ? 0xffb8d0 : 0x8affd8, size: S.particles === 'petal' ? 0.16 : 0.13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  root.add(pts);
  const dimObj = { v: 0 };
  let dimV = 0, t = 0;
  return {
    name: S.name,
    update(dt, cam) {
      t += dt;
      bg.position.x = cam.position.x * 0.85; bg.position.y = 11.5 + (cam.position.y - 1.6) * 0.5;
      for (const m of mists) { m.position.x += m.userData.v * dt; if (m.position.x > 34) m.position.x = -34; m.quaternion.copy(cam.quaternion); }
      seal.rotation.z += dt * 0.05;
      for (let i = 0; i < N; i++) {
        const v = vel[i]; v[2] += dt; pos[i * 3] += (v[0] + Math.sin(v[2]) * 0.3) * dt; pos[i * 3 + 1] += v[1] * dt;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 9; if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = 0; if (pos[i * 3] > 15) pos[i * 3] = -15;
      }
      geo.attributes.position.needsUpdate = true;
      for (const l of lamps) l.scale.setScalar(2.1 + Math.sin(t * 7 + l.position.x) * 0.15);
      dimObj.v += (dimV - dimObj.v) * Math.min(1, dt * 10); const dv = dimObj.v;
      const c = 1 - dv * 0.78; bg.material.color.setScalar(c); floorMat.color.setScalar(1 - dv * 0.7); seal.material.opacity = 0.12 + dv * 0.2;
      for (const m of mists) m.material.opacity = 0.55 * (1 - dv * 0.8);
      hemi.intensity = 1.0 - dv * 0.55; key.intensity = 1.7 - dv * 0.6; scene.fog.color.setHex(S.fog).multiplyScalar(1 - dv * 0.8); scene.background.copy(scene.fog.color);
    },
    dim(v) { dimV = v; },
    dispose() { scene.remove(root); root.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose?.(); o.material.dispose(); } }); },
  };
}
