// IMMORTAL FIST 仙逆·斗魂 — main engine
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Rig } from './rig.js';
import { BASE, mix } from './poses.js';
import { ROSTER, PROPS } from './fighters.js';
import { FX, TEX, initTextures, Trail, rnd } from './fx.js';
import { installSkills } from './skills.js';
import { buildStage } from './stage.js';
import { initAudio, sfx, startMusic, setMusic, toggleMusic } from './audio.js';
import { UI } from './ui.js';

const FPS = 60, DT = 1 / FPS, GRAV = 30, STAGE_HALF = 7.2;
const $ = (s) => document.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ================= renderer & scene =================
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const LOW = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && Math.min(screen.width, screen.height) < 500;
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 200);
camera.position.set(0, 1.6, 9);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 256), 0.5, 0.5, 0.9);
composer.addPass(bloom); composer.addPass(new OutputPass());
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
  bloom.resolution.set(w / 2, h / 2); camera.aspect = w / h;
  camera.fov = w / h < 1.5 ? 36 : 30; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

initTextures();
const fx = new FX(scene, camera);
const loader = new GLTFLoader();

// ================= assets =================
const GLTF = {};
async function loadAssets(onProgress) {
  let n = 0;
  const total = ROSTER.length + Object.keys(PROPS).length;
  await Promise.all([...ROSTER.map(async R => { GLTF[R.id] = await loader.loadAsync(R.model); onProgress(++n / total); }),
    ...Object.entries(PROPS).map(async ([k, url]) => { try { GLTF['prop_' + k] = await loader.loadAsync(url); } catch (e) { console.warn('prop', k, e); } onProgress(++n / total); })]);
}

// toon gradient
const grad = (() => { const d = new Uint8Array([95, 95, 105, 255, 165, 162, 170, 255, 245, 242, 238, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

function makeCharMaterials(rig, def) {
  const mesh = rig.mesh; const old = mesh.material;
  const mat = new THREE.MeshToonMaterial({ map: old.map, gradientMap: grad, color: 0xffffff });
  mat.userData.rim = { value: new THREE.Color(def.aura).multiplyScalar(0.0) };
  mat.userData.flash = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.rimCol = mat.userData.rim; sh.uniforms.flash = mat.userData.flash;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimCol; uniform float flash;')
      .replace('#include <opaque_fragment>', `float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);
      outgoingLight += rimCol * rimF * 1.8 + vec3(0.9,0.85,0.8)*rimF*0.18; outgoingLight = mix(outgoingLight, vec3(1.0), flash);
      #include <opaque_fragment>`);
  };
  mesh.material = mat; mesh.castShadow = false;
  // outline (inverted hull)
  const omat = new THREE.MeshBasicMaterial({ color: 0x0a0a12, side: THREE.BackSide });
  omat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n transformed += normalize(objectNormal) * 0.0045;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>');
  };
  const outline = new THREE.SkinnedMesh(mesh.geometry, omat);
  outline.bind(mesh.skeleton, mesh.bindMatrix); outline.position.copy(mesh.position); outline.quaternion.copy(mesh.quaternion); outline.scale.copy(mesh.scale);
  outline.frustumCulled = false; mesh.frustumCulled = false;
  mesh.parent.add(outline);
  return mat;
}

// ================= input =================
class Pad {
  constructor() { this.h = {}; this.prev = {}; this.p = {}; this.buf = []; }
  frame() { // compute presses
    this.p = {}; for (const k of ['P', 'K', 'SP', 'F', 'SUPER', 'ULTRA', 'up', 'down', 'left', 'right']) { if (this.h[k] && !this.prev[k]) { this.p[k] = true; this.buf.push({ k, t: 0 }); } }
    this.buf = this.buf.filter(b => ++b.t < 7);
    this.prev = Object.assign({}, this.h);
  }
  buffered(k) { const i = this.buf.findIndex(b => b.k === k); if (i >= 0) { this.buf.splice(i, 1); return true; } return false; }
  clear() { this.h = {}; this.prev = {}; this.buf = []; }
}
const pad1 = new Pad(), pad2 = new Pad();
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', KeyJ: 'P', KeyK: 'K', KeyL: 'SP', KeyI: 'F', KeyU: 'SUPER', KeyO: 'ULTRA', Space: 'up' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (k) { pad1.h[k] = true; e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') game.togglePause(); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) pad1.h[k] = false; });

// ================= Fighter =================
class Fighter {
  constructor(game, def, side) {
    this.g = game; this.def = def; this.side = side;
    this.rig = new Rig(GLTF[def.id], { weaponHand: 'Right', dual: !!def.dual, stretch: def.stretch || 0 });
    this.group = new THREE.Group(); this.turn = new THREE.Group(); this.group.add(this.turn);
    const s = def.height / this.rig.height; this.turn.scale.setScalar(s); this.turn.add(this.rig.root);
    this.rig.root.position.y = 0;
    this.mat = makeCharMaterials(this.rig, def);
    scene.add(this.group);
    // shadow
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ map: TEX.glow, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; sh.renderOrder = 2; scene.add(sh); this.shadow = sh;
    this.trail = new Trail(scene, def.trail, 14);
    this.trail2 = def.fist || def.dual ? new Trail(scene, def.dual ? def.trail2 : def.trail, def.dual ? 14 : 12) : null;
    this.reset(side);
  }
  reset(side) {
    Object.assign(this, { x: side === 0 ? -1.9 : 1.9, y: 0, vx: 0, vy: 0, dir: side === 0 ? 1 : -1, hp: this.def.hp, maxhp: this.def.hp, dmgTrail: this.def.hp,
      state: 'stand', t: 0, move: null, moveId: null, mf: 0, connected: false, hitIds: new Set(), combo: 0, comboDmg: 0, juggle: 0, hitTimer: 0,
      stun: 0, kdTimer: 0, inv: 0, pushV: 0, crouch: false, hidden: false, focus: 0, focusArmor: false, grey: 0, weaponScale: 1, wsT: 1, lastHitBy: null,
      flashT: 0, auraT: 0, cine: null, airAct: false, counterArmed: false, walkPh: 0, idlePh: Math.random() * 6, landT: 0, guardT: 0, chainWin: 0 });
    this.sp = this.sp ?? 0; this.rev = this.rev ?? 0;
    this.rig.step(this.def.stance, 0, true);
  }
  get opp() { return this.g.opp(this); }
  tip(out = new THREE.Vector3()) { return this.def.fist ? this.rig.bones.RightHand.getWorldPosition(out) : this.rig.tipWorld(out); }
  faceOpp() { const o = this.opp; if (o) this.dir = o.x >= this.x ? 1 : -1; }
  pad() { return this.side === 0 ? this.g.pad1 : this.g.pad2; }
  grounded() { return this.y <= 0.0001 && this.vy <= 0; }
  canAct() { return ['stand', 'crouch'].includes(this.state); }
  startMove(id, opts = {}) {
    const m = this.def.moves[id]; if (!m) return false;
    this.move = m; this.moveId = id; this.useId = (this.useId || 0) + 1; this.mf = 0; this.state = 'attack'; this.connected = false; this.hitIds = new Set(); this.chainWin = 0;
    this.counterArmed = !!m.counter; this.airMove = !!m.air; this.crouch = !!m.crouch;
    if (m.type === 'special') { this.sp = Math.min(1000, this.sp + 25); }
    if (!m.air && !m.jump) this.vx = 0;
    if (m.type === 'super' || m.type === 'ultra') this.g.superFlash(this, m);
    else if (m.type === 'special') this.g.specialName(this, m);
    if (!opts.silent && m.type === 'normal') sfx(this.def.weapon ? 'swing' : 'whoosh');
    return true;
  }
  // ----- logic per frame -----
  update() {
    const g = this.g, pad = this.pad(), o = this.opp;
    this.t++; if (this.inv > 0) this.inv--; if (this.hitTimer > 0) this.hitTimer--;
    const fwd = this.dir > 0 ? 'right' : 'left', back = this.dir > 0 ? 'left' : 'right';
    const H = pad.h;
    if (this.state === 'stand' || this.state === 'crouch') {
      this.faceOpp();
      const autoG = this.side === 0 ? g.opts.autoGuard : (this.g.ai2 ? false : false);
      const guarding = (H[back] || (autoG && g.threat(this))) && !H.up;
      this.guardHeld = guarding;
      // attacks
      if (this.tryActions()) return this.physics();
      if (H.up) { this.state = 'jumpsquat'; this.t = 0; this.jdir = H[fwd] ? 1 : H[back] ? -1 : 0; }
      else if (H.down) { this.state = 'crouch'; this.crouch = true; this.vx = 0; }
      else {
        this.state = 'stand'; this.crouch = false;
        // dash detection (double tap)
        if (pad.p[fwd] && this.lastTap === fwd && this.g.frame - this.lastTapF < 12) { this.state = 'dash'; this.t = 0; this.dashDir = 1; sfx('dash'); fx.smoke(V(this.x, 0.1, 0), 0xffffff, 4, 0.7, 0.4, 0.3, 0.4); }
        else if (pad.p[back] && this.lastTap === back && this.g.frame - this.lastTapF < 12) { this.state = 'dash'; this.t = 0; this.dashDir = -1; sfx('dash'); }
        if (pad.p[fwd]) { this.lastTap = fwd; this.lastTapF = this.g.frame; } if (pad.p[back]) { this.lastTap = back; this.lastTapF = this.g.frame; }
        if (this.state === 'stand') this.vx = H[fwd] ? this.def.walk * this.dir : H[back] && !guarding ? -this.def.walk * 0.8 * this.dir : H[back] ? -this.def.walk * 0.7 * this.dir : 0;
      }
    } else if (this.state === 'jumpsquat') {
      if (this.t >= 4) { this.state = 'air'; this.vy = 10.2; this.vx = this.jdir * 3.4 * this.dir; this.y = 0.001; this.airAct = false; this.t = 0; sfx('whoosh'); }
    } else if (this.state === 'air') {
      if (!this.airAct && this.tryActions(true)) return this.physics();
    } else if (this.state === 'land') { if (this.t >= 4) this.toStand(); }
    else if (this.state === 'dash') {
      const len = this.dashDir > 0 ? 18 : 20; this.vx = this.dir * this.dashDir * (this.t < len * 0.7 ? 7.5 : 2);
      if (this.t % 4 === 1) fx.smoke(V(this.x, 0.1, 0), 0xffffff, 1, 0.5, 0.35, 0.2, 0.3);
      if (this.dashDir < 0 && this.t < 8) this.inv = Math.max(this.inv, 1);
      if (this.t >= len) this.toStand();
    } else if (this.state === 'attack') {
      this.updateMove(pad);
    } else if (this.state === 'hit' || this.state === 'block') {
      this.vx *= 0.82; if (--this.stun <= 0) { this.toStand(); }
    } else if (this.state === 'airhit') {
      // juggle fall
    } else if (this.state === 'kd') {
      this.vx *= 0.85; if (--this.kdTimer <= 0) { this.state = 'getup'; this.t = 0; this.inv = 24; }
    } else if (this.state === 'getup') { if (this.t >= 22) { this.toStand(); this.inv = 4; } }
    else if (this.state === 'crumple') { this.vx *= 0.8; if (--this.stun <= 0) { this.state = 'kd'; this.kdTimer = 30; } }
    else if (this.state === 'focus') this.updateFocus(pad);
    this.physics();
  }
  toStand() { const c = this.rig.cur; for (const k of ['hry', 'cy', 'hrz']) if (Math.abs(c[k]) > Math.PI) c[k] = Math.atan2(Math.sin(c[k]), Math.cos(c[k])); this.state = 'stand'; this.t = 0; this.move = null; this.crouch = false; this.counterArmed = false; this.focusArmor = false; }
  tryActions(air = false) {
    const g = this.g, pad = this.pad(), H = pad.h, o = this.opp;
    const fwd = this.dir > 0 ? 'right' : 'left', back = this.dir > 0 ? 'left' : 'right';
    if (!air) {
      if (pad.buffered('ULTRA') && this.rev >= 500) { this.faceOpp(); return this.startMove('ULTRA'); }
      if (pad.buffered('SUPER') && this.sp >= 1000) { this.faceOpp(); return this.startMove('SUPER'); }
      if (pad.buffered('F')) { this.state = 'focus'; this.t = 0; this.focus = 0; this.focusArmor = true; this.vx = 0; sfx('focus'); return true; }
    }
    if (pad.buffered('SP')) {
      if (air) { this.airAct = true; return this.startMove('SPA'); }
      const id = H.down ? 'SPD' : H[fwd] ? 'SPF' : H[back] ? 'SPB' : 'SP';
      this.faceOpp(); return this.startMove(id);
    }
    if (pad.buffered('P')) { if (air) { this.airAct = true; return this.startMove('jP'); } return this.startMove(H.down ? 'cP' : 'P1'); }
    if (pad.buffered('K')) { if (air) { this.airAct = true; return this.startMove('jK'); } return this.startMove(H.down ? 'cK' : 'K1'); }
    return false;
  }
  updateMove(pad) {
    const m = this.move, f = ++this.mf, g = this.g;
    // velocity keys
    for (const [kf, v] of m.vx) if (kf === f) this.vx = v * this.dir;
    if (m.jump && f === m.jump.f) { this.vy = m.jump.vy; this.vx = m.jump.vx * this.dir; this.y = 0.001; }
    if (m.dive && f === m.dive.f) { this.vx = m.dive.vx * this.dir; this.vy = m.dive.vy; }
    if (m.hover && f >= m.hover[0] && f <= m.hover[1]) { this.vy = 0.15; this.vx = 0; }
    if (m.inv && f >= m.inv[0] && f <= m.inv[1]) this.inv = Math.max(this.inv, 1);
    for (const [ef, fn] of m.ev) if (ef === f) fn(g, this);
    // weapon swing sfx on strike
    // cancels
    const inCancel = m.cancel && f >= m.cancel[0] && f <= m.cancel[1] && this.connected;
    if (inCancel) {
      if (m.type === 'normal' || m.type === 'special') {
        if (pad.buffered('ULTRA') && this.rev >= 500) return this.startMove('ULTRA');
        if (pad.buffered('SUPER') && this.sp >= 1000) return this.startMove('SUPER');
      }
      if (m.type === 'special' && pad.buffered('F') && this.sp >= 500) { // focus dash cancel
        this.sp -= 500; this.state = 'dash'; this.t = 0; this.dashDir = 1; this.move = null; fx.glow(V(this.x, 1, 0.3), 0x7fd8ff, 0.5, 2.5, 0.25); g.fxText(this, 'FOCUS CANCEL'); return;
      }
      if (m.type === 'normal') {
        if (pad.buffered('SP')) { const H = pad.h, fwd = this.dir > 0 ? 'right' : 'left', back = this.dir > 0 ? 'left' : 'right'; return this.startMove(H.down ? 'SPD' : H[fwd] ? 'SPF' : H[back] ? 'SPB' : 'SP'); }
        if (m.chain) { const btn = m.chain[0] === 'c' ? m.chain[1] : m.chain[0]; if (pad.buffered(btn)) return this.startMove(m.chain); }
      }
    }
    // landing for air moves
    if ((m.air || m.airUntilLand || m.jump) && this.y <= 0 && this.vy <= 0 && f > (m.jump ? m.jump.f + 2 : 2)) {
      if (m.land) m.land(g, this);
      this.state = 'land'; this.t = 0; this.move = null; this.vx = 0; return;
    }
    if (f >= m.len && !(m.air && this.y > 0)) { if (this.y > 0.01) { this.state = 'air'; this.airAct = true; this.move = null; } else this.toStand(); }
  }
  updateFocus(pad) {
    this.focus++; const lvl = this.focus >= 34 ? 2 : 1;
    if (this.focus % 6 === 0) fx.burst(V(this.x, 1.0, 0.2), 0x7fd8ff, 4, 1.5, 0.25, 0.5, { g: 2 });
    if (this.focus === 34) { fx.ring(V(this.x, 1.0, 0.3), 0x7fd8ff, 0.3, 2.0, 0.25); sfx('focus'); this.flashT = 3; }
    if (!pad.h.F || this.focus >= 60) { // release strike
      this.focusArmor = false; this.state = 'attack'; this.move = this.g.focusMove(lvl); this.moveId = 'FOCUS'; this.mf = 0; this.hitIds = new Set(); this.connected = false;
    }
  }
  physics() {
    const g = this.g;
    if (this.state === 'air' || this.state === 'airhit' || this.y > 0 || (this.state === 'attack' && this.vy !== 0)) {
      const hover = this.state === 'attack' && this.move?.hover && this.mf >= this.move.hover[0] && this.mf <= this.move.hover[1];
      if (!hover) this.vy -= GRAV * DT * (this.state === 'airhit' ? 0.85 : 1);
      this.y += this.vy * DT;
      if (this.y <= 0) {
        this.y = 0;
        if (this.state === 'air') { this.state = 'land'; this.t = 0; this.vx = 0; fx.smoke(V(this.x, 0.05, 0), 0xffffff, 3, 0.6, 0.4, 0.3, 0.3); }
        else if (this.state === 'airhit') {
          if (this.bounce) { this.bounce = false; this.vy = 6; this.y = 0.01; fx.smoke(V(this.x, 0.1, 0), 0xc8a47a, 6, 1, 0.6); g.shake(0.08); }
          else { this.state = 'kd'; this.kdTimer = this.hp <= 0 ? 999 : 34; this.vx *= 0.4; this.juggle = 0; fx.smoke(V(this.x, 0.1, 0), 0xffffff, 6, 1.1, 0.7, 0.5, 0.45); g.shake(0.06); sfx('hit', 0.6); }
        }
        this.vy = 0;
      }
    }
    // pushback velocity
    this.x += (this.vx + this.pushV) * DT; this.pushV *= 0.86; if (Math.abs(this.pushV) < 0.05) this.pushV = 0;
    // walls
    const oo = g.opp(this); const MAXD = 5.4;
    const L = Math.max(-STAGE_HALF, oo ? oo.x - MAXD : -99), R = Math.min(STAGE_HALF, oo ? oo.x + MAXD : 99);
    if (this.x < L) { this.x = L; if (this.pushV < 0) { this.wallPush = this.pushV; this.pushV = 0; } }
    if (this.x > R) { this.x = R; if (this.pushV > 0) { this.wallPush = this.pushV; this.pushV = 0; } }
  }
  // ----- pose target -----
  targetPose() {
    const D = this.def, st = D.stance, s = this.state, t = this.t;
    let p;
    if (this.cinePose) return this.cinePose;
    switch (s) {
      case 'stand': {
        if (Math.abs(this.vx) > 0.2) {
          this.walkPh += Math.abs(this.vx) * DT * 3.2 * (this.vx * this.dir > 0 ? 1 : -1);
          const k = 0.5 + 0.5 * Math.sin(this.walkPh * Math.PI); p = mix(mix(st, BASE.walkA, 0.6), mix(st, BASE.walkB, 0.6), k);
          p = Object.assign({}, p, { hy: (p.hy || 0) + Math.abs(Math.cos(this.walkPh * Math.PI)) * 0.012 });
          if (this.guardHeld) p = mix(p, D.poses.guard || BASE.guard, 0.6);
        } else {
          this.idlePh += DT * 2.4; const b = 0.5 + 0.5 * Math.sin(this.idlePh);
          p = Object.assign({}, st, { hy: (st.hy || 0) - b * 0.012, cx: (st.cx || 0) + b * 0.03, llk: (st.llk || 0) + b * 0.08, rlk: (st.rlk || 0) + b * 0.08, nx: (st.nx || 0) + b * 0.03 });
          if (this.guardHeld && this.g.threat(this)) p = O(D.poses.guard || BASE.guard, D.id === 'soul' ? { aimx: 0, aimy: 1, aimz: 0.3 } : {});
        }
        break;
      }
      case 'crouch': p = this.guardHeld && this.g.threat(this) ? BASE.crouchGuard : O(BASE.crouch, D.weapon ? { aim: 0.9, aimx: 0, aimy: 0.5, aimz: 1 } : {}); break;
      case 'jumpsquat': p = BASE.jumpSquat; break;
      case 'air': p = this.vy > 2 ? BASE.jumpUp : BASE.jumpTuck; if (this.jdir) p = O(p, { cx: (p.cx || 0) + 0.25 }); break;
      case 'land': p = BASE.land; break;
      case 'dash': p = this.dashDir > 0 ? BASE.dashF : BASE.dashB; break;
      case 'attack': p = this.movePose(); break;
      case 'hit': p = this.hitLow ? BASE.hurtLow : BASE.hurtHigh; break;
      case 'block': p = this.crouch ? BASE.crouchGuard : BASE.guard; break;
      case 'airhit': p = BASE.airHurt; break;
      case 'kd': p = this.hp <= 0 ? BASE.ko : BASE.down; break;
      case 'getup': p = t < 12 ? mix(BASE.down, BASE.getup, t / 12) : mix(BASE.getup, st, (t - 12) / 10); break;
      case 'crumple': p = mix(BASE.hurtLow, O(BASE.getup, { cx: 0.9, nx: -0.5 }), Math.min(1, t / 20)); break;
      case 'focus': p = BASE.focus; break;
      case 'held': p = this.heldPose || BASE.airHurt; break;
      case 'win': p = D.winPose || BASE.win; break;
      case 'intro': p = BASE.charge; break;
      default: p = st;
    }
    return p;
  }
  movePose() {
    const m = this.move, f = this.mf, a = m.anim; if (!a.length) return this.def.stance;
    let i = 0; while (i < a.length - 1 && a[i + 1][0] <= f) i++;
    if (i >= a.length - 1) return a[a.length - 1][1];
    const [f0, p0] = a[i], [f1, p1] = a[i + 1]; const k = (f - f0) / Math.max(1, f1 - f0);
    return mix(p0, p1, k * k * (3 - 2 * k));
  }
  // ----- render per frame -----
  render(dt) {
    const g = this.g;
    const snap = this.state === 'attack' ? (this.move?.snap || 2) : (this.state === 'hit' || this.state === 'airhit' ? 2.2 : 1);
    const target = this.targetPose();
    // springs at higher stiffness for strikes: substeps
    { const c = this.rig.cur; for (const k of ['hry', 'cy', 'hrz']) { const t = target[k] || 0; while (c[k] - t > Math.PI) c[k] -= Math.PI * 2; while (t - c[k] > Math.PI) c[k] += Math.PI * 2; } }
    this.rig.step(target, Math.min(dt, 0.05) * (snap > 1.5 ? snap * 0.6 : 1));
    this.rig.apply();
    // weapon scale (soul banner)
    this.weaponScale += (this.wsT - this.weaponScale) * Math.min(1, dt * 6);
    if (Math.abs(this.weaponScale - 1) > 0.01) this.rig.bones.RightHand.scale.setScalar(this.weaponScale); else this.rig.bones.RightHand.scale.setScalar(1);
    // transform
    this.group.position.set(this.x, this.y, 0);
    this.turn.rotation.y = Math.PI / 2 - (window.TURN_OFF ?? 0.8);
    this.group.scale.x = this.dir; // mirror keeps the same (weapon) side to camera
    this.group.visible = !this.hidden;
    this.group.updateMatrixWorld(true);
    this.shadow.position.set(this.x, 0.012, 0.05); const ss = Math.max(0.3, 1 - this.y * 0.25); this.shadow.scale.setScalar(ss); this.shadow.material.opacity = 0.5 * ss; this.shadow.visible = !this.hidden;
    // flash / rim
    this.mat.userData.flash.value = this.flashT > 0 ? 0.65 : 0; if (this.flashT > 0) this.flashT--;
    const auraOn = this.auraT > 0 || (this.state === 'attack' && this.move && this.move.type !== 'normal') || this.focusArmor;
    const rimT = auraOn ? 0.55 : 0.0; const rc = this.mat.userData.rim.value; rc.lerp(new THREE.Color(this.focusArmor ? 0x7fd8ff : this.def.aura).multiplyScalar(rimT), Math.min(1, dt * 8));
    if (this.auraT > 0) this.auraT -= dt;
    // trails
    const on = this.state === 'attack' && this.move?.trail && this.mf >= this.move.trail[0] && this.mf <= this.move.trail[1];
    if (this.def.fist) {
      const B = this.rig.bones; const r = B.RightHand.getWorldPosition(V()), l = B.LeftHand.getWorldPosition(V());
      const rf = B.RightForeArm.getWorldPosition(V()), lf = B.LeftForeArm.getWorldPosition(V());
      const ft = this.move?.fistTrail;
      this.trail.push(r, r.clone().lerp(rf, 0.6), on && (ft === 'R' || ft === 'B'));
      this.trail2.push(l, l.clone().lerp(lf, 0.6), on && (ft === 'L' || ft === 'B'));
    } else {
      if (this.def.dual) {
        const onL = this.state === 'attack' && this.move?.trailL && this.mf >= this.move.trailL[0] && this.mf <= this.move.trailL[1];
        const tl = this.rig.tipWorldL(V()), bl = this.rig.buttWorldL(V());
        this.trail2.push(tl, tl.clone().lerp(bl, 0.5), onL);
      }
      const tip = this.rig.tipWorld(V()), butt = this.rig.buttWorld(V());
      const base = tip.clone().lerp(butt, this.def.id === 'sword' ? 0.75 : 0.45);
      this.trail.push(tip, base, on);
    }
    // ambient aura particles when meter full / ultra ready
    if (!this.hidden && g.state === 'fight' && Math.random() < (this.rev >= 500 ? 0.35 : 0) * dt * 60) fx.burst(V(this.x + rnd(-0.3, 0.3), rnd(0.1, 1.4), rnd(-0.2, 0.2)), this.def.aura, 1, 0.6, 0.18, 0.8, { g: 2.5, alpha: 0.6 });
  }
  hurtbox() {
    if (this.state === 'kd' || this.hidden) return null;
    const c = this.crouch || (this.state === 'attack' && this.move?.crouch);
    return { x0: this.x - 0.36, x1: this.x + 0.36, y0: this.y, y1: this.y + (c ? 1.05 : 1.55) };
  }
}
const O = (a, b) => Object.assign({}, a, b);

// ================= Game =================
class Game {
  constructor() {
    this.pad1 = pad1; this.pad2 = pad2; this.fx = fx; this.scene = scene; this.camera = camera;
    this.opts = { autoGuard: false, diff: 1, mode: 'arcade' };
    this.state = 'loading'; this.frame = 0; this.freeze = 0; this.superFreezeT = 0; this.camX = 0; this.camZoom = 0; this.shakeA = 0; this.slow = 1;
    this.projs = []; this.ui = new UI(this); this.camOverride = null; this.timer = 99; this.round = 1; this.wins = [0, 0]; this.stage = null;
    this.fighters = [];
  }
  opp(F) { return this.fighters[0] === F ? this.fighters[1] : this.fighters[0]; }
  clampX(x) { return Math.max(-STAGE_HALF + 0.4, Math.min(STAGE_HALF - 0.4, x)); }
  async boot() {
    await loadAssets(p => this.ui.loading(p));
    this.ui.title();
    this.state = 'menu';
    this.menuScene();
    this.loop();
  }
  menuScene() {
    if (!this.stage) { this.stage = buildStage(scene, 0); }
  }
  // ---------- match flow ----------
  async startMatch(p1, p2, stageIdx) {
    initAudio(); startMusic(); setMusic(stageIdx === 1 ? 'night' : 'fight');
    for (const F of this.fighters) { scene.remove(F.group); scene.remove(F.shadow); scene.remove(F.trail.mesh); F.trail2 && scene.remove(F.trail2.mesh); }
    if (this.stage) this.stage.dispose(); this.stage = buildStage(scene, stageIdx);
    fx.clear(); this.projs.forEach(p => p.dispose()); this.projs = [];
    const d1 = ROSTER.find(r => r.id === p1), d2 = ROSTER.find(r => r.id === p2);
    this.fighters = [new Fighter(this, d1, 0), new Fighter(this, d2, 1)];
    this.fighters[0].sp = 0; this.fighters[1].sp = 0; this.fighters[0].rev = 0; this.fighters[1].rev = 0;
    this.wins = [0, 0]; this.round = 1; this.ai2 = this.opts.mode !== 'versus';
    this.ui.hud(this.fighters);
    this.startRound();
  }
  startRound() {
    for (const F of this.fighters) { F.sp = F.sp ?? 0; F.reset(F.side); if (this.opts.mode === 'training') { F.sp = 1000; F.rev = 1000; } }
    this.projs.forEach(p => p.dispose()); this.projs = []; fx.clear();
    this.timer = 99; this.timerF = 0; this.state = 'intro'; this.stateT = 0; this.ko = null; this.camX = 0;
    for (const F of this.fighters) F.state = 'intro';
    this.ui.announce(`ROUND ${this.round}`, 'round'); sfx('announce');
    this.introSeq = setTimeout(() => { this.ui.announce('FIGHT!', 'fight'); sfx('super'); for (const F of this.fighters) F.toStand(); this.state = 'fight'; }, 1500);
  }
  endRound(winner) {
    this.state = 'ko'; this.stateT = 0; this.slow = 0.3;
    const W = winner;
    if (W) this.wins[W.side]++;
    setTimeout(() => {
      this.slow = 1; if (W) { W.state = 'win'; W.t = 0; W.cinePose = null; }
      const done = this.wins[0] >= 2 || this.wins[1] >= 2;
      setTimeout(() => {
        if (this.opts.mode === 'training') { this.startRound(); return; }
        if (done) { this.state = 'result'; this.ui.result(this.wins[0] >= 2 ? this.fighters[0] : this.fighters[1], this.fighters); }
        else { this.round++; this.startRound(); }
      }, 2200);
    }, 1400);
  }
  togglePause() {
    if (this.state === 'fight' || this.state === 'paused') { this.paused = !this.paused; this.ui.pause(this.paused, this.fighters[0]); }
  }
  // ---------- main loop ----------
  loop() {
    let last = performance.now(), acc = 0;
    const tick = (now) => {
      requestAnimationFrame(tick);
      let dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!this.paused) {
        acc += dt * this.slow;
        let n = 0; while (acc >= DT && n < 4) { this.step(); acc -= DT; n++; }
        if (n === 4) acc = 0;
      }
      this.render(this.paused ? 0 : dt * this.slow);
    };
    requestAnimationFrame(tick);
  }
  step() {
    this.frame++;
    this.ui.readTouch(pad1);
    pad1.frame();
    if (this.fighters.length) {
      if (this.ai2 && this.state === 'fight') this.ai(this.fighters[1], pad2); else if (this.state !== 'fight') pad2.clear();
      if (this.aiBoth && this.state === 'fight') { this.ai(this.fighters[0], pad1); pad1.frame(); }
      pad2.frame();
    }
    if (this.state === 'fight' || this.state === 'ko' || this.state === 'intro') {
      if (this.superFreezeT > 0) { this.superFreezeT--; this.superUser && this.superUser.t++; return; }
      if (this.freeze > 0) { this.freeze--; return; }
      if (this.cine) { this.runCine(); }
      const [A, B] = this.fighters;
      if (this.state !== 'intro') { for (const F of this.fighters) if (!F.cineLock) F.update(); }
      else for (const F of this.fighters) F.t++;
      this.pushApart(A, B);
      this.updateProjs();
      if (this.state === 'fight' || this.state === 'ko') { this.checkHits(A, B); this.checkHits(B, A); }
      for (const F of this.fighters) { F.dmgTrail += (F.hp - F.dmgTrail) * (F.state === 'hit' || F.state === 'airhit' || F.state === 'held' ? 0.0 : 0.06); if (F.combo && F.state !== 'hit' && F.state !== 'airhit' && F.state !== 'held' && F.state !== 'crumple' && F.state !== 'kd') { this.opp(F).comboShown = 0; F.combo = 0; F.comboDmg = 0; F.juggle = 0; F.repKey = null; F.repN = 0; F.repTok = null; } }
      if (this.opts.mode === 'training') for (const F of this.fighters) { if (F.state === 'stand' && this.opp(F).state !== 'attack' && !this.cine) { F.hp = Math.min(F.maxhp, F.hp + 6); } F.sp = 1000; F.rev = Math.max(F.rev, 500); }
      if (this.state === 'fight') {
        if (++this.timerF >= 60 && !this.cine) { this.timerF = 0; if (this.opts.mode !== 'training') this.timer--; if (this.timer <= 0) { const w = A.hp > B.hp ? A : B.hp > A.hp ? B : null; this.ui.announce('TIME', 'ko'); this.endRound(w); } }
        for (const F of this.fighters) if (F.hp <= 0 && this.state === 'fight') { this.koFinish(F); }
      }
    }
  }
  koFinish(loser) {
    const W = this.opp(loser); this.ui.announce(loser.maxhp === W.hp ? 'PERFECT K.O.' : 'K.O.', 'ko'); sfx('ko'); this.flash(0xffffff, 0.5); this.shake(0.4);
    if (loser.state !== 'airhit' && loser.state !== 'kd') { loser.state = 'airhit'; loser.vy = 7; loser.pushV = W.dir * 4; loser.y = 0.01; }
    fx.inkSplash(V(loser.x, 1.2, 0.4), 0x0b0b14, 4);
    this.endRound(W);
  }
  pushApart(A, B) {
    if (A.hidden || B.hidden || A.state === 'held' || B.state === 'held') return;
    if (A.move?.pass && A.state === 'attack' || B.move?.pass && B.state === 'attack') return;
    const dx = B.x - A.x, minD = 0.62;
    const overlapY = Math.abs(A.y - B.y) < 1.2;
    if (Math.abs(dx) < minD && overlapY) {
      const push = (minD - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1);
      A.x -= push; B.x += push;
      A.x = Math.max(-STAGE_HALF, Math.min(STAGE_HALF, A.x)); B.x = Math.max(-STAGE_HALF, Math.min(STAGE_HALF, B.x));
      if (Math.abs(B.x - A.x) < minD * 0.9) { if (A.x <= -STAGE_HALF + 0.01 || A.x >= STAGE_HALF - 0.01) B.x = A.x + minD * (dx >= 0 ? 1 : -1); else A.x = B.x - minD * (dx >= 0 ? 1 : -1); }
    }
  }
  threat(F) { // is opponent attacking / projectile approaching?
    const o = this.opp(F); if (!o) return false;
    if (o.state === 'attack' && Math.abs(o.x - F.x) < 3.2) return true;
    return this.projs.some(p => p.owner !== F && Math.abs(p.x - F.x) < 3.5 && p.hitsLeft > 0);
  }
  // ---------- hit detection ----------
  checkHits(A, D) {
    if (A.state !== 'attack' || !A.move) return;
    const m = A.move, f = A.mf;
    for (let i = 0; i < m.hits.length; i++) {
      const h = m.hits[i]; if (f < h.f || f > h.e) continue;
      const id = h.id ?? i; if (A.hitIds.has(id)) continue;
      const hb = D.hurtbox(); if (!hb) continue;
      const x0 = A.dir > 0 ? A.x + h.x[0] : A.x - h.x[1], x1 = A.dir > 0 ? A.x + h.x[1] : A.x - h.x[0];
      const y0 = A.y + h.y[0], y1 = A.y + h.y[1];
      if (x1 < hb.x0 || x0 > hb.x1 || y1 < hb.y0 || y0 > hb.y1) continue;
      if (D.inv > 0) continue;
      A.hitIds.add(id);
      this.resolveHit(A, D, h, m, { x: (Math.max(x0, hb.x0) + Math.min(x1, hb.x1)) / 2, y: Math.min(y1, hb.y1, A.y + 1.3) - 0.15 });
    }
  }
  canBlock(D, h) {
    if (h.grab && h.throw) return false;
    if (!(D.state === 'stand' || D.state === 'crouch' || D.state === 'block')) return false;
    if (!D.guardHeld) return false;
    if (h.low && !D.crouch) return false;
    if (h.ovh && D.crouch) return false;
    return true;
  }
  resolveHit(A, D, h, m, at) {
    const pos = V(at.x, at.y, 0.35);
    // throws
    if (h.grab) {
      if (h.throw) { if (D.y > 0.05 || D.state === 'hit' && false) return; this.startCine(A, D, m.cinema); return; }
      if (D.y > 0.05 && !h.air) return;
      if (this.canBlock(D, h)) { this.blockHit(A, D, { dmg: 60, bstun: 18, push: 2, chip: 30 }, pos); return; }
      this.startCine(A, D, m.cinema); return;
    }
    // counter stance
    if (D.counterArmed && D.state === 'attack' && D.move?.counter && D.mf >= D.move.counter[0] && D.mf <= D.move.counter[1]) {
      D.counterArmed = false; this.freeze = 12; this.flash(0xffffff, 0.3); fx.glow(pos, 0xffffff, 0.5, 3, 0.3); sfx('block');
      D.faceOpp(); D.startMove(D.move.counterMove, { silent: true }); A.stun = 0; return;
    }
    // armor (focus / armored special)
    const armored = D.focusArmor || (D.state === 'attack' && D.move?.armor && D.mf >= D.move.armor[0] && D.mf <= D.move.armor[1] && !D.armorUsed);
    if (armored && m.type === 'normal' || armored && m.type === 'special' && D.focusArmor) {
      D.armorUsed = true; D.focusArmor = false; D.hp -= h.dmg * 0.5; D.grey += h.dmg * 0.5; D.flashT = 4; this.freeze = h.hs || 8;
      fx.glow(pos, 0x7fd8ff, 0.4, 2.4, 0.2); fx.ring(pos, 0x7fd8ff, 0.3, 1.8, 0.25); sfx('block'); A.connected = true; return;
    }
    if (this.canBlock(D, h)) { this.blockHit(A, D, h, pos); A.connected = true; return; }
    // juggle rules
    const airborne = D.state === 'airhit' || D.y > 0.05;
    if (D.state === 'airhit') { if (D.juggle >= 5 && m.type === 'normal') return; if (!(h.air || h.juggle || m.type !== 'normal' || D.juggle < 2)) return; D.juggle += (h.juggle || 1); }
    // repeat-skill limit: the same special can connect at most twice in one combo,
    // unless a different special / super / ultra connects in between
    if (m.type === 'special') {
      const key = m.repKey ?? A.moveId, tok = m.tok ?? (A.side + ':' + A.useId);
      if (D.repTok !== tok) { D.repTok = tok; if (D.repKey === key) D.repN++; else { D.repKey = key; D.repN = 1; } }
      if (D.repN > 2 && D.combo > 0) return;
    } else if (m.type === 'super' || m.type === 'ultra') { D.repKey = null; D.repN = 0; }
    // counter hit
    const ch = D.state === 'attack' && D.mf < (D.move?.hits[0]?.f ?? 0);
    // damage scaling
    D.combo++;
    const sc = D.combo <= 2 ? 1 : Math.max(m.type === 'super' || m.type === 'ultra' ? 0.5 : 0.3, 1 - (D.combo - 2) * 0.1);
    const dmg = Math.round(h.dmg * sc * (ch ? 1.25 : 1) * (m.type === 'ultra' ? A.ultraMul || 1 : 1));
    this.applyDamage(A, D, dmg);
    A.connected = true; A.chainWin = 10; D.lastHitBy = A; D.hitTimer = 30;
    A.sp = Math.min(1000, A.sp + dmg * 0.7); D.sp = Math.min(1000, D.sp + dmg * 0.35);
    if (m.type !== 'ultra') D.rev = Math.min(1000, D.rev + dmg * 1.0);
    // reaction
    D.state = 'hit'; D.t = 0; D.move = null; D.focusArmor = false; D.counterArmed = false; D.hitLow = h.low; D.crouch = D.crouch && !h.launch;
    D.stun = h.stun || 16; D.vx = 0; D.pushV = A.dir * (h.push || 1.5) * 2.2;
    if (D.x <= -STAGE_HALF + 0.5 || D.x >= STAGE_HALF - 0.5 || Math.abs(D.x - A.x) > 5.2) A.pushV -= A.dir * (h.push || 1.5) * 1.6;
    if (h.launch || airborne || h.kd) {
      D.state = 'airhit'; D.vy = Math.max(h.launch || 3, airborne ? 4 : 0); D.y = Math.max(D.y, 0.01); D.pushV = A.dir * (h.push || 1.5) * 1.8; D.bounce = !!h.bounce;
      if (!h.launch && h.kd) { D.vy = 3; }
    }
    if (ch) { this.fxText(A, 'COUNTER'); }
    // effects
    const hs = (h.hs || 7) + (ch ? 3 : 0); this.freeze = Math.max(this.freeze, hs);
    D.flashT = 3;
    this.hitFx(A, D, h, pos);
    if (h.shake) this.shake(h.shake); else this.shake(0.03 + hs * 0.004);
    this.ui.combo(A, D.combo, D);
  }
  applyDamage(A, D, dmg) {
    D.hp = Math.max(0, D.hp - dmg);
    if (this.opts.mode === 'training' && D.hp <= 0) D.hp = 1;
  }
  blockHit(A, D, h, pos) {
    D.state = 'block'; D.t = 0; D.stun = h.bstun || 12; D.pushV = A.dir * (h.push || 1.5) * 2.6; D.vx = 0;
    if (h.chip) D.hp = Math.max(1, D.hp - h.chip);
    if (D.x <= -STAGE_HALF + 0.5 || D.x >= STAGE_HALF - 0.5) A.pushV -= A.dir * (h.push || 1.5) * 2;
    D.sp = Math.min(1000, D.sp + 8); A.sp = Math.min(1000, A.sp + 6);
    this.freeze = Math.max(this.freeze, 5); fx.block(pos); sfx('block');
  }
  hitFx(A, D, h, pos) {
    const col = h.col || A.def.trail; const big = h.fx?.endsWith('Big');
    fx.hit(pos, col, big ? 1.6 : 1, A.dir);
    if (h.fx?.startsWith('slash')) { fx.slash(pos, (h.ang || 0) * 1, col, big ? 2.4 : 1.7, A.dir, big ? 0.28 : 0.2, big ? 1.4 : 1); sfx('slash', big ? 1.3 : 1); }
    else if (h.fx?.startsWith('pierce')) { const q = fx.quad(pos, TEX.spark, col, { s0: 1.5, s1: big ? 4 : 2.6, life: 0.2, sx: 1, sy: 0.25 }); q.mesh.rotation.y = A.dir < 0 ? Math.PI : 0; fx.ring(pos, col, 0.2, big ? 2.6 : 1.6, 0.25); sfx('slash', big ? 1.3 : 1); }
    else { fx.ring(pos, 0xffffff, 0.2, big ? 3 : 1.8, 0.2); sfx(big ? 'hitBig' : 'hit', 1); }
    if (big) { fx.inkSplash(pos.clone().add(V(0, 0, -0.1)), 0x0b0b14, 1.6); this.zoomPunch(0.6); }
    if (A.def.id === 'ice') fx.burst(pos, 0xffffff, 8, 3, 0.15, 0.5);
    if (A.def.id === 'soul') fx.burst(pos, 0x5affc8, 8, 2.5, 0.2, 0.6, { g: 1 });
    if (A.def.id === 'earth') fx.rocksBurst(pos, big ? 8 : 3, 4);
    if (A.def.id === 'sword') { fx.burst(pos, 0x24243a, 6, 3, 0.22, 0.5, { mul: 1 }); }
  }
  // ---------- projectiles ----------
  spawnProj(F, kind, o) { const p = this.makeProj(F, kind, o); if (p) { p.srcMove = F.moveId; p.uid = F.side + ':' + F.useId; this.projs.push(p); } return p; }
  updateProjs() {
    const keep = [];
    for (const p of this.projs) {
      if (p.delay > 0) { p.delay--; keep.push(p); continue; }
      p.t++; p.step?.(p);
      p.x += p.vx * p.dirX * DT; p.y += p.vy * DT;
      const D = this.opp(p.owner);
      const active = p.hitsLeft > 0 && (!p.activeFrom || p.t >= p.activeFrom) && (!p.activeTo || p.t <= p.activeTo);
      if (active && D) {
        const hb = D.hurtbox();
        if (hb && D.inv <= 0 && p.cool <= 0 && !(p.x + p.w < hb.x0 || p.x - p.w > hb.x1 || p.y + p.h < hb.y0 || p.y - p.h > hb.y1)) {
          const last = p.kdLast && p.hitsLeft === 1; const h = { dmg: p.dmg, stun: p.stun, bstun: p.bstun || 14, push: p.push ?? 1.2, launch: last ? 8 : p.launch, kd: p.kd || last, low: p.low, air: true, chip: p.chip ?? Math.round(p.dmg * 0.15), hs: p.hs || 6, col: p.col, fx: p.fx || 'blunt' };
          const owner = p.owner; const saveMove = owner.move;
          const fakeM = { type: p.type || 'special', hits: [], repKey: p.srcMove, tok: 'p' + p.uid };
          const dirSave = owner.dir; owner.dir = p.dirX;
          this.resolveHit(owner, D, h, fakeM, { x: Math.max(hb.x0, Math.min(hb.x1, p.x)), y: Math.max(hb.y0 + 0.3, Math.min(hb.y1 - 0.2, p.y)) });
          owner.dir = dirSave;
          p.hitsLeft--; p.cool = p.multi || 999; p.onHit?.(p); if (owner.state === 'attack') owner.connected = true;
        }
      }
      p.cool--;
      // clash with enemy projectiles
      for (const q of this.projs) if (q !== p && q.owner !== p.owner && q.clash && p.clash && q.hitsLeft > 0 && p.hitsLeft > 0 && Math.abs(q.x - p.x) < (q.w + p.w) && Math.abs(q.y - p.y) < 0.6) {
        q.hitsLeft = 0; p.hitsLeft = 0; fx.hit(V((p.x + q.x) / 2, p.y, 0.3), 0xffffff, 1.3); sfx('hitBig');
      }
      const dead = p.t > p.life || (p.hitsLeft <= 0 && !p.linger) || p.x < -STAGE_HALF - 3 || p.x > STAGE_HALF + 3;
      if (dead) { p.onEnd?.(p); p.dispose(); } else keep.push(p);
    }
    this.projs = keep;
    for (const p of this.projs) p.render?.(p);
  }
  // ---------- AI ----------
  ai(F, pad) {
    const o = this.opp(F), d = Math.abs(o.x - F.x), diff = this.opts.diff; const fwd = F.dir > 0 ? 'right' : 'left', back = F.dir > 0 ? 'left' : 'right';
    if (this.opts.mode === 'training') { pad.h = {}; if (this.opts.dummyGuard && this.threat(F)) pad.h[back] = true; return; }
    const A = F.aiS || (F.aiS = { t: 0, plan: null, hold: {}, react: 0 });
    A.t--; const H = {};
    // reactions
    const reactP = [0.25, 0.55, 0.85][diff];
    if (o.state === 'attack' && o.mf < 4 && d < 2.6 && F.canAct() && A.react <= 0) { A.react = 14; A.blocking = Math.random() < reactP; A.lowBlock = o.move?.hits?.some(h => h.low); }
    if (A.react > 0) { A.react--; if (A.blocking) { H[back] = true; if (A.lowBlock) H.down = true; pad.h = H; return; } }
    if (this.projs.some(p => p.owner === o && Math.abs(p.x - F.x) < 2.8 && p.hitsLeft > 0) && F.canAct()) {
      if (Math.random() < reactP * 0.4) { pad.h = { up: true, [fwd]: true }; return; }
      H[back] = true; pad.h = H; return;
    }
    // anti-air
    if ((o.state === 'air' || o.state === 'attack' && o.y > 0.4) && d < 2.2 && o.vy < 2 && F.canAct() && Math.random() < reactP * 0.18) { H.down = true; pad.h = H; pad.h.SP = true; return; }
    // combos when connected
    if (F.state === 'attack' && F.connected && F.move) {
      const m = F.move, rnd2 = Math.random();
      if (m.cancel && F.mf >= m.cancel[0]) {
        if (F.rev >= 500 && rnd2 < 0.35 * diff) { pad.h = { ULTRA: true }; return; }
        if (F.sp >= 1000 && rnd2 < 0.4 * diff) { pad.h = { SUPER: true }; return; }
        if (m.chain && rnd2 < 0.75) { pad.h = { [m.chain[0] === 'c' ? m.chain[1] : m.chain[0]]: !pad.prev[m.chain[0] === 'c' ? m.chain[1] : m.chain[0]] }; if (pad.h.P === undefined && pad.h.K === undefined) pad.h = {}; if (m.chain[0] === 'c') pad.h.down = true; return; }
        if (m.type === 'normal' && rnd2 < 0.6) { pad.h = { SP: true, [fwd]: Math.random() < 0.5 }; return; }
      }
      pad.h = {}; return;
    }
    if (A.t > 0 && A.plan) { pad.h = Object.assign({}, A.hold); if (A.tap) { pad.h[A.tap] = !pad.prev[A.tap]; } return; }
    // new plan
    A.tap = null; A.hold = {};
    const r = Math.random();
    const agg = [0.35, 0.55, 0.75][diff];
    if (!F.canAct()) { pad.h = {}; return; }
    if (d > 3.6) {
      if (r < 0.25 * agg) { A.plan = 'proj'; A.tap = 'SP'; A.t = 20; }
      else if (r < 0.45) { A.plan = 'dash'; A.hold = {}; A.t = 4; pad.h = { [fwd]: true }; setTimeout(() => { }, 0); A.tap = fwd; }
      else { A.plan = 'walk'; A.hold = { [fwd]: true }; A.t = 20 + rnd(0, 20); }
    } else if (d > 1.7) {
      if (r < 0.2 * agg) { A.plan = 'rush'; A.hold = { [fwd]: true }; A.tap = 'SP'; A.t = 8; }
      else if (r < 0.32) { A.plan = 'proj'; A.tap = 'SP'; A.t = 24; }
      else if (r < 0.42 && F.def.id === 'soul') { A.plan = 'hand'; A.hold = { down: true }; A.tap = 'SP'; A.t = 10; }
      else if (r < 0.5 && F.def.id === 'ice') { A.plan = 'pillar'; A.hold = { down: true }; A.tap = 'SP'; A.t = 10; }
      else if (r < 0.62) { A.plan = 'jumpin'; A.hold = { up: true, [fwd]: true }; A.t = 6; setTimeout(() => { if (F.state === 'air') { pad.buf.push({ k: Math.random() < 0.5 ? 'P' : 'K', t: 0 }); } }, 380); }
      else if (r < 0.75) { A.plan = 'back'; A.hold = { [back]: true }; A.t = 16; }
      else { A.plan = 'walk'; A.hold = { [fwd]: true }; A.t = 12 + rnd(0, 14); }
    } else {
      if (F.sp >= 1000 && r < 0.12 * diff) { A.plan = 'super'; A.tap = 'SUPER'; A.t = 4; }
      else if (F.rev >= 500 && r < 0.1 * diff) { A.plan = 'ultra'; A.tap = 'ULTRA'; A.t = 4; }
      else if (r < 0.32 * agg + 0.1) { A.plan = 'jab'; A.tap = 'P'; A.t = 10; }
      else if (r < 0.48) { A.plan = 'kick'; A.tap = 'K'; A.t = 10; }
      else if (r < 0.58) { A.plan = 'low'; A.hold = { down: true }; A.tap = Math.random() < 0.5 ? 'K' : 'P'; A.t = 10; }
      else if (r < 0.64 && F.def.id === 'earth') { A.plan = 'throw'; A.hold = { [back]: true }; A.tap = 'SP'; A.t = 8; }
      else if (r < 0.72) { A.plan = 'block'; A.hold = { [back]: true }; A.t = 18; }
      else if (r < 0.8) { A.plan = 'back'; A.hold = { [back]: true }; A.t = 12; }
      else { A.plan = 'wait'; A.t = 10 + (2 - diff) * 8; }
    }
    pad.h = Object.assign({}, A.hold); if (A.tap) pad.h[A.tap] = true;
  }
  // ---------- camera & render ----------
  shake(a) { this.shakeA = Math.max(this.shakeA, a); }
  zoomPunch(a) { this.camZoom = Math.max(this.camZoom, a); }
  flash(col, a) { this.ui.flash(col, a); }
  fxText(F, txt) { this.ui.popText(F, txt); }
  render(dt) {
    const [A, B] = this.fighters;
    this.ui.tick(dt);
    if (A && B) {
      for (const F of this.fighters) F.render(dt || 0.0001);
      // camera
      let mid = (A.x + B.x) / 2, dist = Math.abs(A.x - B.x);
      mid = Math.max(-STAGE_HALF + 3.8, Math.min(STAGE_HALF - 3.8, mid));
      this.camX += (mid - this.camX) * Math.min(1, dt * 6);
      const topY = Math.max(A.y, B.y);
      let z = 6.3 + Math.max(0, dist - 2.6) * 0.62 + topY * 0.5 - this.camZoom * 1.2;
      let y = 1.3 + topY * 0.35, lookY = 0.98 + topY * 0.45, cx = this.camX;
      if (this.superFreezeT > 0 && this.superUser) { const u = this.superUser; z = 4.2; cx = u.x + u.dir * 0.3; y = 1.25; lookY = 1.0; }
      const ov = this.camOverride;
      let target = ov ? ov.pos : V(cx, y, z), look = ov ? ov.look : V(cx, lookY, 0);
      const k = Math.min(1, dt * (ov ? (ov.speed || 5) : this.superFreezeT > 0 ? 8 : 5));
      camera.position.lerp(target, k);
      this.camLook = this.camLook || look.clone(); this.camLook.lerp(look, k);
      const fovT = ov?.fov || (camera.aspect < 1.5 ? 36 : 30); camera.fov += (fovT - camera.fov) * k; camera.updateProjectionMatrix();
      const s = this.shakeA; camera.position.x += (Math.random() - 0.5) * s; camera.position.y += (Math.random() - 0.5) * s;
      camera.lookAt(this.camLook);
      this.shakeA *= Math.pow(0.0008, dt); this.camZoom *= Math.pow(0.02, dt);
      this.ui.update(this.fighters, this.timer);
    } else {
      const t = performance.now() / 1000; camera.position.set(Math.sin(t * 0.1) * 2, 1.8, 9); camera.lookAt(0, 1.4, 0);
    }
    if (this.stage) this.stage.update(dt, camera);
    fx.update(dt);
    if (this.superFreezeT > 0 || this.cineDark) { this.stage?.dim(1); } else this.stage?.dim(0);
    composer.render();
  }
}

// moves for focus attack (shared)
Game.prototype.focusMove = function (lvl) {
  return { type: 'normal', len: 32, snap: 2.6, cancel: null, vx: [[2, 3], [8, 0]], ev: [[8, (g, F) => { fx.ring(F.tip(), 0x7fd8ff, 0.3, 2.2, 0.3); }]], anim: [[0, BASE.focus], [6, O(BASE.focus, { rap: 1.6, rae: 0.1, cy: -0.2, hry: -0.1 })], [20, O(BASE.focus, { rap: 1.5, rae: 0.2 })], [32, BASE.idle]],
    hits: [{ f: 8, e: 10, x: [0.2, 1.2], y: [0.4, 1.4], dmg: lvl === 2 ? 90 : 60, stun: 20, bstun: 14, push: 2, hs: 12, col: 0x7fd8ff, fx: 'bluntBig', crumple: lvl === 2 }], crumpleLvl: lvl };
};
// crumple handling wrapper
const _rh = Game.prototype.resolveHit;
Game.prototype.resolveHit = function (A, D, h, m, at) {
  _rh.call(this, A, D, h, m, at);
  if (h.crumple && D.state === 'hit') { D.state = 'crumple'; D.stun = 50; D.t = 0; this.fxText(A, 'CRUMPLE'); }
};

Game.prototype.sim = function (n) { // debug: advance n frames deterministically
  for (let i = 0; i < n; i++) { this.step(); for (const F of this.fighters) F.render(DT); fx.update(DT); this.stage?.update(DT, camera); this.render(DT); }
  return this.fighters.map(F => ({ id: F.def.id, x: +F.x.toFixed(2), y: +F.y.toFixed(2), st: F.state, hp: Math.round(F.hp), mv: F.moveId, mf: F.mf }));
};
installSkills(Game, { fx, scene, camera, TEX, sfx, V, rnd, BASE, O, STAGE_HALF, GLTF });
export const game = new Game();
window.game = game;
game.boot();
