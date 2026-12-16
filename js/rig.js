// Rig driver for Tripo/Mixamo skinned chibi fighters.
// Pose channels are applied in the character frame (+z forward, +y up, +x = character's left).
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _e = new THREE.Euler();
const I = new THREE.Quaternion();
const DOWN = new THREE.Vector3(0, -1, 0);
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const qx = (a) => new THREE.Quaternion().setFromAxisAngle(X, a);
const qy = (a) => new THREE.Quaternion().setFromAxisAngle(Y, a);
const qz = (a) => new THREE.Quaternion().setFromAxisAngle(Z, a);

// --- Pose definition -------------------------------------------------------
// A pose is a flat object of numbers. Missing keys = 0 (except defaults below).
export const CHANNELS = [
  'hy', 'hz', 'hx', 'hrx', 'hry', 'hrz',          // hips offset (model heights) + hips rotation
  'cx', 'cy', 'cz',                               // chest bend / twist / side lean
  'nx', 'ny', 'nz',                               // head
  'lap', 'lar', 'lay', 'lat', 'lae', 'law', 'lwy', // left arm: pitch fwd, roll out, yaw in, twist, elbow, wrist, wrist yaw
  'rap', 'rar', 'ray', 'rat', 'rae', 'raw', 'rwy',
  'llp', 'llr', 'lly', 'llk', 'llf',              // left leg: pitch fwd, roll out, yaw, knee, foot
  'rlp', 'rlr', 'rly', 'rlk', 'rlf',
  'aim', 'aimx', 'aimy', 'aimz',                  // weapon aim weight + optional explicit direction
  'aiml', 'laimx', 'laimy', 'laimz',              // left-hand weapon aim (dual wield)
  'lst', 'rst',                                   // arm stretch (extra reach) left / right
  'ground'                                        // 1 = plant feet on floor
];
export function emptyPose() { const p = {}; for (const c of CHANNELS) p[c] = 0; p.ground = 1; return p; }

// Springs: stiffness per channel group gives overlapping action
const STIFF = {};
for (const c of CHANNELS) STIFF[c] = 520;
for (const c of ['lae', 'rae']) STIFF[c] = 380;
for (const c of ['law', 'raw', 'lwy', 'rwy']) STIFF[c] = 300;
for (const c of ['nx', 'ny', 'nz']) STIFF[c] = 220;
for (const c of ['cx', 'cy', 'cz']) STIFF[c] = 420;
for (const c of ['aim', 'aimx', 'aimy', 'aimz', 'aiml', 'laimx', 'laimy', 'laimz', 'ground']) STIFF[c] = 900;
for (const c of ['lst', 'rst']) STIFF[c] = 700;

export class Rig {
  constructor(gltf, opt = {}) {
    this.opt = opt;
    this.root = SkeletonUtils.clone(gltf.scene);
    this.root.updateMatrixWorld(true);
    let mesh = null;
    this.root.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
    this.mesh = mesh;
    const sk = mesh.skeleton;
    this.bones = {};
    for (const b of sk.bones) this.bones[b.name.replace(/^mixamorig:?/, '')] = b;
    // bind world rotation/position of each bone in root frame
    const rootInv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    this.bind = new Map();
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    const all = [];
    this.root.traverse(o => all.push(o));
    for (const o of all) {
      m.multiplyMatrices(rootInv, o.matrixWorld); m.decompose(p, q, s);
      this.bind.set(o, { wq: q.clone(), wp: p.clone(), lq: o.quaternion.clone(), lp: o.position.clone() });
    }
    const B = this.bones, bw = (n) => this.bind.get(B[n]).wp;
    // order bones parents-first
    this.order = sk.bones.slice().sort((a, b) => depth(a) - depth(b));
    function depth(o) { let d = 0; while (o.parent) { d++; o = o.parent; } return d; }
    // canonical arm alignment
    this.arm = {};
    for (const side of ['Left', 'Right']) {
      const up = bw(side + 'Arm'), el = bw(side + 'ForeArm'), wr = bw(side + 'Hand');
      const d1 = _v.subVectors(el, up).normalize().clone(), d2 = _v2.subVectors(wr, el).normalize().clone();
      const qAlign = new THREE.Quaternion().setFromUnitVectors(d1, DOWN);
      const fore = d2.clone().applyQuaternion(qAlign);
      const S = new THREE.Quaternion().setFromUnitVectors(fore, DOWN);
      this.arm[side] = { qAlign, S, foreBind: d2.clone(), len1: up.distanceTo(el), len2: el.distanceTo(wr) };
    }
    this.leg = {};
    for (const side of ['Left', 'Right']) {
      const a = bw(side + 'UpLeg'), k = bw(side + 'Leg'), f = bw(side + 'Foot');
      const d1 = _v.subVectors(k, a).normalize().clone();
      const qAlign = new THREE.Quaternion().setFromUnitVectors(d1, DOWN);
      const d2 = _v2.subVectors(f, k).normalize().clone().applyQuaternion(qAlign);
      const S = new THREE.Quaternion().setFromUnitVectors(d2, DOWN);
      this.leg[side] = { qAlign, S };
    }
    // height from skinned vertices
    this.hipsParentInv = new THREE.Matrix4().multiplyMatrices(rootInv, this.bones.Hips.parent.matrixWorld).invert();
    this.height = this.measureHeight();
    this.footBind = Math.min(bw('LeftFoot').y, bw('RightFoot').y);
    // weapon tip: farthest vertex mostly owned by RightHand
    this.findWeapon(opt.weaponHand || 'Right');
    if (opt.dual) { const wR = this.weapon; this.findWeapon('Left'); this.weaponL = this.weapon; this.weapon = wR; }
    // state
    this.cur = emptyPose(); this.vel = {}; for (const c of CHANNELS) this.vel[c] = 0;
    this.D = new Map(); this.W = new Map();
  }

  measureHeight() {
    const g = this.mesh.geometry, pos = g.attributes.position;
    let mn = 1e9, mx = -1e9; const v = new THREE.Vector3();
    this.mesh.updateMatrixWorld(true);
    for (let i = 0; i < pos.count; i += 7) { this.mesh.getVertexPosition(i, v); v.applyMatrix4(this.mesh.matrixWorld); mn = Math.min(mn, v.y); mx = Math.max(mx, v.y); }
    this.minY = mn; return mx - mn;
  }

  findWeapon(side) {
    const g = this.mesh.geometry, pos = g.attributes.position, ji = g.attributes.skinIndex, wi = g.attributes.skinWeight;
    const bones = this.mesh.skeleton.bones;
    const hand = this.bones[side + 'Hand'];
    const handIdx = new Set();
    bones.forEach((b, i) => { let o = b; while (o) { if (o === hand) { handIdx.add(i); break; } o = o.parent; } });
    const hp = this.bind.get(hand).wp; let best = -1, bi = -1; const v = new THREE.Vector3();
    this.mesh.updateMatrixWorld(true);
    for (let i = 0; i < pos.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (handIdx.has(ji.getComponent(i, k))) w += wi.getComponent(i, k);
      if (w < 0.9) continue;
      this.mesh.getVertexPosition(i, v); v.applyMatrix4(this.mesh.matrixWorld);
      const d = v.distanceTo(hp); if (d > best) { best = d; bi = i; }
    }
    this.weapon = null;
    if (bi >= 0 && best > this.height * 0.2) {
      this.mesh.getVertexPosition(bi, v); v.applyMatrix4(this.mesh.matrixWorld);
      // tip in hand-bone local space
      const handInv = new THREE.Matrix4().copy(hand.matrixWorld).invert();
      const local = v.clone().applyMatrix4(handInv);
      this.weapon = { tipLocal: local, len: best, bindDir: v.clone().sub(hp).normalize(), hand };
      // butt (opposite end) for poles: farthest weapon vertex from tip
      let bb = -1, bv = -1;
      for (let i = 0; i < pos.count; i++) {
        let w = 0; for (let k = 0; k < 4; k++) if (handIdx.has(ji.getComponent(i, k))) w += wi.getComponent(i, k);
        if (w < 0.9) continue; this.mesh.getVertexPosition(i, _v3); _v3.applyMatrix4(this.mesh.matrixWorld);
        const d = _v3.distanceTo(v); if (d > bb) { bb = d; bv = i; }
      }
      this.mesh.getVertexPosition(bv, _v3); _v3.applyMatrix4(this.mesh.matrixWorld);
      this.weapon.buttLocal = _v3.clone().applyMatrix4(handInv);
    }
  }

  // Advance spring toward target pose
  step(target, dt, snap = false) {
    if (!snap && dt > 1 / 150) { const n = Math.ceil(dt * 150); for (let i = 0; i < n; i++) this.step(target, dt / n); return; }
    const c = this.cur, vel = this.vel;
    for (const k of CHANNELS) {
      const t = target[k] ?? (k === 'ground' ? 1 : 0);
      if (snap) { c[k] = t; vel[k] = 0; continue; }
      const w = Math.sqrt(STIFF[k]);
      // critically damped spring (slightly under-damped for life)
      const zeta = 0.82;
      const a = w * w * (t - c[k]) - 2 * zeta * w * vel[k];
      vel[k] += a * dt; c[k] += vel[k] * dt;
    }
  }

  apply() {
    const p = this.cur, B = this.bones, D = this.D;
    D.clear();
    const hips = new THREE.Quaternion().setFromEuler(_e.set(p.hrx, p.hry, p.hrz, 'YXZ'));
    const chestLocal = new THREE.Quaternion().setFromEuler(_e.set(p.cx, p.cy, p.cz, 'YXZ'));
    const chest = hips.clone().multiply(chestLocal);
    const head = new THREE.Quaternion().setFromEuler(_e.set(p.nx, p.ny, p.nz, 'YXZ'));
    const yawOnly = qy(p.hry);
    D.set(B.Hips, hips);
    const sp = [['Spine', 0.4], ['Spine1', 0.7], ['Spine2', 1]];
    for (const [n, f] of sp) if (B[n]) D.set(B[n], hips.clone().multiply(I.clone().slerp(chestLocal, f)));
    if (B.Neck) D.set(B.Neck, chest.clone().multiply(I.clone().slerp(head, 0.4)));
    if (B.Head) D.set(B.Head, chest.clone().multiply(head));
    // arms
    this.armD = {};
    for (const [side, s, pre] of [['Left', 1, 'la'], ['Right', -1, 'ra']]) {
      const A = this.arm[side];
      const E = qy(-s * p[pre + 'y']).multiply(qz(s * (p[pre + 'r'] + 0.18))).multiply(qx(-p[pre + 'p']));
      const tw = new THREE.Quaternion().setFromAxisAngle(DOWN, s * p[pre + 't']);
      const up = chest.clone().multiply(E).multiply(tw).multiply(A.qAlign);
      const fore = chest.clone().multiply(E).multiply(tw).multiply(qx(-p[pre + 'e'])).multiply(A.S).multiply(A.qAlign);
      const hand = chest.clone().multiply(E).multiply(tw).multiply(qx(-p[pre + 'e'])).multiply(qx(-p[pre + 'w'])).multiply(qz(s * p[side === 'Left' ? 'lwy' : 'rwy'])).multiply(A.S).multiply(A.qAlign);
      if (B[side + 'Shoulder']) D.set(B[side + 'Shoulder'], chest);
      D.set(B[side + 'Arm'], up); D.set(B[side + 'ForeArm'], fore); D.set(B[side + 'Hand'], hand);
      this.armD[side] = { up, fore, hand };
    }
    // weapon aim (wrist corrects so blade leads)
    const aimHand = (side, W, w, ax, ay, az) => {
      if (!W || w <= 0.001) return;
      const hd = D.get(B[side + 'Hand']);
      const cur = W.bindDir.clone().applyQuaternion(hd);
      let want;
      if (Math.abs(ax) + Math.abs(ay) + Math.abs(az) > 0.05) want = new THREE.Vector3(ax, ay, az).normalize().applyQuaternion(yawOnly);
      else {
        const foreDir = this.arm[side].foreBind.clone().applyQuaternion(this.armD[side].fore);
        const fwd = Z.clone().applyQuaternion(chest);
        want = foreDir.multiplyScalar(0.8).add(fwd).add(new THREE.Vector3(0, 0.2, 0)).normalize();
      }
      const corr = new THREE.Quaternion().setFromUnitVectors(cur, want);
      D.set(B[side + 'Hand'], I.clone().slerp(corr, Math.min(1, w)).multiply(hd));
    };
    aimHand(this.opt.weaponHand || 'Right', this.weapon, p.aim, p.aimx, p.aimy, p.aimz);
    if (this.weaponL) aimHand('Left', this.weaponL, p.aiml, p.laimx, p.laimy, p.laimz);
    // legs (character-frame relative, only follow hips yaw)
    for (const [side, s, pre] of [['Left', 1, 'll'], ['Right', -1, 'rl']]) {
      const L = this.leg[side];
      const E = yawOnly.clone().multiply(qy(s * p[pre + 'y'])).multiply(qz(s * p[pre + 'r'])).multiply(qx(-p[pre + 'p']));
      const thigh = E.clone().multiply(L.qAlign);
      const shin = E.clone().multiply(qx(p[pre + 'k'])).multiply(L.S).multiply(L.qAlign);
      const foot = E.clone().multiply(qx(p[pre + 'f'] - p[pre + 'k'] * 0.15));
      D.set(B[side + 'UpLeg'], thigh); D.set(B[side + 'Leg'], shin); if (B[side + 'Foot']) D.set(B[side + 'Foot'], foot);
    }
    // write locals parents-first
    const Wq = this.W; Wq.clear();
    for (const b of this.order) {
      const bi = this.bind.get(b);
      let d = D.get(b);
      if (!d) { // inherit parent's D
        let o = b.parent; while (o && !D.has(o)) o = o.parent; d = o ? D.get(o) : I; D.set(b, d);
      }
      const world = d.clone().multiply(bi.wq);
      const pw = Wq.get(b.parent) || this.bind.get(b.parent).wq;
      b.quaternion.copy(pw.clone().invert().multiply(world));
      Wq.set(b, world);
    }
    // arm stretch (lengthen forearm & hand offsets for extra reach)
    const base = this.opt.stretch || 0;
    for (const [side, ch] of [['Left', 'lst'], ['Right', 'rst']]) {
      const k = 1 + base + Math.max(-0.2, p[ch]);
      for (const n of ['ForeArm', 'Hand']) { const b = B[side + n]; b.position.copy(this.bind.get(b).lp).multiplyScalar(k); }
    }
    // hips translation
    const hb = this.bind.get(B.Hips), par = B.Hips.parent;
    const parB = this.bind.get(par);
    const H = this.height;
    const wp = hb.wp.clone().add(_v.set(p.hx * H, p.hy * H, p.hz * H));
    // to parent local: inverse of parent's bind world transform
    B.Hips.position.copy(wp.applyMatrix4(this.hipsParentInv));
    // plant feet
    this.root.position.y = 0;
    this.root.updateMatrixWorld(true);
    if (p.ground > 0.01) {
      const rootInv = _q.copy(this.root.getWorldQuaternion(_q2)).invert();
      const ry = this.root.matrixWorld.elements[13];
      const fl = B.LeftFoot.getWorldPosition(_v2).y - ry, fr = B.RightFoot.getWorldPosition(_v3).y - ry;
      const sc = this.root.getWorldScale(_v).y;
      const mn = Math.min(fl, fr) / sc;
      this.root.position.y = -(mn - this.footBind) * p.ground;
      this.root.updateMatrixWorld(true);
    }
  }

  tipWorldL(out = new THREE.Vector3()) { const W = this.weaponL; if (!W) return this.bones.LeftHand.getWorldPosition(out); return out.copy(W.tipLocal).applyMatrix4(W.hand.matrixWorld); }
  buttWorldL(out = new THREE.Vector3()) { const W = this.weaponL; if (!W) return this.bones.LeftHand.getWorldPosition(out); return out.copy(W.buttLocal).applyMatrix4(W.hand.matrixWorld); }
  tipWorld(out = new THREE.Vector3()) {
    if (!this.weapon) return this.bones.RightHand.getWorldPosition(out);
    return out.copy(this.weapon.tipLocal).applyMatrix4(this.weapon.hand.matrixWorld);
  }
  buttWorld(out = new THREE.Vector3()) {
    if (!this.weapon) return this.bones.RightHand.getWorldPosition(out);
    return out.copy(this.weapon.buttLocal).applyMatrix4(this.weapon.hand.matrixWorld);
  }
}
