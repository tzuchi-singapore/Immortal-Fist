// Pose library. Values in radians; hy/hz/hx in model heights.
// Arm: p = forward raise, r = out roll, y = across-body yaw, t = twist, e = elbow, w = wrist (+ = cock back/up)
// Leg: p = forward raise, r = out, k = knee bend, f = foot
const P = (o) => Object.assign({ ground: 1 }, o);

export const BASE = {
  // Fighting stance — bladed body, hands up, knees soft
  idle: P({ hry: -0.45, cx: 0.12, cy: 0.25, nx: -0.05, ny: 0.3, lap: 0.75, lar: 0.1, lay: 0.35, lae: 1.9, law: 0.2,
    rap: 0.55, rar: 0.25, ray: 0.15, rae: 1.6, raw: 0.1, llp: 0.35, llr: 0.12, llk: 0.45, rlp: -0.25, rlr: 0.15, rlk: 0.35, aim: 0.45 }),
  idle2: P({ hry: -0.45, cx: 0.16, cy: 0.25, nx: -0.02, ny: 0.3, lap: 0.8, lar: 0.1, lay: 0.35, lae: 2.0, law: 0.25,
    rap: 0.6, rar: 0.25, ray: 0.15, rae: 1.7, raw: 0.15, llp: 0.38, llr: 0.12, llk: 0.6, rlp: -0.22, rlr: 0.15, rlk: 0.5, aim: 0.45 }),
  walkA: P({ hry: -0.35, cx: 0.15, cy: 0.2, ny: 0.25, lap: 0.8, lay: 0.3, lae: 1.9, rap: 0.6, rar: 0.25, rae: 1.6,
    llp: 0.6, llk: 0.4, rlp: -0.4, rlk: 0.3, aim: 0.45 }),
  walkB: P({ hry: -0.35, cx: 0.15, cy: 0.2, ny: 0.25, lap: 0.8, lay: 0.3, lae: 1.9, rap: 0.6, rar: 0.25, rae: 1.6,
    llp: -0.15, llk: 0.8, rlp: 0.3, rlk: 0.6, aim: 0.45 }),
  run1: P({ cx: 0.45, ny: 0.0, nx: -0.25, lap: -0.6, lae: 1.4, rap: 0.9, rae: 1.3, llp: 1.1, llk: 1.3, rlp: -0.7, rlk: 0.4, aim: 0.5 }),
  run2: P({ cx: 0.45, nx: -0.25, lap: 0.9, lae: 1.3, rap: -0.6, rae: 1.4, llp: -0.7, llk: 0.4, rlp: 1.1, rlk: 1.3, aim: 0.5 }),
  crouch: P({ hry: -0.45, cx: 0.4, cy: 0.2, nx: -0.3, ny: 0.25, lap: 0.9, lay: 0.3, lae: 2.0, rap: 0.7, rar: 0.2, rae: 1.7,
    llp: 1.2, llr: 0.3, llk: 2.2, rlp: 0.5, rlr: 0.35, rlk: 2.3, rlf: 0.4, aim: 0.45 }),
  guard: P({ hry: -0.3, hz: -0.02, cx: 0.3, cy: 0.1, nx: -0.15, ny: 0.15, lap: 1.25, lay: 0.55, lae: 2.3, law: 0.4,
    rap: 1.05, ray: 0.35, rae: 2.0, raw: 0.3, llp: 0.4, llr: 0.1, llk: 0.75, rlp: -0.3, rlr: 0.15, rlk: 0.6, aim: 0.6, aimx: 0, aimy: 1, aimz: 0.5 }),
  crouchGuard: P({ hry: -0.3, cx: 0.55, nx: -0.35, lap: 1.3, lay: 0.5, lae: 2.3, rap: 1.1, ray: 0.3, rae: 2.0,
    llp: 1.2, llr: 0.3, llk: 2.2, rlp: 0.5, rlr: 0.35, rlk: 2.3, aim: 0.6, aimx: 0, aimy: 1, aimz: 0.4 }),
  jumpSquat: P({ cx: 0.3, nx: -0.2, lap: 0.4, lae: 1.4, rap: 0.2, rae: 1.2, llp: 0.8, llk: 1.6, rlp: 0.5, rlk: 1.7, aim: 0.4 }),
  jumpUp: P({ ground: 0, cx: -0.1, nx: 0.1, lap: 1.2, lar: 0.5, lae: 1.0, rap: 0.9, rar: 0.5, rae: 1.0, llp: 0.4, llk: 0.4, rlp: -0.1, rlk: 0.6, aim: 0.45 }),
  jumpTuck: P({ ground: 0, cx: 0.55, nx: -0.3, lap: 1.1, lae: 2.0, rap: 0.9, rae: 1.9, llp: 1.5, llk: 2.4, rlp: 1.3, rlk: 2.4, aim: 0.45 }),
  land: P({ cx: 0.35, nx: -0.2, lap: 0.6, lar: 0.4, lae: 1.4, rap: 0.4, rar: 0.4, rae: 1.2, llp: 0.9, llr: 0.2, llk: 1.7, rlp: 0.5, rlr: 0.2, rlk: 1.8, aim: 0.4 }),
  dashF: P({ cx: 0.5, nx: -0.3, hz: 0.0, lap: -0.4, lar: 0.3, lae: 1.0, rap: -0.5, rar: 0.3, rae: 0.9, llp: 0.9, llk: 1.0, rlp: -0.8, rlk: 0.6, aim: 0.5, aimx: 0, aimy: -0.3, aimz: -1 }),
  dashB: P({ cx: -0.2, nx: 0.1, lap: 1.0, lae: 1.9, rap: 0.8, rae: 1.6, llp: 0.7, llk: 0.9, rlp: 0.2, rlk: 1.2, aim: 0.45 }),
  hurtHigh: P({ hry: -0.2, cx: -0.45, cz: 0.15, nx: 0.5, nz: -0.3, ny: -0.3, lap: 0.3, lar: 0.7, lae: 0.6, rap: 0.2, rar: 0.8, rae: 0.5,
    llp: 0.2, llk: 0.6, rlp: -0.4, rlk: 0.4, aim: 0.3 }),
  hurtLow: P({ cx: 0.7, nx: -0.4, ny: 0.3, lap: -0.2, lar: 0.4, lae: 0.8, rap: -0.1, rar: 0.5, rae: 0.6, llp: 0.5, llk: 1.3, rlp: 0.1, rlk: 1.1, aim: 0.3 }),
  airHurt: P({ ground: 0, cx: -0.7, nx: 0.6, nz: 0.3, lap: 1.6, lar: 0.9, lae: 0.3, rap: 1.4, rar: 0.9, rae: 0.3, llp: 0.6, llk: 0.9, rlp: 0.2, rlk: 0.3, aim: 0.2 }),
  down: P({ ground: 0, hy: -0.33, hrx: -1.45, cx: 0.0, nx: 0.25, ny: 0.4, lap: 2.4, lar: 0.6, lae: 0.4, rap: 2.6, rar: 0.7, rae: 0.3,
    llp: -1.35, llr: 0.2, llk: 0.3, rlp: -1.2, rlr: 0.15, rlk: 0.8, aim: 0.2 }),
  getup: P({ cx: 0.6, nx: -0.2, lap: 0.2, lar: 0.6, lae: 0.8, rap: 0.1, rar: 0.6, rae: 0.6, llp: 1.3, llk: 2.3, rlp: 0.3, rlr: 0.3, rlk: 2.0, aim: 0.3 }),
  ko: P({ ground: 0, hy: -0.34, hrx: -1.5, nx: 0.4, ny: 0.8, lap: 2.8, lar: 1.0, lae: 0.2, rap: 2.7, rar: 1.1, rae: 0.2, llp: -1.4, llr: 0.3, llk: 0.1, rlp: -1.45, rlr: 0.25, rlk: 0.2, aim: 0.1 }),
  win: P({ hry: 0.3, cx: -0.1, nx: 0.15, lap: 0.3, lar: 0.4, lae: 0.4, rap: 2.7, rar: 0.3, rae: 0.3, rat: 0.5, llp: 0.2, llr: 0.1, llk: 0.15, rlp: -0.1, rlr: 0.15, rlk: 0.1, aim: 0.9, aimx: 0, aimy: 1, aimz: 0.1 }),
  charge: P({ hry: -0.2, hy: -0.03, cx: 0.25, nx: -0.15, lap: 0.9, lar: 0.6, lae: 1.2, rap: 0.4, rar: 0.7, rae: 1.0, llp: 0.6, llr: 0.3, llk: 1.2, rlp: -0.3, rlr: 0.35, rlk: 1.0, aim: 0.8, aimx: 0, aimy: 0.2, aimz: -1 }),
  focus: P({ hry: -0.6, hy: -0.03, cx: 0.2, cy: 0.5, nx: -0.1, ny: 0.5, lap: 1.3, lay: 0.8, lae: 1.8, rap: 0.6, rar: 0.4, rae: 2.2, raw: 0.4, rat: -0.3,
    llp: 0.5, llr: 0.15, llk: 1.0, rlp: -0.4, rlr: 0.2, rlk: 0.8, aim: 0.6 }),
  cast: P({ hry: 0.1, cx: -0.15, nx: 0.1, lap: 1.5, lar: 0.2, lae: 0.25, law: -0.6, rap: 0.6, rar: 0.5, rae: 1.2, llp: 0.4, llk: 0.5, rlp: -0.4, rlk: 0.4, aim: 0.6 }),
  castUp: P({ cx: -0.3, nx: 0.35, lap: 2.7, lar: 0.4, lae: 0.2, rap: 2.6, rar: 0.4, rae: 0.25, llp: 0.25, llr: 0.15, llk: 0.25, rlp: -0.2, rlr: 0.2, rlk: 0.2, aim: 0.9, aimx: 0, aimy: 1, aimz: 0.1 }),
};

// Weapon-specific attack keyframes are built per fighter in fighters.js
export function mix(a, b, t) { const o = {}; for (const k in a) o[k] = a[k]; for (const k in b) o[k] = (a[k] ?? (k === 'ground' ? 1 : 0)) * (1 - t) + b[k] * t; return o; }
export function over(base, o) { return Object.assign({}, base, o); }
