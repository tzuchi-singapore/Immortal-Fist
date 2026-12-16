// Fighter definitions: stances, attack poses, frame data, specials, super & ultra.
import * as THREE from 'three';
import { BASE } from './poses.js';
import { TEX, meshFx, rnd } from './fx.js';

const O = (a, b) => Object.assign({}, a, b);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- shared attack pose builders (right-hand weapon) ----------
function weaponPoses(st) {
  return {
    // horizontal slash
    hWind: O(st, { hry: -0.8, cy: -0.55, cx: 0.15, rap: 1.15, rar: 0.95, ray: -0.5, rae: 1.3, raw: 0.6, lap: 1.0, lay: 0.6, lae: 1.6, aim: 1, aimx: -0.7, aimy: 0.45, aimz: -0.4, llp: 0.45, llk: 0.6, rlp: -0.35, rlk: 0.45 }),
    hStrike: O(st, { hry: -0.1, cy: 0.25, cx: 0.25, rap: 1.45, rar: 0.15, ray: 0.75, rae: 0.25, raw: -0.25, lap: 0.5, lar: 0.6, lae: 1.3, aim: 1, aimx: 0.55, aimy: -0.05, aimz: 1, llp: 0.65, llk: 0.75, rlp: -0.45, rlk: 0.3 }),
    hFollow: O(st, { hry: 0.0, cy: 0.4, cx: 0.3, rap: 1.2, rar: 0.0, ray: 1.15, rae: 0.45, raw: -0.4, lap: 0.4, lar: 0.7, lae: 1.2, aim: 1, aimx: 1, aimy: -0.25, aimz: 0.25, llp: 0.6, llk: 0.8, rlp: -0.4, rlk: 0.35 }),
    // diagonal upward (backhand)
    bWind: O(st, { hry: 0.0, cy: 0.35, rap: 0.7, ray: 1.1, rae: 1.0, raw: 0.4, aim: 1, aimx: 1, aimy: -0.5, aimz: 0.2, llp: 0.5, llk: 0.7, rlp: -0.4, rlk: 0.4 }),
    bStrike: O(st, { hry: -0.6, cy: -0.5, cx: 0.05, rap: 2.1, rar: 0.6, ray: -0.3, rae: 0.3, raw: -0.2, lap: 0.6, lar: 0.5, lae: 1.4, aim: 1, aimx: -0.5, aimy: 0.9, aimz: 0.8, llp: 0.55, llk: 0.5, rlp: -0.35, rlk: 0.25 }),
    // overhead chop
    vWind: O(st, { hry: -0.3, cx: -0.2, nx: 0.15, rap: 2.85, rar: 0.2, rae: 1.2, raw: 0.6, lap: 2.4, lar: 0.3, lae: 1.4, aim: 1, aimx: 0, aimy: 0.7, aimz: -0.8, llp: 0.3, llk: 0.3, rlp: -0.3, rlk: 0.3 }),
    vStrike: O(st, { hry: -0.2, cx: 0.5, nx: -0.25, rap: 1.15, rae: 0.15, raw: -0.4, lap: 0.9, lar: 0.3, lae: 0.7, aim: 1, aimx: 0, aimy: -0.55, aimz: 1, hy: -0.05, llp: 0.85, llk: 1.1, rlp: -0.45, rlk: 0.6 }),
    vFollow: O(st, { hry: -0.2, cx: 0.65, nx: -0.3, rap: 0.55, rae: 0.2, raw: -0.4, lap: 0.6, lar: 0.4, lae: 0.8, aim: 1, aimx: 0, aimy: -1, aimz: 0.35, hy: -0.07, llp: 0.95, llk: 1.3, rlp: -0.5, rlk: 0.7 }),
    // thrust
    tWind: O(st, { hry: -0.85, cy: -0.6, cx: 0.1, rap: 1.15, rar: 0.4, ray: -0.2, rae: 2.2, raw: 0.15, lap: 1.3, lay: 0.6, lae: 0.8, aim: 1, aimx: 0, aimy: 0.05, aimz: 1, llp: 0.4, llk: 0.7, rlp: -0.35, rlk: 0.6 }),
    tStrike: O(st, { hry: -0.2, cy: 0.2, cx: 0.35, rap: 1.5, rar: 0.05, ray: 0.35, rae: 0.05, raw: 0, lap: 0.3, lar: 0.8, lae: 0.7, aim: 1, aimx: 0, aimy: 0, aimz: 1, hz: 0.06, llp: 0.95, llk: 0.75, rlp: -0.6, rlk: 0.15 }),
    // rising launcher
    rWind: O(st, { hry: -0.5, cx: 0.55, nx: -0.3, hy: -0.08, rap: 0.2, rar: 0.4, rae: 0.5, raw: 0.3, lap: 0.8, lae: 1.6, aim: 1, aimx: 0, aimy: -1, aimz: 0.7, llp: 1.0, llk: 1.6, rlp: 0.2, rlk: 1.5 }),
    rStrike: O(st, { hry: 0.0, cx: -0.35, nx: 0.35, rap: 2.75, rar: 0.25, rae: 0.25, raw: -0.2, lap: 1.8, lar: 0.6, lae: 0.6, aim: 1, aimx: 0, aimy: 1, aimz: 0.25, llp: 0.25, llk: 0.15, rlp: -0.25, rlk: 0.2 }),
    // air slash
    aWind: O(st, { ground: 0, cx: -0.1, rap: 2.6, rae: 1.0, raw: 0.6, aim: 1, aimx: 0, aimy: 0.8, aimz: -0.6, llp: 0.9, llk: 1.6, rlp: 0.4, rlk: 1.8 }),
    aStrike: O(st, { ground: 0, cx: 0.55, rap: 1.0, rae: 0.1, aim: 1, aimx: 0, aimy: -0.8, aimz: 0.9, llp: 1.0, llk: 1.4, rlp: 0.5, rlk: 1.6 }),
    // crouch slash
    cWind: O(BASE.crouch, { cy: -0.4, rap: 0.8, rar: 0.8, ray: -0.4, rae: 1.3, aim: 1, aimx: -0.8, aimy: 0.1, aimz: -0.5 }),
    cStrike: O(BASE.crouch, { cy: 0.25, cx: 0.55, rap: 1.0, rar: 0.0, ray: 0.7, rae: 0.2, aim: 1, aimx: 0.4, aimy: -0.45, aimz: 1 }),
  };
}
function kickPoses(st) {
  return {
    fkChamber: O(st, { cx: -0.05, hry: -0.2, rlp: 1.4, rlk: 2.1, rlr: 0.1, llp: 0.2, llk: 0.4, lap: 0.9, lae: 1.9, rap: 0.5, rar: 0.4, rae: 1.4 }),
    fkStrike: O(st, { cx: -0.3, hry: -0.1, nx: 0.1, rlp: 1.55, rlk: 0.05, rlf: 0.3, llp: 0.1, llk: 0.45, lap: 0.8, lar: 0.4, lae: 1.6, rap: 0.3, rar: 0.6, rae: 1.0 }),
    rkChamber: O(st, { hry: 0.3, cy: -0.5, cx: -0.1, rlp: 1.2, rlr: 0.9, rlk: 2.2, llp: 0.25, llk: 0.5, lap: 0.9, lar: 0.4, lae: 1.7, rap: 0.4, rar: 0.7, rae: 1.2 }),
    rkStrike: O(st, { hry: 0.55, cy: -0.6, cx: -0.35, cz: -0.25, nx: 0.1, ny: -0.6, rlp: 1.35, rlr: 1.0, rly: 0.3, rlk: 0.1, llp: 0.15, llk: 0.4, lap: 0.6, lar: 0.8, lae: 1.2, rap: 0.4, rar: 0.9, rae: 0.6 }),
    hkStrike: O(st, { hry: 0.15, cx: -0.5, nx: 0.25, rlp: 2.2, rlr: 0.4, rlk: 0.05, llp: 0.05, llk: 0.3, lap: 1.2, lar: 0.9, lae: 0.8, rap: 0.4, rar: 1.0, rae: 0.6, hy: 0.02 }),
    sweepWind: O(BASE.crouch, { hry: 0.3, rlp: 0.8, rlr: 0.6, rlk: 2.0 }),
    sweep: O(BASE.crouch, { hry: 0.5, cx: 0.6, hy: -0.05, rlp: 1.35, rlr: 0.7, rly: 0.4, rlk: 0.1, rlf: 0.2, llp: 1.3, llk: 2.3 }),
    jkStrike: O(st, { ground: 0, cx: -0.2, rlp: 1.5, rlk: 0.1, llp: 1.1, llk: 2.2, lap: 1.0, lar: 0.6, lae: 1.3, rap: 0.6, rar: 0.8, rae: 1.0 }),
  };
}
function fistPoses(st) {
  return {
    jabWind: O(st, { cy: -0.2, lap: 1.1, lay: 0.3, lae: 2.3, law: 0.2 }),
    jab: O(st, { lst: 0.4, hry: -0.25, cy: 0.15, cx: 0.2, nx: -0.05, lap: 1.55, lay: 0.15, lae: 0.08, law: 0, llp: 0.5, llk: 0.6, hz: 0.03 }),
    crossWind: O(st, { hry: -0.75, cy: -0.5, rap: 1.0, rar: 0.4, rae: 2.4, raw: 0.2 }),
    cross: O(st, { rst: 0.4, hry: -0.05, cy: 0.3, cx: 0.3, nx: -0.1, rap: 1.6, rar: 0.05, ray: 0.25, rae: 0.06, raw: 0, lap: 1.1, lay: 0.6, lae: 2.3, llp: 0.75, llk: 0.8, rlp: -0.55, rlk: 0.2, hz: 0.05 }),
    hookWind: O(st, { hry: -0.9, cy: -0.6, lap: 1.3, lar: 0.9, lae: 1.6 }),
    hook: O(st, { lst: 0.3, hry: 0.0, cy: 0.35, cx: 0.3, lap: 1.55, lar: 0.4, lay: 1.0, lae: 1.3, rap: 1.0, ray: 0.4, rae: 2.2 }),
    hammerWind: O(st, { cx: -0.25, nx: 0.1, rap: 2.9, rae: 1.6, lap: 2.7, lae: 1.6 }),
    hammer: O(st, { rst: 0.3, lst: 0.3, cx: 0.6, nx: -0.3, hy: -0.06, rap: 1.2, rae: 0.3, lap: 1.1, lae: 0.4, llp: 0.9, llk: 1.3, rlp: -0.4, rlk: 0.8 }),
    upperWind: O(st, { hry: -0.5, cx: 0.55, hy: -0.08, nx: -0.3, rap: -0.2, rar: 0.3, rae: 1.9, llp: 1.0, llk: 1.7, rlp: 0.2, rlk: 1.6 }),
    upper: O(st, { rst: 0.35, hry: 0.2, cx: -0.4, nx: 0.4, rap: 2.9, rar: 0.15, ray: 0.2, rae: 0.5, lap: 0.8, lae: 2.2, llp: 0.25, llk: 0.15, rlp: -0.2, rlk: 0.2 }),
    cJab: O(BASE.crouch, { lst: 0.4, lap: 1.5, lae: 0.1 }),
    airPunch: O(st, { rst: 0.35, ground: 0, cx: 0.4, rap: 1.0, rae: 0.1, lap: 1.2, lae: 2.0, llp: 1.0, llk: 1.8, rlp: 0.6, rlk: 1.9 }),
    palm: O(st, { rst: 0.35, lst: 0.35, hry: -0.1, cy: 0.25, cx: 0.25, rap: 1.5, rae: 0.1, raw: 1.1, lap: 1.5, lar: -0.1, lae: 0.2, law: 1.1, llp: 0.7, llk: 0.9, rlp: -0.5, rlk: 0.3 }),
  };
}


// mirror right-arm weapon pose onto the left arm (for dual wielders)
const ARM = ['p', 'r', 'y', 't', 'e', 'w'];
function leftify(p, keepRight) {
  const o = Object.assign({}, p);
  for (const k of ARM) { o['la' + k] = p['ra' + k] ?? 0; if (keepRight) o['ra' + k] = keepRight['ra' + k] ?? 0; else o['ra' + k] = p['la' + k] ?? 0; }
  o.lwy = p.rwy ?? 0; o.aiml = p.aim ?? 0; o.laimx = -(p.aimx ?? 0); o.laimy = p.aimy ?? 0; o.laimz = p.aimz ?? 0;
  if (keepRight) { o.aim = keepRight.aim; o.aimx = keepRight.aimx; o.aimy = keepRight.aimy; o.aimz = keepRight.aimz; }
  o.cy = -(p.cy ?? 0) * 0.8; o.hry = (p.hry ?? 0) * 0.3;
  return o;
}
// both arms do the same weapon motion
function both(p) { const o = Object.assign({}, p); for (const k of ARM) o['la' + k] = p['ra' + k] ?? 0; o.aiml = p.aim ?? 0; o.laimx = -(p.aimx ?? 0); o.laimy = p.aimy ?? 0; o.laimz = p.aimz ?? 0; o.cy = 0; return o; }

// ---------- move factory ----------
// hit: {f,e,x:[a,b],y:[a,b],dmg,stun,bstun,push,launch,kd,low,ovh,hs,col,fx,juggle,multi}
function mv(o) { return Object.assign({ type: 'normal', snap: 2.2, cancel: null, hits: [], anim: [], vx: [], ev: [] }, o); }

// convenience: normal attack timeline from (wind,strike,follow) poses
function atk(wind, strike, follow, st, f) {
  // f = [windupStart, strikeFrame, followFrame, recoverFrame, total]
  return [[0, wind], [f[0], wind], [f[1], strike], [f[2], follow || strike], [f[3], st], [f[4], st]];
}

// ---------- effect helpers used by moves ----------
function fwdPos(g, F, dx, y, dz = 0.3) { return V(F.x + F.dir * dx, y, dz); }

// ======================= CHARACTERS =======================
export const ROSTER = [];
export const PROPS = { bell: 'models/bell.glb', dragon: 'models/dragon.glb' };

// ---------------- 1. 林渊 Lin Yuan — Yin-Yang Sword ----------------
{
  const st = O(BASE.idle, { rap: 0.95, rar: 0.25, ray: 0.2, rae: 1.15, raw: 0.15, aim: 0.9, aimx: 0.05, aimy: 0.35, aimz: 1 });
  const W = weaponPoses(st), K = kickPoses(st);
  const C1 = 0xf4f1e6, C2 = 0x2a2a3a, GOLD = 0xffd27a;
  const yy = (g, F, p, s = 1) => { g.fx.glow(p, 0xffffff, 0.3, 1.6 * s, 0.2); g.fx.burst(p, 0xffffff, 10, 3, 0.2, 0.4); g.fx.burst(p, 0x6a6aa0, 10, 3, 0.22, 0.45); };
  ROSTER.push({
    id: 'sword', name: 'LIN YUAN', cn: '林渊', title: '太极剑尊', sub: 'Yin-Yang Sword Sovereign', model: 'models/sword.glb', portrait: 'assets/portrait_sword.jpg',
    height: 1.62, color: 0xdfe6ff, trail: 0xbfd4ff, trail2: 0x7f7fc8, hp: 1000, walk: 2.4, weapon: true, aura: 0xeef2ff,
    stance: st, idle2: O(st, BASE.idle2 && { cx: 0.18, llk: 0.6, rlk: 0.5, hy: -0.01 }),
    poses: { ...W, ...K },
    moves: {
      P1: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [3, 6, 10, 18, 20]), len: 20, trail: [4, 11], cancel: [7, 16], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.2, 1.45], y: [0.5, 1.4], dmg: 40, stun: 16, bstun: 11, push: 1.6, hs: 6, col: 0xd8e4ff, fx: 'slash', ang: -0.2 }] }),
      P2: mv({ anim: atk(W.bWind, W.bStrike, W.bStrike, st, [3, 7, 11, 20, 23]), len: 23, trail: [5, 12], cancel: [8, 19], chain: 'P3', vx: [[5, 2.5], [10, 0]],
        hits: [{ f: 7, e: 9, x: [0.2, 1.5], y: [0.4, 1.7], dmg: 50, stun: 18, bstun: 12, push: 1.8, hs: 7, col: 0xd8e4ff, fx: 'slash', ang: 0.7 }] }),
      P3: mv({ anim: atk(W.vWind, W.vStrike, W.vFollow, st, [6, 11, 15, 30, 33]), len: 33, trail: [8, 16], cancel: [12, 26], vx: [[8, 3.5], [13, 0]],
        hits: [{ f: 11, e: 13, x: [0.2, 1.6], y: [0.0, 1.8], dmg: 70, stun: 24, bstun: 14, push: 2.6, kd: true, launch: 5, hs: 10, col: 0xffffff, fx: 'slashBig', ang: -1.2, shake: 0.12 }],
        ev: [[11, (g, F) => g.fx.inkSplash(fwdPos(g, F, 1.0, 0.5), 0x0b0b14, 1.8)]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 16, 18]), len: 18, cancel: [6, 14], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.5, 1.1], dmg: 35, stun: 15, bstun: 10, push: 1.4, hs: 6, col: 0xffffff, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [4, 8, 12, 22, 24]), len: 24, cancel: [9, 20], chain: 'K3', snap: 2.4,
        hits: [{ f: 8, e: 10, x: [0.2, 1.25], y: [0.6, 1.4], dmg: 50, stun: 18, bstun: 12, push: 1.8, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      K3: mv({ anim: atk(K.rkChamber, K.hkStrike, K.hkStrike, st, [5, 11, 15, 28, 30]), len: 30, cancel: [12, 24], snap: 2.4,
        hits: [{ f: 11, e: 13, x: [0.2, 1.3], y: [0.8, 1.8], dmg: 65, stun: 22, bstun: 13, push: 2.4, launch: 7, juggle: 2, hs: 9, col: 0xffffff, fx: 'blunt' }] }),
      cP: mv({ anim: atk(W.cWind, W.cStrike, W.cStrike, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', trail: [3, 9],
        hits: [{ f: 5, e: 7, x: [0.2, 1.4], y: [0.1, 1.0], dmg: 35, stun: 14, bstun: 10, push: 1.3, hs: 6, col: 0xd8e4ff, fx: 'slash', ang: 0.1 }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 60, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, W.aWind], [3, W.aWind], [6, W.aStrike], [20, W.aStrike]], len: 20, trail: [3, 10],
        hits: [{ f: 6, e: 10, x: [0.0, 1.3], y: [-0.4, 1.1], dmg: 55, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: 0xd8e4ff, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 50, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      // ---- specials (SP assist) ----
      SP: mv({ type: 'special', cn: '阴阳剑气', name: 'Yin-Yang Sword Qi', len: 40, trail: [8, 16], cancel: [14, 30],
        anim: [[0, W.hWind], [9, W.hWind], [13, W.hStrike], [18, W.hFollow], [32, st], [40, st]],
        ev: [[13, (g, F) => { yy(g, F, F.tip(), 1); g.spawnProj(F, 'taiji', { x: F.x + F.dir * 0.9, y: 0.95, vx: 7.5, dmg: 70, stun: 20 }); g.sfx('whoosh'); }]] }),
      SPF: mv({ type: 'special', cn: '太极瞬斩', name: 'Taiji Flash Cut', len: 38, trail: [8, 18], inv: [6, 16], cancel: [18, 30], pass: true,
        anim: [[0, W.tWind], [7, W.tWind], [10, O(W.hStrike, { cx: 0.6, llp: 1.1, llk: 1.0, rlp: -0.9, rlk: 0.2 })], [18, W.hFollow], [30, st], [38, st]],
        vx: [[7, 16], [16, 0]],
        hits: [{ f: 9, e: 16, x: [-0.6, 1.2], y: [0.2, 1.6], dmg: 85, stun: 26, bstun: 14, push: 0.6, kd: false, launch: 4, juggle: 1, hs: 10, col: 0xffffff, fx: 'slashBig', ang: 0, chip: 8 }],
        ev: [[8, (g, F) => { g.fx.smoke(V(F.x, 0.2, 0), 0xffffff, 6, 1, 0.5); g.afterImage(F, 6); g.sfx('dash'); }],
          [18, (g, F) => { const o = g.opp(F); if (o.lastHitBy === F && o.hitTimer > 0) { yy(g, F, V(o.x, 1.0, 0.3), 1.4); g.fx.slash(V(o.x, 1.0, 0.2), 0.0, 0xffffff, 2.6, F.dir, 0.3, 1.4); g.fx.slash(V(o.x, 1.0, 0.25), 1.57, 0x2a2a40, 2.4, F.dir, 0.3, 1.2); } }]] }),
      SPD: mv({ type: 'special', cn: '太极升龙', name: 'Rising Taiji', len: 46, trail: [5, 20], inv: [1, 8], cancel: [10, 14],
        anim: [[0, W.rWind], [4, W.rWind], [8, W.rStrike], [22, O(W.rStrike, { ground: 0 })], [34, BASE.jumpTuck], [46, st]],
        jump: { f: 7, vy: 11, vx: 1.2 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.2], y: [0.2, 1.8], dmg: 60, stun: 24, launch: 9, juggle: 2, hs: 8, col: 0xffffff, fx: 'slash', ang: 1.4, id: 1 },
          { f: 10, e: 18, x: [0.0, 1.1], y: [0.3, 2.4], dmg: 50, stun: 30, launch: 11, kd: true, hs: 8, col: 0xd8e4ff, fx: 'slashBig', ang: 1.5, id: 2, air: true }],
        ev: [[7, (g, F) => { g.fx.ring(V(F.x, 0.05, 0), 0xffffff, 0.3, 2.2, 0.35, true); g.taijiSeal(V(F.x + F.dir * 0.4, 0.04, 0), 1.6, 0.6); g.sfx('rise'); }]] }),
      SPB: mv({ type: 'special', cn: '两仪反斩', name: 'Two-Forms Counter', len: 40, counter: [3, 22],
        anim: [[0, O(W.tWind, { aimx: 0, aimy: 1, aimz: 0.3, rap: 1.7, rae: 1.8 })], [30, O(W.tWind, { aimx: 0, aimy: 1, aimz: 0.3, rap: 1.7, rae: 1.8 })], [40, st]],
        ev: [[2, (g, F) => { g.taijiSeal(V(F.x, 0.04, 0), 1.2, 0.5); g.fx.glow(F.tip(), 0xffffff, 0.3, 1.2, 0.4); }]],
        counterMove: 'SPBhit' }),
      SPBhit: mv({ type: 'special', cn: '两仪反斩', len: 34, trail: [2, 14], inv: [0, 14],
        anim: [[0, W.vWind], [4, W.vStrike], [12, W.vFollow], [26, st], [34, st]],
        hits: [{ f: 4, e: 8, x: [-0.2, 1.7], y: [0, 2], dmg: 110, stun: 30, kd: true, launch: 6, hs: 14, col: 0xffffff, fx: 'slashBig', ang: -1.3, shake: 0.2 }],
        ev: [[3, (g, F) => { g.flash(0xffffff, 0.25); g.fx.inkSplash(fwdPos(g, F, 0.8, 1.0), 0x0b0b14, 2.6); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '阴阳坠', name: 'Yin-Yang Dive', len: 40, trail: [3, 40], dive: { vx: 6, vy: -12, f: 6 },
        anim: [[0, W.aWind], [6, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })], [40, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 70, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: 0xffffff, fx: 'slash', ang: -1.2 }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), 0xffffff, 0.3, 3, 0.4, true); g.taijiSeal(V(F.x, 0.04, 0), 1.4, 0.5); g.shake(0.1); } }),
      // ---- SUPER ----
      SUPER: mv({ type: 'super', cn: '阴阳剑阵', name: 'Yin-Yang Sword Array', len: 96, trail: [8, 70], inv: [0, 12],
        anim: [[0, W.tWind], [8, W.tWind], [12, W.hStrike], [18, W.bStrike], [24, W.hFollow], [30, W.vWind], [34, W.vStrike], [40, W.hWind], [44, W.hStrike], [50, W.bStrike], [56, W.rWind], [62, W.rStrike], [76, W.rStrike], [96, st]],
        vx: [[8, 14], [13, 1.2], [60, 0]],
        hits: [12, 18, 24, 34, 44, 50].map((f, i) => ({ f, e: f + 2, x: [-0.3, 1.6], y: [0, 2.4], dmg: 32, stun: 40, launch: 0, push: 0.12, hs: 5, col: i % 2 ? 0x2a2a40 : 0xffffff, fx: 'slash', ang: [-0.2, 0.8, -0.4, -1.2, 0.2, 0.9][i], id: 10 + i, air: true, chip: 5 }))
          .concat([{ f: 62, e: 65, x: [-0.3, 1.7], y: [0, 3], dmg: 120, stun: 40, launch: 12, kd: true, hs: 16, col: 0xffffff, fx: 'slashBig', ang: 1.5, id: 30, air: true, shake: 0.25, chip: 15 }]),
        ev: [[10, (g, F) => g.swordRing(F, 1.0)], [62, (g, F) => { const o = g.opp(F); g.taijiSeal(V(o.x, 0.05, 0), 3, 1); g.flash(0xffffff, 0.3); g.fx.inkSplash(V(o.x, 1.5, 0.4), 0x0b0b14, 3.5); }]] }),
      // ---- ULTRA ----
      ULTRA: mv({ type: 'ultra', cn: '太极·万剑归宗', name: 'Ten Thousand Swords Return', len: 52, trail: [6, 30], inv: [0, 20],
        anim: [[0, W.tWind], [8, W.tWind], [12, W.tStrike], [30, W.tStrike], [52, st]],
        vx: [[8, 15], [18, 0]],
        hits: [{ f: 11, e: 18, x: [-0.2, 1.4], y: [0, 2.2], grab: true, air: true }],
        cinema: 'ultraSword' }),
    },
  });
}

// ---------------- 2. 霜璃 Shuang Li — Ice Spear ----------------
{
  const st = O(BASE.idle, { rap: 0.7, rar: 0.25, ray: 0.15, rae: 1.45, raw: 0.1, lap: 0.85, lay: 0.6, lae: 1.5, aim: 0.95, aimx: 0, aimy: 0.75, aimz: 1, cx: 0.1 });
  const W = weaponPoses(st), K = kickPoses(st);
  const ICE = 0x8fe3ff, ICE2 = 0x3aa8ff;
  const thrustWind = O(W.tWind, { lap: 1.3, lae: 0.9, aim: 1, aimx: 0, aimy: 0.05, aimz: 1 });
  const thrust = O(W.tStrike, { lap: 1.4, lar: 0.0, lay: 0.4, lae: 0.4, aim: 1, aimx: 0, aimy: 0, aimz: 1 });
  const frost = (g, p, n = 12) => { g.fx.burst(p, ICE, n, 3, 0.22, 0.5); g.fx.burst(p, 0xffffff, n / 2, 2, 0.15, 0.4); };
  ROSTER.push({
    id: 'ice', name: 'SHUANG LI', cn: '霜璃', title: '冰魄枪仙', sub: 'Frost Spear Maiden', model: 'models/ice.glb', portrait: 'assets/portrait_ice.jpg',
    height: 1.56, color: 0x9fe8ff, trail: 0x8fe3ff, trail2: 0x3a7cff, hp: 950, walk: 2.6, weapon: true, aura: 0x8fe3ff,
    stance: st, poses: { ...W, ...K },
    moves: {
      P1: mv({ anim: atk(thrustWind, thrust, thrust, st, [3, 6, 10, 17, 19]), len: 19, trail: [4, 10], cancel: [7, 15], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.3, 1.85], y: [0.7, 1.2], dmg: 38, stun: 15, bstun: 10, push: 1.6, hs: 6, col: ICE, fx: 'pierce' }],
        ev: [[6, (g, F) => frost(g, F.tip(), 6)]] }),
      P2: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [4, 8, 12, 21, 24]), len: 24, trail: [5, 13], cancel: [9, 20], chain: 'P3', vx: [[5, 2], [10, 0]],
        hits: [{ f: 8, e: 10, x: [0.2, 1.9], y: [0.4, 1.5], dmg: 48, stun: 18, bstun: 12, push: 1.8, hs: 7, col: ICE, fx: 'slash', ang: -0.15 }] }),
      P3: mv({ anim: [[0, thrustWind], [7, thrustWind], [11, O(thrust, { hz: 0.1, llp: 1.1, rlp: -0.8, rlk: 0.05 })], [16, thrust], [30, st], [33, st]], len: 33, trail: [8, 17], cancel: [12, 26], vx: [[7, 6], [13, 0]],
        hits: [{ f: 11, e: 14, x: [0.3, 2.2], y: [0.5, 1.4], dmg: 72, stun: 24, bstun: 14, push: 2.8, kd: true, launch: 4, hs: 10, col: ICE, fx: 'pierceBig', shake: 0.1 }],
        ev: [[11, (g, F) => { g.iceSpike(F, F.x + F.dir * 1.2, 1.0, 1.6, 'h'); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 32, stun: 14, bstun: 10, push: 1.3, hs: 6, col: 0xffffff, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 46, stun: 17, bstun: 11, push: 1.7, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      K3: mv({ anim: atk(K.rkChamber, K.hkStrike, K.hkStrike, st, [4, 10, 14, 26, 28]), len: 28, cancel: [11, 22], snap: 2.4,
        hits: [{ f: 10, e: 12, x: [0.2, 1.3], y: [0.8, 1.8], dmg: 60, stun: 22, bstun: 13, push: 2.2, launch: 7, juggle: 2, hs: 9, col: 0xffffff, fx: 'blunt' }] }),
      cP: mv({ anim: atk(O(BASE.crouch, { rap: 0.9, rae: 2.0, aim: 1, aimx: 0, aimy: -0.1, aimz: 1 }), O(BASE.crouch, { cx: 0.6, rap: 1.35, rae: 0.1, aim: 1, aimx: 0, aimy: -0.15, aimz: 1 }), null, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', trail: [3, 9],
        hits: [{ f: 5, e: 7, x: [0.2, 1.8], y: [0.2, 0.8], dmg: 34, stun: 14, bstun: 10, push: 1.4, hs: 6, col: ICE, fx: 'pierce' }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, O(W.aWind, { aimx: 0, aimy: -0.3, aimz: 1 })], [4, O(W.aStrike, { rap: 1.2, rae: 0.2, aimx: 0, aimy: -0.6, aimz: 1 })], [20, O(W.aStrike, { aimx: 0, aimy: -0.6, aimz: 1 })]], len: 20, trail: [3, 10],
        hits: [{ f: 5, e: 10, x: [0.0, 1.6], y: [-0.6, 0.9], dmg: 52, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: ICE, fx: 'pierce' }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 48, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '冰魄刺', name: 'Frost Soul Pierce', len: 40, trail: [8, 18], cancel: [14, 30],
        anim: [[0, thrustWind], [10, thrustWind], [14, O(thrust, { hz: 0.08 })], [26, thrust], [34, st], [40, st]],
        ev: [[14, (g, F) => { g.iceLance(F); g.sfx('ice'); }]] }),
      SPF: mv({ type: 'special', cn: '霜步突', name: 'Frost Step Lunge', len: 40, trail: [6, 22], cancel: [20, 30],
        anim: [[0, thrustWind], [6, thrustWind], [9, O(thrust, { hz: 0.12, cx: 0.55, llp: 1.2, rlp: -1.0, rlk: 0.0 })], [22, thrust], [32, st], [40, st]],
        vx: [[6, 13], [19, 0]],
        hits: [{ f: 8, e: 18, x: [0.1, 1.9], y: [0.3, 1.5], dmg: 80, stun: 26, bstun: 14, push: 2, launch: 5, juggle: 1, hs: 10, col: ICE, fx: 'pierceBig', chip: 8 }],
        ev: [[7, (g, F) => { g.afterImage(F, 6, 0x9fe8ff); g.sfx('dash'); }], [8, (g, F) => g.fx.smoke(V(F.x, 0.1, 0), 0xd8f4ff, 8, 1, 0.6)]] }),
      SPD: mv({ type: 'special', cn: '冰柱破', name: 'Glacier Pillar', len: 42, cancel: [16, 26],
        anim: [[0, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [10, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [14, O(W.vStrike, { aimx: 0, aimy: -1, aimz: 0.1 })], [32, W.vStrike], [42, st]],
        ev: [[14, (g, F) => { const o = g.opp(F); const d = Math.min(3.2, Math.max(1.2, Math.abs(o.x - F.x))); g.icePillar(F, F.x + F.dir * d); g.shake(0.08); g.sfx('ice'); }]] }),
      SPB: mv({ type: 'special', cn: '冰晶散', name: 'Crystal Volley', len: 38, cancel: [14, 28],
        anim: [[0, O(st, { lap: 2.0, lae: 0.4, law: -0.6 })], [9, O(st, { lap: 2.0, lae: 0.4, law: -0.6 })], [13, O(BASE.cast, { rap: 0.8, rae: 1.3, aim: 1, aimx: 0, aimy: 1, aimz: 0.2 })], [30, BASE.cast], [38, st]],
        ev: [[13, (g, F) => { for (let i = -1; i <= 1; i++) g.spawnProj(F, 'shard', { x: F.x + F.dir * 0.7, y: 1.05 + i * 0.05, vx: 9, vy: i * 1.8, dmg: 30, stun: 14, delay: (i + 1) * 3 }); frost(g, V(F.x + F.dir * 0.6, 1.1, 0.3), 14); g.sfx('ice'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '寒星坠', name: 'Falling Star Spear', len: 40, trail: [3, 40], dive: { vx: 5, vy: -13, f: 6 },
        anim: [[0, O(W.aWind, { aimx: 0, aimy: 0.3, aimz: -1 })], [6, O(W.aStrike, { rap: 0.8, aimx: 0, aimy: -1, aimz: 0.5 })], [40, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.5 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.6, 0.8], dmg: 72, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: ICE, fx: 'pierce' }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), ICE, 0.3, 3, 0.4, true); g.iceSpike(F, F.x + F.dir * 0.5, 0, 1.0, 'v'); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '千霜枪雨', name: 'Thousand Frost Spear Rain', len: 100, inv: [0, 14],
        anim: [[0, BASE.jumpSquat], [8, BASE.jumpSquat], [12, O(BASE.castUp, { ground: 0 })], [70, O(BASE.castUp, { ground: 0 })], [78, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.3 })], [100, st]],
        jump: { f: 10, vy: 9, vx: 0 }, hover: [16, 70],
        ev: [[12, (g, F) => { g.fx.ring(V(F.x, 2.5, 0.2), ICE, 0.5, 4, 0.5); g.iceSigil(F); }],
          ...[18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62].map((f, i) => [f, (g, F) => g.spawnProj(F, 'rainSpear', { x: F.x + F.dir * (1.0 + (i % 4) * 0.55 + rnd(-0.2, 0.2)), y: 5, vx: 0, vy: -24, dmg: 22, stun: 36, kdLast: i === 11, ground: true, chip: 3 })])] }),
      ULTRA: mv({ type: 'ultra', cn: '冰封·万里', name: 'Ten Thousand Li Frozen Seal', len: 50, inv: [0, 22],
        anim: [[0, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [12, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [16, O(W.vStrike, { aimx: 0, aimy: -1, aimz: 0.15 })], [50, st]],
        ev: [[16, (g, F) => { g.iceWave(F); g.shake(0.15); }]],
        hits: [{ f: 16, e: 30, x: [0.2, 4.5], y: [0, 2.0], grab: true, air: true }],
        cinema: 'ultraIce' }),
    },
  });
}

// ---------------- 3. 岳擎 Yue Qing — Earth Gauntlets ----------------
{
  const st = O(BASE.idle, { hy: -0.015, lap: 0.75, lar: 0.25, lay: 0.25, lae: 1.75, rap: 0.5, rar: 0.35, ray: 0.15, rae: 1.7, aim: 0, llk: 0.6, rlk: 0.5, cx: 0.18, ny: 0.15 });
  const F_ = fistPoses(st), K = kickPoses(st);
  const EARTH = 0xffb04a, EARTH2 = 0xb06a2a;
  const dust = (g, x, n = 8) => { g.fx.smoke(V(x, 0.15, 0), 0xc8a47a, n, 1.1, 0.9, 0.5, 0.55); g.fx.rocksBurst(V(x, 0.1, 0), n, 4); };
  ROSTER.push({
    id: 'earth', name: 'YUE QING', cn: '岳擎', title: '撼岳拳宗', sub: 'Mountain Fist Elder', model: 'models/earth.glb', portrait: 'assets/portrait_earth.jpg',
    height: 1.68, stretch: 0.18, color: 0xffc070, trail: 0xffb04a, trail2: 0xff6a1a, hp: 1100, walk: 2.0, fist: true, aura: 0xffb04a,
    stance: st, poses: { ...F_, ...K },
    moves: {
      P1: mv({ anim: atk(F_.jabWind, F_.jab, F_.jab, st, [2, 5, 8, 15, 17]), len: 17, cancel: [6, 14], chain: 'P2', fistTrail: 'L', trail: [3, 8], snap: 2.8,
        hits: [{ f: 5, e: 7, x: [0.2, 1.05], y: [0.8, 1.35], dmg: 40, stun: 16, bstun: 11, push: 1.5, hs: 7, col: EARTH, fx: 'blunt' }] }),
      P2: mv({ anim: atk(F_.crossWind, F_.cross, F_.cross, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'P3', fistTrail: 'R', trail: [4, 11], snap: 2.6, vx: [[4, 2], [9, 0]],
        hits: [{ f: 7, e: 9, x: [0.2, 1.2], y: [0.7, 1.35], dmg: 55, stun: 18, bstun: 12, push: 1.9, hs: 8, col: EARTH, fx: 'blunt' }] }),
      P3: mv({ anim: atk(F_.hammerWind, F_.hammer, F_.hammer, st, [6, 12, 16, 30, 33]), len: 33, cancel: [13, 26], fistTrail: 'R', trail: [8, 15],
        hits: [{ f: 12, e: 14, x: [0.2, 1.25], y: [0, 1.6], dmg: 80, stun: 26, bstun: 14, push: 1.0, kd: true, bounce: true, launch: 6, hs: 12, col: EARTH, fx: 'bluntBig', shake: 0.18 }],
        ev: [[12, (g, F) => { dust(g, F.x + F.dir * 0.9, 10); g.fx.crack(V(F.x + F.dir * 0.9, 0, 0), EARTH, 2.2); g.sfx('quake'); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 6, 10, 17, 19]), len: 19, cancel: [7, 15], chain: 'K2', snap: 2.6,
        hits: [{ f: 6, e: 8, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 40, stun: 15, bstun: 10, push: 1.5, hs: 7, col: EARTH, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [4, 9, 13, 23, 25]), len: 25, cancel: [10, 21], chain: 'K3', snap: 2.4,
        hits: [{ f: 9, e: 11, x: [0.2, 1.2], y: [0.6, 1.3], dmg: 55, stun: 18, bstun: 12, push: 1.9, hs: 8, col: EARTH, fx: 'blunt' }] }),
      K3: mv({ anim: [[0, O(st, { cx: 0.3, llk: 1.0, rlk: 1.0, hy: -0.04 })], [6, O(st, { cx: 0.2, rlp: 2.0, rlk: 1.6, llk: 0.5 })], [12, O(st, { cx: 0.5, rlp: 0.3, rlk: 0.1, llk: 0.6, hy: -0.03 })], [28, st], [30, st]], len: 30, cancel: [13, 24], snap: 2.4,
        hits: [{ f: 12, e: 14, x: [0.2, 1.3], y: [0, 1.6], dmg: 70, stun: 24, bstun: 13, push: 2.4, launch: 6, juggle: 2, hs: 10, col: EARTH, fx: 'bluntBig', shake: 0.12 }],
        ev: [[12, (g, F) => { dust(g, F.x + F.dir * 0.8); g.fx.ring(V(F.x + F.dir * 0.8, 0.05, 0), EARTH, 0.3, 2.4, 0.35, true); g.sfx('quake'); }]] }),
      cP: mv({ anim: atk(BASE.crouch, F_.cJab, F_.cJab, BASE.crouch, [2, 4, 8, 14, 16]), len: 16, crouch: true, cancel: [5, 13], chain: 'cP', snap: 2.8,
        hits: [{ f: 4, e: 6, x: [0.2, 1.0], y: [0.2, 0.9], dmg: 32, stun: 14, bstun: 10, push: 1.3, hs: 6, col: EARTH, fx: 'blunt' }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.3], y: [0, 0.45], dmg: 64, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: EARTH, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, F_.airPunch], [20, F_.airPunch]], len: 20, snap: 3,
        hits: [{ f: 4, e: 10, x: [0.0, 1.0], y: [-0.2, 1.0], dmg: 55, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 8, col: EARTH, fx: 'blunt' }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 52, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: EARTH, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '地裂拳', name: 'Earth-Splitting Fist', len: 42, cancel: [16, 30], fistTrail: 'R', trail: [8, 16],
        anim: [[0, F_.hammerWind], [9, F_.hammerWind], [14, O(F_.hammer, { hy: -0.1, rap: 1.0, rae: 0.2, llk: 1.5 })], [30, F_.hammer], [42, st]],
        ev: [[14, (g, F) => { dust(g, F.x + F.dir * 0.8, 8); g.spawnProj(F, 'quake', { x: F.x + F.dir * 0.9, y: 0, vx: 6.5, dmg: 70, stun: 22, low: true }); g.shake(0.1); g.sfx('quake'); }]] }),
      SPF: mv({ type: 'special', cn: '崩山肘', name: 'Mountain-Toppling Charge', len: 44, armor: [4, 20], cancel: [22, 32], fistTrail: 'R', trail: [8, 24],
        anim: [[0, F_.crossWind], [8, F_.crossWind], [11, O(F_.cross, { hz: 0.1, cx: 0.55, llp: 1.0, llk: 1.0, rlp: -0.9, rlk: 0.1 })], [24, F_.cross], [36, st], [44, st]],
        vx: [[8, 10], [22, 0]],
        hits: [{ f: 11, e: 22, x: [0.1, 1.3], y: [0.3, 1.5], dmg: 95, stun: 28, bstun: 16, push: 3.2, kd: true, launch: 5, hs: 12, col: EARTH, fx: 'bluntBig', chip: 10, shake: 0.15 }],
        ev: [[9, (g, F) => { g.afterImage(F, 8, 0xffb04a); g.sfx('dash'); }], ...[10, 14, 18].map(f => [f, (g, F) => dust(g, F.x, 4)])] }),
      SPD: mv({ type: 'special', cn: '岩龙升', name: 'Rock Dragon Uppercut', len: 48, inv: [1, 9], cancel: [10, 13], fistTrail: 'R', trail: [4, 22],
        anim: [[0, F_.upperWind], [4, F_.upperWind], [8, F_.upper], [24, O(F_.upper, { ground: 0 })], [36, BASE.jumpTuck], [48, st]],
        jump: { f: 7, vy: 11.5, vx: 1.0 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.1], y: [0.2, 1.9], dmg: 70, stun: 24, launch: 9, juggle: 2, hs: 10, col: EARTH, fx: 'bluntBig', id: 1 },
          { f: 10, e: 18, x: [0.0, 1.0], y: [0.3, 2.4], dmg: 55, stun: 30, launch: 12, kd: true, hs: 9, col: EARTH, fx: 'blunt', id: 2, air: true }],
        ev: [[7, (g, F) => { g.rockPillar(F.x + F.dir * 0.5, 1.6, 0.7); dust(g, F.x, 10); g.sfx('quake'); }]] }),
      SPB: mv({ type: 'special', cn: '山岳摔', name: 'Mountain Throw', len: 40, cancel: null, snap: 2.6,
        anim: [[0, O(st, { lap: 1.4, lae: 0.4, rap: 1.4, rae: 0.4, cx: 0.4 })], [6, O(st, { lap: 1.5, lae: 0.2, rap: 1.5, rae: 0.2, cx: 0.5, hz: 0.06 })], [24, O(st, { lap: 1.5, lae: 0.2, rap: 1.5, rae: 0.2 })], [40, st]],
        hits: [{ f: 5, e: 8, x: [0.1, 0.95], y: [0.2, 1.6], grab: true, throw: true }], cinema: 'throwEarth' }),
      SUPER: mv({ type: 'super', cn: '崩山百拳', name: 'Hundred Mountain-Crushing Fists', len: 98, inv: [0, 12], fistTrail: 'B', trail: [8, 80],
        anim: (() => { const a = [[0, F_.crossWind], [8, F_.crossWind]]; for (let i = 0; i < 14; i++) a.push([10 + i * 4, i % 2 ? F_.cross : O(F_.jab, { lap: 1.6, lae: 0.05 })], [12 + i * 4, i % 2 ? O(F_.jab, { lae: 1.2 }) : O(F_.cross, { rae: 1.2 })]); a.push([68, F_.upperWind], [72, F_.upper], [86, F_.upper], [98, st]); return a; })(),
        vx: [[8, 10], [12, 0.8], [66, 0]],
        hits: [...Array(14)].map((_, i) => ({ f: 11 + i * 4, e: 12 + i * 4, x: [-0.2, 1.4], y: [0, 2.4], dmg: 14, stun: 30, launch: 0, push: 0.1, hs: 3, col: EARTH, fx: 'blunt', id: 40 + i, air: true, chip: 2 }))
          .concat([{ f: 72, e: 75, x: [-0.2, 1.4], y: [0, 3], dmg: 130, stun: 40, launch: 13, kd: true, hs: 16, col: EARTH, fx: 'bluntBig', id: 60, air: true, shake: 0.3, chip: 15 }]),
        ev: [[10, (g, F) => g.fx.ring(V(F.x, 1.1, 0.3), EARTH, 0.5, 3.5, 0.4)], [72, (g, F) => { g.rockPillar(F.x + F.dir * 0.8, 2.6, 1.1); g.flash(0xffd28a, 0.25); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '撼岳', name: 'Mountain Shaker', len: 50, inv: [0, 22],
        anim: [[0, O(st, { cx: -0.2, rlp: 1.6, rlk: 1.8, lap: 2.4, lae: 1.4, rap: 2.4, rae: 1.4 })], [12, O(st, { cx: -0.2, rlp: 1.7, rlk: 1.9, lap: 2.5, lae: 1.5, rap: 2.5, rae: 1.5 })], [16, O(st, { cx: 0.6, hy: -0.08, rlp: 0.2, rlk: 0.6, lap: 0.6, lae: 0.4, rap: 0.6, rae: 0.4 })], [50, st]],
        ev: [[16, (g, F) => { g.shake(0.3); dust(g, F.x + F.dir * 0.5, 14); g.fx.ring(V(F.x, 0.05, 0), EARTH, 0.4, 7, 0.6, true); g.quakeLine(F); }]],
        hits: [{ f: 16, e: 26, x: [0.0, 3.8], y: [0, 1.4], grab: true, air: false }],
        cinema: 'ultraEarth' }),
    },
  });
}

// ---------------- 4. 魂老 Hun Lao — Soul Banner ----------------
{
  const st = O(BASE.idle, { hy: -0.01, cx: 0.2, rap: 0.55, rar: 0.25, ray: 0.15, rae: 1.55, raw: 0.0, aim: 1, aimx: 0.1, aimy: 1, aimz: 0.15, lap: 0.7, lay: 0.6, lae: 1.7 });
  const W = weaponPoses(st), K = kickPoses(st);
  const SOUL = 0xb86bff, SOUL2 = 0x5affc8;
  const wisp = (g, p, n = 10) => { g.fx.burst(p, SOUL, n, 2.5, 0.3, 0.7, { g: 1.5 }); g.fx.burst(p, SOUL2, n / 2, 2, 0.2, 0.6, { g: 2 }); };
  ROSTER.push({
    id: 'soul', name: 'HUN LAO', cn: '魂老', title: '万魂幡祖', sub: 'Soul Banner Ancestor', model: 'models/soul.glb', portrait: 'assets/portrait_soul.jpg',
    height: 1.6, color: 0xc89bff, trail: 0xb86bff, trail2: 0x5affc8, hp: 980, walk: 2.0, weapon: true, aura: 0xb86bff,
    stance: st, poses: { ...W, ...K },
    moves: {
      P1: mv({ anim: atk(O(W.tWind, { aimx: 0, aimy: 0.3, aimz: 1 }), O(W.tStrike, { aimx: 0, aimy: 0.2, aimz: 1 }), null, st, [3, 7, 11, 19, 21]), len: 21, trail: [4, 11], cancel: [8, 17], chain: 'P2',
        hits: [{ f: 7, e: 9, x: [0.3, 1.9], y: [0.8, 1.5], dmg: 40, stun: 15, bstun: 10, push: 1.7, hs: 6, col: SOUL, fx: 'blunt' }] }),
      P2: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [5, 10, 14, 24, 27]), len: 27, trail: [6, 15], cancel: [11, 23], chain: 'P3',
        hits: [{ f: 10, e: 12, x: [0.2, 2.0], y: [0.3, 1.7], dmg: 52, stun: 18, bstun: 12, push: 2, hs: 8, col: SOUL, fx: 'slash', ang: -0.2 }] }),
      P3: mv({ anim: atk(W.vWind, W.vStrike, W.vFollow, st, [7, 13, 17, 32, 35]), len: 35, trail: [9, 18], cancel: [14, 28],
        hits: [{ f: 13, e: 15, x: [0.2, 2.1], y: [0.0, 2.0], dmg: 75, stun: 24, bstun: 14, push: 2.4, kd: true, launch: 5, hs: 11, col: SOUL, fx: 'slashBig', ang: -1.2, shake: 0.12 }],
        ev: [[13, (g, F) => { wisp(g, fwdPos(g, F, 1.6, 0.3), 14); g.fx.ring(fwdPos(g, F, 1.6, 0.05, 0), SOUL, 0.3, 2.4, 0.4, true); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [3, 6, 10, 17, 19]), len: 19, cancel: [7, 15], chain: 'K2', snap: 2.4,
        hits: [{ f: 6, e: 8, x: [0.2, 1.0], y: [0.3, 0.9], dmg: 34, stun: 15, bstun: 10, push: 1.4, hs: 6, col: SOUL, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [4, 9, 13, 23, 25]), len: 25, cancel: [10, 21], chain: 'K3', snap: 2.3,
        hits: [{ f: 9, e: 11, x: [0.2, 1.2], y: [0.5, 1.2], dmg: 48, stun: 18, bstun: 12, push: 1.8, hs: 7, col: SOUL, fx: 'blunt' }] }),
      K3: mv({ anim: atk(W.rWind, W.rStrike, W.rStrike, st, [5, 11, 15, 28, 30]), len: 30, cancel: [12, 24], trail: [7, 16],
        hits: [{ f: 11, e: 13, x: [0.2, 1.7], y: [0.3, 2.2], dmg: 62, stun: 22, bstun: 13, push: 2.2, launch: 8, juggle: 2, hs: 9, col: SOUL, fx: 'slash', ang: 1.4 }] }),
      cP: mv({ anim: atk(W.cWind, W.cStrike, W.cStrike, BASE.crouch, [3, 6, 10, 17, 19]), len: 19, crouch: true, cancel: [7, 15], chain: 'cP', trail: [4, 10],
        hits: [{ f: 6, e: 8, x: [0.2, 1.8], y: [0.1, 0.9], dmg: 34, stun: 14, bstun: 10, push: 1.4, hs: 6, col: SOUL, fx: 'slash', ang: 0.1 }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.3], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: SOUL, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, W.aWind], [4, W.aWind], [8, W.aStrike], [22, W.aStrike]], len: 22, trail: [4, 12],
        hits: [{ f: 8, e: 12, x: [0.0, 1.7], y: [-0.6, 1.2], dmg: 55, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: SOUL, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.0], y: [-0.3, 0.7], dmg: 46, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: SOUL, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '鬼火', name: 'Ghost Fire', len: 44, cancel: [16, 34],
        anim: [[0, O(W.vWind, { lap: 1.6, lae: 0.4 })], [10, O(W.vWind, { lap: 1.6, lae: 0.4 })], [15, O(BASE.cast, { rap: 1.2, rae: 1.0, aim: 1, aimx: 0, aimy: 0.8, aimz: 0.8 })], [32, BASE.cast], [44, st]],
        ev: [[15, (g, F) => { wisp(g, V(F.x + F.dir * 0.8, 1.1, 0.3), 12); g.spawnProj(F, 'skull', { x: F.x + F.dir * 0.8, y: 1.05, vx: 4.6, dmg: 75, stun: 22, homing: 1.5 }); g.sfx('ghost'); }]] }),
      SPF: mv({ type: 'special', cn: '万魂扫', name: 'Soul Banner Sweep', len: 46, trail: [8, 22], cancel: [20, 34],
        anim: [[0, W.hWind], [10, W.hWind], [15, O(W.hStrike, { hry: 0.6, cy: 0.5 })], [20, O(W.hFollow, { hry: 1.2, cy: 0.6 })], [26, O(W.hWind, { hry: -0.6 })], [30, O(W.hStrike, { hry: 0.6 })], [40, st], [46, st]],
        vx: [[10, 4], [30, 0]],
        hits: [{ f: 15, e: 18, x: [-0.6, 2.0], y: [0, 1.6], dmg: 45, stun: 22, bstun: 12, push: 0.8, hs: 7, col: SOUL, fx: 'slash', ang: 0, id: 1 },
          { f: 30, e: 33, x: [-0.4, 2.1], y: [0, 1.6], dmg: 60, stun: 24, bstun: 14, push: 2.4, kd: true, launch: 5, hs: 10, col: SOUL, fx: 'slashBig', ang: 0.2, id: 2 }],
        ev: [[15, (g, F) => g.soulSwirl(F, 1)], [30, (g, F) => g.soulSwirl(F, 1.3)]] }),
      SPD: mv({ type: 'special', cn: '幽冥鬼手', name: 'Netherworld Ghost Hand', len: 44, cancel: [18, 28],
        anim: [[0, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [10, O(W.vWind, { aimx: 0, aimy: 1, aimz: 0 })], [14, O(W.vStrike, { aimx: 0, aimy: -1, aimz: 0.1, rap: 0.9 })], [34, W.vStrike], [44, st]],
        ev: [[14, (g, F) => { const o = g.opp(F); const d = Math.min(3.5, Math.max(1.0, Math.abs(o.x - F.x))); g.ghostHand(F, F.x + F.dir * d); g.sfx('ghost'); }]] }),
      SPB: mv({ type: 'special', cn: '魂遁', name: 'Soul Escape', len: 36, inv: [4, 24],
        anim: [[0, O(st, { cx: 0.4 })], [6, O(BASE.castUp)], [24, O(BASE.castUp)], [30, st], [36, st]],
        ev: [[6, (g, F) => { wisp(g, V(F.x, 0.9, 0.2), 20); g.fx.smoke(V(F.x, 0.6, 0), 0x3a1a5a, 10, 1.4, 0.8, 0.5, 0.6); F.hidden = true; g.sfx('ghost'); }],
          [22, (g, F) => { const o = g.opp(F); F.x = g.clampX(o.x - o.dir * 1.1); F.hidden = false; wisp(g, V(F.x, 0.9, 0.2), 20); g.fx.smoke(V(F.x, 0.6, 0), 0x3a1a5a, 8, 1.2, 0.7, 0.5, 0.6); F.faceOpp(); }]] }),
      SUPER: mv({ type: 'super', cn: '百鬼夜行', name: 'Night Parade of a Hundred Ghosts', len: 96, inv: [0, 14],
        anim: [[0, O(BASE.castUp)], [14, O(BASE.castUp)], [20, O(BASE.cast, { rap: 2.3, rae: 0.4, aim: 1, aimx: 0, aimy: 1, aimz: 0.55, lap: 1.4, lae: 0.3 })], [80, O(BASE.cast, { rap: 2.3, rae: 0.4, aim: 1, aimx: 0, aimy: 1, aimz: 0.55, lap: 1.4, lae: 0.3 })], [96, st]],
        ev: [[8, (g, F) => { g.banner(F, true); }], [20, (g, F) => g.ghostParade(F)], [88, (g, F) => g.banner(F, false)]] }),
      ULTRA: mv({ type: 'ultra', cn: '万魂噬天', name: 'Ten Thousand Souls Devour the Heavens', len: 56, inv: [0, 26],
        anim: [[0, O(BASE.castUp)], [16, O(BASE.castUp)], [20, O(BASE.cast, { rap: 2.4, rae: 0.3, aim: 1, aimx: 0, aimy: 1, aimz: 0.45, lap: 1.5, lae: 0.2 })], [56, st]],
        ev: [[6, (g, F) => g.banner(F, true)], [20, (g, F) => g.soulChain(F)]],
        hits: [{ f: 22, e: 34, x: [0.2, 4.2], y: [0, 2.2], grab: true, air: true }],
        cinema: 'ultraSoul' }),
    },
  });
}


// ---------------- 5. 凌风 Ling Feng — Gale Twin Axes ----------------
{
  const st = O(BASE.idle, { rap: 0.75, rar: 0.35, ray: 0.1, rae: 1.5, raw: 0.2, aim: 0.9, aimx: 0.1, aimy: 0.75, aimz: 1, lap: 0.85, lar: 0.3, lay: 0.2, lae: 1.55, law: 0.2, aiml: 0.9, laimx: -0.1, laimy: 0.75, laimz: 1 });
  const W = weaponPoses(st), K = kickPoses(st);
  const WIND = 0x7affc8, WIND2 = 0x2ad89a;
  const L = (p) => leftify(p, st);
  const spinPose = (a) => O(st, { hry: a, cx: 0.15, rap: 1.5, rar: 1.25, rae: 0.25, lap: 1.5, lar: 1.25, lae: 0.25, aim: 1, aimx: -1, aimy: 0.1, aimz: 0.2, aiml: 1, laimx: 1, laimy: 0.1, laimz: 0.2, llk: 0.6, rlk: 0.6 });
  const gust = (g, p, n = 10) => { g.fx.burst(p, WIND, n, 3.5, 0.2, 0.45, { g: 0 }); g.fx.sparks(p, 0xd8fff0, n / 2, 7); };
  const spinAnim = (a, b, turns, end, stp) => { const k = [[0, a]]; for (let i = 1; i <= turns * 4; i++) k.push([b[0] + (b[1] - b[0]) * i / (turns * 4), spinPose(i * Math.PI / 2)]); k.push([end, stp]); return k; };
  ROSTER.push({
    id: 'axe', name: 'LING FENG', cn: '凌风', title: '疾风斧侠', sub: 'Gale Twin-Axe Hero', model: 'models/axe.glb', portrait: 'assets/portrait_axe.jpg',
    height: 1.6, dual: true, color: 0x9affd8, trail: WIND, trail2: WIND2, hp: 980, walk: 2.6, weapon: true, aura: WIND,
    stance: st, poses: { ...W, ...K },
    moves: {
      P1: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [3, 6, 10, 17, 19]), len: 19, trail: [4, 10], cancel: [7, 15], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.2, 1.35], y: [0.5, 1.4], dmg: 38, stun: 15, bstun: 10, push: 1.4, hs: 6, col: WIND, fx: 'slash', ang: -0.2 }] }),
      P2: mv({ anim: atk(L(W.hWind), L(W.hStrike), L(W.hFollow), st, [3, 6, 10, 18, 20]), len: 20, trailL: [4, 11], cancel: [7, 16], chain: 'P3', vx: [[4, 2], [9, 0]],
        hits: [{ f: 6, e: 8, x: [0.2, 1.35], y: [0.5, 1.4], dmg: 42, stun: 16, bstun: 11, push: 1.5, hs: 6, col: WIND, fx: 'slash', ang: 0.25 }] }),
      P3: mv({ anim: atk(both(W.vWind), both(W.vStrike), both(W.vFollow), st, [6, 11, 15, 30, 33]), len: 33, trail: [8, 16], trailL: [8, 16], cancel: [12, 26], vx: [[8, 3], [13, 0]],
        hits: [{ f: 11, e: 13, x: [0.2, 1.5], y: [0.0, 1.8], dmg: 72, stun: 24, bstun: 14, push: 2.6, kd: true, launch: 5, hs: 10, col: WIND, fx: 'slashBig', ang: -1.3, shake: 0.14 }],
        ev: [[11, (g, F) => { gust(g, fwdPos(g, F, 1.0, 0.3), 14); g.fx.ring(fwdPos(g, F, 1.0, 0.05, 0), WIND, 0.3, 2.6, 0.35, true); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 33, stun: 14, bstun: 10, push: 1.3, hs: 6, col: 0xffffff, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 46, stun: 17, bstun: 11, push: 1.7, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      K3: mv({ anim: atk(K.rkChamber, K.hkStrike, K.hkStrike, st, [4, 10, 14, 26, 28]), len: 28, cancel: [11, 22], snap: 2.4,
        hits: [{ f: 10, e: 12, x: [0.2, 1.3], y: [0.8, 1.8], dmg: 60, stun: 22, bstun: 13, push: 2.2, launch: 7, juggle: 2, hs: 9, col: 0xffffff, fx: 'blunt' }],
        ev: [[10, (g, F) => gust(g, fwdPos(g, F, 0.9, 1.3), 8)]] }),
      cP: mv({ anim: atk(W.cWind, W.cStrike, W.cStrike, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', trail: [3, 9],
        hits: [{ f: 5, e: 7, x: [0.2, 1.3], y: [0.1, 1.0], dmg: 34, stun: 14, bstun: 10, push: 1.3, hs: 6, col: WIND, fx: 'slash', ang: 0.1 }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, both(W.aWind)], [3, both(W.aWind)], [6, both(W.aStrike)], [20, both(W.aStrike)]], len: 20, trail: [3, 10], trailL: [3, 10],
        hits: [{ f: 6, e: 10, x: [0.0, 1.3], y: [-0.4, 1.1], dmg: 56, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: WIND, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 48, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '风刃', name: 'Wind Blade', len: 38, trail: [8, 16], trailL: [8, 16], cancel: [14, 28],
        anim: [[0, both(W.hWind)], [9, both(W.hWind)], [13, both(W.hStrike)], [18, both(W.hFollow)], [30, st], [38, st]],
        ev: [[13, (g, F) => { gust(g, F.tip(), 10); g.spawnProj(F, 'windX', { x: F.x + F.dir * 0.9, y: 1.0, vx: 8, dmg: 68, stun: 20 }); g.sfx('whoosh'); }]] }),
      SPF: mv({ type: 'special', cn: '旋风斩', name: 'Whirlwind Cleave', len: 50, trail: [6, 38], trailL: [6, 38], cancel: [36, 44],
        anim: spinAnim(st, [6, 36], 3, 50, st), vx: [[6, 4.5], [36, 0]],
        hits: [8, 16, 24, 32].map((f, i) => ({ f, e: f + 3, x: [-0.6, 1.2], y: [0.1, 1.6], dmg: i === 3 ? 40 : 22, stun: 24, bstun: 10, push: i === 3 ? 2.4 : 0.2, launch: i === 3 ? 5 : 0, kd: i === 3, hs: 5, col: WIND, fx: 'slash', ang: i * 0.8, id: i + 1, chip: 4 })),
        ev: [[6, (g, F) => { g.tornado(F, 0.6, 1.1, 0.4); g.sfx('dash'); }]] }),
      SPD: mv({ type: 'special', cn: '升龙卷', name: 'Rising Gale', len: 48, inv: [1, 8], trail: [5, 24], trailL: [5, 24], cancel: [10, 13],
        anim: [[0, both(W.rWind)], [4, both(W.rWind)], [8, both(W.rStrike)], [12, O(both(W.rStrike), { ground: 0, hry: 3.14 })], [18, O(both(W.rStrike), { ground: 0, hry: 6.28 })], [26, O(both(W.rStrike), { ground: 0, hry: 9.42 })], [36, BASE.jumpTuck], [48, st]],
        jump: { f: 7, vy: 11, vx: 1.0 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.2], y: [0.2, 1.8], dmg: 55, stun: 24, launch: 9, juggle: 2, hs: 8, col: WIND, fx: 'slash', ang: 1.4, id: 1 },
          { f: 12, e: 20, x: [-0.3, 1.1], y: [0.3, 2.4], dmg: 50, stun: 30, launch: 11, kd: true, hs: 8, col: WIND, fx: 'slashBig', ang: 1.5, id: 2, air: true }],
        ev: [[7, (g, F) => { g.tornado(F, 0.0, 1.0, 0.7, true); g.sfx('rise'); }]] }),
      SPB: mv({ type: 'special', cn: '回旋斧', name: 'Boomerang Gale Axe', len: 40, cancel: [16, 30],
        anim: [[0, O(W.vWind, { aim: 1, aimx: 0, aimy: 0.8, aimz: -0.6 })], [9, W.vWind], [13, O(W.tStrike, { aim: 1, aimx: 0, aimy: 0, aimz: 1 })], [30, W.tStrike], [40, st]],
        ev: [[13, (g, F) => { g.spawnProj(F, 'boomerang', { x: F.x + F.dir * 0.7, y: 1.05, vx: 9, dmg: 40, stun: 20 }); g.sfx('whoosh'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '风落斩', name: 'Falling Gale Chop', len: 40, trail: [3, 40], trailL: [3, 40], dive: { vx: 6, vy: -12, f: 6 },
        anim: [[0, both(W.aWind)], [6, O(both(W.aStrike), { aimx: 0, aimy: -1, aimz: 0.6, laimx: 0, laimy: -1, laimz: 0.6 })], [40, both(W.aStrike)]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 70, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: WIND, fx: 'slash', ang: -1.2 }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), WIND, 0.3, 3, 0.4, true); g.tornado(F, 0, 0.6, 0.35); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '狂风百斩', name: 'Raging Gale Hundred Cuts', len: 100, inv: [0, 12], trail: [8, 80], trailL: [8, 80],
        anim: (() => { const a = [[0, W.tWind], [8, W.tWind]]; for (let i = 0; i < 10; i++) { a.push([10 + i * 5, i % 2 ? L(W.hStrike) : W.hStrike], [12 + i * 5, i % 2 ? L(W.hWind) : W.hWind]); } a.push([62, both(W.rWind)], [68, both(W.rStrike)], [84, both(W.rStrike)], [100, st]); return a; })(),
        vx: [[8, 12], [12, 0.8], [60, 0]],
        hits: [...Array(10)].map((_, i) => ({ f: 11 + i * 5, e: 12 + i * 5, x: [-0.3, 1.5], y: [0, 2.4], dmg: 18, stun: 34, launch: 0, push: 0.1, hs: 4, col: WIND, fx: 'slash', ang: (i % 2 ? 0.6 : -0.6), id: 60 + i, air: true, chip: 3 }))
          .concat([{ f: 68, e: 71, x: [-0.3, 1.6], y: [0, 3], dmg: 120, stun: 40, launch: 13, kd: true, hs: 16, col: WIND, fx: 'slashBig', ang: 1.5, id: 80, air: true, shake: 0.25, chip: 14 }]),
        ev: [[10, (g, F) => g.tornado(F, 0.6, 1.6, 0.9)], [68, (g, F) => { g.tornado(F, 0.9, 2.2, 0.8, true); g.flash(0xbfffe8, 0.3); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '天罡风暴', name: 'Heavenly Tempest', len: 54, inv: [0, 24],
        anim: [[0, both(W.vWind)], [12, both(W.vWind)], [16, both(W.hStrike)], [54, st]],
        ev: [[16, (g, F) => { g.tornado(F, 1.8, 1.4, 0.8); g.shake(0.15); g.sfx('whoosh'); }]],
        hits: [{ f: 16, e: 30, x: [0.2, 4.0], y: [0, 2.2], grab: true, air: true }],
        cinema: 'ultraAxe' }),
    },
  });
}


// ---------------- 6. 明觉 Ming Jue — Vajra Palm & Mantra ----------------
{
  const st = O(BASE.idle, { hy: -0.015, cx: 0.15, lap: 1.0, lar: 0.1, lay: 0.35, lae: 1.3, law: 1.0, rap: 0.9, rar: 0.2, ray: 0.6, rae: 1.9, raw: 0.9, aim: 0, llk: 0.6, rlk: 0.5, ny: 0.15 });
  const F_ = fistPoses(st), K = kickPoses(st);
  const GOLD = 0xffd25a, GOLD2 = 0xff9a2a;
  const palmL = O(st, { lst: 0.45, hry: -0.25, cy: 0.15, cx: 0.25, lap: 1.55, lar: -0.05, lay: 0.15, lae: 0.08, law: 1.3, llp: 0.6, llk: 0.7, hz: 0.04 });
  const palmR = O(st, { rst: 0.45, hry: -0.05, cy: 0.35, cx: 0.3, rap: 1.6, rar: 0.0, ray: 0.25, rae: 0.06, raw: 1.3, lap: 1.0, lay: 0.6, lae: 2.0, llp: 0.75, llk: 0.8, rlp: -0.55, rlk: 0.2, hz: 0.05 });
  const palmWind = O(st, { hry: -0.7, cy: -0.4, rap: 0.8, rar: 0.5, rae: 2.3, raw: 1.2, lap: 0.9, lae: 2.2, law: 1.2 });
  const twin = O(st, { lst: 0.4, rst: 0.4, cx: 0.35, hz: 0.06, lap: 1.5, lar: -0.15, lae: 0.1, law: 1.35, rap: 1.5, rar: -0.15, rae: 0.1, raw: 1.35, llp: 0.85, llk: 0.95, rlp: -0.6, rlk: 0.2 });
  const pray = O(st, { cx: 0.05, nx: 0.15, lap: 1.1, lay: 0.85, lae: 1.9, law: 1.2, rap: 1.1, ray: 0.85, rae: 1.9, raw: 1.2, llk: 0.4, rlk: 0.35 });
  const shine = (g, p, n = 12) => { g.fx.burst(p, GOLD, n, 3, 0.25, 0.55, { g: 0 }); g.fx.burst(p, 0xffffff, n / 2, 2, 0.15, 0.4, { g: 0 }); };
  const drill = (a) => O(st, { ground: 0, hy: 0.22, hrx: 1.35, cy: a, nx: -0.6, lap: 2.9, lar: 0.1, lae: 0.6, rap: 2.9, rar: 0.1, rae: 0.6, llp: -1.25, llk: 0.25, rlp: -1.3, rlk: 0.3 });
  const spinKick = (a) => O(st, { ground: 0, hry: a, cx: -0.25, nx: 0.15, rlp: 1.6, rlr: 0.7, rlk: 0.08, llp: 0.5, llk: 1.7, lap: 1.0, lar: 1.0, lae: 0.6, rap: 0.9, rar: 1.1, rae: 0.6 });
  ROSTER.push({
    id: 'monk', name: 'MING JUE', cn: '明觉', title: '金刚掌僧', sub: 'Vajra Palm Monk', model: 'models/monk.glb', portrait: 'assets/portrait_monk.jpg',
    height: 1.52, stretch: 0.22, fist: true, color: 0xffe08a, trail: GOLD, trail2: GOLD2, hp: 1000, walk: 2.3, aura: GOLD,
    stance: st, poses: { ...F_, ...K, palmL, palmR, palmWind, twin, pray },
    moves: {
      P1: mv({ anim: atk(F_.jabWind, palmL, palmL, st, [2, 5, 8, 15, 17]), len: 17, cancel: [6, 14], chain: 'P2', fistTrail: 'L', trail: [3, 8], snap: 2.8,
        hits: [{ f: 5, e: 7, x: [0.2, 1.2], y: [0.6, 1.3], dmg: 38, stun: 16, bstun: 11, push: 1.5, hs: 7, col: GOLD, fx: 'blunt' }],
        ev: [[5, (g, F) => g.palmPrint(F, F.dir * 1.0, 0.95, 0.6)]] }),
      P2: mv({ anim: atk(palmWind, palmR, palmR, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'P3', fistTrail: 'R', trail: [4, 11], snap: 2.6, vx: [[4, 2], [9, 0]],
        hits: [{ f: 7, e: 9, x: [0.2, 1.3], y: [0.6, 1.3], dmg: 50, stun: 18, bstun: 12, push: 1.9, hs: 8, col: GOLD, fx: 'blunt' }],
        ev: [[7, (g, F) => g.palmPrint(F, F.dir * 1.1, 0.95, 0.75)]] }),
      P3: mv({ anim: atk(O(palmWind, { lap: 0.8, lae: 2.3 }), twin, twin, st, [6, 11, 15, 30, 33]), len: 33, cancel: [12, 26], fistTrail: 'B', trail: [8, 15], vx: [[8, 3], [13, 0]],
        hits: [{ f: 11, e: 13, x: [0.2, 1.4], y: [0.3, 1.5], dmg: 75, stun: 24, bstun: 14, push: 3.0, kd: true, launch: 5, hs: 11, col: GOLD, fx: 'bluntBig', shake: 0.14 }],
        ev: [[11, (g, F) => { g.palmPrint(F, F.dir * 1.2, 0.95, 1.2); g.fx.ring(fwdPos(g, F, 1.0, 0.95), GOLD, 0.3, 2.4, 0.35); g.sfx('hitBig'); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 34, stun: 14, bstun: 10, push: 1.3, hs: 6, col: GOLD, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 46, stun: 17, bstun: 11, push: 1.7, hs: 7, col: GOLD, fx: 'blunt' }] }),
      K3: mv({ anim: atk(K.rkChamber, K.hkStrike, K.hkStrike, st, [4, 10, 14, 26, 28]), len: 28, cancel: [11, 22], snap: 2.4,
        hits: [{ f: 10, e: 12, x: [0.2, 1.3], y: [0.8, 1.8], dmg: 60, stun: 22, bstun: 13, push: 2.2, launch: 7, juggle: 2, hs: 9, col: GOLD, fx: 'blunt' }] }),
      cP: mv({ anim: atk(BASE.crouch, O(F_.cJab, { law: 1.3 }), O(F_.cJab, { law: 1.3 }), BASE.crouch, [2, 4, 8, 14, 16]), len: 16, crouch: true, cancel: [5, 13], chain: 'cP', snap: 2.8,
        hits: [{ f: 4, e: 6, x: [0.2, 1.1], y: [0.2, 0.9], dmg: 32, stun: 14, bstun: 10, push: 1.3, hs: 6, col: GOLD, fx: 'blunt' }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.3], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: GOLD, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, O(F_.airPunch, { raw: 1.3 })], [20, O(F_.airPunch, { raw: 1.3 })]], len: 20, snap: 3,
        hits: [{ f: 4, e: 10, x: [0.0, 1.1], y: [-0.2, 1.0], dmg: 54, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 8, col: GOLD, fx: 'blunt' }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 48, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: GOLD, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '金刚掌', name: 'Vajra Palm', len: 40, cancel: [14, 30], fistTrail: 'R', trail: [8, 16],
        anim: [[0, palmWind], [9, palmWind], [13, palmR], [28, palmR], [40, st]],
        ev: [[13, (g, F) => { shine(g, V(F.x + F.dir * 0.8, 0.95, 0.3), 12); g.spawnProj(F, 'palm', { x: F.x + F.dir * 0.9, y: 0.95, vx: 6.5, dmg: 70, stun: 22 }); g.sfx('whoosh'); }]] }),
      SPF: mv({ type: 'special', cn: '罗汉钻', name: 'Arhat Drill Headbutt', len: 50, cancel: [40, 46], fistTrail: 'B', trail: [8, 36],
        anim: (() => { const k = [[0, O(st, { cx: 0.5, hy: -0.05, llk: 1.2, rlk: 1.2 })], [7, O(st, { cx: 0.6, hy: -0.06, llk: 1.3, rlk: 1.3 })]];
          for (let i = 0; i <= 8; i++) k.push([10 + i * 3.4, drill(i * Math.PI * 0.75)]);
          k.push([40, O(st, { cx: 0.3 })], [50, st]); return k; })(),
        vx: [[9, 8.5], [37, 0]],
        hits: [12, 21, 30].map((f, i) => ({ f, e: f + 3, x: [-0.2, 1.1], y: [0.3, 1.4], dmg: i === 2 ? 45 : 28, stun: 26, bstun: 12, push: i === 2 ? 2.6 : 0.15, launch: i === 2 ? 5 : 0, kd: i === 2, hs: i === 2 ? 10 : 6, col: GOLD, fx: i === 2 ? 'bluntBig' : 'blunt', id: i + 1, chip: 5 })),
        ev: [[9, (g, F) => { g.afterImage(F, 2, 0x6a4a10); g.sfx('dash'); }], ...[14, 24, 34].map(f => [f, (g, F) => { g.fx.ring(V(F.x + F.dir * 0.7, 0.85, 0.3), GOLD, 0.2, 1.0, 0.18, false, 0.6); g.fx.burst(V(F.x - F.dir * 0.3, 0.85, 0.3), GOLD, 4, 2, 0.15, 0.3, { g: 0 }); }])] }),
      SPD: mv({ type: 'special', cn: '少林旋风腿', name: 'Shaolin Whirlwind Kick', len: 48, inv: [1, 9], cancel: [10, 14],
        anim: [[0, O(BASE.jumpSquat, { lap: 1.0, lae: 1.6, rap: 1.0, rae: 1.6 })], [5, O(BASE.jumpSquat)], [8, spinKick(0)], [13, spinKick(Math.PI)], [18, spinKick(Math.PI * 2)], [23, spinKick(Math.PI * 3)], [30, O(BASE.jumpTuck, { hry: Math.PI * 4 })], [40, O(BASE.land)], [48, st]],
        jump: { f: 6, vy: 10.5, vx: 1.4 }, airUntilLand: true,
        hits: [{ f: 7, e: 11, x: [-0.3, 1.2], y: [0.2, 1.8], dmg: 55, stun: 24, launch: 9, juggle: 2, hs: 8, col: GOLD, fx: 'bluntBig', id: 1, air: true },
          { f: 15, e: 21, x: [-0.4, 1.2], y: [0.3, 2.4], dmg: 50, stun: 30, launch: 11, kd: true, hs: 9, col: GOLD, fx: 'bluntBig', id: 2, air: true }],
        ev: [[7, (g, F) => { g.fx.ring(V(F.x, 0.05, 0), GOLD, 0.3, 2.4, 0.35, true); g.sfx('rise'); }], ...[9, 14, 19].map(f => [f, (g, F) => { g.fx.slash(V(F.x + F.dir * 0.2, F.y + 0.7, 0.3), 0.3, GOLD, 2.2, F.dir, 0.22, 1.2); g.fx.burst(V(F.x, F.y + 0.6, 0.3), GOLD, 8, 3, 0.2, 0.4, { g: 0 }); g.sfx('swing'); }])] }),
      SPB: mv({ type: 'special', cn: '六字真言', name: 'Six-Syllable Mantra', len: 48, cancel: [24, 36],
        anim: [[0, pray], [12, pray], [16, O(pray, { cx: -0.1, nx: 0.2 })], [40, pray], [48, st]],
        ev: [[12, (g, F) => { g.mantraRing(F, 0.9); g.sfx('ghost'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '降龙掌', name: 'Descending Dragon Palm', len: 40, fistTrail: 'B', trail: [3, 40], dive: { vx: 5, vy: -12, f: 6 },
        anim: [[0, O(F_.airPunch, { raw: 1.3 })], [6, O(twin, { ground: 0, cx: 0.7, lap: 1.0, rap: 1.0 })], [40, O(twin, { ground: 0, cx: 0.7 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 70, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: GOLD, fx: 'bluntBig' }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), GOLD, 0.3, 3, 0.4, true); g.palmPrint(F, F.dir * 0.4, 0.05, 1.3, true); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '千手如来', name: 'Thousand-Hand Tathagata', len: 100, inv: [0, 14], fistTrail: 'B', trail: [8, 80],
        anim: (() => { const a = [[0, pray], [10, pray]]; for (let i = 0; i < 12; i++) a.push([12 + i * 4, i % 2 ? palmR : palmL], [14 + i * 4, palmWind]); a.push([64, palmWind], [70, twin], [86, twin], [100, st]); return a; })(),
        vx: [[10, 9], [14, 0.6], [62, 0]],
        hits: [...Array(12)].map((_, i) => ({ f: 13 + i * 4, e: 14 + i * 4, x: [-0.2, 1.5], y: [0, 2.4], dmg: 15, stun: 30, launch: 0, push: 0.1, hs: 3, col: GOLD, fx: 'blunt', id: 40 + i, air: true, chip: 2 }))
          .concat([{ f: 70, e: 73, x: [-0.2, 1.6], y: [0, 3], dmg: 125, stun: 40, launch: 12, kd: true, hs: 16, col: GOLD, fx: 'bluntBig', id: 60, air: true, shake: 0.28, chip: 14 }]),
        ev: [[10, (g, F) => g.thousandHands(F)], [70, (g, F) => { g.palmPrint(F, F.dir * 1.3, 1.1, 2.6); g.flash(0xffe6a0, 0.3); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '如来神掌', name: "Buddha's Divine Palm", len: 56, inv: [0, 24],
        anim: [[0, pray], [16, pray], [20, O(twin, { lap: 2.0, rap: 2.0 })], [56, st]],
        ev: [[20, (g, F) => { g.mantraRing(F, 1.2, true); g.sfx('super'); }]],
        hits: [{ f: 20, e: 32, x: [0.2, 4.0], y: [0, 2.2], grab: true, air: true }],
        cinema: 'ultraMonk' }),
    },
  });
}


// ---------------- 7. 血煞 Xue Sha — Demon Lord of Blood ----------------
{
  const st = O(BASE.idle, { hy: -0.01, cx: 0.18, rap: 0.6, rar: 0.25, ray: 0.15, rae: 1.45, raw: 0.0, aim: 1, aimx: 0.15, aimy: 0.9, aimz: 0.45, lap: 0.7, lar: 0.35, lay: 0.3, lae: 1.5, llk: 0.55, rlk: 0.45 });
  const W = weaponPoses(st), K = kickPoses(st);
  const BLOOD = 0xff1a2a, BLOOD2 = 0x8a0010;
  const gore = (g, p, n = 10) => { g.fx.burst(p, BLOOD, n, 4, 0.24, 0.55, { g: -6 }); g.fx.smoke(p, 0x3a0008, 2, 0.8, 0.6, 0.3, 0.6, 0.3); };
  ROSTER.push({
    id: 'demon', name: 'XUE SHA', cn: '血煞', title: '血煞魔尊', sub: 'Blood Fiend Demon Lord', model: 'models/demon.glb', portrait: 'assets/portrait_demon.jpg',
    height: 1.66, color: 0xff6a72, trail: BLOOD, trail2: BLOOD2, hp: 1050, walk: 2.1, weapon: true, aura: BLOOD,
    stance: st, poses: { ...W, ...K },
    moves: {
      P1: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [3, 7, 11, 19, 21]), len: 21, trail: [4, 12], cancel: [8, 17], chain: 'P2',
        hits: [{ f: 7, e: 9, x: [0.2, 1.7], y: [0.4, 1.5], dmg: 42, stun: 16, bstun: 11, push: 1.6, hs: 7, col: BLOOD, fx: 'slash', ang: -0.2 }] }),
      P2: mv({ anim: atk(W.bWind, W.bStrike, W.bStrike, st, [4, 8, 12, 22, 25]), len: 25, trail: [5, 13], cancel: [9, 21], chain: 'P3', vx: [[5, 2.2], [10, 0]],
        hits: [{ f: 8, e: 10, x: [0.2, 1.8], y: [0.4, 1.9], dmg: 52, stun: 18, bstun: 12, push: 1.8, hs: 8, col: BLOOD, fx: 'slash', ang: 0.7 }] }),
      P3: mv({ anim: atk(W.vWind, W.vStrike, W.vFollow, st, [7, 12, 16, 31, 34]), len: 34, trail: [9, 17], cancel: [13, 27], vx: [[9, 3], [14, 0]],
        hits: [{ f: 12, e: 14, x: [0.2, 1.9], y: [0.0, 2.0], dmg: 78, stun: 24, bstun: 14, push: 2.6, kd: true, launch: 5, hs: 11, col: BLOOD, fx: 'slashBig', ang: -1.25, shake: 0.14 }],
        ev: [[12, (g, F) => { gore(g, fwdPos(g, F, 1.3, 0.3), 16); g.fx.crack(V(F.x + F.dir * 1.3, 0, 0), BLOOD, 2.0); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 6, 10, 17, 19]), len: 19, cancel: [7, 15], chain: 'K2', snap: 2.5,
        hits: [{ f: 6, e: 8, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 38, stun: 15, bstun: 10, push: 1.4, hs: 6, col: BLOOD, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [4, 8, 12, 22, 24]), len: 24, cancel: [9, 20], chain: 'K3', snap: 2.4,
        hits: [{ f: 8, e: 10, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 50, stun: 18, bstun: 12, push: 1.8, hs: 7, col: BLOOD, fx: 'blunt' }] }),
      K3: mv({ anim: atk(W.rWind, W.rStrike, W.rStrike, st, [5, 11, 15, 28, 30]), len: 30, cancel: [12, 24], trail: [7, 16],
        hits: [{ f: 11, e: 13, x: [0.2, 1.7], y: [0.3, 2.3], dmg: 62, stun: 22, bstun: 13, push: 2.2, launch: 8, juggle: 2, hs: 9, col: BLOOD, fx: 'slash', ang: 1.4 }] }),
      cP: mv({ anim: atk(W.cWind, W.cStrike, W.cStrike, BASE.crouch, [3, 6, 10, 17, 19]), len: 19, crouch: true, cancel: [7, 15], chain: 'cP', trail: [4, 10],
        hits: [{ f: 6, e: 8, x: [0.2, 1.7], y: [0.1, 0.9], dmg: 36, stun: 14, bstun: 10, push: 1.4, hs: 6, col: BLOOD, fx: 'slash', ang: 0.1 }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.3], y: [0, 0.45], dmg: 60, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: BLOOD, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, W.aWind], [4, W.aWind], [8, W.aStrike], [22, W.aStrike]], len: 22, trail: [4, 12],
        hits: [{ f: 8, e: 12, x: [0.0, 1.6], y: [-0.6, 1.2], dmg: 58, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: BLOOD, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 50, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: BLOOD, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '血浪', name: 'Blood Wave', len: 42, trail: [8, 18], cancel: [16, 32],
        anim: [[0, W.vWind], [10, W.vWind], [14, W.vStrike], [20, W.vFollow], [34, st], [42, st]],
        ev: [[14, (g, F) => { gore(g, V(F.x + F.dir * 1.0, 0.2, 0.3), 14); g.spawnProj(F, 'bloodwave', { x: F.x + F.dir * 1.0, y: 0.85, vx: 6.2, dmg: 72, stun: 22 }); g.shake(0.08); g.sfx('blood'); }]] }),
      SPF: mv({ type: 'special', cn: '血影斩', name: 'Blood Shadow Slash', len: 42, trail: [7, 20], inv: [6, 15], cancel: [20, 32], pass: true,
        anim: [[0, W.tWind], [7, W.tWind], [10, O(W.hStrike, { cx: 0.6, llp: 1.1, llk: 1.0, rlp: -0.9, rlk: 0.2 })], [20, W.hFollow], [34, st], [42, st]],
        vx: [[7, 15], [16, 0]],
        hits: [{ f: 9, e: 16, x: [-0.6, 1.2], y: [0.2, 1.6], dmg: 60, stun: 28, bstun: 14, push: 0.4, hs: 8, col: BLOOD, fx: 'slashBig', ang: 0, chip: 8 }],
        ev: [[8, (g, F) => { g.afterImage(F, 6, 0x8a0010); g.fx.smoke(V(F.x, 0.3, 0), 0x3a0008, 6, 1, 0.6, 0.4, 0.6); g.sfx('dash'); }],
          [22, (g, F) => { const o = g.opp(F); if (o.lastHitBy === F && o.hitTimer > 0) { g.bloodX(o.x, o.y + 1.0, 1.1); g.applyDamage(F, o, 30); o.flashT = 3; g.sfx('blood'); g.shake(0.12); } }]] }),
      SPD: mv({ type: 'special', cn: '血月升', name: 'Blood Moon Ascent', len: 48, inv: [1, 9], trail: [5, 24], cancel: [10, 13],
        anim: [[0, W.rWind], [4, W.rWind], [8, W.rStrike], [14, O(W.rStrike, { ground: 0, hry: 3.14 })], [22, O(W.rStrike, { ground: 0, hry: 6.28 })], [36, BASE.jumpTuck], [48, st]],
        jump: { f: 7, vy: 11, vx: 1.0 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.4], y: [0.2, 1.9], dmg: 62, stun: 24, launch: 9, juggle: 2, hs: 9, col: BLOOD, fx: 'slash', ang: 1.4, id: 1 },
          { f: 12, e: 20, x: [-0.4, 1.3], y: [0.3, 2.5], dmg: 52, stun: 30, launch: 11, kd: true, hs: 9, col: BLOOD, fx: 'slashBig', ang: 1.5, id: 2, air: true }],
        ev: [[8, (g, F) => { g.bloodSpikes(F.x + F.dir * 0.5, 4, 1.4); g.sfx('rise'); }], [14, (g, F) => { const q = g.fx.slash(V(F.x, F.y + 1.2, 0.3), 1.57, BLOOD, 3.2, F.dir, 0.35, 1.6); }]] }),
      SPB: mv({ type: 'special', cn: '噬血刺', name: 'Blood Drain Pierce', len: 40, trail: [8, 18], cancel: [18, 30],
        anim: [[0, W.tWind], [9, W.tWind], [12, O(W.tStrike, { hz: 0.08 })], [26, W.tStrike], [40, st]], vx: [[9, 5], [14, 0]],
        hits: [{ f: 12, e: 15, x: [0.3, 2.1], y: [0.5, 1.4], dmg: 70, stun: 24, bstun: 14, push: 1.6, hs: 12, col: BLOOD, fx: 'pierceBig', drain: 0.6 }],
        ev: [[16, (g, F) => { const o = g.opp(F); if (o.lastHitBy === F && o.hitTimer > 25) { F.hp = Math.min(F.maxhp, F.hp + 40); for (let i = 0; i < 16; i++) g.fx.add.add({ x: o.x, y: 1.0 + rnd(-0.3, 0.3), z: 0.3, vx: (F.x - o.x) * 2.2, vy: rnd(-0.5, 1), vz: 0, ay: 0, drag: 0.97, t: 0, life: 0.45, s: 0.22, c: [1, 0.1, 0.15], a: 1, r: 0 }); g.fxText(F, 'DRAIN +40'); g.sfx('blood'); } }]] }),
      SPA: mv({ type: 'special', air: true, cn: '血坠', name: 'Crimson Plunge', len: 40, trail: [3, 40], dive: { vx: 6, vy: -12, f: 6 },
        anim: [[0, W.aWind], [6, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })], [40, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 72, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: BLOOD, fx: 'slash', ang: -1.2 }],
        land: (g, F) => { g.bloodSpikes(F.x + F.dir * 0.4, 5, 1.2); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '血海狂涛', name: 'Raging Sea of Blood', len: 96, inv: [0, 14], trail: [10, 70],
        anim: [[0, W.vWind], [12, W.vWind], [16, W.vStrike], [26, W.hWind], [30, W.hStrike], [40, W.vWind], [46, W.vStrike], [80, W.vStrike], [96, st]],
        ev: [[16, (g, F) => { g.bloodMoon(F.x + F.dir * 2, 1.6); g.spawnProj(F, 'bloodwave', { x: F.x + F.dir * 0.9, y: 0.85, vx: 7, dmg: 45, stun: 34, type: 'super', chip: 6 }); g.shake(0.15); g.sfx('blood'); }],
          [30, (g, F) => { g.spawnProj(F, 'bloodwave', { x: F.x + F.dir * 0.9, y: 0.85, vx: 7, dmg: 45, stun: 34, type: 'super', chip: 6 }); g.sfx('blood'); }],
          [46, (g, F) => { const p = g.spawnProj(F, 'bloodwave', { x: F.x + F.dir * 0.9, y: 0.85, vx: 7.5, dmg: 85, stun: 40, type: 'super', chip: 10 }); if (p) { p.launch = 10; p.kd = true; } g.flash(0xff4050, 0.3); g.shake(0.25); g.sfx('blood'); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '魔尊·血狱', name: "Demon Lord's Blood Prison", len: 54, inv: [0, 24],
        anim: [[0, O(W.vWind)], [14, W.vWind], [18, O(W.vStrike, { aimx: 0, aimy: -1, aimz: 0.2 })], [54, st]],
        ev: [[18, (g, F) => { for (let i = 0; i < 6; i++) setTimeout(() => g.bloodSpikes(F.x + F.dir * (0.8 + i * 0.55), 3, 1.0 + i * 0.12), i * 50); g.shake(0.2); g.sfx('blood'); }]],
        hits: [{ f: 18, e: 32, x: [0.2, 4.0], y: [0, 1.8], grab: true, air: true }],
        cinema: 'ultraDemon' }),
    },
  });
}


// ---------------- 8. 夜煌 Ye Huang — Demon Emperor ----------------
{
  const st = O(BASE.idle, { hy: -0.01, cx: 0.12, rap: 0.75, rar: 0.3, ray: 0.15, rae: 1.3, raw: 0.15, aim: 0.95, aimx: 0.1, aimy: 0.45, aimz: 1, lap: 0.9, lar: 0.35, lay: 0.25, lae: 1.4, law: 0.9 });
  const W = weaponPoses(st), K = kickPoses(st);
  const CR = 0xff3050, VIO = 0x6a1a8a;
  const clawWind = O(st, { hry: -0.2, cy: 0.35, lap: 1.6, lar: 0.9, lay: -0.3, lae: 1.0, law: 1.0 });
  const clawL = O(st, { hry: -0.65, cy: -0.4, cx: 0.3, lap: 1.35, lar: 0.0, lay: 0.85, lae: 0.25, law: 0.9, llp: 0.7, llk: 0.8, rlp: -0.45, rlk: 0.3 });
  const beamPose = O(st, { hry: -0.15, cy: -0.1, cx: 0.1, lap: 1.55, lar: 0.05, lay: 0.15, lae: 0.05, law: 1.3, llp: 0.55, llk: 0.75, rlp: -0.5, rlk: 0.4 });
  const aura = (g, p, n = 10) => { g.fx.burst(p, CR, n, 3, 0.22, 0.5, { g: 0 }); g.fx.burst(p, VIO, n / 2 | 0, 2, 0.3, 0.6, { g: 0 }); };
  ROSTER.push({
    id: 'lord', name: 'YE HUANG', cn: '夜煌', title: '九幽魔皇', sub: 'Demon Emperor of the Nine Hells', model: 'models/demon2.glb', portrait: 'assets/portrait_lord.jpg',
    height: 1.64, color: 0xff7a8a, trail: CR, trail2: VIO, hp: 1000, walk: 2.3, weapon: true, aura: CR,
    stance: st, poses: { ...W, ...K, clawL, clawWind, beamPose },
    moves: {
      P1: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [3, 6, 10, 17, 19]), len: 19, trail: [4, 10], cancel: [7, 15], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.2, 1.45], y: [0.4, 1.4], dmg: 40, stun: 15, bstun: 10, push: 1.5, hs: 6, col: CR, fx: 'slash', ang: -0.2 }] }),
      P2: mv({ anim: atk(clawWind, clawL, clawL, st, [3, 6, 10, 18, 20]), len: 20, cancel: [7, 16], chain: 'P3', vx: [[4, 2], [9, 0]], snap: 2.6,
        hits: [{ f: 6, e: 8, x: [0.2, 1.2], y: [0.5, 1.4], dmg: 46, stun: 17, bstun: 11, push: 1.6, hs: 7, col: CR, fx: 'blunt' }],
        ev: [[6, (g, F) => g.clawMarks(F.x + F.dir * 0.9, 1.0, F.dir, 1)]] }),
      P3: mv({ anim: atk(W.vWind, W.vStrike, W.vFollow, st, [6, 11, 15, 30, 33]), len: 33, trail: [8, 16], cancel: [12, 26], vx: [[8, 3], [13, 0]],
        hits: [{ f: 11, e: 13, x: [0.2, 1.6], y: [0.0, 1.9], dmg: 76, stun: 24, bstun: 14, push: 2.6, kd: true, launch: 5, hs: 10, col: CR, fx: 'slashBig', ang: -1.25, shake: 0.14 }],
        ev: [[11, (g, F) => aura(g, fwdPos(g, F, 1.1, 0.3), 14)]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 34, stun: 14, bstun: 10, push: 1.3, hs: 6, col: CR, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 48, stun: 17, bstun: 11, push: 1.7, hs: 7, col: CR, fx: 'blunt' }] }),
      K3: mv({ anim: atk(W.rWind, W.rStrike, W.rStrike, st, [5, 10, 14, 27, 29]), len: 29, cancel: [11, 23], trail: [6, 15],
        hits: [{ f: 10, e: 12, x: [0.2, 1.5], y: [0.3, 2.2], dmg: 60, stun: 22, bstun: 13, push: 2.2, launch: 8, juggle: 2, hs: 9, col: CR, fx: 'slash', ang: 1.4 }] }),
      cP: mv({ anim: atk(BASE.crouch, O(BASE.crouch, { lap: 1.4, lae: 0.2, law: 0.9 }), null, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', snap: 2.8,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.1, 0.9], dmg: 34, stun: 14, bstun: 10, push: 1.3, hs: 6, col: CR, fx: 'blunt' }],
        ev: [[5, (g, F) => g.clawMarks(F.x + F.dir * 0.8, 0.5, F.dir, 0.7)]] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: CR, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, W.aWind], [3, W.aWind], [6, W.aStrike], [20, W.aStrike]], len: 20, trail: [3, 10],
        hits: [{ f: 6, e: 10, x: [0.0, 1.4], y: [-0.4, 1.1], dmg: 56, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: CR, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 48, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: CR, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '魔皇冲霄炮', name: 'Royal Demon Beam', len: 56, cancel: [20, 50],
        anim: [[0, O(st, { lap: 0.8, lae: 2.2, law: 1.2, cy: -0.3 })], [14, O(st, { lap: 0.9, lae: 2.3, law: 1.2, cy: -0.35 })], [17, beamPose], [46, beamPose], [56, st]],
        ev: [[4, (g, F) => { const p = F.rig.bones.LeftHand.getWorldPosition(V()); g.fx.glow(p, CR, 0.3, 1.6, 0.4); g.fx.burst(p, VIO, 10, 1.5, 0.25, 0.5, { g: 0 }); g.sfx('ghost'); }], [17, (g, F) => { g.demonBeam(F, 6.5, 0.6); g.sfx('ultra'); }]] }),
      SPF: mv({ type: 'special', cn: '魔爪裂空', name: 'Demon Claw Rend', len: 40, cancel: [12, 34], snap: 2.6,
        anim: [[0, clawWind], [6, clawWind], [9, O(clawL, { hz: 0.08 })], [14, O(W.hStrike, { hz: 0.05 })], [22, clawL], [32, st], [40, st]], vx: [[6, 9], [16, 0]], trail: [12, 18],
        hits: [{ f: 9, e: 11, x: [0.1, 1.2], y: [0.4, 1.5], dmg: 40, stun: 22, bstun: 12, push: 0.3, hs: 7, col: CR, fx: 'blunt', id: 1, chip: 5 },
          { f: 14, e: 16, x: [0.1, 1.5], y: [0.3, 1.6], dmg: 55, stun: 24, bstun: 14, push: 2.4, kd: true, launch: 5, hs: 10, col: CR, fx: 'slashBig', ang: 0.4, id: 2, chip: 6 }],
        ev: [[7, (g, F) => { g.afterImage(F, 4, 0x6a1a3a); g.sfx('dash'); }], [9, (g, F) => g.clawMarks(F.x + F.dir * 0.8, 1.0, F.dir, 1.2)]] }),
      SPD: mv({ type: 'special', cn: '魔焰升斩', name: 'Infernal Rising Slash', len: 46, inv: [1, 8], trail: [5, 22], cancel: [8, 30],
        anim: [[0, W.rWind], [4, W.rWind], [8, W.rStrike], [22, O(W.rStrike, { ground: 0 })], [34, BASE.jumpTuck], [46, st]],
        jump: { f: 7, vy: 11, vx: 1.2 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.3], y: [0.2, 1.8], dmg: 60, stun: 24, launch: 9, juggle: 2, hs: 8, col: CR, fx: 'slash', ang: 1.4, id: 1 },
          { f: 10, e: 18, x: [0.0, 1.2], y: [0.3, 2.4], dmg: 50, stun: 30, launch: 11, kd: true, hs: 8, col: VIO, fx: 'slashBig', ang: 1.5, id: 2, air: true }],
        ev: [[7, (g, F) => { aura(g, V(F.x, 0.3, 0.3), 16); g.fx.ring(V(F.x, 0.05, 0), CR, 0.3, 2.2, 0.35, true); g.sfx('rise'); }]] }),
      SPB: mv({ type: 'special', cn: '噬魂魔爪', name: 'Soul-Rending Claw', len: 44, cancel: [16, 38],
        anim: [[0, O(st, { lap: 2.7, lar: 0.3, lae: 0.8, law: 1.0, cx: -0.15 })], [10, O(st, { lap: 2.8, lae: 0.8, law: 1.0, cx: -0.2 })], [14, O(clawL, { lap: 0.9, cx: 0.5 })], [34, clawL], [44, st]],
        ev: [[14, (g, F) => { const o = g.opp(F); const x = F.x + F.dir * Math.min(3.0, Math.max(1.2, Math.abs(o.x - F.x)));
          const claw = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: 0xc0204a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
          for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.4, 5), mat); c.position.set((i - 1.5) * 0.22, 0, 0); c.rotation.z = Math.PI + (i - 1.5) * 0.12; claw.add(c); }
          claw.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), mat), {}));
          claw.position.set(x, 4, 0.2); meshFx(g.fx, claw, 0.6, (m, k) => { m.position.y = k < 0.3 ? 4 - k / 0.3 * 3.2 : 0.8; m.scale.setScalar(k > 0.7 ? (1 - k) / 0.3 : 1); });
          setTimeout(() => { g.clawMarks(x, 0.9, F.dir, 1.4); g.shake(0.12); }, 170);
          g.spawnProj(F, 'zone', { x, y: 1.0, w: 0.55, h: 1.0, dmg: 78, stun: 26, life: 24, activeFrom: 9, activeTo: 16, col: CR, fx: 'bluntBig', launch: 0, kd: true, push: 1.2 }); g.sfx('ghost'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '魔翼坠', name: 'Demon Wing Dive', len: 40, trail: [3, 40], dive: { vx: 6, vy: -12, f: 6 },
        anim: [[0, W.aWind], [6, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })], [40, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.6 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 70, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: CR, fx: 'slash', ang: -1.2 }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), CR, 0.3, 3, 0.4, true); aura(g, V(F.x, 0.2, 0.3), 14); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '魔皇千斩', name: 'Demon Emperor Thousand Cuts', len: 104, inv: [0, 12], trail: [8, 60],
        anim: (() => { const a = [[0, W.tWind], [8, W.tWind]]; for (let i = 0; i < 10; i++) a.push([10 + i * 5, i % 3 === 1 ? clawL : i % 2 ? W.bStrike : W.hStrike], [12 + i * 5, i % 3 === 1 ? clawWind : W.hWind]); a.push([62, O(st, { lap: 0.8, lae: 2.2 })], [70, beamPose], [94, beamPose], [104, st]); return a; })(),
        vx: [[8, 11], [12, 0.8], [60, 0]],
        hits: [...Array(10)].map((_, i) => ({ f: 11 + i * 5, e: 12 + i * 5, x: [-0.3, 1.5], y: [0, 2.4], dmg: 17, stun: 34, launch: 0, push: 0.1, hs: 4, col: CR, fx: i % 3 === 1 ? 'blunt' : 'slash', ang: (i % 2 ? 0.6 : -0.6), id: 60 + i, air: true, chip: 3 })),
        ev: [...[16, 31, 46].map(f => [f, (g, F) => g.clawMarks(F.x + F.dir * 0.9, 1.0, F.dir, 1.2)]), [70, (g, F) => { g.demonBeam(F, 7, 0.55); const z = g.projs[g.projs.length - 1]; if (z) { z.type = 'super'; z.dmg = 40; z.kdLast = true; } g.flash(0xff5060, 0.3); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '魔皇·裂天', name: 'Heaven-Splitting Demon Blade', len: 52, inv: [0, 22],
        anim: [[0, W.tWind], [4, W.tWind], [7, W.tStrike], [52, st]], vx: [[4, 18], [16, 0]],
        ev: [[4, (g, F) => { g.afterImage(F, 6, 0x6a1a3a); g.sfx('dash'); }], [6, (g, F) => { g.fx.slash(V(F.x + F.dir * 1.6, 1.0, 0.3), 0, CR, 3.4, F.dir, 0.3, 1.3); }]],
        hits: [{ f: 4, e: 20, x: [-0.4, 3.6], y: [-0.2, 3.0], grab: true, air: true }],
        cinema: 'ultraLord' }),
    },
  });
}


// ---------------- 9. 紫霄 Zi Xiao — Violet Thunder Fairy ----------------
{
  const st = O(BASE.idle, { cx: 0.1, rap: 0.65, rar: 0.25, ray: 0.15, rae: 1.45, raw: 0.0, aim: 1, aimx: 0.1, aimy: 1, aimz: 0.35, lap: 0.8, lar: 0.35, lay: 0.3, lae: 1.5, law: 0.6 });
  const W = weaponPoses(st), K = kickPoses(st);
  const VIO = 0xb98cff, LIT = 0xe8dcff;
  const raise = O(BASE.castUp, { rap: 2.7, rae: 0.3, aim: 1, aimx: 0, aimy: 1, aimz: 0.1, lap: 1.6, lae: 0.6 });
  const point = O(st, { hry: -0.2, cx: 0.2, rap: 1.5, rae: 0.15, aim: 1, aimx: 0, aimy: 0.25, aimz: 1, lap: 1.0, lar: 0.5, lae: 1.2, llp: 0.55, llk: 0.7, rlp: -0.4, rlk: 0.4 });
  let s0 = 0;
  const spark = (g, p, n = 8) => { g.fx.burst(p, VIO, n, 3, 0.2, 0.4, { g: 0 }); g.fx.sparks(p, LIT, n, 8); };
  ROSTER.push({
    id: 'mage', name: 'ZI XIAO', cn: '紫霄', title: '紫雷仙子', sub: 'Violet Thunder Fairy', model: 'models/mage.glb', portrait: 'assets/portrait_mage.jpg',
    height: 1.56, color: 0xd0b0ff, trail: VIO, trail2: 0x6a3aff, hp: 950, walk: 2.5, weapon: true, aura: VIO,
    stance: st, poses: { ...W, ...K, raise, point },
    moves: {
      P1: mv({ anim: atk(O(W.tWind, { aimx: 0, aimy: 0.2, aimz: 1 }), O(W.tStrike, { aimx: 0, aimy: 0.1, aimz: 1 }), null, st, [3, 6, 10, 17, 19]), len: 19, trail: [4, 10], cancel: [7, 15], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.3, 1.75], y: [0.7, 1.3], dmg: 36, stun: 15, bstun: 10, push: 1.5, hs: 6, col: VIO, fx: 'pierce' }],
        ev: [[6, (g, F) => spark(g, F.tip(), 5)]] }),
      P2: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [4, 8, 12, 21, 24]), len: 24, trail: [5, 13], cancel: [9, 20], chain: 'P3',
        hits: [{ f: 8, e: 10, x: [0.2, 1.8], y: [0.3, 1.6], dmg: 46, stun: 18, bstun: 12, push: 1.8, hs: 7, col: VIO, fx: 'slash', ang: -0.2 }] }),
      P3: mv({ anim: atk(W.vWind, W.vStrike, W.vFollow, st, [6, 11, 15, 30, 33]), len: 33, trail: [8, 16], cancel: [12, 26],
        hits: [{ f: 11, e: 13, x: [0.2, 1.9], y: [0.0, 1.9], dmg: 70, stun: 24, bstun: 14, push: 2.4, kd: true, launch: 5, hs: 10, col: VIO, fx: 'bluntBig', shake: 0.12 }],
        ev: [[11, (g, F) => { const x = F.x + F.dir * 1.4; g.bolt(V(x, 3.5, 0.2), V(x, 0.05, 0.2), { width: 0.06, life: 0.2 }); spark(g, V(x, 0.2, 0.3), 10); g.sfx('zap'); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 32, stun: 14, bstun: 10, push: 1.3, hs: 6, col: 0xffffff, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 44, stun: 17, bstun: 11, push: 1.7, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      K3: mv({ anim: atk(W.rWind, W.rStrike, W.rStrike, st, [5, 10, 14, 27, 29]), len: 29, cancel: [11, 23], trail: [6, 15],
        hits: [{ f: 10, e: 12, x: [0.2, 1.7], y: [0.3, 2.3], dmg: 58, stun: 22, bstun: 13, push: 2.2, launch: 8, juggle: 2, hs: 9, col: VIO, fx: 'slash', ang: 1.4 }] }),
      cP: mv({ anim: atk(O(BASE.crouch, { rap: 0.9, rae: 2.0, aim: 1, aimx: 0, aimy: -0.1, aimz: 1 }), O(BASE.crouch, { cx: 0.6, rap: 1.35, rae: 0.1, aim: 1, aimx: 0, aimy: -0.15, aimz: 1 }), null, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', trail: [3, 9],
        hits: [{ f: 5, e: 7, x: [0.2, 1.7], y: [0.2, 0.8], dmg: 33, stun: 14, bstun: 10, push: 1.4, hs: 6, col: VIO, fx: 'pierce' }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 56, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, W.aWind], [4, W.aWind], [8, W.aStrike], [22, W.aStrike]], len: 22, trail: [4, 12],
        hits: [{ f: 8, e: 12, x: [0.0, 1.6], y: [-0.6, 1.2], dmg: 52, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: VIO, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 46, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '雷珠', name: 'Thunder Orb', len: 40, cancel: [14, 32],
        anim: [[0, O(st, { rap: 1.2, rae: 1.6, aim: 1, aimx: 0, aimy: 1, aimz: 0.2 })], [10, O(st, { rap: 1.3, rae: 1.7, aim: 1, aimx: 0, aimy: 1, aimz: 0.2 })], [14, point], [30, point], [40, st]],
        ev: [[4, (g, F) => { const p = F.tip(); g.bolt(V(p.x, p.y + 1.2, 0.3), p, { width: 0.04, life: 0.12, branches: 0, light: false, impact: 0.8 }); }], [14, (g, F) => { spark(g, F.tip(), 8); g.spawnProj(F, 'thunderOrb', { x: F.x + F.dir * 1.0, y: 1.05, vx: 6, dmg: 38, stun: 22 }); g.sfx('zap'); }]] }),
      SPF: mv({ type: 'special', cn: '雷闪', name: 'Lightning Flash Step', len: 38, inv: [5, 14], cancel: [18, 30], pass: true, trail: [6, 16],
        anim: [[0, W.tWind], [5, W.tWind], [8, O(W.tStrike, { cx: 0.6, llp: 1.1, llk: 1.0, rlp: -0.9, rlk: 0.2 })], [18, W.tStrike], [30, st], [38, st]],
        vx: [[5, 17], [14, 0]],
        hits: [{ f: 7, e: 10, x: [-0.6, 1.2], y: [0.2, 1.6], dmg: 35, stun: 26, bstun: 12, push: 0.3, hs: 6, col: VIO, fx: 'bluntBig', id: 1, chip: 5 },
          { f: 12, e: 15, x: [-1.2, 1.0], y: [0.2, 1.6], dmg: 40, stun: 26, bstun: 12, push: 1.8, hs: 8, col: VIO, fx: 'bluntBig', id: 2, chip: 5, launch: 4, kd: true }],
        ev: [[5, (g, F) => { g.afterImage(F, 5, 0x6a3aff); s0 = F.x; g.sfx('zap'); }], [14, (g, F) => { g.bolt(V(s0, 1.0, 0.3), V(F.x, 1.0, 0.3), { width: 0.06, life: 0.2, branches: 2, depth: 5 }); }]] }),
      SPD: mv({ type: 'special', cn: '天雷引', name: 'Heavenly Thunder Call', len: 46, cancel: [18, 34],
        anim: [[0, st], [8, raise], [34, raise], [46, st]], inv: [1, 6],
        ev: [[8, (g, F) => { const p = F.tip(); g.bolt(V(p.x, 9, -0.3), p, { width: 0.07, life: 0.2, branches: 2 }); g.sfx('zap'); }],
          [14, (g, F) => { const x = F.x + F.dir * 1.1; g.skyBolt(x); g.spawnProj(F, 'zone', { x, y: 1.2, w: 0.55, h: 1.3, dmg: 45, stun: 28, life: 20, activeFrom: 0, activeTo: 14, col: VIO, fx: 'bluntBig', launch: 0, push: 0.2, hits: 2, multi: 7, kdLast: true }); }],
          [22, (g, F) => g.skyBolt(F.x + F.dir * 1.1, { width: 0.07 })]] }),
      SPB: mv({ type: 'special', cn: '雷网', name: 'Chain Lightning', len: 48, cancel: [24, 38],
        anim: [[0, O(st, { rap: 1.2, rae: 1.6, aim: 1, aimx: 0, aimy: 1, aimz: 0.2 })], [10, point], [38, point], [48, st]],
        ev: [[10, (g, F) => { const o = g.opp(F); const reach = Math.abs(o.x - F.x) < 3.8 && o.hurtbox(); const tgt = reach ? V(o.x, o.y + 1.0, 0.3) : V(F.x + F.dir * 3.0, 1.0, 0.3);
          for (let i = 0; i < 4; i++) setTimeout(() => g.bolt(F.tip(), reach ? V(o.x, o.y + rnd(0.6, 1.3), 0.3) : tgt, { width: 0.05, life: 0.12, branches: 2, light: i === 0 }), i * 90);
          g.spawnProj(F, 'zone', { x: tgt.x, y: tgt.y, w: 0.5, h: 0.9, dmg: 24, stun: 30, life: 28, activeFrom: 0, activeTo: 26, col: VIO, fx: 'blunt', push: 0.05, hits: 3, multi: 6 }); g.sfx('zap'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '雷坠', name: 'Thunderfall Dive', len: 40, trail: [3, 40], dive: { vx: 5, vy: -13, f: 6 },
        anim: [[0, W.aWind], [6, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.5 })], [40, O(W.aStrike, { aimx: 0, aimy: -1, aimz: 0.5 })]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.6, 0.8], dmg: 68, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: VIO, fx: 'bluntBig' }],
        land: (g, F) => { g.skyBolt(F.x + F.dir * 0.3, { width: 0.07 }); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '九霄雷阵', name: 'Nine-Heaven Thunder Array', len: 100, inv: [0, 14],
        anim: [[0, st], [10, raise], [84, raise], [100, st]],
        ev: [[10, (g, F) => { g.stormClouds(F.x + F.dir * 2, 1.8); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TEX.seal, color: VIO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(F.x + F.dir * 2, 0.04, 0); meshFx(g.fx, m, 1.5, (mm, k, dt) => { mm.scale.setScalar(5 * Math.min(1, k * 5)); mm.rotation.z += dt * 2; mm.material.opacity = 1 - k; }); }],
          ...[18, 24, 30, 36, 42, 48, 54, 60].map((f, i) => [f, (g, F) => { const o = g.opp(F); const x = Math.abs(o.x - F.x) < 4.5 ? o.x + rnd(-0.25, 0.25) : F.x + F.dir * (1 + i * 0.4); g.skyBolt(x, { width: 0.07 });
            g.spawnProj(F, 'zone', { x, y: 1.0, w: 0.5, h: 1.2, dmg: 18, stun: 30, life: 4, activeFrom: 0, activeTo: 3, col: VIO, fx: 'blunt', push: 0.05, type: 'super', chip: 3 }); }]),
          [72, (g, F) => { const o = g.opp(F); const x = Math.abs(o.x - F.x) < 4.5 ? o.x : F.x + F.dir * 2.5; g.bolt(V(x, 12, -0.5), V(x, 0.02, 0.2), { width: 0.3, life: 0.45, branches: 5, impact: 4, lightI: 10 }); g.flash(0xe8dcff, 0.5); g.shake(0.35); g.sfx('thunder');
            const z = g.spawnProj(F, 'zone', { x, y: 1.0, w: 0.7, h: 1.4, dmg: 95, stun: 40, life: 4, activeFrom: 0, activeTo: 3, col: VIO, fx: 'bluntBig', push: 1, type: 'super', launch: 10, kd: true, chip: 12 }); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '万雷天罚', name: 'Ten-Thousand Thunder Punishment', len: 52, inv: [0, 24],
        anim: [[0, st], [12, raise], [52, st]],
        ev: [[14, (g, F) => { const o = g.opp(F); g.skyBolt(Math.abs(o.x - F.x) < 4.5 ? o.x : F.x + F.dir * 2, { width: 0.12, impact: 3 }); g.shake(0.2); }]],
        hits: [{ f: 14, e: 26, x: [0.2, 4.5], y: [-0.2, 3.0], grab: true, air: true }],
        cinema: 'ultraMage' }),
    },
  });
}


// ---------------- 10. 龙啸 Long Xiao — Twin Dragon Sabres ----------------
{
  const st = O(BASE.idle, { rap: 0.7, rar: 0.35, ray: 0.1, rae: 1.45, raw: 0.2, aim: 0.9, aimx: 0.1, aimy: 0.55, aimz: 1, lap: 0.8, lar: 0.3, lay: 0.2, lae: 1.5, law: 0.2, aiml: 0.9, laimx: -0.1, laimy: 0.55, laimz: 1 });
  const W = weaponPoses(st), K = kickPoses(st);
  const JADE = 0x3affa0, GOLDD = 0xffcf4a;
  const L = (p) => leftify(p, st);
  const xWind = O(both(W.hWind), { cy: 0, hry: -0.4, lar: 1.0, rar: 1.0 });
  const xCut = O(both(W.hStrike), { cy: 0, hry: -0.1, lay: 0.9, ray: 0.9 });
  const palmPose = O(st, { rst: 0.3, hry: -0.1, cy: 0.3, cx: 0.3, rap: 1.6, rae: 0.06, raw: 1.2, aim: 0.3, llp: 0.75, llk: 0.8, rlp: -0.55, rlk: 0.2, hz: 0.05 });
  const spinPose = (a) => O(st, { hry: a, cx: 0.1, rap: 1.5, rar: 1.25, rae: 0.25, lap: 1.5, lar: 1.25, lae: 0.25, aim: 1, aimx: -1, aimy: 0.1, aimz: 0.2, aiml: 1, laimx: 1, laimy: 0.1, laimz: 0.2, llk: 0.6, rlk: 0.6 });
  const dragonShot = (g, F, o = {}) => { const x0 = F.x + F.dir * (o.dx ?? 0.6), y0 = o.y ?? 1.0, dir = F.dir, v = o.v ?? 7, ph = o.ph ?? 0;
    return g.flyDragon({ scale: o.scale ?? 1.8, life: o.life ?? 1.3, glow: o.glow ?? JADE, color: o.color ?? 0xffffff, path: (t, p) => p.set(x0 + dir * v * t, y0 + Math.sin(t * 7 + ph) * (o.amp ?? 0.22), Math.sin(t * 5 + ph) * 0.3) }); };
  const helix = (g, F, o = {}) => { const ph = o.ph ?? 0, R = o.R ?? 0.9, w = o.w ?? 7, vy = o.vy ?? 3.2;
    return g.flyDragon({ scale: o.scale ?? 1.6, life: o.life ?? 1.2, glow: o.glow ?? JADE, path: (t, p) => p.set(F.x + Math.cos(w * t + ph) * R, (o.y ?? 0.1) + F.y * 0.8 + vy * t, Math.sin(w * t + ph) * R * 0.8) }); };
  const roar = (g, p, n = 10) => { g.fx.burst(p, JADE, n, 3.5, 0.22, 0.45, { g: 0 }); g.fx.burst(p, GOLDD, n / 2 | 0, 2.5, 0.18, 0.4, { g: 0 }); };
  ROSTER.push({
    id: 'dragon', name: 'LONG XIAO', cn: '龙啸', title: '双龙刀侠', sub: 'Twin Dragon Sabre', model: 'models/dragonhero.glb', portrait: 'assets/portrait_dragon.jpg',
    height: 1.6, dual: true, color: 0x9affc8, trail: JADE, trail2: GOLDD, hp: 1000, walk: 2.5, weapon: true, aura: JADE,
    stance: st, poses: { ...W, ...K, palmPose, xCut, xWind },
    moves: {
      P1: mv({ anim: atk(W.hWind, W.hStrike, W.hFollow, st, [3, 6, 10, 17, 19]), len: 19, trail: [4, 10], cancel: [7, 15], chain: 'P2',
        hits: [{ f: 6, e: 8, x: [0.2, 1.4], y: [0.5, 1.4], dmg: 38, stun: 15, bstun: 10, push: 1.4, hs: 6, col: JADE, fx: 'slash', ang: -0.2 }] }),
      P2: mv({ anim: atk(L(W.hWind), L(W.hStrike), L(W.hFollow), st, [3, 6, 10, 18, 20]), len: 20, trailL: [4, 11], cancel: [7, 16], chain: 'P3', vx: [[4, 2], [9, 0]],
        hits: [{ f: 6, e: 8, x: [0.2, 1.4], y: [0.5, 1.4], dmg: 42, stun: 16, bstun: 11, push: 1.5, hs: 6, col: GOLDD, fx: 'slash', ang: 0.25 }] }),
      P3: mv({ anim: atk(xWind, xCut, xCut, st, [6, 11, 15, 30, 33]), len: 33, trail: [8, 16], trailL: [8, 16], cancel: [12, 26], vx: [[8, 3], [13, 0]],
        hits: [{ f: 11, e: 13, x: [0.2, 1.5], y: [0.2, 1.8], dmg: 72, stun: 24, bstun: 14, push: 2.6, kd: true, launch: 5, hs: 10, col: JADE, fx: 'slashBig', ang: 0.8, shake: 0.14 }],
        ev: [[11, (g, F) => { const p = fwdPos(g, F, 1.0, 1.0); g.fx.slash(p, -0.8, GOLDD, 2.2, F.dir, 0.25, 1.1); roar(g, p, 12); }]] }),
      K1: mv({ anim: atk(K.fkChamber, K.fkStrike, K.fkStrike, st, [2, 5, 9, 15, 17]), len: 17, cancel: [6, 13], chain: 'K2', snap: 2.6,
        hits: [{ f: 5, e: 7, x: [0.2, 1.1], y: [0.4, 1.0], dmg: 33, stun: 14, bstun: 10, push: 1.3, hs: 6, col: 0xffffff, fx: 'blunt' }] }),
      K2: mv({ anim: atk(K.rkChamber, K.rkStrike, K.rkStrike, st, [3, 7, 11, 20, 22]), len: 22, cancel: [8, 18], chain: 'K3', snap: 2.4,
        hits: [{ f: 7, e: 9, x: [0.2, 1.25], y: [0.6, 1.3], dmg: 46, stun: 17, bstun: 11, push: 1.7, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      K3: mv({ anim: atk(K.rkChamber, K.hkStrike, K.hkStrike, st, [4, 10, 14, 26, 28]), len: 28, cancel: [11, 22], snap: 2.4,
        hits: [{ f: 10, e: 12, x: [0.2, 1.3], y: [0.8, 1.8], dmg: 60, stun: 22, bstun: 13, push: 2.2, launch: 7, juggle: 2, hs: 9, col: 0xffffff, fx: 'blunt' }] }),
      cP: mv({ anim: atk(W.cWind, W.cStrike, W.cStrike, BASE.crouch, [2, 5, 9, 15, 17]), len: 17, crouch: true, cancel: [6, 14], chain: 'cP', trail: [3, 9],
        hits: [{ f: 5, e: 7, x: [0.2, 1.3], y: [0.1, 1.0], dmg: 34, stun: 14, bstun: 10, push: 1.3, hs: 6, col: JADE, fx: 'slash', ang: 0.1 }] }),
      cK: mv({ anim: atk(K.sweepWind, K.sweep, K.sweep, BASE.crouch, [3, 8, 14, 26, 28]), len: 28, crouch: true, cancel: [9, 20],
        hits: [{ f: 8, e: 11, x: [0.2, 1.4], y: [0, 0.45], dmg: 58, stun: 20, bstun: 12, push: 1.5, low: true, kd: true, hs: 8, col: 0xffffff, fx: 'blunt' }] }),
      jP: mv({ air: true, anim: [[0, both(W.aWind)], [3, both(W.aWind)], [6, both(W.aStrike)], [20, both(W.aStrike)]], len: 20, trail: [3, 10], trailL: [3, 10],
        hits: [{ f: 6, e: 10, x: [0.0, 1.3], y: [-0.4, 1.1], dmg: 56, stun: 18, bstun: 12, push: 1.2, ovh: true, hs: 7, col: JADE, fx: 'slash', ang: -1.0 }] }),
      jK: mv({ air: true, anim: [[0, K.jkStrike], [20, K.jkStrike]], len: 20, snap: 3,
        hits: [{ f: 4, e: 12, x: [0.0, 1.1], y: [-0.3, 0.7], dmg: 48, stun: 17, bstun: 11, push: 1.2, ovh: true, hs: 7, col: 0xffffff, fx: 'blunt' }] }),
      SP: mv({ type: 'special', cn: '龙吟刀气', name: 'Dragon Roar Blade Wave', len: 42, trail: [8, 16], trailL: [8, 16], cancel: [14, 32],
        anim: [[0, xWind], [9, xWind], [13, xCut], [30, xCut], [42, st]],
        ev: [[13, (g, F) => { roar(g, F.tip(), 10); dragonShot(g, F, { v: 6.5, life: 1.4 }); g.spawnProj(F, 'zone', { x: F.x + F.dir * 1.0, y: 1.0, w: 0.5, h: 0.5, vx: 6.5, dmg: 70, stun: 22, life: 80, col: JADE, fx: 'slashBig', push: 1.6 }); g.sfx('roar'); }]] }),
      SPF: mv({ type: 'special', cn: '双龙出海', name: 'Twin Dragons Surge', len: 44, trail: [6, 30], trailL: [6, 30], cancel: [28, 38],
        anim: [[0, xWind], [6, xWind], [10, W.hStrike], [16, L(W.hStrike)], [22, xCut], [34, st], [44, st]], vx: [[6, 7], [26, 0]],
        hits: [10, 16, 22].map((f, i) => ({ f, e: f + 2, x: [-0.2, 1.4], y: [0.2, 1.7], dmg: i === 2 ? 45 : 28, stun: 24, bstun: 12, push: i === 2 ? 2.4 : 0.15, launch: i === 2 ? 5 : 0, kd: i === 2, hs: i === 2 ? 10 : 6, col: i % 2 ? GOLDD : JADE, fx: 'slash', ang: [-0.3, 0.4, 0.9][i], id: i + 1, chip: 5 })),
        ev: [[6, (g, F) => { const x0 = F.x; for (const ph of [0, Math.PI]) g.flyDragon({ scale: 1.3, life: 0.9, glow: ph ? GOLDD : JADE, path: (t, p) => p.set(x0 + F.dir * (1 + 8 * t), 1.0 + Math.sin(t * 12 + ph) * 0.45, Math.cos(t * 12 + ph) * 0.45) }); g.sfx('dash'); }]] }),
      SPD: mv({ type: 'special', cn: '双龙升天', name: 'Double Dragon Uppercut', len: 48, inv: [1, 9], trail: [5, 24], trailL: [5, 24], cancel: [8, 30],
        anim: [[0, both(W.rWind)], [4, both(W.rWind)], [8, both(W.rStrike)], [24, O(both(W.rStrike), { ground: 0 })], [36, BASE.jumpTuck], [48, st]],
        jump: { f: 7, vy: 11.5, vx: 1.0 }, airUntilLand: true,
        hits: [{ f: 6, e: 9, x: [0.1, 1.2], y: [0.2, 1.9], dmg: 60, stun: 24, launch: 9, juggle: 2, hs: 8, col: JADE, fx: 'slash', ang: 1.4, id: 1 },
          { f: 11, e: 19, x: [-0.2, 1.1], y: [0.3, 2.5], dmg: 52, stun: 30, launch: 12, kd: true, hs: 9, col: GOLDD, fx: 'slashBig', ang: 1.5, id: 2, air: true }],
        ev: [[7, (g, F) => { helix(g, F, { ph: 0, glow: JADE }); helix(g, F, { ph: Math.PI, glow: GOLDD }); g.fx.ring(V(F.x, 0.05, 0), JADE, 0.3, 2.4, 0.35, true); g.sfx('roar'); }]] }),
      SPB: mv({ type: 'special', cn: '龙卷风', name: 'Spinning Dragon Tornado', len: 52, trail: [6, 40], trailL: [6, 40], cancel: [38, 46],
        anim: (() => { const k = [[0, st]]; for (let i = 1; i <= 12; i++) k.push([6 + i * 2.6, spinPose(i * Math.PI / 2)]); k.push([52, st]); return k; })(),
        hits: [10, 17, 24, 31, 38].map((f, i) => ({ f, e: f + 3, x: [-1.1, 1.3], y: [0.0, 1.8], dmg: i === 4 ? 40 : 18, stun: 26, bstun: 10, push: i === 4 ? 2.6 : -0.4, launch: i === 4 ? 7 : 0, kd: i === 4, hs: 5, col: JADE, fx: 'slash', ang: i * 0.9, id: i + 1, chip: 3, air: true })),
        ev: [[6, (g, F) => { g.flyDragon({ scale: 2.2, life: 1.1, glow: JADE, path: (t, p) => p.set(F.x + Math.cos(t * 7) * 1.1, 0.5 + t * 0.9, Math.sin(t * 7) * 0.9) }); g.tornado(F, 0, 1.2, 0.9, false, 0x9affd0); g.sfx('roar'); }]] }),
      SPA: mv({ type: 'special', air: true, cn: '龙坠', name: 'Diving Dragon Cleave', len: 40, trail: [3, 40], trailL: [3, 40], dive: { vx: 6, vy: -12, f: 6 },
        anim: [[0, both(W.aWind)], [6, O(both(W.aStrike), { aimx: 0, aimy: -1, aimz: 0.6, laimx: 0, laimy: -1, laimz: 0.6 })], [40, both(W.aStrike)]],
        hits: [{ f: 6, e: 40, x: [-0.1, 1.0], y: [-0.5, 0.8], dmg: 70, stun: 22, bstun: 14, push: 1.5, ovh: true, hs: 9, col: JADE, fx: 'slash', ang: -1.2 }],
        land: (g, F) => { g.fx.ring(V(F.x, 0.05, 0), JADE, 0.3, 3, 0.4, true); roar(g, V(F.x, 0.3, 0.3), 14); g.shake(0.1); } }),
      SUPER: mv({ type: 'super', cn: '苍龙九斩', name: 'Azure Dragon Nine Slashes', len: 100, inv: [0, 12], trail: [8, 70], trailL: [8, 70],
        anim: (() => { const a = [[0, xWind], [8, xWind]]; for (let i = 0; i < 9; i++) a.push([10 + i * 5, i % 2 ? L(W.hStrike) : W.hStrike], [12 + i * 5, i % 2 ? L(W.hWind) : W.hWind]); a.push([58, xWind], [64, xCut], [84, xCut], [100, st]); return a; })(),
        vx: [[8, 11], [12, 0.8], [56, 0]],
        hits: [...Array(9)].map((_, i) => ({ f: 11 + i * 5, e: 12 + i * 5, x: [-0.3, 1.5], y: [0, 2.4], dmg: 18, stun: 34, launch: 0, push: 0.1, hs: 4, col: i % 2 ? GOLDD : JADE, fx: 'slash', ang: (i % 2 ? 0.6 : -0.6), id: 60 + i, air: true, chip: 3 }))
          .concat([{ f: 66, e: 70, x: [-0.3, 2.4], y: [0, 3], dmg: 120, stun: 40, launch: 13, kd: true, hs: 16, col: JADE, fx: 'slashBig', ang: 0.8, id: 80, air: true, shake: 0.25, chip: 14 }]),
        ev: [[10, (g, F) => helix(g, F, { ph: 0, scale: 1.4, vy: 1.2, life: 1.0 })], [64, (g, F) => { dragonShot(g, F, { scale: 3.2, v: 9, life: 1.4, dx: -1.5, amp: 0.35 }); g.flash(0xc8ffe0, 0.3); g.sfx('roar'); }]] }),
      ULTRA: mv({ type: 'ultra', cn: '降龙十八掌', name: 'Eighteen Dragon-Subduing Palms', len: 52, inv: [0, 24],
        anim: [[0, xWind], [6, xWind], [10, xCut], [52, st]], vx: [[6, 15], [16, 0]],
        ev: [[6, (g, F) => { g.afterImage(F, 5, 0x1a8a5a); g.sfx('dash'); }]],
        hits: [{ f: 6, e: 22, x: [-0.3, 3.2], y: [-0.2, 3.0], grab: true, air: true }],
        cinema: 'ultraDragon' }),
    },
  });
}

// expose poses for sheet testing
export const POSES = {};
for (const R of ROSTER) for (const k in R.poses) { POSES[k] = POSES[k] || {}; POSES[k][R.id] = R.poses[k]; }
for (const R of ROSTER) { POSES.stance = POSES.stance || {}; POSES.stance[R.id] = R.stance; }
