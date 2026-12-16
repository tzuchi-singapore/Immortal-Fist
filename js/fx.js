// Effects: particles, trails, slashes, rings, beams, projectiles visuals, screen effects.
import * as THREE from 'three';

// ---------- procedural textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const TEX = {};
export function initTextures() {
  TEX.glow = canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.85)'); r.addColorStop(0.45, 'rgba(255,255,255,0.25)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  TEX.spark = canvasTex(128, 32, (g) => {
    const r = g.createLinearGradient(0, 0, 128, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.7, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = r; g.beginPath(); g.moveTo(0, 16); g.quadraticCurveTo(100, 4, 128, 16); g.quadraticCurveTo(100, 28, 0, 16); g.fill();
  });
  TEX.smoke = canvasTex(128, 128, (g) => {
    for (let i = 0; i < 18; i++) {
      const x = 64 + (Math.random() - 0.5) * 50, y = 64 + (Math.random() - 0.5) * 50, rr = 18 + Math.random() * 26;
      const r = g.createRadialGradient(x, y, 0, x, y, rr); r.addColorStop(0, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    }
  });
  TEX.ink = canvasTex(256, 256, (g) => {
    g.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = Math.random() * 90, rr = 4 + Math.random() * 22 * (1 - d / 110); g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rr, 0, 6.28); g.fill(); }
    g.beginPath(); g.arc(128, 128, 58, 0, 6.28); g.fill();
  });
  TEX.ring = canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 60, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.15)'); r.addColorStop(0.82, 'rgba(255,255,255,1)'); r.addColorStop(0.9, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  TEX.crescent = canvasTex(512, 256, (g) => {
    // crescent slash: bright inner edge fading outwards
    const grd = g.createLinearGradient(0, 0, 512, 0); grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(0.25, 'rgba(255,255,255,0.6)'); grd.addColorStop(0.75, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.beginPath(); g.ellipse(256, 256, 250, 230, 0, Math.PI, 0); g.ellipse(256, 270, 236, 190, 0, 0, Math.PI, true); g.fill();
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.ellipse(256, 256, 250, 230, 0, Math.PI, 0); g.ellipse(256, 262, 244, 214, 0, 0, Math.PI, true); g.fill();
  });
  TEX.taiji = canvasTex(256, 256, (g) => {
    g.translate(128, 128); const R = 120;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(0, -R / 2, R / 7, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, R / 2, R / 7, 0, 6.28); g.fill();
    g.strokeStyle = '#ffd88a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.stroke();
  });
  TEX.seal = canvasTex(512, 512, (g) => { // bagua seal for floor/ultra
    g.translate(256, 256); g.strokeStyle = '#fff'; g.fillStyle = '#fff';
    g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 240, 0, 6.28); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 222, 0, 6.28); g.stroke();
    g.beginPath(); g.arc(0, 0, 150, 0, 6.28); g.stroke(); g.beginPath(); g.arc(0, 0, 90, 0, 6.28); g.stroke();
    const tri = ['111', '110', '101', '100', '011', '010', '001', '000'];
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); for (let k = 0; k < 3; k++) { const y = -205 + k * 16; if (tri[i][k] === '1') g.fillRect(-36, y, 72, 9); else { g.fillRect(-36, y, 30, 9); g.fillRect(6, y, 30, 9); } } g.restore(); }
    g.font = 'bold 40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = '乾兑离震巽坎艮坤'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2 + Math.PI / 8; g.fillText(ch[i], Math.cos(a) * 120, Math.sin(a) * 120); }
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.28; g.fillRect(Math.cos(a) * 231 - 2, Math.sin(a) * 231 - 2, 4, 4); }
  });
  TEX.skull = canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 60, 4, 64, 60, 60); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.beginPath(); g.moveTo(64, 6); g.bezierCurveTo(120, 8, 118, 70, 96, 84); g.quadraticCurveTo(110, 124, 64, 126); g.quadraticCurveTo(18, 124, 32, 84); g.bezierCurveTo(10, 70, 8, 8, 64, 6); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    g.beginPath(); g.ellipse(45, 58, 12, 15, 0.2, 0, 6.28); g.fill(); g.beginPath(); g.ellipse(83, 58, 12, 15, -0.2, 0, 6.28); g.fill();
    g.beginPath(); g.moveTo(64, 74); g.lineTo(58, 88); g.lineTo(70, 88); g.fill();
    for (let i = 0; i < 4; i++) g.fillRect(46 + i * 10, 100, 5, 12);
  });
  TEX.rune = canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.font = 'bold 200px "Ma Shan Zheng", "STKaiti", "KaiTi", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('魂', 128, 136); });
  TEX.crack = canvasTex(256, 256, (g) => {
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { let x = 128, y = 128, a = i / 9 * 6.28 + Math.random() * 0.5; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { a += (Math.random() - 0.5) * 0.9; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineWidth = 7 - k; g.lineTo(x, y); } g.stroke(); }
  });
}

// ---------- particle system (CPU-updated points with custom shader) ----------
const PV = `attribute float size; attribute vec4 col; attribute float rot; varying vec4 vC; varying float vR;
void main(){ vC=col; vR=rot; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*(900.0/-mv.z); gl_Position=projectionMatrix*mv; }`;
const PF = `uniform sampler2D map; varying vec4 vC; varying float vR;
void main(){ vec2 p=gl_PointCoord-0.5; float c=cos(vR),s=sin(vR); p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+0.5; vec4 t=texture2D(map,p); gl_FragColor=vec4(vC.rgb*t.rgb, t.a*vC.a); if(gl_FragColor.a<0.004) discard; }`;

class Particles {
  constructor(scene, tex, max, blending) {
    this.max = max; this.n = 0;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.size = new Float32Array(max); this.rotA = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('col', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('rot', new THREE.BufferAttribute(this.rotA, 1).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, blending });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5; scene.add(this.points);
    this.p = []; this.g = g;
  }
  add(o) { if (this.p.length >= this.max) this.p.shift(); this.p.push(o); }
  update(dt) {
    const a = this.p; let j = 0;
    for (let i = 0; i < a.length; i++) {
      const p = a[i]; p.t += dt; if (p.t >= p.life) continue;
      p.vx += (p.ax || 0) * dt; p.vy += ((p.ay ?? 0)) * dt; p.vz += (p.az || 0) * dt;
      const dr = Math.pow(p.drag ?? 1, dt * 60); p.vx *= dr; p.vy *= dr; p.vz *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += (p.vr || 0) * dt;
      a[j++] = p;
    }
    a.length = j;
    for (let i = 0; i < j; i++) {
      const p = a[i], k = p.t / p.life;
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
      const fade = p.fadeIn ? Math.min(1, k / p.fadeIn) * (1 - k) : (1 - k * k);
      this.col[i * 4] = p.c[0]; this.col[i * 4 + 1] = p.c[1]; this.col[i * 4 + 2] = p.c[2]; this.col[i * 4 + 3] = p.a * fade;
      this.size[i] = p.s * (p.grow ? (1 + k * p.grow) : (1 - k * 0.5)); this.rotA[i] = p.r;
    }
    this.g.setDrawRange(0, j);
    for (const n of ['position', 'col', 'size', 'rot']) this.g.attributes[n].needsUpdate = true;
  }
}

const tmpC = new THREE.Color();
function rgb(c, mul = 1) { tmpC.set(c); return [tmpC.r * mul, tmpC.g * mul, tmpC.b * mul]; }
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- sprite meshes (oriented quads) ----------
class Quad {
  constructor(fx, tex, color, opts = {}) {
    const m = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: opts.normal ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: opts.opacity ?? 1 });
    this.mesh = new THREE.Mesh(fx.quadGeo, m); this.mesh.renderOrder = 6; fx.scene.add(this.mesh);
    Object.assign(this, { t: 0, life: opts.life || 0.3, s0: opts.s0 ?? 1, s1: opts.s1 ?? 1.5, a0: opts.opacity ?? 1, spin: opts.spin || 0, billboard: !!opts.billboard, sx: opts.sx || 1, sy: opts.sy || 1, follow: opts.follow, ease: opts.ease || 'out', fadeAt: opts.fadeAt ?? 0.35 });
  }
  update(dt, cam) {
    this.t += dt; const k = Math.min(1, this.t / this.life);
    const e = this.ease === 'out' ? 1 - Math.pow(1 - k, 3) : k;
    const s = this.s0 + (this.s1 - this.s0) * e; this.mesh.scale.set(s * this.sx, s * this.sy, s);
    this.mesh.material.opacity = this.a0 * (k < this.fadeAt ? 1 : 1 - (k - this.fadeAt) / (1 - this.fadeAt));
    if (this.spin) this.mesh.rotateZ(this.spin * dt);
    if (this.billboard) this.mesh.quaternion.copy(cam.quaternion);
    if (this.follow) this.follow(this.mesh, k);
    return k < 1;
  }
  dispose(scene) { scene.remove(this.mesh); this.mesh.material.dispose(); }
}

// ---------- weapon trail ribbon ----------
export class Trail {
  constructor(scene, color, len = 16, width = 1) {
    this.len = len; this.a = []; this.b = []; this.active = 0; this.color = new THREE.Color(color);
    const g = new THREE.BufferGeometry(); this.posArr = new Float32Array(len * 2 * 3); this.alpha = new Float32Array(len * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.posArr, 3)); g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    const idx = []; for (let i = 0; i < len - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { c: { value: this.color }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'attribute float alpha; varying float vA; varying float vS; void main(){ vA=alpha; vS=mod(float(gl_VertexID),2.0); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 c; uniform float k; varying float vA; varying float vS; void main(){ float edge=mix(0.35,1.0,vS); vec3 col=mix(c,vec3(1.0),pow(vA,3.0)*vS*0.9); gl_FragColor=vec4(col*1.6, vA*edge*k); }'
    });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh); this.g = g;
  }
  push(pa, pb, on) {
    this.a.unshift(pa.clone()); this.b.unshift(pb.clone()); if (this.a.length > this.len) { this.a.pop(); this.b.pop(); }
    this.active = on ? 1 : Math.max(0, this.active - 0.12);
    const n = this.a.length;
    for (let i = 0; i < this.len; i++) {
      const j = Math.min(i, n - 1); const A = this.a[j], B = this.b[j];
      this.posArr.set([A.x, A.y, A.z], i * 6); this.posArr.set([B.x, B.y, B.z], i * 6 + 3);
      const al = (1 - i / (this.len - 1)) * this.active; this.alpha[i * 2] = al; this.alpha[i * 2 + 1] = al;
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.alpha.needsUpdate = true;
    this.mesh.visible = this.active > 0.01;
  }
}

// ---------- main FX manager ----------
export class FX {
  constructor(scene, camera) {
    this.scene = scene; this.camera = camera;
    this.quadGeo = new THREE.PlaneGeometry(1, 1);
    this.add = new Particles(scene, TEX.glow, 2600, THREE.AdditiveBlending);
    this.streak = new Particles(scene, TEX.spark, 900, THREE.AdditiveBlending);
    this.smokeP = new Particles(scene, TEX.smoke, 500, THREE.NormalBlending);
    this.items = []; // generic updatables {update(dt,cam)->bool, dispose()}
    // rock debris instanced
    const rg = new THREE.DodecahedronGeometry(0.06, 0);
    this.rockMat = new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 0.9, flatShading: true });
    this.rocks = new THREE.InstancedMesh(rg, this.rockMat, 240); this.rocks.count = 0; this.rocks.frustumCulled = false; scene.add(this.rocks); this.rockP = [];
    this.dummy = new THREE.Object3D();
  }
  // --- primitives ---
  burst(pos, color, n = 20, speed = 4, size = 0.25, life = 0.45, opts = {}) {
    const c = rgb(color, opts.mul ?? 1);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI, sp = speed * rnd(0.3, 1);
      const dir = opts.dir;
      let vx = Math.cos(a) * Math.cos(b) * sp, vy = Math.sin(b) * sp + (opts.up || 0), vz = Math.sin(a) * Math.cos(b) * sp * (opts.flat ? 0.3 : 1);
      if (dir) { vx = vx * 0.5 + dir.x * sp; vy = vy * 0.5 + dir.y * sp; }
      this.add.add({ x: pos.x, y: pos.y, z: pos.z, vx, vy, vz, ay: opts.g ?? -2, drag: opts.drag ?? 0.92, t: 0, life: life * rnd(0.6, 1.2), s: size * rnd(0.5, 1.3), c, a: opts.alpha ?? 1, r: 0, grow: opts.grow });
    }
  }
  sparks(pos, color, n = 14, speed = 9, dir = null, life = 0.28, size = 0.35) {
    const c = rgb(color, 1.3);
    for (let i = 0; i < n; i++) {
      let a = Math.random() * Math.PI * 2; if (dir) a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 1.6;
      const sp = speed * rnd(0.4, 1.1), vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      this.streak.add({ x: pos.x, y: pos.y, z: pos.z + 0.2, vx, vy, vz: 0, ay: -6, drag: 0.88, t: 0, life: life * rnd(0.6, 1.2), s: size * rnd(0.6, 1.2), c, a: 1, r: -a, vr: 0 });
    }
  }
  smoke(pos, color = 0xffffff, n = 6, size = 0.9, life = 0.8, spread = 0.4, alpha = 0.5, vy = 0.4) {
    const c = rgb(color);
    for (let i = 0; i < n; i++) this.smokeP.add({ x: pos.x + rnd(-spread, spread), y: pos.y + rnd(0, spread * 0.5), z: pos.z + rnd(-spread, spread) * 0.5, vx: rnd(-0.8, 0.8), vy: rnd(0, vy), vz: rnd(-0.3, 0.3), ay: 0, drag: 0.95, t: 0, life: life * rnd(0.7, 1.3), s: size * rnd(0.7, 1.3), c, a: alpha, r: rnd(0, 6), vr: rnd(-1, 1), grow: 1.2, fadeIn: 0.15 });
  }
  rocksBurst(pos, n = 14, speed = 5, color = 0x8a7458) {
    for (let i = 0; i < n; i++) this.rockP.push({ x: pos.x + rnd(-0.2, 0.2), y: pos.y, z: pos.z + rnd(-0.3, 0.3), vx: rnd(-1, 1) * speed * 0.5, vy: rnd(0.4, 1) * speed, vz: rnd(-0.5, 0.5) * speed * 0.3, rx: rnd(0, 6), ry: rnd(0, 6), s: rnd(0.6, 2.2), t: 0, life: rnd(0.8, 1.4) });
    if (this.rockP.length > 240) this.rockP.splice(0, this.rockP.length - 240);
  }
  quad(pos, tex, color, opts) { const q = new Quad(this, tex, color, opts); q.mesh.position.copy(pos); if (opts.rot) q.mesh.rotation.set(opts.rot.x || 0, opts.rot.y || 0, opts.rot.z || 0); this.items.push(q); return q; }
  glow(pos, color, s0 = 0.5, s1 = 2.5, life = 0.25, opacity = 1) { return this.quad(pos, TEX.glow, color, { s0, s1, life, opacity, billboard: true }); }
  ring(pos, color, s0 = 0.3, s1 = 3, life = 0.4, flat = false, opacity = 1) {
    return this.quad(pos, TEX.ring, color, { s0, s1, life, opacity, rot: flat ? { x: -Math.PI / 2 } : null, fadeAt: 0.1 });
  }
  slash(pos, angle, color, scale = 1.6, facing = 1, life = 0.22, thick = 1) {
    const q = this.quad(pos, TEX.crescent, color, { s0: scale * 0.75, s1: scale * 1.15, life, sx: 1.2, sy: 0.6 * thick, fadeAt: 0.25 });
    q.mesh.rotation.set(0, facing < 0 ? Math.PI : 0, angle); q.mesh.position.z += 0.25;
    // white core
    const w = this.quad(pos, TEX.crescent, 0xffffff, { s0: scale * 0.7, s1: scale * 1.05, life: life * 0.7, sx: 1.15, sy: 0.35 * thick, fadeAt: 0.1 });
    w.mesh.rotation.copy(q.mesh.rotation); w.mesh.position.z += 0.27;
    return q;
  }
  inkSplash(pos, color = 0x101018, s = 2.5) { return this.quad(pos, TEX.ink, color, { s0: s * 0.4, s1: s, life: 0.5, normal: true, opacity: 0.85, fadeAt: 0.4, billboard: true }); }
  crack(pos, color, s = 2) { const q = this.quad(new THREE.Vector3(pos.x, 0.02, pos.z), TEX.crack, color, { s0: s * 0.5, s1: s, life: 1.2, rot: { x: -Math.PI / 2 }, fadeAt: 0.5 }); return q; }
  hit(pos, color, power = 1, dir = 1) {
    this.glow(pos, 0xffffff, 0.15, 0.9 * power, 0.1, 0.9);
    this.glow(pos, color, 0.3, 1.6 * power, 0.2, 0.7);
    this.ring(pos, color, 0.2, 1.7 * power, 0.22, false, 0.75);
    this.sparks(pos, color, Math.round(12 * power), 9 * power, { x: dir, y: 0.2 });
    this.burst(pos, color, Math.round(14 * power), 3.5 * power, 0.22, 0.4);
  }
  block(pos, color = 0x8fd8ff) {
    this.glow(pos, color, 0.3, 1.5, 0.15);
    const q = this.quad(pos, TEX.ring, color, { s0: 0.4, s1: 1.2, life: 0.2 });
    q.mesh.rotation.y = Math.PI / 2 * 0.9;
    this.sparks(pos, 0xffffff, 6, 6);
  }
  // custom updatable object
  item(o) { this.items.push(o); return o; }
  update(dt) {
    this.add.update(dt); this.streak.update(dt); this.smokeP.update(dt);
    const cam = this.camera; let j = 0;
    for (const it of this.items) { if (it.update(dt, cam)) this.items[j++] = it; else it.dispose(this.scene); }
    this.items.length = j;
    // rocks
    let n = 0; const d = this.dummy;
    this.rockP = this.rockP.filter(r => (r.t += dt) < r.life);
    for (const r of this.rockP) {
      r.vy -= 16 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; if (r.y < 0.03) { r.y = 0.03; r.vy *= -0.3; r.vx *= 0.6; }
      r.rx += dt * 8; r.ry += dt * 6; d.position.set(r.x, r.y, r.z); d.rotation.set(r.rx, r.ry, 0); const sc = r.s * Math.min(1, (r.life - r.t) * 3); d.scale.setScalar(sc); d.updateMatrix(); this.rocks.setMatrixAt(n++, d.matrix);
    }
    this.rocks.count = n; this.rocks.instanceMatrix.needsUpdate = true;
  }
  clear() { for (const it of this.items) it.dispose(this.scene); this.items.length = 0; this.add.p.length = 0; this.streak.p.length = 0; this.smokeP.p.length = 0; this.rockP.length = 0; }
}

// Generic mesh effect (custom update closure)
export function meshFx(fx, mesh, life, fn) {
  fx.scene.add(mesh); let t = 0;
  return fx.item({ update(dt, cam) { t += dt; const k = Math.min(1, t / life); fn(mesh, k, dt, cam, t); return k < 1; }, dispose(s) { s.remove(mesh); mesh.traverse(o => { if (o.material) o.material.dispose?.(); }); } });
}
export { rgb, rnd };
