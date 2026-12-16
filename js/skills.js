// Character skill visuals, projectiles, super flash and ultra cinematics.
import * as THREE from 'three';
import { meshFx, rgb } from './fx.js';

export function installSkills(Game, E) {
  const { fx, scene, camera, TEX, sfx, V, rnd, BASE, O, GLTF } = E;
  const P = Game.prototype;
  P.sfx = (n) => sfx(n);

  // ================= shared visual builders =================
  const glowSprite = (tex, color, s, add = true, opacity = 1) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity }));
    m.scale.setScalar(s); m.renderOrder = 6; return m;
  };
  const iceMat = (op = 0.9) => new THREE.MeshPhongMaterial({ color: 0xbfefff, emissive: 0x2a7fd0, emissiveIntensity: 0.7, specular: 0xffffff, shininess: 120, transparent: true, opacity: op, flatShading: true });
  const rockTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#6e5a44'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const v = 60 + Math.random() * 80 | 0; x.fillStyle = `rgba(${v + 30},${v + 10},${v - 10},0.35)`; x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 10, 2 + Math.random() * 10); }
    x.strokeStyle = 'rgba(255,140,40,0.9)'; x.lineWidth = 2; for (let i = 0; i < 7; i++) { x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 50; py += Math.random() * 40; x.lineTo(px, py); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const rockEm = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.drawImage(rockTex.image, 0, 0); const d = x.getImageData(0, 0, 256, 256); for (let i = 0; i < d.data.length; i += 4) { const hot = d.data[i] > 200 && d.data[i + 2] < 120; d.data[i] = hot ? 255 : 0; d.data[i + 1] = hot ? 120 : 0; d.data[i + 2] = 0; } x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })();
  const rockMat = () => new THREE.MeshStandardMaterial({ map: rockTex, emissiveMap: rockEm, emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.95, flatShading: true });
  const jitter = (geo, a) => { const p = geo.attributes.position; const seen = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); let o = seen.get(k); if (!o) { o = [(Math.random() - 0.5) * a, (Math.random() - 0.5) * a, (Math.random() - 0.5) * a]; seen.set(k, o); } p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]); } geo.computeVertexNormals(); return geo; };
  const crystal = (h, r) => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(r, h, r); return g; };
  const swordGeo = (() => { const g = new THREE.Group(); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 0.015), new THREE.MeshBasicMaterial({ color: 0xffffff })); blade.position.y = 0.6; g.add(blade); return g; })();
  const phantomSword = (col) => {
    const g = new THREE.Group();
    const bl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1.3, 4), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })); bl.position.y = 0.65; bl.scale.z = 0.3; g.add(bl);
    const gd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), bl.material); g.add(gd);
    const gl = glowSprite(TEX.glow, col, 0.9, true, 0.6); gl.position.y = 0.5; g.add(gl);
    return g;
  };

  const windTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    for (let i = 0; i < 70; i++) { const y = Math.random() * 256, w = 40 + Math.random() * 160, a = 0.2 + Math.random() * 0.8; const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.save(); x.translate(Math.random() * 256, y); x.rotate(-0.25); x.fillRect(-w / 2, -1.5, w, 2 + Math.random() * 3); x.restore(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  P.tornado = function (F, dx = 0, scale = 1, life = 0.7, rise = false, col = 0x9affd8) {
    const grp = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.CylinderGeometry(0.55 + i * 0.18, 0.18 + i * 0.08, 2.2, 24, 1, true);
      const tex = windTex.clone(); tex.needsUpdate = true; tex.repeat.set(2, 1);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: i === 1 ? 0xffffff : col, transparent: true, opacity: 0.75 - i * 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.y = 1.1; m.userData.sp = 9 + i * 4; grp.add(m);
    }
    const x0 = F.x + F.dir * dx; grp.position.set(x0, 0, 0.1); grp.scale.setScalar(scale);
    meshFx(fx, grp, life, (g, k, dt) => {
      g.position.x = (dx ? x0 : F.x); if (rise) g.position.y = F.y * 0.8;
      g.children.forEach(m => { m.rotation.y += m.userData.sp * dt; m.material.map.offset.y -= dt * 1.6; m.material.opacity = (0.75) * (k < 0.15 ? k / 0.15 : 1 - Math.max(0, k - 0.6) / 0.4); });
      g.scale.set(scale * (0.7 + k * 0.5), scale * (0.6 + Math.min(1, k * 4) * 0.5), scale * (0.7 + k * 0.5));
    });
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28; fx.streak.add({ x: x0 + Math.cos(a) * 0.6 * scale, y: Math.random() * 2 * scale, z: 0.2 + Math.sin(a) * 0.4, vx: -Math.sin(a) * 6, vy: 3, vz: 0, ay: 0, drag: 0.9, t: 0, life: 0.4, s: 0.35, c: [0.6, 1, 0.85], a: 0.9, r: -1.2, vr: 0 }); }
    fx.smoke(V(x0, 0.1, 0), 0xd8fff0, 5, 0.9, 0.6, 0.4, 0.35, 0.5);
  };


  // ---------- monk visuals ----------
  const palmTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const draw = (blur, col) => { x.save(); x.shadowColor = col; x.shadowBlur = blur; x.fillStyle = col; x.translate(128, 140);
      x.beginPath(); x.ellipse(0, 30, 62, 70, 0, 0, Math.PI * 2); x.fill();
      const fing = [[-48, -40, 16, 58, -0.25], [-18, -62, 17, 70, -0.06], [14, -64, 17, 72, 0.05], [44, -48, 15, 60, 0.2], [-74, 22, 15, 50, -0.9]];
      for (const [fx_, fy, w, h, r] of fing) { x.save(); x.translate(fx_, fy); x.rotate(r); x.beginPath(); x.ellipse(0, 0, w, h / 1.3, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
      x.restore(); };
    draw(30, 'rgba(255,200,90,0.9)'); draw(0, 'rgba(255,240,200,1)');
    x.globalCompositeOperation = 'destination-out'; x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(128, 175, 30, 0.3, 2.8); x.stroke();
    const t = new THREE.CanvasTexture(c); return t; })();
  const mantraTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256);
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 244, 0, 6.29); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 170, 0, 6.29); x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 52px "Ma Shan Zheng","STKaiti","KaiTi",serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const ch = '唵嘛呢叭咪吽唵嘛呢叭咪吽'; for (let i = 0; i < ch.length; i++) { const a = i / ch.length * Math.PI * 2; x.save(); x.rotate(a); x.fillText(ch[i], 0, -207); x.restore(); }
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.28; x.fillRect(Math.cos(a) * 158 - 3, Math.sin(a) * 158 - 3, 6, 6); }
    return new THREE.CanvasTexture(c); })();
  P.palmPrint = function (F, dx, y, s = 1, flat = false) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: palmTex, color: 0xffd25a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(F.x + dx, y, 0.35); if (flat) m.rotation.x = -Math.PI / 2; else { m.rotation.y = F.dir > 0 ? -Math.PI / 2 * 0.0 : 0; m.rotation.z = -F.dir * Math.PI / 2; }
    meshFx(fx, m, 0.35, (mm, k) => { mm.scale.setScalar(s * (0.6 + k * 0.7)); mm.material.opacity = 1 - k; });
    fx.burst(V(F.x + dx, y, 0.35), 0xffd25a, 6 + s * 6 | 0, 2.5 * s, 0.2, 0.4, { g: 0 });
  };
  let bellProto = null;
  const getBell = () => {
    if (bellProto) return bellProto;
    const g = GLTF && GLTF.prop_bell; if (!g) return null;
    const src = g.scene.clone(true); const box = new THREE.Box3().setFromObject(src); const sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    src.position.set(-c.x, -box.min.y, -c.z); const holder = new THREE.Group(); holder.add(src); holder.scale.setScalar(2.1 / sz.y);
    let map = null; src.traverse(o => { if (o.isMesh && o.material.map) map = o.material.map; });
    bellProto = { holder, map, geoMeshes: [] }; src.traverse(o => { if (o.isMesh) bellProto.geoMeshes.push(o); });
    return bellProto;
  };
  P.goldenBell = function (F, s = 1, life = 0.6, burst = false) {
    const B = getBell(); const grp = new THREE.Group();
    let mats = [];
    if (B) {
      const h = B.holder.clone(true);
      const ms = []; h.traverse(o => { if (o.isMesh) ms.push(o); }); ms.forEach(o => { {
        const solid = new THREE.MeshStandardMaterial({ map: B.map, color: 0xffd98a, emissive: 0xffa020, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.35, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
        o.material = solid; mats.push([solid, 0.6]);
        const shell = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: 0xffc94a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
        shell.scale.setScalar(1.03); o.add(shell); mats.push([shell.material, 0.35]); } });
      grp.add(h);
    } else {
      const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.15 + Math.pow(t, 1.6) * 0.75, 1.9 - t * 1.9)); }
      const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshBasicMaterial({ color: 0xffc94a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); grp.add(bell); mats.push([bell.material, 0.45]);
    }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.04, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.05; grp.add(rim); mats.push([rim.material, 1]);
    let drop = 0;
    meshFx(fx, grp, life, (g, k, dt) => {
      const appear = Math.min(1, k * 5); drop = (1 - appear) * 1.2;
      g.position.set(F.x, (F.y || 0) + drop, 0.05); g.rotation.y += dt * 1.2;
      const sc = s * (burst && k > 0.55 ? 1 + (k - 0.55) * 1.6 : 1); g.scale.setScalar(sc);
      const fade = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; for (const [m, o] of mats) m.opacity = o * fade * appear;
    });
    fx.glow(V(F.x, 1.0, 0.3), 0xffd25a, 0.5, 3 * s, 0.4, 0.6);
    setTimeout(() => { fx.ring(V(F.x, 0.05, 0), 0xffd25a, 0.3, 3.2 * s, 0.4, true); sfx('bell'); }, life * 200);
  };
  P.mantraRing = function (F, s = 1, ultra = false) {
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mantraTex, color: 0xffd25a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const x0 = F.x, dir = F.dir;
    meshFx(fx, ring, ultra ? 0.8 : 0.9, (m, k, dt) => { m.position.set(x0 + dir * (0.4 + k * 2.6), 1.0, 0.3); m.rotation.y = dir * 0.45; m.rotation.z += dt * 3; m.scale.setScalar(s * (0.8 + k * 1.4)); m.material.opacity = k < 0.7 ? 1 : (1 - k) / 0.3; });
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mantraTex, color: 0xffb03a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); flat.rotation.x = -Math.PI / 2; flat.position.set(x0, 0.03, 0);
    meshFx(fx, flat, 0.9, (m, k, dt) => { m.rotation.z -= dt * 1.5; m.scale.setScalar(2.6 * s * Math.min(1, k * 5)); m.material.opacity = 0.9 * (1 - k); });
    if (!ultra) this.spawnProj(F, 'zone', { x: x0 + dir * 1.4, y: 1.0, w: 1.0, h: 1.0, vx: 2.8, dmg: 30, stun: 26, life: 44, activeFrom: 4, activeTo: 40, col: 0xffd25a, fx: 'bluntBig', push: 0.35, hits: 3, multi: 9, kdLast: true });
  };
  P.thousandHands = function (F) {
    for (let i = 0; i < 26; i++) setTimeout(() => { const o = this.opp(F); const y = rnd(0.3, 2.0); this.palmPrint({ x: o.x, dir: F.dir }, rnd(-0.5, 0.3) * F.dir, y, rnd(0.5, 0.9)); }, 140 + i * 30);
    this.goldenBell(F, 0.8, 0.8);
  };


  // ---------- demon (blood) visuals ----------
  const bloodMat = (op = 0.95) => new THREE.MeshBasicMaterial({ map: TEX.crescent, color: 0xff1a2a, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const gore = (p, n = 10, sp = 4) => { fx.burst(p, 0xff1a2a, n, sp, 0.25, 0.55, { g: -6 }); fx.smoke(p, 0x3a0008, Math.max(2, n / 4 | 0), 0.8, 0.6, 0.3, 0.6, 0.3); };
  P.bloodSpikes = function (x, n = 5, h = 1.2) {
    for (let i = 0; i < n; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.08 + Math.random() * 0.06, h * rnd(0.6, 1.2), 6), new THREE.MeshStandardMaterial({ color: 0x8a0010, emissive: 0xff1020, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.2 }));
      c.position.set(x + rnd(-0.45, 0.45), 0, rnd(-0.3, 0.35)); c.rotation.z = rnd(-0.45, 0.45); const hh = c.geometry.parameters.height;
      meshFx(fx, c, 0.9, (m, k) => { m.position.y = k < 0.12 ? -hh / 2 + (k / 0.12) * hh : k > 0.7 ? hh / 2 - (k - 0.7) / 0.3 * hh : hh / 2; });
    }
    gore(V(x, 0.4, 0.3), 14, 5); fx.ring(V(x, 0.04, 0.1), 0xff1a2a, 0.3, 2.2, 0.4, true);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x5a0008, transparent: true, opacity: 0.8, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.02, 0);
    meshFx(fx, pool, 1.2, (m, k) => { m.scale.setScalar(0.9 * Math.min(1, k * 6)); m.material.opacity = 0.8 * (1 - k); });
  };
  P.bloodMoon = function (x, life = 1.6) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.position.set(x, 7, -22); const gl = glowSprite(TEX.glow, 0xff1020, 22, true, 0); gl.position.copy(m.position);
    const grp = new THREE.Group(); grp.add(m); grp.add(gl);
    meshFx(fx, grp, life, (g, k) => { const a = k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1; m.material.opacity = 0.6 * a; gl.material.opacity = 0.55 * a; m.scale.setScalar(4.2); });
  };
  P.bloodX = function (x, y, s = 1) {
    for (const a of [0.8, -0.8]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bloodMat()); q.position.set(x, y, 0.4); q.rotation.z = a; meshFx(fx, q, 0.45, (m, k) => { m.scale.set(2.6 * s * Math.min(1, k * 8), 0.5 * s, 1); m.material.opacity = 0.95 * (1 - k); }); }
    gore(V(x, y, 0.4), 18, 5);
  };


  // ---------- demon emperor visuals ----------
  P.clawMarks = function (x, y, dir, s = 1, col = 0xd0204a) {
    for (let i = -1; i <= 1; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.spark, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      q.position.set(x + i * 0.12 * s, y + i * 0.05, 0.42); q.rotation.z = -0.9 * dir + i * 0.06;
      meshFx(fx, q, 0.4, (m, k) => { m.scale.set(1.6 * s * Math.min(1, k * 7), 0.14 * s, 1); m.material.opacity = 1 - k; }); }
    fx.burst(V(x, y, 0.4), 0xff3060, 10, 3.5, 0.2, 0.4, { g: 0 }); fx.burst(V(x, y, 0.4), 0x6a1a8a, 6, 2.5, 0.25, 0.5, { g: 0 });
  };
  P.demonBeam = function (F, len = 6, life = 0.6) {
    const y = F.y + 1.0, x0 = F.tip().x;
    const grp = new THREE.Group();
    const tex = windTex.clone(); tex.needsUpdate = true; tex.repeat.set(4, 1);
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 24, 1, true), new THREE.MeshBasicMaterial({ map: tex, color: 0xd0103a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd0a0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    const dark = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1, 24, 1, true), new THREE.MeshBasicMaterial({ map: tex, color: 0x7a1aa0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    for (const m of [dark, outer, core]) { m.rotation.z = Math.PI / 2; grp.add(m); }
    const muzzle = glowSprite(TEX.glow, 0xff3050, 2.4, true, 0.9); grp.add(muzzle);
    meshFx(fx, grp, life, (g, k, dt) => {
      const L = len * Math.min(1, k * 6), w = (k < 0.75 ? 1 : (1 - k) / 0.25) * (1 + Math.sin(k * 60) * 0.06);
      for (const m of [dark, outer, core]) { m.scale.set(w, L, w); m.position.set(F.dir * L / 2, 0, 0); }
      outer.rotation.x += dt * 12; tex.offset.y -= dt * 4; muzzle.position.set(0, 0, 0.1);
      g.position.set(x0, y, 0.3);
      if (Math.random() < 0.6) fx.streak.add({ x: x0 + F.dir * Math.random() * L, y: y + rnd(-0.4, 0.4), z: 0.35, vx: F.dir * 10, vy: 0, vz: 0, ay: 0, drag: 0.9, t: 0, life: 0.2, s: 0.5, c: [1, 0.3, 0.4], a: 0.9, r: F.dir > 0 ? 0 : Math.PI, vr: 0 });
    });
    fx.ring(V(x0, y, 0.35), 0xff3050, 0.3, 2.5, 0.3); this.shake(0.12);
    this.spawnProj(F, 'zone', { x: x0 + F.dir * len / 2, y, w: len / 2, h: 0.45, dmg: 30, stun: 24, life: life * 60, activeFrom: 3, activeTo: life * 50, col: 0xff3050, fx: 'bluntBig', push: 0.3, hits: 3, multi: 8, kdLast: true });
  };
  const hellTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d');
    // jagged rift shape
    const pts = []; const N = 26; for (let i = 0; i <= N; i++) { const t = i / N; const w = Math.sin(t * Math.PI) * 150 + 10; pts.push([256 + w * (0.55 + Math.random() * 0.45), t * 1024]); }
    const pts2 = []; for (let i = N; i >= 0; i--) { const t = i / N; const w = Math.sin(t * Math.PI) * 150 + 10; pts2.push([256 - w * (0.55 + Math.random() * 0.45), t * 1024]); }
    const path = () => { x.beginPath(); [...pts, ...pts2].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
    x.save(); path(); x.clip();
    const gr = x.createRadialGradient(256, 600, 20, 256, 600, 520); gr.addColorStop(0, '#ffcf6a'); gr.addColorStop(0.25, '#ff5a1a'); gr.addColorStop(0.6, '#8a0a10'); gr.addColorStop(1, '#1a0006'); x.fillStyle = gr; x.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 90; i++) { const fx_ = Math.random() * 512, fy = 1024 - Math.random() * 500, h = 60 + Math.random() * 220; const g2 = x.createLinearGradient(0, fy, 0, fy - h); g2.addColorStop(0, 'rgba(255,200,80,0.55)'); g2.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g2; x.beginPath(); x.moveTo(fx_ - 14, fy); x.quadraticCurveTo(fx_ + 20, fy - h * 0.5, fx_, fy - h); x.quadraticCurveTo(fx_ - 10, fy - h * 0.4, fx_ + 14, fy); x.fill(); }
    const dk = x.createLinearGradient(0, 0, 0, 1024); dk.addColorStop(0, 'rgba(20,0,4,0.75)'); dk.addColorStop(0.45, 'rgba(60,0,8,0.15)'); dk.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = dk; x.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 7; i++) { const ex = 150 + Math.random() * 210, ey = 120 + Math.random() * 380; x.fillStyle = '#ffeb8a'; x.shadowColor = '#ff2000'; x.shadowBlur = 14; for (const d of [-9, 9]) { x.beginPath(); x.moveTo(ex + d - 7, ey); x.quadraticCurveTo(ex + d, ey - 4 + (d > 0 ? 2 : -2), ex + d + 7, ey); x.quadraticCurveTo(ex + d, ey + 3, ex + d - 7, ey); x.fill(); } x.shadowBlur = 0; }
    x.restore();
    x.strokeStyle = '#ffe0a0'; x.lineWidth = 6; x.shadowColor = '#ff3000'; x.shadowBlur = 30; path(); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  P.hellRift = function (x, life = 2.4) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), new THREE.MeshBasicMaterial({ map: hellTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    m.position.set(x, 7.5, -12); m.renderOrder = -5;
    const gl = glowSprite(TEX.glow, 0xff4010, 30, true, 0); gl.position.set(x, 7.5, -12.5);
    const grp = new THREE.Group(); grp.add(gl); grp.add(m);
    meshFx(fx, grp, life, (g, k) => { const open = k < 0.25 ? Math.pow(k / 0.25, 0.5) : k > 0.85 ? (1 - k) / 0.15 : 1; m.scale.set(9 * open + 0.05, 7.5, 1); m.material.opacity = Math.min(1, open * 1.5); gl.material.opacity = 0.7 * open;
      if (Math.random() < 0.5) fx.add.add({ x: x + rnd(-3, 3) * open, y: rnd(1, 14), z: -11.5, vx: 0, vy: rnd(1, 3), vz: 0, ay: 0, t: 0, life: 1.2, s: 0.6, c: [1, 0.45, 0.15], a: 1, r: 0 }); });
  };


  // ---------- flying Chinese dragon (body follows the head's path like a real serpent) ----------
  const NP = 48;
  let dragonGeo = null, dragonMap = null;
  const getDragon = () => {
    if (dragonGeo) return true; const g = GLTF && GLTF.prop_dragon; if (!g) return false;
    g.scene.traverse(o => { if (o.isMesh && !dragonGeo) { dragonGeo = o.geometry; dragonMap = o.material.map; } });
    return !!dragonGeo;
  };
  P.flyDragon = function (o) {
    if (!getDragon()) return null;
    const sc = o.scale || 3, life = o.life || 1.6, tint = new THREE.Color(o.color ?? 0xffffff), glowCol = new THREE.Color(o.glow ?? 0x7fe0ff);
    const pts = Array.from({ length: NP }, () => new THREE.Vector3()), tans = Array.from({ length: NP }, () => new THREE.Vector3(1, 0, 0)), nors = Array.from({ length: NP }, () => new THREE.Vector3(0, 1, 0));
    const uni = { pathP: { value: pts }, pathT: { value: tans }, pathN: { value: nors }, dScale: { value: sc }, dAlpha: { value: 0 }, dGlow: { value: glowCol } };
    const mat = new THREE.MeshStandardMaterial({ map: dragonMap, color: tint, emissive: glowCol, emissiveIntensity: 0.1, roughness: 0.45, metalness: 0.3, transparent: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        uniform vec3 pathP[${NP}]; uniform vec3 pathT[${NP}]; uniform vec3 pathN[${NP}]; uniform float dScale;
        varying float vRim;`)
        .replace('#include <beginnormal_vertex>', `
        float ds = clamp((0.498 - position.x) / 0.996, 0.0, 1.0) * ${NP - 1}.0;
        int di0 = int(floor(ds)); int di1 = min(di0 + 1, ${NP - 1}); float df = ds - float(di0);
        vec3 dP = mix(pathP[di0], pathP[di1], df); vec3 dT = normalize(mix(pathT[di0], pathT[di1], df)); vec3 dN = normalize(mix(pathN[di0], pathN[di1], df));
        dN = normalize(dN - dT * dot(dN, dT)); vec3 dB = cross(dT, dN);
        vec3 objectNormal = normalize(dT * normal.x + dN * normal.y + dB * normal.z);`)
        .replace('#include <begin_vertex>', `vec3 transformed = dP + (dN * (position.y - 0.075) + dB * position.z) * dScale;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float dAlpha; uniform vec3 dGlow;')
        .replace('#include <opaque_fragment>', `float rimD = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.0); outgoingLight += dGlow * rimD * 0.9;
          #include <opaque_fragment>
          gl_FragColor.a *= dAlpha;`);
    };
    const mesh = new THREE.Mesh(dragonGeo, mat); mesh.frustumCulled = false; mesh.renderOrder = 7;
    const bodyLen = 0.996 * sc, path = o.path, up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), prev = new THREE.Vector3();
    const sample = (t) => {
      // walk back along the path in time, placing NP points at equal arc length behind the head
      path(t, pts[0]); prev.copy(pts[0]); let acc = 0, k = 1, tt = t; const step = bodyLen / (NP - 1);
      for (let it = 0; it < 4000 && k < NP; it++) {
        tt -= 1 / 300; path(tt, tmp); const d = tmp.distanceTo(prev);
        if (acc + d >= step) { const f = (step - acc) / Math.max(1e-6, d); pts[k].lerpVectors(prev, tmp, f); prev.copy(pts[k]); acc = 0; k++; tt += 1 / 300 * (1 - f); }
        else { acc += d; prev.copy(tmp); }
      }
      for (; k < NP; k++) pts[k].copy(pts[k - 1]);
      for (let i = 0; i < NP; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(NP - 1, i + 1)]; tans[i].subVectors(a, b); if (tans[i].lengthSq() < 1e-8) tans[i].set(1, 0, 0); tans[i].normalize();
        nors[i].copy(up).addScaledVector(tans[i], -up.dot(tans[i])); if (nors[i].lengthSq() < 1e-4) nors[i].set(0, 0, 1); nors[i].normalize();
      }
    };
    let t = 0;
    return meshFx(fx, mesh, life, (m, k, dt) => {
      t += dt; sample(t); uni.dAlpha.value = k < 0.08 ? k / 0.08 : k > 0.85 ? (1 - k) / 0.15 : 1;
      if (Math.random() < 0.7) { const i = (Math.random() * NP) | 0; fx.add.add({ x: pts[i].x, y: pts[i].y, z: pts[i].z, vx: rnd(-0.5, 0.5), vy: rnd(-0.2, 0.6), vz: 0, ay: 0, t: 0, life: 0.5, s: 0.25 * sc / 3, c: [glowCol.r, glowCol.g, glowCol.b], a: 0.9, r: 0 }); }
      if (o.onUpdate) o.onUpdate(pts[0], k, t);
    });
  };


  // ---------- lightning ----------
  const boltPts = (a, b, rough, depth = 5) => {
    let pts = [a.clone(), b.clone()];
    for (let d = 0; d < depth; d++) { const np = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; const m = p.clone().lerp(q, 0.5); const len = p.distanceTo(q); const dir = q.clone().sub(p).normalize(); const perp = new THREE.Vector3(-dir.y, dir.x, 0); m.addScaledVector(perp, (Math.random() - 0.5) * len * rough); m.z += (Math.random() - 0.5) * len * rough * 0.3; np.push(m, q); } pts = np; rough *= 0.92; }
    return pts;
  };
  const ribbon = (pts, w, col, op) => {
    const n = pts.length, pos = new Float32Array(n * 2 * 3), idx = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)]; const d = q.clone().sub(r).normalize(); const perp = new THREE.Vector3(-d.y, d.x, 0).multiplyScalar(w * (0.6 + 0.4 * Math.sin(i / n * Math.PI)));
      pos.set([p.x + perp.x, p.y + perp.y, p.z], i * 6); pos.set([p.x - perp.x, p.y - perp.y, p.z], i * 6 + 3); if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 8; m.frustumCulled = false; return m;
  };
  P.bolt = function (a, b, o = {}) {
    const col = o.color ?? 0xb98cff, w = o.width ?? 0.07, life = o.life ?? 0.22, grp = new THREE.Group();
    const build = () => { while (grp.children.length) { const c = grp.children.pop(); c.geometry.dispose(); c.material.dispose(); }
      const pts = boltPts(a, b, o.rough ?? 0.35, o.depth ?? 5); grp.add(ribbon(pts, w * 3.2, col, 0.45)); grp.add(ribbon(pts, w, 0xffffff, 1));
      const nb = o.branches ?? 2; for (let k = 0; k < nb; k++) { const i = 2 + (Math.random() * (pts.length - 4)) | 0; const p0 = pts[i]; const dir = b.clone().sub(a).normalize(); const end = p0.clone().addScaledVector(dir, a.distanceTo(b) * rnd(0.15, 0.3)).add(V(rnd(-0.6, 0.6), rnd(-0.4, 0.4), 0)); const bp = boltPts(p0, end, 0.5, 3); grp.add(ribbon(bp, w * 1.6, col, 0.35)); grp.add(ribbon(bp, w * 0.45, 0xffffff, 0.8)); } };
    build(); let acc = 0;
    meshFx(fx, grp, life, (g, k, dt) => { acc += dt; if (acc > 0.045) { acc = 0; build(); } g.children.forEach(c => c.material.opacity *= (k > 0.6 ? 0.85 : 1)); });
    fx.glow(b, col, 0.3, o.impact ?? 1.8, 0.2, 0.9); fx.sparks(b, 0xe8dcff, 8, 7, null, 0.25, 0.3);
    if (o.light !== false) this.flashLight(b, col, o.lightI ?? 6);
    return grp;
  };
  P.skyBolt = function (x, o = {}) { const top = V(x + rnd(-0.6, 0.6), 9, -0.5), bot = V(x, o.y ?? 0.02, 0.2); this.bolt(top, bot, Object.assign({ width: 0.1, life: 0.3, branches: 3, rough: 0.28, depth: 6, impact: 2.8 }, o)); fx.ring(V(x, 0.05, 0), o.color ?? 0xb98cff, 0.3, 2.6, 0.35, true); fx.crack(V(x, 0, 0), 0xc8a0ff, 1.6); sfx('thunder'); };
  let lightPool = [];
  P.flashLight = function (pos, col, I = 6) {
    let L = lightPool.find(l => !l.userData.busy); if (!L) { if (lightPool.length >= 3) return; L = new THREE.PointLight(col, 0, 8, 2); scene.add(L); lightPool.push(L); }
    L.userData.busy = true; L.color.set(col); L.position.copy(pos).add(V(0, 0.3, 1)); let t = 0;
    fx.item({ update(dt) { t += dt; L.intensity = I * Math.max(0, 1 - t / 0.25) * (0.6 + Math.random() * 0.4); if (t > 0.25) { L.intensity = 0; L.userData.busy = false; return false; } return true; }, dispose() { } });
  };
  P.stormClouds = function (x, life = 2.5) {
    for (let i = 0; i < 14; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke, color: 0x2a2040, transparent: true, opacity: 0, depthWrite: false }));
      const sx = x + rnd(-5, 5), sy = rnd(5.5, 7.5), sz = rnd(-3, -1); m.position.set(sx, sy, sz); const s = rnd(3, 5.5); m.scale.set(s * 1.6, s, 1);
      meshFx(fx, m, life, (mm, k, dt) => { mm.material.opacity = 0.85 * (k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1); mm.position.x += dt * 0.3; }); }
  };

  // ================= projectiles =================
  P.makeProj = function (F, kind, o) {
    const g = this, dir = F.dir;
    const base = { owner: F, dirX: dir, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, w: 0.35, h: 0.35, dmg: o.dmg, stun: o.stun, hitsLeft: 1, life: 200, t: 0, cool: 0, delay: o.delay || 0, clash: true, col: F.def.trail, chip: o.chip, low: o.low, launch: o.launch, kdLast: o.kdLast, objs: [] };
    const add = (obj) => { scene.add(obj); base.objs.push(obj); return obj; };
    base.dispose = () => { for (const ob of base.objs) { scene.remove(ob); ob.traverse?.(c => { c.material?.dispose?.(); }); } };
    switch (kind) {
      case 'taiji': {
        const disc = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.taiji, transparent: true, depthWrite: false })));
        disc.scale.setScalar(0.85);
        const gl = add(glowSprite(TEX.glow, 0xdfe6ff, 2.0, true, 0.8));
        const ring = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.ring, color: 0xffe0a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
        Object.assign(base, { w: 0.4, h: 0.4, fx: 'slashBig', col: 0xffffff, life: 140 });
        base.render = (p) => {
          const s = Math.min(1, p.t / 6);
          disc.position.set(p.x, p.y, 0.3); disc.rotation.z -= 0.35 * p.dirX; disc.scale.setScalar(0.85 * s);
          gl.position.copy(disc.position); ring.position.copy(disc.position); ring.scale.setScalar(1.3 + Math.sin(p.t * 0.5) * 0.15); ring.rotation.z += 0.1;
          fx.add.add({ x: p.x - p.dirX * 0.2, y: p.y + rnd(-0.3, 0.3), z: 0.3, vx: -p.dirX * 1.5, vy: rnd(-0.4, 0.4), vz: 0, ay: 0, drag: 0.9, t: 0, life: 0.35, s: 0.25, c: Math.random() < 0.5 ? [1, 1, 1] : [0.25, 0.25, 0.45], a: 0.9, r: 0 });
        };
        base.onHit = (p) => { fx.hit(V(p.x, p.y, 0.3), 0xffffff, 1.4); g.taijiSeal(V(p.x, 0.04, 0), 1.2, 0.4); };
        break;
      }
      case 'shard': {
        const m = add(new THREE.Mesh(crystal(0.09, 0.09), iceMat(0.95))); m.scale.set(4, 1, 1);
        const gl = add(glowSprite(TEX.glow, 0x8fe3ff, 0.9, true, 0.8));
        Object.assign(base, { w: 0.25, h: 0.2, fx: 'pierce', col: 0x8fe3ff, life: 90 });
        base.render = (p) => { m.position.set(p.x, p.y, 0.3); m.rotation.z = Math.atan2(p.vy, p.vx * p.dirX); m.rotation.x += 0.3; gl.position.copy(m.position);
          if (p.t % 2 === 0) fx.add.add({ x: p.x, y: p.y, z: 0.3, vx: 0, vy: 0, vz: 0, ay: 0, t: 0, life: 0.3, s: 0.18, c: [0.6, 0.9, 1], a: 0.8, r: 0 }); };
        base.onEnd = (p) => { fx.burst(V(p.x, p.y, 0.3), 0xbfefff, 8, 2.5, 0.15, 0.4); };
        break;
      }
      case 'quake': {
        Object.assign(base, { w: 0.4, h: 0.5, y: 0.3, fx: 'bluntBig', col: 0xffb04a, life: 70, low: true });
        base.render = (p) => {
          if (p.t % 3 === 0) {
            const sp = new THREE.Mesh(jitter(new THREE.ConeGeometry(0.16 + Math.random() * 0.1, 0.5 + Math.random() * 0.5, 6, 2), 0.05), rockMat());
            sp.position.set(p.x + rnd(-0.1, 0.1), -0.4, rnd(-0.2, 0.25)); sp.rotation.z = rnd(-0.3, 0.3);
            meshFx(fx, sp, 0.6, (mm, k) => { mm.position.y = k < 0.25 ? -0.4 + k / 0.25 * 0.6 : k > 0.7 ? 0.2 - (k - 0.7) / 0.3 * 0.7 : 0.2; });
            fx.smoke(V(p.x, 0.1, 0.1), 0xc8a47a, 1, 0.8, 0.6, 0.2, 0.5, 0.6); fx.rocksBurst(V(p.x, 0.05, 0.1), 2, 3);
            fx.glow(V(p.x, 0.1, 0.2), 0xff8a2a, 0.3, 1.2, 0.2, 0.7);
          }
        };
        base.onHit = (p) => { fx.rocksBurst(V(p.x, 0.3, 0.2), 10, 6); };
        base.clash = true;
        break;
      }
      case 'skull': {
        const sk = add(glowSprite(TEX.skull, 0xd6a8ff, 0.9, true, 1));
        const gl = add(glowSprite(TEX.glow, 0x9a4bff, 1.8, true, 0.7));
        Object.assign(base, { w: 0.35, h: 0.35, fx: 'bluntBig', col: 0xb86bff, life: 180 });
        base.step = (p) => { const D = g.opp(p.owner); const ty = D.y + 1.0; p.vy += (ty - p.y) * 0.1; p.vy *= 0.9; };
        base.render = (p) => {
          const s = Math.min(1, p.t / 8) * (0.9 + Math.sin(p.t * 0.4) * 0.08); sk.position.set(p.x, p.y, 0.3); sk.scale.setScalar(s); gl.position.copy(sk.position); sk.material.rotation = Math.sin(p.t * 0.2) * 0.2;
          if (p.dirX < 0) sk.scale.x = -s;
          fx.add.add({ x: p.x - p.dirX * 0.15 + rnd(-0.1, 0.1), y: p.y + rnd(-0.15, 0.2), z: 0.3, vx: -p.dirX * rnd(0.5, 1.5), vy: rnd(0.5, 1.5), vz: 0, ay: 0, drag: 0.94, t: 0, life: 0.5, s: rnd(0.2, 0.4), c: Math.random() < 0.6 ? [0.6, 0.3, 1] : [0.3, 1, 0.8], a: 0.9, r: 0 });
        };
        base.onHit = (p) => { fx.burst(V(p.x, p.y, 0.3), 0xb86bff, 24, 4, 0.3, 0.7, { g: 1 }); fx.glow(V(p.x, p.y, 0.3), 0x5affc8, 0.4, 3, 0.3); };
        break;
      }
      case 'rainSpear': {
        const grp = add(new THREE.Group());
        const sp = new THREE.Mesh(crystal(0.5, 0.07), iceMat(0.95)); grp.add(sp);
        const gl = glowSprite(TEX.glow, 0x8fe3ff, 1.2, true, 0.7); grp.add(gl);
        Object.assign(base, { w: 0.35, h: 0.5, fx: 'pierce', col: 0x8fe3ff, life: 60, clash: false, type: 'super', push: 0.3, launch: 0, multi: 999 });
        base.render = (p) => { grp.position.set(p.x, p.y, 0.25); sp.rotation.y += 0.2;
          if (p.y <= 0.2 && !p.landed) { p.landed = true; p.vy = 0; p.hitsLeft = 0; fx.burst(V(p.x, 0.1, 0.3), 0xbfefff, 10, 3, 0.18, 0.45); fx.ring(V(p.x, 0.04, 0.1), 0x8fe3ff, 0.2, 1.3, 0.3, true); g.iceSpike(p.owner, p.x, 0, 0.6, 'v'); sfx('ice'); }
          if (p.landed) { grp.visible = false; } };
        break;
      }
      case 'thunderOrb': {
        const core = add(glowSprite(TEX.glow, 0xe0d0ff, 0.9, true, 1)), halo = add(glowSprite(TEX.glow, 0x9a6aff, 2.2, true, 0.7));
        Object.assign(base, { w: 0.4, h: 0.4, fx: 'bluntBig', col: 0xb98cff, life: 120, multi: 10 });
        base.hitsLeft = 2;
        base.render = (p) => { core.position.set(p.x, p.y, 0.3); halo.position.copy(core.position); const s = Math.min(1, p.t / 5); core.scale.setScalar(0.9 * s * (0.85 + Math.random() * 0.3)); halo.scale.setScalar(2.2 * s);
          if (p.t % 3 === 0) { const a = Math.random() * 6.28; g.bolt(V(p.x, p.y, 0.3), V(p.x + Math.cos(a) * 0.6, p.y + Math.sin(a) * 0.6, 0.3), { width: 0.03, life: 0.08, branches: 0, depth: 3, light: false, impact: 0.4 }); } };
        base.onHit = (p) => { g.bolt(V(p.x, p.y + 1.5, 0.3), V(p.x, p.y, 0.3), { width: 0.05, life: 0.15, light: false }); sfx('zap'); };
        break;
      }
      case 'palm': {
        const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: palmTex, color: 0xffd25a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
        const gl = add(glowSprite(TEX.glow, 0xffb03a, 1.6, true, 0.6));
        Object.assign(base, { w: 0.42, h: 0.42, fx: 'bluntBig', col: 0xffd25a, life: 130 });
        base.render = (p) => { const s = Math.min(1, p.t / 5) * (0.95 + Math.sin(p.t * 0.5) * 0.05); m.position.set(p.x, p.y, 0.3); m.rotation.z = -p.dirX * Math.PI / 2; m.scale.setScalar(0.95 * s); gl.position.copy(m.position);
          if (p.t % 2 === 0) fx.add.add({ x: p.x - p.dirX * 0.25, y: p.y + rnd(-0.25, 0.25), z: 0.3, vx: -p.dirX * 1.5, vy: rnd(-0.3, 0.3), vz: 0, ay: 0, drag: 0.9, t: 0, life: 0.35, s: 0.25, c: [1, 0.85, 0.4], a: 0.9, r: 0 }); };
        base.onHit = (p) => { fx.ring(V(p.x, p.y, 0.3), 0xffd25a, 0.3, 2.2, 0.3); };
        break;
      }
      case 'bloodwave': {
        const grp = add(new THREE.Group());
        for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bloodMat(0.9 - i * 0.2)); q.rotation.z = -Math.PI / 2; q.position.x = -i * 0.18; q.scale.set(1.9 - i * 0.3, 0.8, 1); grp.add(q); }
        const core = glowSprite(TEX.glow, 0xff1a2a, 1.8, true, 0.55); core.position.y = 0.2; grp.add(core);
        Object.assign(base, { w: 0.4, h: 0.85, y: 0.85, fx: 'slashBig', col: 0xff1a2a, life: 110, low: false, chip: 10 });
        base.render = (p) => { const s = Math.min(1, p.t / 6); grp.position.set(p.x, 0.85, 0.25); grp.scale.set(p.dirX * s, s * (1 + Math.sin(p.t * 0.4) * 0.06), 1);
          if (p.t % 2 === 0) { fx.burst(V(p.x - p.dirX * 0.2, rnd(0.05, 0.5), 0.3), 0xff1a2a, 2, 2, 0.2, 0.4, { g: -4 }); fx.smoke(V(p.x - p.dirX * 0.4, 0.1, 0.1), 0x3a0008, 1, 0.7, 0.5, 0.2, 0.55, 0.2); } };
        base.onHit = (p) => gore(V(p.x, 0.9, 0.3), 16, 4);
        break;
      }
      case 'windX': {
        const mk = (rot) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.crescent, color: 0x9affd8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); q.scale.set(1.5, 0.75, 1); q.rotation.z = rot; return q; };
        const grp = add(new THREE.Group()); grp.add(mk(0.7)); grp.add(mk(-0.7)); const core = glowSprite(TEX.glow, 0x7affc8, 1.4, true, 0.7); grp.add(core);
        Object.assign(base, { w: 0.45, h: 0.55, fx: 'slashBig', col: 0x7affc8, life: 120 });
        base.render = (p) => { grp.position.set(p.x, p.y, 0.3); grp.scale.set(p.dirX * Math.min(1, p.t / 5), Math.min(1, p.t / 5), 1); grp.children[0].rotation.z = 0.7 + Math.sin(p.t * 0.6) * 0.1; grp.children[1].rotation.z = -0.7 - Math.sin(p.t * 0.6) * 0.1;
          if (p.t % 2 === 0) fx.streak.add({ x: p.x - p.dirX * 0.3, y: p.y + rnd(-0.4, 0.4), z: 0.3, vx: -p.dirX * 4, vy: 0, vz: 0, ay: 0, drag: 0.9, t: 0, life: 0.25, s: 0.4, c: [0.6, 1, 0.85], a: 0.9, r: p.dirX > 0 ? Math.PI : 0, vr: 0 }); };
        base.onHit = (p) => { fx.burst(V(p.x, p.y, 0.3), 0x7affc8, 16, 4, 0.22, 0.45, { g: 0 }); };
        break;
      }
      case 'boomerang': {
        const grp = add(new THREE.Group());
        const blade = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.42, 20, 1, 0, Math.PI * 1.2), new THREE.MeshBasicMaterial({ color: 0x9affd8, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); grp.add(blade);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.04), new THREE.MeshBasicMaterial({ color: 0xe8fff6 })); grp.add(handle);
        grp.add(glowSprite(TEX.glow, 0x7affc8, 1.3, true, 0.6));
        Object.assign(base, { w: 0.4, h: 0.4, fx: 'slash', col: 0x7affc8, life: 80, multi: 18, clash: true, push: 0.6 });
        base.hitsLeft = 2; base.x0 = o.x;
        base.step = (p) => { if (p.t === 26) p.vx = -9; if (p.t > 26) { const back = F.x - p.x; if (Math.abs(back) < 0.5 && p.t > 34) p.t = p.life + 1; } };
        base.render = (p) => { grp.position.set(p.x, p.y + Math.sin(p.t * 0.15) * 0.1, 0.3); grp.rotation.z -= 0.45 * p.dirX;
          if (p.t % 2 === 0) fx.add.add({ x: p.x, y: p.y, z: 0.3, vx: 0, vy: 0, vz: 0, ay: 0, t: 0, life: 0.3, s: 0.3, c: [0.5, 1, 0.8], a: 0.7, r: 0 }); };
        break;
      }
      case 'zone': { // stationary hazard (pillars, hands) — visuals drawn by caller
        Object.assign(base, { w: o.w || 0.5, h: o.h || 1, clash: false, life: o.life || 30, activeFrom: o.activeFrom || 0, activeTo: o.activeTo || 999, fx: o.fx || 'bluntBig', col: o.col, launch: o.launch, kd: o.kd, multi: o.multi, type: o.type });
        base.hitsLeft = o.hits || 1; base.vx = o.vx || 0; base.vy = 0; if (o.push != null) base.push = o.push; base.kdLast = o.kdLast; base.chip = o.chip;
        break;
      }
      case 'parade': {
        Object.assign(base, { w: 1.0, h: 1.2, y: 1.0, vx: 4.2, fx: 'bluntBig', col: 0xb86bff, life: 140, clash: false, type: 'super', multi: 5, push: 0.05, launch: 0, kdLast: true });
        base.hitsLeft = 10;
        base.render = (p) => {
          for (let i = 0; i < 2; i++) {
            const y = rnd(0.2, 2.0), s = rnd(0.5, 1.0);
            const sk = glowSprite(TEX.skull, Math.random() < 0.5 ? 0xd6a8ff : 0x7affd8, s, true, 0.95);
            sk.position.set(p.x - p.dirX * rnd(0, 1.2), y, rnd(-0.4, 0.6)); if (p.dirX < 0) sk.scale.x = -s;
            const vx = p.dirX * rnd(7, 10);
            meshFx(fx, sk, 0.5, (m, k, dt) => { m.position.x += vx * dt; m.position.y += Math.sin(k * 12 + y) * 0.02; m.material.opacity = 0.95 * (1 - k); });
          }
          fx.smoke(V(p.x, rnd(0.3, 1.6), 0.1), 0x4a2a7a, 1, 1.2, 0.7, 0.4, 0.45, 0.2);
          fx.burst(V(p.x, rnd(0.3, 1.8), 0.3), 0x5affc8, 2, 1.5, 0.25, 0.5, { g: 1 });
        };
        break;
      }
    }
    return base;
  };

  // ================= skill visuals =================
  P.afterImage = function (F, n = 6, col) {
    const color = col ?? F.def.aura;
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (!F.group.visible) return;
      const ghost = F.rig.mesh.clone(); ghost.material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
      // freeze skeleton pose: bake by cloning bone matrices
      const sk = F.rig.mesh.skeleton; const bm = new Float32Array(sk.boneMatrices);
      const g2 = new THREE.SkinnedMesh(F.rig.mesh.geometry, ghost.material); g2.bind(new THREE.Skeleton(sk.bones, sk.boneInverses), F.rig.mesh.bindMatrix);
      g2.skeleton.boneMatrices = bm; g2.skeleton.update = () => { }; g2.frustumCulled = false;
      g2.matrixAutoUpdate = false; g2.matrix.copy(F.rig.mesh.matrixWorld); g2.matrixWorld.copy(F.rig.mesh.matrixWorld);
      g2.bindMatrix.copy(F.rig.mesh.bindMatrix); g2.bindMatrixInverse.copy(F.rig.mesh.bindMatrixInverse);
      g2.updateMatrixWorld = () => { };
      meshFx(fx, g2, 0.35, (m, k) => { m.material.opacity = 0.45 * (1 - k); });
    }, i * 30);
  };
  P.taijiSeal = function (pos, size = 2, life = 0.8, col = 0xffe6b0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.seal, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.copy(pos); m.renderOrder = 3;
    meshFx(fx, m, life, (mm, k, dt) => { mm.scale.setScalar(size * (0.4 + 0.6 * Math.min(1, k * 4))); mm.rotation.z += dt * 2; mm.material.opacity = k < 0.6 ? 1 : (1 - k) / 0.4; });
    const t = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.taiji, transparent: true, depthWrite: false, opacity: 0.85, side: THREE.DoubleSide }));
    t.rotation.x = -Math.PI / 2; t.position.copy(pos).add(V(0, 0.01, 0)); t.renderOrder = 3;
    meshFx(fx, t, life, (mm, k, dt) => { mm.scale.setScalar(size * 0.32 * Math.min(1, k * 5)); mm.rotation.z -= dt * 4; mm.material.opacity = 0.85 * (k < 0.6 ? 1 : (1 - k) / 0.4); });
  };
  P.swordRing = function (F, s = 1) {
    for (let i = 0; i < 8; i++) {
      const sw = phantomSword(i % 2 ? 0x8080d0 : 0xffffff); const a0 = i / 8 * Math.PI * 2;
      meshFx(fx, sw, 1.0, (m, k, dt, cam, t) => { const a = a0 + t * 6; const r = 1.1 * s; m.position.set(F.x + Math.cos(a) * r, 1.0 + Math.sin(a) * r * 0.6, Math.sin(a) * r * 0.5); m.rotation.z = a - Math.PI / 2; m.scale.setScalar(Math.min(1, k * 6) * (1 - Math.max(0, k - 0.8) * 5)); });
    }
    fx.ring(V(F.x, 1.0, 0.3), 0xffffff, 0.4, 3.5, 0.4);
  };
  P.iceSpike = function (F, x, y, size = 1, mode = 'v') {
    const n = mode === 'v' ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const c = new THREE.Mesh(crystal(0.5 * size * rnd(0.6, 1.2), 0.09 * size), iceMat(0.92));
      if (mode === 'v') { c.position.set(x + rnd(-0.3, 0.3) * size, 0, rnd(-0.2, 0.3)); c.rotation.z = rnd(-0.5, 0.5); }
      else { c.position.set(x, y + rnd(-0.15, 0.15), rnd(-0.1, 0.3)); c.rotation.z = Math.PI / 2 + rnd(-0.3, 0.3); }
      meshFx(fx, c, 0.8, (m, k) => { const s = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1; m.scale.setScalar(Math.max(0.01, s)); });
    }
    fx.burst(V(x, y + 0.3, 0.3), 0xbfefff, 12, 3, 0.18, 0.5);
  };
  P.iceLance = function (F) {
    const g = this, len = 2.8;
    const lance = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1, 6), iceMat(0.9));
    lance.geometry.rotateZ(-Math.PI / 2); lance.geometry.translate(0.5, 0, 0);
    const tip = F.tip(); lance.position.set(tip.x, 1.05, 0.3); lance.scale.x = F.dir;
    const gl = glowSprite(TEX.glow, 0x8fe3ff, 1.6, true, 0.8);
    meshFx(fx, lance, 0.5, (m, k) => { const e = Math.min(1, k * 5); m.scale.set(F.dir * len * e, k > 0.7 ? (1 - k) / 0.3 : 1, k > 0.7 ? (1 - k) / 0.3 : 1); });
    meshFx(fx, gl, 0.5, (m, k) => { m.position.set(tip.x + F.dir * len * Math.min(1, k * 5), 1.05, 0.35); m.material.opacity = 0.8 * (1 - k); });
    for (let i = 0; i < 12; i++) setTimeout(() => fx.burst(V(tip.x + F.dir * len * i / 12, 1.05, 0.3), 0xbfefff, 2, 1.5, 0.15, 0.4), i * 8);
    g.spawnProj(F, 'zone', { x: tip.x + F.dir * len * 0.5, y: 1.05, w: len * 0.5, h: 0.25, dmg: 75, stun: 22, life: 14, activeFrom: 2, activeTo: 10, col: 0x8fe3ff, fx: 'pierceBig', push: 2 });
  };
  P.icePillar = function (F, x) {
    const g = this;
    // warning frost
    fx.ring(V(x, 0.04, 0.1), 0x8fe3ff, 0.3, 1.6, 0.35, true);
    fx.smoke(V(x, 0.05, 0), 0xd8f4ff, 4, 0.7, 0.5, 0.3, 0.5, 0.2);
    setTimeout(() => {
      const grp = new THREE.Group(); grp.position.set(x, 0, 0.1);
      for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(crystal(rnd(0.7, 1.3), rnd(0.12, 0.2)), iceMat(0.9)); c.position.set(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25)); c.rotation.set(rnd(-0.3, 0.3), rnd(0, 3), rnd(-0.3, 0.3)); grp.add(c); }
      const big = new THREE.Mesh(crystal(1.9, 0.3), iceMat(0.85)); grp.add(big);
      meshFx(fx, grp, 1.0, (m, k) => { const s = k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) / 0.25 : 1; m.scale.set(1, Math.max(0.01, s), 1); });
      fx.burst(V(x, 0.8, 0.3), 0xbfefff, 26, 5, 0.25, 0.6); fx.glow(V(x, 1, 0.3), 0x8fe3ff, 0.5, 3.5, 0.3); g.shake(0.08); sfx('shatter');
    }, 130);
    g.spawnProj(F, 'zone', { x, y: 1.0, w: 0.5, h: 1.0, dmg: 85, stun: 30, life: 24, activeFrom: 8, activeTo: 16, col: 0x8fe3ff, fx: 'pierceBig', launch: 10, kd: true, push: 0.4 });
  };
  P.iceSigil = function (F) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.seal, color: 0x8fe3ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(F.x + F.dir * 2.2, 4.2, -0.5); m.renderOrder = 3;
    meshFx(fx, m, 1.0, (mm, k, dt) => { mm.scale.setScalar(4.5 * Math.min(1, k * 4)); mm.rotation.z += dt * 1.5; mm.material.opacity = k < 0.7 ? 0.9 : (1 - k) / 0.3 * 0.9; });
    for (let i = 0; i < 40; i++) fx.add.add({ x: F.x + F.dir * rnd(0.5, 4), y: rnd(3, 5), z: rnd(-0.5, 0.5), vx: 0, vy: -rnd(0.5, 2), vz: 0, ay: 0, t: 0, life: rnd(0.8, 1.6), s: rnd(0.1, 0.25), c: [0.8, 0.95, 1], a: 1, r: 0, fadeIn: 0.2 });
  };
  P.iceWave = function (F) {
    for (let i = 0; i < 10; i++) setTimeout(() => { const x = F.x + F.dir * (0.6 + i * 0.42); this.iceSpike(F, x, 0, 0.7 + i * 0.05, 'v'); fx.smoke(V(x, 0.1, 0), 0xd8f4ff, 2, 0.8, 0.6, 0.3, 0.5, 0.2); }, i * 35);
    fx.ring(V(F.x, 0.05, 0), 0x8fe3ff, 0.4, 6, 0.6, true); sfx('ice');
  };
  P.rockPillar = function (x, h = 1.6, w = 0.6) {
    const grp = new THREE.Group(); grp.position.set(x, 0, 0);
    const mg = jitter(new THREE.CylinderGeometry(w * 0.3, w * 0.75, h, 7, 4), w * 0.18); const top = jitter(new THREE.ConeGeometry(w * 0.32, h * 0.35, 7, 2), w * 0.12);
    const main = new THREE.Mesh(mg, rockMat()); main.position.y = h / 2; grp.add(main); const tp = new THREE.Mesh(top, main.material); tp.position.y = h + h * 0.17; grp.add(tp);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(jitter(new THREE.ConeGeometry(w * rnd(0.18, 0.32), h * rnd(0.35, 0.75), 6, 2), w * 0.08), main.material); c.position.set(rnd(-w, w) * 0.75, h * 0.18, rnd(-w, w) * 0.5); c.rotation.set(rnd(-0.3, 0.3), 0, rnd(-0.6, 0.6)); grp.add(c); }
    meshFx(fx, grp, 1.1, (m, k) => { m.position.y = k < 0.12 ? -h + (k / 0.12) * h : k > 0.75 ? -(k - 0.75) / 0.25 * h : 0; });
    fx.rocksBurst(V(x, 0.2, 0), 12, 6); fx.smoke(V(x, 0.2, 0), 0xc8a47a, 8, 1.2, 0.9, 0.5, 0.55); fx.glow(V(x, 0.3, 0.3), 0xff8a2a, 0.4, 2.5, 0.25);
    fx.crack(V(x, 0, 0), 0xffb04a, 1.8);
  };
  P.quakeLine = function (F) {
    for (let i = 0; i < 9; i++) setTimeout(() => { const x = F.x + F.dir * (0.6 + i * 0.4); fx.rocksBurst(V(x, 0.1, 0), 4, 5); fx.smoke(V(x, 0.1, 0), 0xc8a47a, 2, 1, 0.7, 0.3, 0.55); fx.crack(V(x, 0, 0), 0xffb04a, 1.2); }, i * 30);
    sfx('quake');
  };
  P.soulSwirl = function (F, s = 1) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.4, 48, 1, 0, Math.PI * 1.6), new THREE.MeshBasicMaterial({ color: 0xb86bff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.position.set(F.x + F.dir * 0.4, 0.9, 0.2);
    meshFx(fx, ring, 0.3, (m, k, dt) => { m.rotation.z -= dt * 20 * F.dir; m.scale.setScalar(s * (0.8 + k * 0.6)); m.material.opacity = 1 - k; });
    fx.burst(V(F.x + F.dir * 1.2, 0.9, 0.3), 0xb86bff, 14, 3, 0.3, 0.6, { g: 1 });
  };
  P.ghostHand = function (F, x) {
    const g = this;
    fx.ring(V(x, 0.04, 0.1), 0xb86bff, 0.3, 1.8, 0.4, true);
    const rune = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.seal, color: 0xb86bff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    rune.rotation.x = -Math.PI / 2; rune.position.set(x, 0.03, 0);
    meshFx(fx, rune, 0.9, (m, k, dt) => { m.scale.setScalar(1.8 * Math.min(1, k * 5)); m.rotation.z += dt * 3; m.material.opacity = 1 - k; });
    setTimeout(() => {
      // claw made of glowing curved fingers
      const hand = new THREE.Group(); hand.position.set(x, 0, 0.1);
      const mat = new THREE.MeshBasicMaterial({ color: 0x9a5bff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat); palm.scale.set(1, 1.3, 0.6); palm.position.y = 0.6; hand.add(palm);
      for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.8, 5), mat); f.position.set((i - 2) * 0.13, 1.1, 0); f.rotation.z = (i - 2) * -0.18; hand.add(f); }
      const glow = glowSprite(TEX.glow, 0x7affd8, 2.4, true, 0.7); glow.position.y = 0.9; hand.add(glow);
      meshFx(fx, hand, 0.8, (m, k) => { m.position.y = k < 0.2 ? -1.4 + k / 0.2 * 1.4 : k > 0.7 ? -(k - 0.7) / 0.3 * 1.4 : 0; const c = 1 - Math.max(0, k - 0.25) * 1.2; m.children.slice(1, 6).forEach((f, i) => f.rotation.x = (1 - c) * 0.8); });
      fx.burst(V(x, 0.8, 0.3), 0xb86bff, 24, 4, 0.3, 0.7, { g: 2 }); fx.burst(V(x, 0.5, 0.3), 0x5affc8, 12, 3, 0.2, 0.6); sfx('ghost');
    }, 150);
    g.spawnProj(F, 'zone', { x, y: 1.0, w: 0.5, h: 1.0, dmg: 80, stun: 30, life: 28, activeFrom: 10, activeTo: 18, col: 0xb86bff, fx: 'bluntBig', launch: 10, kd: true, push: 0.3 });
  };
  P.banner = function (F, on) { F.wsT = on ? 2.3 : 1; if (on) { fx.glow(F.tip(), 0xb86bff, 0.5, 4, 0.4); fx.burst(F.tip(), 0xb86bff, 30, 4, 0.35, 0.8, { g: 1 }); sfx('ghost'); } };
  P.ghostParade = function (F) { this.spawnProj(F, 'parade', { x: F.x + F.dir * 0.6, y: 1.0, dmg: 26, stun: 30, chip: 4 }); this.shake(0.12); sfx('ghost'); };
  P.soulChain = function (F) {
    const o = this.opp(F);
    for (let i = 0; i < 18; i++) setTimeout(() => {
      const x0 = F.tip(); const s = glowSprite(TEX.skull, i % 2 ? 0xd6a8ff : 0x7affd8, 0.5, true, 0.9); s.position.copy(x0);
      const tx = F.x + F.dir * (1 + i * 0.2);
      meshFx(fx, s, 0.5, (m, k) => { m.position.set(x0.x + (tx - x0.x) * k, x0.y + (1.0 - x0.y) * k + Math.sin(k * 9 + i) * 0.2, 0.3); m.material.opacity = 0.9 * (1 - k * 0.5); });
    }, i * 22);
    this.spawnProj(F, 'zone', { x: F.x + F.dir * 2.4, y: 1.0, w: 1.8, h: 1.1, dmg: 40, stun: 30, life: 1, activeFrom: 0, activeTo: 0, col: 0xb86bff });
  };

  // ================= super flash & names =================
  P.superFlash = function (F, m) {
    const ultra = m.type === 'ultra';
    if (ultra) { F.ultraMul = 0.8 + 0.4 * Math.max(0, F.rev - 500) / 500; F.rev = 0; } else F.sp = 0;
    this.superFreezeT = ultra ? 62 : 42; this.superUser = F;
    this.ui.cutIn(F, m, ultra);
    sfx(ultra ? 'ultra' : 'super');
    fx.glow(V(F.x, 1.0, 0.5), F.def.aura, 0.4, 3, 0.6, 0.45);
    fx.inkSplash(V(F.x, 1.1, -0.6), 0x050508, 6);
    F.auraT = 2.5; F.flashT = 4;
    for (let i = 0; i < 30; i++) fx.add.add({ x: F.x + rnd(-0.4, 0.4), y: rnd(0, 0.4), z: rnd(-0.3, 0.3), vx: 0, vy: rnd(2, 5), vz: 0, ay: 0, drag: 0.96, t: 0, life: rnd(0.6, 1.2), s: rnd(0.15, 0.35), c: rgb(F.def.aura), a: 1, r: 0 });
    if (ultra) this.taijiSeal(V(F.x, 0.04, 0), 3.0, 1.0, F.def.aura);
  };
  P.specialName = function (F, m) { if (m.cn) this.ui.moveName(F, m.cn, m.name); };

  // ================= cinematics (ultras & command throw) =================
  P.startCine = function (A, D, name) {
    const fn = CINE[name]; if (!fn) return;
    this.cine = { A, D, t: 0, name, fn, s: {} };
    A.cineLock = true; D.cineLock = true; D.state = 'held'; D.move = null; D.vx = D.vy = D.pushV = 0; D.heldPose = BASE.hurtHigh; D.combo++;
    A.connected = true; this.ui.moveName(A, A.move?.cn || '', A.move?.name || '');
  };
  P.runCine = function () {
    const c = this.cine; c.t++;
    const done = c.fn(this, c.A, c.D, c.t, c.s);
    if (done) {
      const { A, D } = c; this.cine = null; this.camOverride = null; this.cineDark = false;
      A.cineLock = false; D.cineLock = false; A.cinePose = null; A.hidden = false; D.hidden = false;
      A.x = this.clampX(A.x); D.x = this.clampX(D.x);
      if (D.state === 'held') { D.state = 'airhit'; D.vy = Math.max(D.vy, 5); D.y = Math.max(0.01, D.y); }
      A.toStand(); if (A.y > 0.01) { A.state = 'air'; A.airAct = true; }
      A.faceOpp(); A.wsT = 1;
    }
  };
  const dmgTick = (g, A, D, d) => { const dd = Math.round(d * (A.ultraMul || 1)); D.hp = Math.max(g.opts.mode === 'training' ? 1 : 0, D.hp - dd); D.combo++; D.flashT = 2; g.ui.combo(A, D.combo, D); A.sp = Math.min(1000, A.sp + 4); };
  const cam = (g, pos, look, fov = 30, speed = 5) => { g.camOverride = { pos, look, fov, speed }; };
  const W = (F, name) => F.def.poses[name] || F.def.stance;
  const leftifyCine = (A) => { const p = W(A, 'hStrike'), o = Object.assign({}, A.def.stance, p); for (const k of ['p', 'r', 'y', 't', 'e', 'w']) { o['la' + k] = p['ra' + k] ?? 0; o['ra' + k] = A.def.stance['ra' + k] ?? 0; } o.aiml = 1; o.laimx = -(p.aimx || 0); o.laimy = p.aimy || 0; o.laimz = p.aimz || 0; return o; };

  const CINE = {
    // ---------- Lin Yuan: Ten Thousand Swords Return ----------
    ultraSword(g, A, D, t, s) {
      if (t === 1) { s.cx = D.x; g.cineDark = true; g.taijiSeal(V(D.x, 0.04, 0), 5, 2.4); fx.ring(V(D.x, 1, 0.3), 0xffffff, 0.5, 6, 0.5); g.flash(0xffffff, 0.3); }
      const cx = s.cx;
      D.x = cx; D.y += ((t < 100 ? 1.1 : 0.6) - D.y) * 0.12; D.heldPose = t % 14 < 7 ? BASE.airHurt : BASE.hurtHigh;
      const ang = Math.sin(t * 0.035) * 0.55;
      cam(g, V(cx + Math.sin(ang) * 5.2, 1.6 + Math.sin(t * 0.05) * 0.3, Math.cos(ang) * 5.2), V(cx, 1.15, 0), 38, 3);
      if (t >= 10 && t < 100 && t % 7 === 3) {
        const i = (t - 10) / 7 | 0, side = i % 2 ? 1 : -1, hy = rnd(0, 1.6);
        A.x = cx + side * 1.2; A.y = hy; A.dir = -side; A.hidden = false;
        A.cinePose = O(W(A, i % 3 === 0 ? 'hStrike' : i % 3 === 1 ? 'bStrike' : 'vStrike'), { ground: 0 });
        const a = rnd(-1.4, 1.4); fx.slash(V(cx, 1.15, 0.35), a, i % 2 ? 0x6a6ab8 : 0xdfe6ff, 2.4, 1, 0.22, 1.0);
        fx.sparks(V(cx, 1.15, 0.35), 0xffffff, 10, 8, { x: -side, y: 0.2 }); fx.burst(V(cx, 1.15, 0.35), i % 2 ? 0x24243a : 0xffffff, 8, 3, 0.2, 0.4); sfx('slash'); dmgTick(g, A, D, 16); g.shake(0.06);
        g.afterImage(A, 2, 0xdfe6ff);
        const sw = phantomSword(i % 2 ? 0x8080d0 : 0xffffff); const from = V(cx + rnd(-3, 3), rnd(2, 4), rnd(-2, 1)); sw.position.copy(from); sw.lookAt(V(cx, 1.1, 0));
        meshFx(fx, sw, 0.25, (m, k) => { m.position.lerpVectors(from, V(cx, 1.1, 0), k); m.rotation.z = Math.atan2(1.1 - from.y, cx - from.x) - Math.PI / 2; });
      }
      if (t === 104) { A.x = cx - D.dir * 0.2; A.y = 3.0; A.cinePose = O(W(A, 'vWind'), { ground: 0 }); fx.glow(V(A.x, 3.6, 0.3), 0xffffff, 0.5, 5, 0.5); cam(g, V(cx, 1.6, 6.5), V(cx, 1.6, 0), 34, 4); sfx('super'); }
      if (t > 104 && t < 116) { A.y += 0.02; }
      if (t === 116) { A.cinePose = O(W(A, 'vStrike'), { ground: 0 }); }
      if (t > 116 && t < 124) { A.y = Math.max(0, A.y - 0.4); }
      if (t === 120) {
        // giant sword of light
        const big = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        big.position.set(cx, 3, 0.2); meshFx(fx, big, 0.6, (m, k) => { m.scale.x = 1 + k * 3; m.material.opacity = 1 - k; });
        g.taijiSeal(V(cx, 0.04, 0), 7, 1.4); fx.inkSplash(V(cx, 1.4, 0.4), 0x050508, 6); g.flash(0xffffff, 0.6); g.shake(0.45);
        fx.hit(V(cx, 1, 0.4), 0xffffff, 1.6); dmgTick(g, A, D, 150); sfx('hitBig'); sfx('ko'); D.y = 0.4;
      }
      if (t === 150) { D.state = 'airhit'; D.vy = 7; D.pushV = -D.dir * 5; A.y = 0; return true; }
    },
    // ---------- Shuang Li: Frozen Seal ----------
    ultraIce(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; s.crys = new THREE.Group(); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(crystal(rnd(0.6, 1.3), rnd(0.18, 0.3)), iceMat(0.55)); c.position.set(rnd(-0.35, 0.35), rnd(0.2, 1.2), rnd(-0.3, 0.3)); c.rotation.set(rnd(-0.6, 0.6), rnd(0, 3), rnd(-0.6, 0.6)); s.crys.add(c); }
        s.crys.position.set(D.x, 0, 0); s.crys.scale.setScalar(0.01); scene.add(s.crys); sfx('ice'); }
      const cx = s.cx; D.heldPose = BASE.hurtHigh; D.y += (0 - D.y) * 0.2;
      if (t < 40) { s.crys.scale.setScalar(Math.min(1, t / 18)); if (t % 3 === 0) fx.burst(V(cx, rnd(0.2, 1.4), 0.3), 0xbfefff, 4, 2, 0.2, 0.5); cam(g, V(cx + 1.6, 1.3, 3.4), V(cx, 0.9, 0), 32, 4); }
      if (t === 20) { dmgTick(g, A, D, 60); g.flash(0xbfefff, 0.3); }
      if (t >= 40 && t < 80) { // charge spin
        A.cinePose = O(W(A, 'tWind'), { cx: 0.2, hry: -1.2 + Math.sin(t * 0.5) * 0.2 }); A.x = cx - A.dir * 3.2;
        cam(g, V(A.x + A.dir * 0.6, 1.4, 4.6), V(A.x + A.dir * 1.2, 1.0, 0), 34, 3);
        if (t % 2 === 0) for (let i = 0; i < 3; i++) { const a = rnd(0, 6.28); fx.add.add({ x: A.x + Math.cos(a) * 1.2, y: 1 + Math.sin(a) * 1.2, z: 0.3, vx: -Math.cos(a) * 3, vy: -Math.sin(a) * 3, vz: 0, ay: 0, t: 0, life: 0.35, s: 0.22, c: [0.6, 0.9, 1], a: 1, r: 0 }); }
        if (t === 44) { g.iceSigil(A); sfx('super'); }
      }
      if (t === 80) { A.cinePose = O(W(A, 'tStrike'), { hz: 0.1, llp: 1.1, rlp: -0.9 }); g.afterImage(A, 8, 0x9fe8ff); sfx('dash'); cam(g, V(cx, 1.4, 6), V(cx, 1, 0), 36, 6); }
      if (t > 80 && t < 88) A.x += A.dir * 0.75;
      if (t === 86) {
        // shatter
        scene.remove(s.crys); for (let i = 0; i < 40; i++) fx.add.add({ x: cx, y: rnd(0.2, 1.5), z: 0.3, vx: rnd(-8, 8), vy: rnd(-2, 8), vz: rnd(-3, 3), ay: -14, drag: 0.97, t: 0, life: rnd(0.6, 1.2), s: rnd(0.12, 0.3), c: [0.75, 0.95, 1], a: 1, r: 0 });
        for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(crystal(0.25, 0.08), iceMat(0.9)); c.position.set(cx, rnd(0.3, 1.4), 0.2); const v = V(rnd(-6, 6), rnd(2, 7), rnd(-2, 2)); meshFx(fx, c, 1.0, (m, k, dt) => { v.y -= 16 * dt; m.position.addScaledVector(v, dt); m.rotation.x += dt * 9; m.rotation.z += dt * 7; }); }
        g.flash(0xbfefff, 0.6); g.shake(0.4); sfx('shatter'); sfx('hitBig'); fx.hit(V(cx, 1, 0.4), 0x8fe3ff, 2.4); fx.ring(V(cx, 0.05, 0), 0x8fe3ff, 0.5, 8, 0.7, true);
        dmgTick(g, A, D, 230); g.slow = 0.35; setTimeout(() => g.slow = 1, 500);
      }
      if (t === 120) { D.state = 'airhit'; D.vy = 8; D.pushV = A.dir * 5; return true; }
    },
    // ---------- Yue Qing: Mountain Shaker ----------
    ultraEarth(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; g.rockPillar(D.x, 2.6, 1.0); sfx('quake'); g.shake(0.25); }
      const cx = s.cx;
      if (t < 40) { D.y += (2.6 - D.y) * 0.15; D.heldPose = BASE.airHurt; cam(g, V(cx + 2.5, 1.5, 5), V(cx, 2.0, 0), 36, 4); if (t === 10 || t === 22) { dmgTick(g, A, D, 40); fx.rocksBurst(V(cx, 2.4, 0.2), 10, 5); g.rockPillar(cx + rnd(-0.6, 0.6), 2.2, 0.7); sfx('quake'); } }
      if (t === 40) { A.y = 0.01; A.cinePose = O(BASE.jumpTuck, { ground: 0 }); sfx('rise'); }
      if (t > 40 && t < 64) { A.y += (4.4 - A.y) * 0.18; A.x += (cx - A.dir * 0.3 - A.x) * 0.15; D.y += (2.8 - D.y) * 0.1; cam(g, V(cx, 3.6, 8), V(cx, 3.5, 0), 38, 3);
        if (t === 56) { A.cinePose = O(W(A, 'hammerWind'), { ground: 0 }); s.fist = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.9, 1), 0.18), rockMat()); s.fist.scale.set(1.2, 1, 1); scene.add(s.fist); fx.glow(V(cx, 5, 0.3), 0xffb04a, 0.5, 5, 0.5); } }
      if (s.fist) { s.fist.position.set(A.x + A.dir * 0.2, A.y + 1.2, 0.2); s.fist.rotation.y += 0.05; }
      if (t === 64) { A.cinePose = O(W(A, 'hammer'), { ground: 0 }); sfx('super'); }
      if (t > 64 && t < 76) { A.y = Math.max(0.0, A.y - 0.42); D.y = Math.max(0, D.y - 0.32); cam(g, V(cx, 1.6, 7.5), V(cx, 1.2, 0), 38, 6); }
      if (t === 76) {
        D.y = 0; A.y = 0; scene.remove(s.fist); s.fist = null; D.heldPose = BASE.down;
        g.shake(0.6); g.flash(0xffd28a, 0.6); sfx('quake'); sfx('ko');
        fx.crack(V(cx, 0, 0), 0xffb04a, 5); fx.rocksBurst(V(cx, 0.2, 0), 40, 9); fx.smoke(V(cx, 0.2, 0), 0xc8a47a, 18, 1.8, 1.2, 1.2, 0.6, 0.8); fx.ring(V(cx, 0.05, 0), 0xffb04a, 0.5, 9, 0.7, true);
        for (let i = 0; i < 6; i++) g.rockPillar(cx + (i - 2.5) * 0.9, rnd(1, 2), 0.5);
        dmgTick(g, A, D, 220);
      }
      if (t === 120) { D.state = 'kd'; D.kdTimer = D.hp <= 0 ? 999 : 40; D.y = 0; A.cinePose = null; return true; }
    },
    // ---------- Hun Lao: Ten Thousand Souls ----------
    ultraSoul(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; A.wsT = 2.2; sfx('ghost'); }
      A.cinePose = O(BASE.castUp, { aim: 1, aimx: 0, aimy: 1, aimz: 0.35, hy: Math.sin(t * 0.1) * 0.01 });
      const cx = s.cx; D.x += (A.x + A.dir * 2.2 - D.x) * 0.03; D.y += (1.0 - D.y) * 0.08; D.heldPose = t % 10 < 5 ? BASE.airHurt : BASE.hurtHigh;
      cam(g, V((A.x + D.x) / 2, 2.0, 6.5 + Math.sin(t * 0.04)), V((A.x + D.x) / 2, 1.5, 0), 38, 3);
      if (t < 110 && t % 3 === 0) { // orbiting souls
        const a0 = rnd(0, 6.28), sk = glowSprite(TEX.skull, Math.random() < 0.5 ? 0xd6a8ff : 0x7affd8, rnd(0.4, 0.8), true, 0.95);
        meshFx(fx, sk, 0.9, (m, k) => { const a = a0 + k * 8, r = 1.6 * (1 - k * 0.8); m.position.set(D.x + Math.cos(a) * r, D.y + 0.9 + Math.sin(a) * r * 0.7, Math.sin(a) * r * 0.6 + 0.3); m.material.opacity = 0.95 * (1 - k * 0.6); });
      }
      if (t % 12 === 0 && t < 110) { dmgTick(g, A, D, 22); fx.burst(V(D.x, D.y + 0.9, 0.3), 0xb86bff, 10, 3, 0.25, 0.5, { g: 0 }); sfx('hit', 0.6); D.flashT = 2; }
      if (t === 30) { const v = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 8, 48), new THREE.MeshBasicMaterial({ color: 0x9a4bff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); v.position.set(D.x, D.y + 0.9, 0.2); meshFx(fx, v, 2.6, (m, k, dt) => { m.position.set(D.x, D.y + 0.9, 0.2); m.rotation.x += dt * 2; m.rotation.y += dt * 3; m.scale.setScalar(1.2 - k * 0.6); m.material.opacity = 0.8 * (1 - k); }); }
      if (t === 60) { const rune = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.rune, color: 0xd6a8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); rune.position.set(D.x, D.y + 1.1, 0.6); meshFx(fx, rune, 1.4, (m, k) => { m.scale.setScalar(2.4 + k); m.material.opacity = k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8; }); sfx('super'); }
      if (t === 112) { g.flash(0xd6a8ff, 0.6); g.shake(0.45); fx.hit(V(D.x, D.y + 0.9, 0.4), 0xb86bff, 2.6); fx.burst(V(D.x, D.y + 0.9, 0.4), 0x5affc8, 40, 6, 0.3, 0.8, { g: 0 }); fx.inkSplash(V(D.x, D.y + 1, 0.4), 0x150520, 5); dmgTick(g, A, D, 160); sfx('ko'); }
      if (t === 130) { D.state = 'airhit'; D.vy = 7; D.pushV = A.dir * 5; A.wsT = 1; return true; }
    },
    // ---------- Long Xiao: Eighteen Dragon-Subduing Palms ----------
    ultraDragon(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; s.n = 0; }
      const cx = s.cx; D.x = cx; D.heldPose = t % 10 < 5 ? BASE.airHurt : BASE.hurtHigh;
      if (t < 60) { D.y += (1.0 - D.y) * 0.1; cam(g, V(cx + Math.sin(t * 0.04) * 1.5, 1.5, 6.0), V(cx, 1.1, 0), 36, 3); }
      if (t >= 6 && t < 56 && t % 6 === 0) {   // sabre combo from both sides
        const i = (t - 6) / 6 | 0, side = i % 2 ? 1 : -1; A.x = cx + side * 1.15; A.y = Math.max(0, D.y - 0.3); A.dir = -side;
        A.cinePose = O(i % 2 ? leftifyCine(A) : W(A, 'hStrike'), { ground: 0 });
        fx.slash(V(cx, D.y + 1.0, 0.35), rnd(-1.3, 1.3), i % 2 ? 0xffcf4a : 0x3affa0, 2.2, 1, 0.2, 1.0); fx.sparks(V(cx, D.y + 1.0, 0.4), 0xd8fff0, 8, 7); dmgTick(g, A, D, 12); sfx('slash');
      }
      if (t === 60) { A.x = cx - 2.2; A.y = 0; A.dir = 1; D.y = 0.9; A.cinePose = W(A, 'palmPose'); cam(g, V(cx - 1.1, 1.8, 7.5), V(cx - 1.1, 1.3, 0), 40, 3); g.ui.moveName(A, '降龙十八掌', 'Eighteen Dragon-Subduing Palms'); }
      if (t >= 62 && t < 120 && t % 6 === 2) {  // palms — each releases a dragon
        s.n++; A.cinePose = O(W(A, 'palmPose'), s.n % 2 ? { rst: 0.4 } : { rap: 1.0, rae: 1.6, lst: 0.4, lap: 1.6, lae: 0.06, law: 1.2 });
        const y0 = 1.0 + rnd(-0.3, 0.4), ph = rnd(0, 6.28), col = s.n % 2 ? 0xffcf4a : 0x3affa0, ax = A.x + 0.5;
        g.flyDragon({ scale: 1.3, life: 0.7, glow: col, path: (tt, p) => p.set(ax + 6.5 * tt, y0 + Math.sin(tt * 9 + ph) * 0.3, Math.sin(tt * 7 + ph) * 0.4) });
        g.palmPrint(A, 0.6, 1.0, 0.8); dmgTick(g, A, D, 10); D.flashT = 2; g.shake(0.05); sfx('hit', 0.7);
        if (s.n % 3 === 0) g.ui.popText(A, (s.n) + ' 掌');
      }
      if (t === 124) { A.cinePose = O(W(A, 'palmPose'), { rst: 0.5, lst: 0.5, lap: 1.6, lae: 0.05, law: 1.3 }); g.flash(0xd8ffe8, 0.5); sfx('ultra');
        const ax = A.x; g.flyDragon({ scale: 5.5, life: 1.6, glow: 0xffcf4a, color: 0xfff2c0, path: (tt, p) => p.set(ax + 9 * tt, 1.2 + Math.max(0, tt - 0.35) * 6 + Math.sin(tt * 4) * 0.3, Math.sin(tt * 3) * 0.6) });
        cam(g, V(cx, 2.2, 10), V(cx, 2.0, 0), 44, 3); s.n = 18; g.ui.popText(A, '十八掌!'); }
      if (t === 138) { fx.hit(V(cx, D.y + 0.9, 0.4), 0xffcf4a, 2.4); dmgTick(g, A, D, 150); g.shake(0.5); sfx('hitBig'); sfx('ko'); }
      if (t > 138) D.y += 0.12;
      if (t === 170) { D.state = 'airhit'; D.vy = 4; D.pushV = 4; A.y = 0; return true; }
    },
    // ---------- Zi Xiao: Ten-Thousand Thunder Heavenly Punishment ----------
    ultraMage(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; g.stormClouds(D.x, 2.8); sfx('ultra'); }
      const cx = s.cx; D.x = cx; D.heldPose = t % 8 < 4 ? BASE.airHurt : BASE.hurtHigh;
      A.cinePose = O(BASE.castUp, { aim: 1, aimx: 0, aimy: 1, aimz: 0.2 });
      cam(g, V(cx - A.dir * 0.8, 2.0, 7.2), V(cx, 2.0, 0), 40, 3);
      if (t < 30) D.y += (1.2 - D.y) * 0.1;
      if (t >= 20 && t < 110 && t % 6 === 0) { g.skyBolt(cx + rnd(-0.25, 0.25), { y: D.y + 0.8, width: 0.08, impact: 1.6 }); dmgTick(g, A, D, 15); g.shake(0.08); }
      if (t >= 24 && t < 110 && t % 9 === 0) g.skyBolt(cx + rnd(-3.5, 3.5), { width: 0.06 });
      if (t >= 30 && t < 110 && t % 4 === 0) g.bolt(A.tip(), V(cx + rnd(-0.2, 0.2), D.y + 1.0 + rnd(-0.3, 0.3), 0.3), { width: 0.045, life: 0.1, branches: 1, light: false });
      if (t === 116) { g.bolt(V(cx, 14, -1), V(cx, 0.02, 0.2), { width: 0.45, life: 0.6, branches: 6, rough: 0.2, depth: 6, impact: 6, lightI: 14 }); g.flash(0xe8dcff, 0.8); g.shake(0.6); D.y = 0;
        fx.ring(V(cx, 0.05, 0), 0xb98cff, 0.5, 10, 0.8, true); fx.crack(V(cx, 0, 0), 0xc8a0ff, 5); fx.smoke(V(cx, 0.2, 0), 0x6a5a9a, 14, 1.6, 1.0, 1.2, 0.5, 0.6); dmgTick(g, A, D, 170); sfx('thunder'); sfx('ko'); }
      if (t === 146) { D.state = 'kd'; D.kdTimer = D.hp <= 0 ? 999 : 40; D.y = 0; return true; }
    },
    // ---------- Ye Huang: Heaven-Splitting Demon Blade ----------
    ultraLord(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; }
      const cx = s.cx; D.x = cx; D.heldPose = t % 10 < 5 ? BASE.airHurt : BASE.hurtHigh;
      if (t < 84) { D.y += (0.9 - D.y) * 0.1; cam(g, V(cx + Math.sin(t * 0.04) * 1.6, 1.5, 5.8), V(cx, 1.1, 0), 36, 3); }
      if (t >= 6 && t < 84 && t % 6 === 0) {
        const i = (t - 6) / 6 | 0, side = i % 2 ? 1 : -1; A.x = cx + side * 1.15; A.y = Math.max(0, D.y - 0.3 + rnd(-0.1, 0.3)); A.dir = -side;
        const claw = i % 3 === 1;
        A.cinePose = O(claw ? W(A, 'clawL') : W(A, i % 3 ? 'hStrike' : 'bStrike'), { ground: 0 });
        if (claw) g.clawMarks(cx, D.y + 1.0, -side, 1.3); else fx.slash(V(cx, D.y + 1.0, 0.35), rnd(-1.3, 1.3), i % 2 ? 0x6a1a8a : 0xff3050, 2.3, 1, 0.2, 1.1);
        fx.sparks(V(cx, D.y + 1.0, 0.4), 0xff7080, 8, 7); dmgTick(g, A, D, 14); sfx('slash'); if (i % 3 === 0) g.afterImage(A, 1, 0x6a1a3a);
      }
      if (t === 88) { A.x = cx - 0.9; A.y = 0; A.dir = 1; D.y = 0.6; A.cinePose = O(W(A, 'rWind'), {}); fx.glow(V(A.x, 0.6, 0.4), 0xff3050, 0.5, 4, 0.5); sfx('super'); cam(g, V(cx, 2.6, 11), V(cx, 4.2, 0), 46, 3); }
      if (t === 98) {
        A.cinePose = O(W(A, 'rStrike'), { ground: 1 });
        const big = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.crescent, color: 0xff2040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        big.position.set(cx, 3.0, 0.2); big.rotation.z = Math.PI / 2 * -A.dir * 0.15;
        meshFx(fx, big, 0.6, (m, k) => { m.scale.set(3.0, 9 * Math.min(1, k * 5), 1); m.material.opacity = 1 - k; });
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.25, 14, 0.05), new THREE.MeshBasicMaterial({ color: 0xffe0d0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        blade.position.set(cx, 7, -2); meshFx(fx, blade, 0.7, (m, k) => { m.scale.x = 1 + k * 4; m.material.opacity = 1 - k; });
        g.flash(0xff5060, 0.6); g.shake(0.5); sfx('hitBig'); sfx('ko'); dmgTick(g, A, D, 120); D.y = 0.6;
      }
      if (t > 98 && t < 140) { D.y += (3.2 - D.y) * 0.08; }
      if (t === 104) { g.hellRift(cx, 2.6); sfx('quake'); }
      if (t === 112) { fx.hit(V(cx, D.y + 0.9, 0.4), 0xff3050, 2.0); dmgTick(g, A, D, 90); g.shake(0.3); }
      if (t === 160) { D.state = 'airhit'; D.vy = 2; D.pushV = A.dir * 3; return true; }
    },
    // ---------- Xue Sha: Blood Prison ----------
    ultraDemon(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; g.bloodMoon(D.x, 2.6); sfx('blood'); }
      const cx = s.cx; D.x = cx; D.heldPose = t % 10 < 5 ? BASE.airHurt : BASE.hurtHigh;
      if (t < 40) { D.y += (1.6 - D.y) * 0.08; cam(g, V(cx + 1.2, 1.5, 5.8), V(cx, 1.4, 0), 36, 3); if (t % 8 === 2) { g.bloodSpikes(cx + rnd(-0.4, 0.4), 4, 1.8); dmgTick(g, A, D, 14); sfx('blood'); } }
      if (t >= 40 && t < 96 && t % 7 === 0) {
        const i = (t - 40) / 7 | 0, side = i % 2 ? 1 : -1;
        A.x = cx + side * 1.3; A.y = Math.max(0, D.y - 0.4 + rnd(-0.2, 0.4)); A.dir = -side; A.cinePose = O(W(A, i % 2 ? 'hStrike' : 'bStrike'), { ground: 0 });
        g.bloodX(cx, D.y + 1.0, 0.8); fx.sparks(V(cx, D.y + 1.0, 0.4), 0xff6070, 8, 7); dmgTick(g, A, D, 16); sfx('slash'); if (i % 2 === 0) g.afterImage(A, 1, 0x8a0010);
        cam(g, V(cx + Math.sin(t * 0.05) * 2, 1.9, 6.2), V(cx, 1.5, 0), 36, 4);
      }
      if (t === 100) { A.x = cx - D.dir * 0.1; A.y = D.y + 1.8; A.cinePose = O(W(A, 'vWind'), { ground: 0 }); fx.glow(V(cx, A.y + 1.4, 0.3), 0xff1a2a, 0.5, 5, 0.5); sfx('super'); cam(g, V(cx, 1.8, 7.5), V(cx, 1.6, 0), 36, 4); }
      if (t === 110) A.cinePose = O(W(A, 'vStrike'), { ground: 0 });
      if (t > 110 && t < 118) { A.y = Math.max(0, A.y - 0.45); D.y = Math.max(0, D.y - 0.25); }
      if (t === 116) { D.y = 0; g.bloodX(cx, 1.0, 2.2); g.flash(0xff4050, 0.55); g.shake(0.5); for (let i = 0; i < 7; i++) g.bloodSpikes(cx + (i - 3) * 0.6, 3, 2.2); fx.ring(V(cx, 0.05, 0), 0xff1a2a, 0.5, 9, 0.7, true); fx.inkSplash(V(cx, 1.2, 0.4), 0x2a0006, 5); dmgTick(g, A, D, 160); sfx('hitBig'); sfx('ko');
        const heal = 60; A.hp = Math.min(A.maxhp, A.hp + heal); }
      if (t === 146) { D.state = 'airhit'; D.vy = 6; D.pushV = -D.dir * 4; A.y = 0; return true; }
    },
    // ---------- Ming Jue: Buddha's Divine Palm ----------
    ultraMonk(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; }
      const cx = s.cx; D.x = cx; D.heldPose = BASE.hurtHigh;
      A.cinePose = O(W(A, 'pray'), { nx: -0.1 });
      if (t < 50) { D.y += (0.6 - D.y) * 0.1; cam(g, V(cx, 1.4, 5.2), V(cx, 1.0, 0), 34, 3);
        if (t % 10 === 2) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mantraTex, color: 0xffd25a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
          const yy = 0.3 + (t / 10 | 0) * 0.35; meshFx(fx, r, 1.6, (m, k, dt) => { m.position.set(cx, D.y + yy, 0.1); m.rotation.x = -Math.PI / 2 * 0.85; m.rotation.z += dt * 2; m.scale.setScalar(1.4 * Math.min(1, k * 6)); m.material.opacity = k < 0.8 ? 0.95 : (1 - k) * 4.75; }); dmgTick(g, A, D, 12); sfx('block'); } }
      if (t === 52) { s.hand = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: palmTex, color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); s.hand.rotation.x = -Math.PI / 2 * 0.55; scene.add(s.hand); s.hy = 9; s.hg = glowSprite(TEX.glow, 0xffb03a, 9, true, 0.7); scene.add(s.hg); sfx('super');
        cam(g, V(cx, 2.4, 9.5), V(cx, 3.2, 0), 40, 2.5); }
      if (s.hand) { s.hand.position.set(cx, s.hy, 0.2); s.hand.scale.setScalar(5.5); s.hg.position.set(cx, s.hy, 0.1); if (t % 3 === 0) fx.burst(V(cx + rnd(-2, 2), s.hy + rnd(-1, 1), 0.2), 0xffd25a, 3, 2, 0.35, 0.8, { g: -1 }); }
      if (t > 52 && t < 92) s.hy += (4.5 - s.hy) * 0.08;
      if (t >= 92 && t < 100) { s.hy = Math.max(0.2, s.hy - 0.6); D.y = Math.max(0, D.y - 0.15); }
      if (t === 100) { scene.remove(s.hand); scene.remove(s.hg); s.hand = null; D.y = 0; D.heldPose = BASE.down;
        g.flash(0xffe6a0, 0.7); g.shake(0.6); sfx('quake'); sfx('ko');
        g.palmPrint({ x: cx, dir: 1 }, 0, 0.04, 5, true); fx.crack(V(cx, 0, 0), 0xffd25a, 5); fx.ring(V(cx, 0.05, 0), 0xffd25a, 0.5, 10, 0.8, true); fx.rocksBurst(V(cx, 0.2, 0), 30, 8); fx.smoke(V(cx, 0.2, 0), 0xffe6b0, 14, 1.6, 1.0, 1.2, 0.5, 0.6);
        g.goldenBell({ x: cx, y: 0 }, 2.2, 0.9, true); dmgTick(g, A, D, 230); cam(g, V(cx, 1.6, 7.5), V(cx, 0.8, 0), 36, 5); }
      if (t === 130) { D.state = 'kd'; D.kdTimer = D.hp <= 0 ? 999 : 40; D.y = 0; A.cinePose = null; return true; }
    },
    // ---------- Ling Feng: Heavenly Tempest ----------
    ultraAxe(g, A, D, t, s) {
      if (t === 1) { g.cineDark = true; s.cx = D.x; s.tw = 0; }
      const cx = s.cx;
      if (t === 2 || t === 40 || t === 80) g.tornado({ x: cx, y: 0, dir: 1 }, 0, 2.2, 0.75, false);
      D.x = cx; D.y += ((t < 110 ? 2.4 : 0) - D.y) * (t < 110 ? 0.06 : 0.3); D.heldPose = t % 12 < 6 ? BASE.airHurt : BASE.hurtHigh;
      cam(g, V(cx + Math.sin(t * 0.03) * 1.5, 1.8 + Math.min(1.2, t * 0.012), 7.5), V(cx, 1.6 + Math.min(0.8, t * 0.01), 0), 38, 3);
      if (t >= 20 && t < 104 && t % 6 === 0) {
        const i = (t - 20) / 6 | 0, a = i * 1.3; const r = 1.0;
        A.x = cx + Math.cos(a) * r; A.y = Math.max(0, D.y + Math.sin(a * 0.7) * 0.6); A.dir = A.x < cx ? 1 : -1;
        A.cinePose = O(i % 2 ? leftifyCine(A) : W(A, 'hStrike'), { ground: 0, hry: i % 3 });
        fx.slash(V(cx, D.y + 1.0, 0.35), rnd(-1.4, 1.4), i % 2 ? 0x7affc8 : 0xe8fff6, 2.2, 1, 0.2, 1.0);
        fx.sparks(V(cx, D.y + 1.0, 0.35), 0xbfffe8, 8, 7); sfx('slash'); dmgTick(g, A, D, 15); if (i % 2 === 0) g.afterImage(A, 1, 0x3aa87a);
      }
      if (t === 108) { A.x = cx; A.y = D.y + 1.6; A.cinePose = O(W(A, 'vWind'), { ground: 0, lap: 2.85, lae: 1.2, aiml: 1, laimx: 0, laimy: 0.7, laimz: -0.8 }); fx.glow(V(cx, A.y + 1.5, 0.3), 0x9affd8, 0.5, 4, 0.5); sfx('super'); }
      if (t === 116) { A.cinePose = O(W(A, 'vStrike'), { ground: 0, lap: 1.15, lae: 0.15, aiml: 1, laimx: 0, laimy: -0.55, laimz: 1 }); }
      if (t > 116 && t < 124) { A.y = Math.max(0, A.y - 0.35); }
      if (t === 122) { D.y = 0; g.flash(0xbfffe8, 0.55); g.shake(0.45); fx.ring(V(cx, 0.05, 0), 0x7affc8, 0.5, 9, 0.7, true); g.tornado({ x: cx, y: 0, dir: 1 }, 0, 1.6, 0.6); fx.hit(V(cx, 0.8, 0.4), 0x7affc8, 1.8); dmgTick(g, A, D, 150); sfx('hitBig'); sfx('ko'); }
      if (t === 150) { D.state = 'airhit'; D.vy = 6; D.pushV = -D.dir * 4; A.y = 0; return true; }
    },
    // ---------- Yue Qing command throw ----------
    throwEarth(g, A, D, t, s) {
      const st = A.def.stance;
      if (t === 1) { g.ui.moveName(A, '山岳摔', 'Mountain Throw'); }
      if (t < 18) { A.cinePose = O(st, { cx: -0.2, lap: 2.8, lae: 0.4, rap: 2.8, rae: 0.4, llk: 0.8, rlk: 0.8, hy: -0.04 }); D.x += (A.x + A.dir * 0.1 - D.x) * 0.25; D.y += (1.7 - D.y) * 0.25; D.heldPose = BASE.airHurt; }
      if (t === 18) { A.cinePose = O(st, { cx: 0.7, lap: 1.0, lae: 0.3, rap: 1.0, rae: 0.3, llp: 0.9, llk: 1.4, hy: -0.08 }); }
      if (t > 18 && t < 24) { D.x += A.dir * 0.2; D.y = Math.max(0, D.y - 0.4); }
      if (t === 24) { D.y = 0; D.heldPose = BASE.down; g.shake(0.3); fx.crack(V(D.x, 0, 0), 0xffb04a, 2.4); fx.rocksBurst(V(D.x, 0.2, 0), 18, 6); fx.smoke(V(D.x, 0.2, 0), 0xc8a47a, 10, 1.4, 0.9, 0.6, 0.6); dmgTick(g, A, D, 130); sfx('quake'); sfx('hitBig'); }
      if (t === 44) { D.state = 'kd'; D.kdTimer = D.hp <= 0 ? 999 : 30; A.cinePose = null; return true; }
    },
  };
}
