// DOM UI: menus, HUD, cut-ins, touch controls.
import { ROSTER } from './fighters.js';
import { STAGE_LIST } from './stage.js';
import { initAudio, sfx, startMusic, setMusic, toggleMusic } from './audio.js';

const $ = (s) => document.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const CMD = {
  P1: ['P', 'P', 'P'], K1: ['K', 'K', 'K'],
};
const ICON = { P: '<b class="ic p">P</b>', K: '<b class="ic k">K</b>', SP: '<b class="ic sp">SP</b>', F: '<b class="ic f">F</b>', fwd: '<b class="ar">→</b>', back: '<b class="ar">←</b>', down: '<b class="ar">↓</b>', air: '<i>(air)</i>' };

export class UI {
  constructor(game) {
    this.g = game; this.root = $('#ui'); this.touch = { h: {} }; this.flashA = 0;
    this.buildTouch();
  }
  loading(p) { $('#loadbar').style.width = (p * 100).toFixed(0) + '%'; }
  clear() { this.root.innerHTML = ''; }
  // ---------------- title ----------------
  title() {
    $('#loading').classList.add('hide');
    this.clear(); this.setTouch(false);
    const t = h('div', 'screen title');
    t.innerHTML = `<div class="logo"><div class="cn">仙逆·斗魂</div><div class="en">IMMORTAL FIST</div><div class="tag">四大仙修 · 巅峰对决</div></div>
      <div class="press">TAP TO START</div><div class="credit">Higgsfield art · Tripo 3D · three.js</div>`;
    t.onclick = () => { initAudio(); startMusic(); setMusic('menu'); sfx('select'); this.select(); };
    this.root.appendChild(t);
  }
  // ---------------- character select ----------------
  select() {
    this.clear(); this.setTouch(false);
    const g = this.g; let pick = [null, null], stage = 0, step = 0;
    const s = h('div', 'screen select');
    s.innerHTML = `<div class="sel-head"><span class="cn">选择仙修</span> CHOOSE YOUR FIGHTER</div>
      <div class="sel-sub" id="selsub">PLAYER 1 — pick your fighter</div>
      <div class="picks"><div class="pk" id="pk1"></div><div class="pvs">VS</div><div class="pk c" id="pk2"></div></div>
      <div class="cards"></div>
      <div class="sel-opts">
        <div class="opt" id="o-mode"></div><div class="opt" id="o-diff"></div><div class="opt" id="o-guard"></div><div class="opt" id="o-stage"></div><div class="opt" id="o-music">♪ MUSIC</div><div class="opt" id="o-ctrl">⚙ CONTROLS</div>
      </div>
      <div class="sel-go"><button id="rnd" class="btn ghost">RANDOM CPU</button><button id="go" class="btn gold" disabled>FIGHT 开战</button></div>`;
    this.root.appendChild(s);
    const cards = s.querySelector('.cards');
    const modes = [['arcade', 'VS CPU'], ['training', 'TRAINING']];
    let modeI = g.opts.mode === 'training' ? 1 : 0;
    const refresh = () => {
      s.querySelector('#o-mode').textContent = 'MODE: ' + modes[modeI][1];
      s.querySelector('#o-diff').textContent = 'CPU: ' + ['EASY', 'NORMAL', 'HARD'][g.opts.diff];
      s.querySelector('#o-guard').textContent = 'AUTO GUARD: ' + (g.opts.autoGuard ? 'ON' : 'OFF');
      s.querySelector('#o-stage').textContent = 'STAGE: ' + STAGE_LIST[stage].name;
      cards.querySelectorAll('.card').forEach(c => { c.classList.toggle('p1', c.dataset.id === pick[0]); c.classList.toggle('p2', c.dataset.id === pick[1]); });
      s.querySelector('#selsub').textContent = step === 0 ? 'PLAYER 1 — pick your fighter' : 'Now pick the CPU opponent (or Random) · tap a name above to change';
      s.querySelector('#go').disabled = !(pick[0] && pick[1]);
      const pk = (el, id, who) => { const R = ROSTER.find(r => r.id === id); el.innerHTML = R ? `<div class="pi" style="background-image:url(${R.portrait})"></div><div class="pn"><span class="cn">${R.cn}</span> ${R.name}<small>${R.title} · ${R.sub}</small></div>` : `<div class="pi"></div><div class="pn">${who}<small>tap a fighter</small></div>`; };
      pk(s.querySelector('#pk1'), pick[0], '1P'); pk(s.querySelector('#pk2'), pick[1], 'CPU');
    };
    for (const R of ROSTER) {
      const c = h('div', 'card'); c.dataset.id = R.id;
      c.innerHTML = `<div class="pimg" style="background-image:url(${R.portrait})"></div><div class="cinfo"><div class="cn">${R.cn}</div><div class="en">${R.name}</div><div class="ti">${R.title} · ${R.sub}</div></div><div class="tagp1">1P</div><div class="tagp2">CPU</div>`;
      c.onclick = () => { initAudio(); sfx('select'); if (step === 0) { pick[0] = R.id; step = 1; } else if (R.id === pick[0] && !pick[1]) { pick[0] = null; step = 0; } else { pick[1] = R.id; } refresh(); };
      cards.appendChild(c);
    }
    s.querySelector('#o-mode').onclick = () => { modeI = (modeI + 1) % 2; g.opts.mode = modes[modeI][0]; sfx('select'); refresh(); };
    s.querySelector('#o-diff').onclick = () => { g.opts.diff = (g.opts.diff + 1) % 3; sfx('select'); refresh(); };
    s.querySelector('#o-guard').onclick = () => { g.opts.autoGuard = !g.opts.autoGuard; sfx('select'); refresh(); };
    s.querySelector('#o-stage').onclick = () => { stage = (stage + 1) % STAGE_LIST.length; sfx('select'); refresh(); };
    s.querySelector('#o-ctrl').onclick = () => { sfx('select'); this.controls(); };
    s.querySelector('#o-music').onclick = (e) => { const on = toggleMusic(); e.target.textContent = on ? '♪ MUSIC' : '♪ OFF'; };
    s.querySelector('#pk1').onclick = () => { pick[0] = null; step = 0; sfx('select'); refresh(); };
    s.querySelector('#pk2').onclick = () => { pick[1] = null; sfx('select'); refresh(); };
    s.querySelector('#rnd').onclick = () => { if (!pick[0]) pick[0] = ROSTER[(Math.random() * ROSTER.length) | 0].id; const others = ROSTER.filter(r => r.id !== pick[0]); pick[1] = others[(Math.random() * others.length) | 0].id; step = 1; sfx('select'); refresh(); };
    s.querySelector('#go').onclick = () => { sfx('super'); this.vs(pick[0], pick[1], stage); };
    refresh();
  }
  vs(a, b, stage) {
    this.clear();
    const A = ROSTER.find(r => r.id === a), B = ROSTER.find(r => r.id === b);
    const v = h('div', 'screen vs');
    v.innerHTML = `<div class="vsL" style="background-image:url(${A.portrait})"><div class="vn"><span class="cn">${A.cn}</span>${A.name}<small>${A.title}</small></div></div>
      <div class="vsR" style="background-image:url(${B.portrait})"><div class="vn"><span class="cn">${B.cn}</span>${B.name}<small>${B.title}</small></div></div>
      <div class="vsMark">VS</div><div class="vsStage">${STAGE_LIST[stage].name}</div>`;
    this.root.appendChild(v);
    setTimeout(() => this.g.startMatch(a, b, stage), 2300);
  }
  // ---------------- HUD ----------------
  hud(F) {
    this.clear();
    const hd = h('div', 'hud');
    const side = (i) => `<div class="bar b${i}"><div class="pt" style="background-image:url(${F[i].def.portrait})"></div>
      <div class="nm"><span class="cn">${F[i].def.cn}</span> ${F[i].def.name}</div><div class="wins" id="w${i}"><i></i><i></i></div>
      <div class="hp"><div class="hpd" id="hpd${i}"></div><div class="hpf" id="hp${i}"></div></div></div>`;
    hd.innerHTML = `${side(0)}<div class="timer" id="timer">99</div>${side(1)}`;
    this.root.appendChild(hd);
    const meters = (i) => `<div class="meters m${i}"><div class="ultra" id="ul${i}"><div class="ulf" id="ulf${i}"></div><span>ULTRA</span></div>
      <div class="super" id="su${i}"><div class="segs">${'<i></i>'.repeat(4)}</div><div class="suf" id="suf${i}"></div><span>SUPER</span></div></div>`;
    this.root.insertAdjacentHTML('beforeend', meters(0) + meters(1));
    this.root.insertAdjacentHTML('beforeend', `<div id="combo0" class="combo c0"></div><div id="combo1" class="combo c1"></div><div id="announce"></div><div id="cutin"></div><div id="mname0" class="mname m0"></div><div id="mname1" class="mname m1"></div><div id="flash"></div>
      <button id="pauseBtn" class="pausebtn">II</button>`);
    $('#pauseBtn').onclick = () => this.g.togglePause();
    // tap meters (touch)
    const tap = (id, key) => { const el = $(id); const on = (e) => { e.preventDefault(); this.touch.h[key] = true; setTimeout(() => this.touch.h[key] = false, 90); }; el.addEventListener('touchstart', on, { passive: false }); el.addEventListener('mousedown', on); };
    tap('#su0', 'SUPER'); tap('#ul0', 'ULTRA');
    this.setTouch(true);
  }
  update(F, timer) {
    if (!$('#hp0')) return;
    for (let i = 0; i < 2; i++) {
      const f = F[i]; $('#hp' + i).style.width = (f.hp / f.maxhp * 100) + '%'; $('#hpd' + i).style.width = (f.dmgTrail / f.maxhp * 100) + '%';
      $('#hp' + i).classList.toggle('low', f.hp / f.maxhp < 0.25);
      $('#suf' + i).style.width = (f.sp / 10) + '%'; $('#su' + i).classList.toggle('ready', f.sp >= 1000);
      $('#ulf' + i).style.height = (f.rev / 10) + '%'; $('#ul' + i).classList.toggle('ready', f.rev >= 500);
      const w = $('#w' + i).children; for (let k = 0; k < 2; k++) w[k].classList.toggle('on', this.g.wins[i] > k);
    }
    $('#timer').textContent = Math.max(0, timer) | 0;
  }
  combo(A, n, D) {
    if (n < 2) return; const el = $('#combo' + A.side); if (!el) return;
    el.innerHTML = `<div class="n">${n}</div><div class="t">HITS</div><div class="d">${Math.round(D.maxhp - D.hp)} dmg</div>`;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(this['ct' + A.side]); this['ct' + A.side] = setTimeout(() => el.classList.remove('pop'), 1300);
  }
  announce(text, kind) {
    const el = $('#announce'); if (!el) return; el.className = 'show ' + kind; el.innerHTML = `<span>${text}</span>`;
    clearTimeout(this.anT); this.anT = setTimeout(() => el.className = '', kind === 'ko' ? 2200 : 1200);
  }
  cutIn(F, m, ultra) {
    const el = $('#cutin'); if (!el) return;
    el.className = 'show ' + (ultra ? 'ultra' : 'super') + (F.side ? ' right' : '');
    el.innerHTML = `<div class="band"><div class="cimg" style="background-image:url(${F.def.portrait})"></div><div class="ctext"><div class="ck">${ultra ? 'ULTRA COMBO' : 'SUPER COMBO'}</div><div class="cn">${m.cn}</div><div class="en">${m.name}</div></div></div>`;
    clearTimeout(this.ciT); this.ciT = setTimeout(() => el.className = '', ultra ? 1100 : 800);
  }
  moveName(F, cn, en) {
    const el = $('#mname' + F.side); if (!el || !cn) return; el.innerHTML = `<span class="cn">${cn}</span><span class="en">${en || ''}</span>`;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  }
  popText(F, txt) { const el = $('#mname' + F.side); if (!el) return; el.innerHTML = `<span class="en big">${txt}</span>`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
  flash(col, a) { const el = $('#flash'); if (!el) return; el.style.background = '#' + col.toString(16).padStart(6, '0'); this.flashA = Math.max(this.flashA, a); }
  tick(dt) { const el = $('#flash'); if (el) { el.style.opacity = this.flashA; this.flashA = Math.max(0, this.flashA - dt * 3); } }
  // ---------------- pause / commands / result ----------------
  pause(on, F) {
    let el = $('#pause'); if (el) el.remove(); if (!on) return;
    el = h('div', 'screen pause'); el.id = 'pause';
    el.innerHTML = `<div class="pbox"><div class="ph">PAUSE 暂停</div><button class="btn" id="pr">RESUME</button><button class="btn" id="pc">COMMAND LIST 出招表</button><button class="btn" id="pctl">CONTROLS ⚙</button><button class="btn" id="prs">RESTART</button><button class="btn" id="psel">CHARACTER SELECT</button></div>`;
    this.root.appendChild(el);
    el.querySelector('#pr').onclick = () => this.g.togglePause();
    el.querySelector('#pc').onclick = () => this.commands(F.def);
    el.querySelector('#pctl').onclick = () => { el.style.display = 'none'; this.controls(() => { el.style.display = ''; }); };
    el.querySelector('#prs').onclick = () => { this.g.togglePause(); this.g.wins = [0, 0]; this.g.round = 1; this.g.startRound(); };
    el.querySelector('#psel').onclick = () => { this.g.paused = false; this.g.state = 'menu'; setMusic('menu'); this.select(); };
  }
  commands(D) {
    const M = D.moves; const row = (inp, m, note = '') => `<div class="cr"><div class="ci">${inp}</div><div class="cm"><span class="cn">${m.cn || ''}</span> ${m.name || ''} <small>${note}</small></div></div>`;
    const el = h('div', 'screen cmds');
    el.innerHTML = `<div class="cbox"><div class="ch">${D.cn} ${D.name} — COMMAND LIST 出招表</div>
      <div class="sec">BASICS</div>
      <div class="cr"><div class="ci">${ICON.P} ${ICON.P} ${ICON.P}</div><div class="cm">3-hit weapon / fist chain</div></div>
      <div class="cr"><div class="ci">${ICON.K} ${ICON.K} ${ICON.K}</div><div class="cm">3-hit kick chain (last hit launches)</div></div>
      <div class="cr"><div class="ci">${ICON.down}+${ICON.P} / ${ICON.down}+${ICON.K}</div><div class="cm">Crouch attack / Sweep (low, knockdown)</div></div>
      <div class="cr"><div class="ci">${ICON.back} hold</div><div class="cm">Guard (crouch-guard vs lows, stand vs air attacks)</div></div>
      <div class="cr"><div class="ci">${ICON.fwd}${ICON.fwd} / ${ICON.back}${ICON.back}</div><div class="cm">Dash / Back-step</div></div>
      <div class="cr"><div class="ci">${ICON.F} hold → release</div><div class="cm">Focus Attack — absorbs 1 hit; full charge crumples</div></div>
      <div class="sec">SPECIAL MOVES (SP ASSIST)</div>
      ${row(ICON.SP, M.SP)}${row(ICON.fwd + '+' + ICON.SP, M.SPF)}${row(ICON.down + '+' + ICON.SP, M.SPD)}${row(ICON.back + '+' + ICON.SP, M.SPB)}${row(ICON.air + ' ' + ICON.SP, M.SPA)}
      <div class="sec">SUPER COMBO <small>(tap SUPER gauge when full · uses 4 bars)</small></div>${row('<b class="ic su">SUPER</b>', M.SUPER)}
      <div class="sec">ULTRA COMBO <small>(tap ULTRA orb · Revenge ≥ 50%, stronger when full)</small></div>${row('<b class="ic ul">ULTRA</b>', M.ULTRA)}
      <div class="sec">COMBO SYSTEM</div>
      <div class="cr"><div class="cm">Normals chain into each other and cancel into SP specials on hit/block. Specials cancel into SUPER or ULTRA on hit. ${ICON.F} during a special that hits (2 bars) = Focus Dash Cancel. Damage scales down in long combos.</div></div>
      <div class="cr"><div class="cm">Keyboard: ←→↑↓ / WASD move · J=P · K=K · L=SP · I=F · U=SUPER · O=ULTRA · Esc=pause</div></div>
      <button class="btn" id="cclose">BACK</button></div>`;
    this.root.appendChild(el); el.querySelector('#cclose').onclick = () => el.remove();
  }
  result(W, F) {
    this.setTouch(false);
    const el = h('div', 'screen result');
    el.innerHTML = `<div class="rimg" style="background-image:url(${W.def.portrait})"></div><div class="rbox"><div class="rw">${W.side === 0 ? 'YOU WIN' : 'YOU LOSE'}</div><div class="rn"><span class="cn">${W.def.cn}</span> ${W.def.name} WINS</div>
      <div class="rq">「${QUOTES[W.def.id]}」</div><button class="btn gold" id="rre">REMATCH</button><button class="btn" id="rsel">CHARACTER SELECT</button></div>`;
    this.root.appendChild(el);
    el.querySelector('#rre').onclick = () => { el.remove(); this.g.startMatch(F[0].def.id, F[1].def.id, (Math.random() * 2) | 0); };
    el.querySelector('#rsel').onclick = () => { this.g.state = 'menu'; setMusic('menu'); this.select(); };
  }
  // ---------------- touch controls ----------------
  loadLayout() {
    const def = { stick: 130, btn: 78, opacity: 0.85, mode: 'float', sx: 150, sy: 140, pos: null };
    let L = {}; try { L = JSON.parse(localStorage.getItem('if_ctrl') || '{}'); } catch (e) { }
    this.L = Object.assign(def, L);
    if (!this.L.pos) this.L.pos = this.defaultBtnPos(this.L.btn);
  }
  defaultBtnPos(s) { // px from right / bottom edges (button centres)
    return { P: { r: 2.45 * s, b: 0.62 * s }, K: { r: 1.35 * s, b: 0.55 * s }, SP: { r: 1.9 * s, b: 1.62 * s }, F: { r: 0.62 * s, b: 1.45 * s } };
  }
  saveLayout() { try { localStorage.setItem('if_ctrl', JSON.stringify(this.L)); } catch (e) { } }
  buildTouch() {
    this.loadLayout();
    const tc = h('div', 'touch'); tc.id = 'touch';
    tc.innerHTML = `<div class="stickzone" id="stickzone"></div><div class="stick" id="stick"><div class="knob" id="knob"></div></div>
      <button data-k="SP" class="tb sp">SP</button><button data-k="P" class="tb p">P</button><button data-k="K" class="tb k">K</button><button data-k="F" class="tb f">F</button>`;
    document.body.appendChild(tc);
    const T = this.touch;
    tc.querySelectorAll('.tb').forEach(b => {
      const k = b.dataset.k;
      const dn = (e) => { e.preventDefault(); if (this.editing) return this.dragStart(e, b, k); T.h[k] = true; b.classList.add('on'); initAudio(); };
      const up = (e) => { e.preventDefault(); if (this.editing) return; T.h[k] = false; b.classList.remove('on'); };
      b.addEventListener('touchstart', dn, { passive: false }); b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
      b.addEventListener('mousedown', dn); b.addEventListener('mouseup', up); b.addEventListener('mouseleave', up);
    });
    const zone = tc.querySelector('#stickzone'), stick = tc.querySelector('#stick'), knob = tc.querySelector('#knob');
    let id = null, cx = 0, cy = 0;
    const R = () => this.L.stick / 2;
    const setDir = (dx, dy) => {
      const d = Math.hypot(dx, dy), max = R() * 0.55, k = Math.min(1, d / max);
      knob.style.transform = `translate(${dx / (d || 1) * k * max}px,${dy / (d || 1) * k * max}px)`;
      const dead = d < R() * 0.22; const a = Math.atan2(-dy, dx) * 180 / Math.PI; // 8-way sectors
      const inS = (c) => { let x = Math.abs(((a - c + 540) % 360) - 180); return x <= 67.5; };
      T.h.right = !dead && inS(0); T.h.up = !dead && inS(90); T.h.left = !dead && inS(180); T.h.down = !dead && inS(-90);
      stick.classList.toggle('dir', !dead);
    };
    const placeBase = (x, y) => { stick.style.left = x + 'px'; stick.style.top = y + 'px'; };
    this.resetStickBase = () => { placeBase(this.L.sx, innerHeight - this.L.sy); };
    const start = (e) => {
      e.preventDefault(); if (this.editing) return this.dragStart(e, stick, 'stick');
      const t = e.changedTouches ? e.changedTouches[0] : e; id = t.identifier ?? 'm';
      if (this.L.mode === 'fixed') { const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
      else { cx = t.clientX; cy = t.clientY; placeBase(cx, cy); }
      stick.classList.add('on'); setDir(t.clientX - cx, t.clientY - cy); initAudio();
    };
    const move = (e) => { if (this.editing) return; const list = e.changedTouches || [e]; for (const t of list) if ((t.identifier ?? 'm') === id) { e.preventDefault(); setDir(t.clientX - cx, t.clientY - cy); } };
    const end = (e) => { const list = e.changedTouches || [e]; for (const t of list) if ((t.identifier ?? 'm') === id) { id = null; setDir(0, 0); T.h.left = T.h.right = T.h.up = T.h.down = false; stick.classList.remove('on'); if (this.L.mode !== 'fixed') this.resetStickBase(); } };
    zone.addEventListener('touchstart', start, { passive: false }); stick.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('touchmove', move, { passive: false }); window.addEventListener('touchend', end); window.addEventListener('touchcancel', end);
    addEventListener('resize', () => this.applyLayout());
    this.applyLayout();
  }
  applyLayout() {
    const L = this.L, tc = $('#touch'); if (!tc) return;
    const st = tc.querySelector('#stick'); st.style.width = st.style.height = L.stick + 'px'; st.style.margin = `${-L.stick / 2}px 0 0 ${-L.stick / 2}px`;
    const kn = tc.querySelector('#knob'); const ks = L.stick * 0.44; kn.style.width = kn.style.height = ks + 'px'; kn.style.margin = `${-ks / 2}px`;
    this.resetStickBase && this.resetStickBase();
    tc.querySelectorAll('.tb').forEach(b => { const p = L.pos[b.dataset.k], s = b.dataset.k === 'F' ? L.btn * 0.9 : L.btn;
      b.style.width = b.style.height = s + 'px'; b.style.fontSize = (s * 0.3) + 'px'; b.style.right = (p.r - s / 2) + 'px'; b.style.bottom = (p.b - s / 2) + 'px'; });
    tc.style.setProperty('--op', L.opacity);
    tc.classList.toggle('fixed', L.mode === 'fixed');
  }
  dragStart(e, el, key) {
    const t = e.changedTouches ? e.changedTouches[0] : e; const tid = t.identifier ?? 'm';
    const mv = (ev) => { const l = ev.changedTouches || [ev]; for (const q of l) if ((q.identifier ?? 'm') === tid) { ev.preventDefault();
      if (key === 'stick') { this.L.sx = Math.max(40, Math.min(innerWidth * 0.6, q.clientX)); this.L.sy = Math.max(40, Math.min(innerHeight - 40, innerHeight - q.clientY)); }
      else { this.L.pos[key] = { r: Math.max(30, Math.min(innerWidth - 30, innerWidth - q.clientX)), b: Math.max(30, Math.min(innerHeight - 30, innerHeight - q.clientY)) }; }
      this.applyLayout(); } };
    const up = () => { removeEventListener('touchmove', mv); removeEventListener('mousemove', mv); removeEventListener('touchend', up); removeEventListener('mouseup', up); this.saveLayout(); };
    addEventListener('touchmove', mv, { passive: false }); addEventListener('mousemove', mv); addEventListener('touchend', up); addEventListener('mouseup', up);
  }
  controls(back) {
    const L = this.L; const el = h('div', 'screen cmds ctrls');
    el.innerHTML = `<div class="cbox"><div class="ch">CONTROLS 操作设置</div>
      <label class="sl">Joystick size <input type="range" id="c-stick" min="90" max="220" value="${L.stick}"><span id="v-stick"></span></label>
      <label class="sl">Button size <input type="range" id="c-btn" min="52" max="120" value="${L.btn}"><span id="v-btn"></span></label>
      <label class="sl">Opacity <input type="range" id="c-op" min="30" max="100" value="${Math.round(L.opacity * 100)}"><span id="v-op"></span></label>
      <div class="sl">Joystick <button class="btn small" id="c-mode"></button><small>Floating: appears where your thumb lands · Fixed: stays where you place it</small></div>
      <div class="row"><button class="btn gold" id="c-edit">MOVE CONTROLS ✥</button><button class="btn" id="c-reset">RESET</button><button class="btn" id="c-back">BACK</button></div></div>`;
    this.root.appendChild(el);
    const upd = () => { el.querySelector('#v-stick').textContent = L.stick + 'px'; el.querySelector('#v-btn').textContent = L.btn + 'px'; el.querySelector('#v-op').textContent = Math.round(L.opacity * 100) + '%'; el.querySelector('#c-mode').textContent = L.mode === 'fixed' ? 'FIXED' : 'FLOATING'; this.applyLayout(); this.saveLayout(); };
    el.querySelector('#c-stick').oninput = (e) => { L.stick = +e.target.value; upd(); };
    el.querySelector('#c-btn').oninput = (e) => { const ns = +e.target.value, k = ns / L.btn; for (const b in L.pos) { L.pos[b].r *= k; L.pos[b].b *= k; } L.btn = ns; upd(); };
    el.querySelector('#c-op').oninput = (e) => { L.opacity = e.target.value / 100; upd(); };
    el.querySelector('#c-mode').onclick = () => { L.mode = L.mode === 'fixed' ? 'float' : 'fixed'; upd(); };
    el.querySelector('#c-reset').onclick = () => { try { localStorage.removeItem('if_ctrl'); } catch (e) { } this.loadLayout(); el.remove(); this.controls(back); };
    el.querySelector('#c-back').onclick = () => { el.remove(); back && back(); };
    el.querySelector('#c-edit').onclick = () => { el.remove(); this.editLayout(() => this.controls(back)); };
    upd();
  }
  editLayout(done) {
    this.editing = true; const was = $('#touch').classList.contains('show'); $('#touch').classList.add('show', 'editing');
    const bar = h('div', 'editbar'); bar.innerHTML = `<span>Drag the joystick and buttons to where you like</span><button class="btn gold" id="e-done">DONE</button>`;
    document.body.appendChild(bar);
    bar.querySelector('#e-done').onclick = () => { this.editing = false; bar.remove(); $('#touch').classList.remove('editing'); if (!was) $('#touch').classList.remove('show'); this.saveLayout(); done && done(); };
  }
  setTouch(on) { $('#touch').classList.toggle('show', on && ('ontouchstart' in window || navigator.maxTouchPoints > 0)); }
  readTouch(pad) {
    // merge touch state into keyboard pad state (keyboard keys stay as set by key events)
    const T = this.touch.h;
    for (const k of ['left', 'right', 'up', 'down', 'P', 'K', 'SP', 'F', 'SUPER', 'ULTRA']) {
      if (T[k] !== undefined) { if (T[k]) pad.h[k] = true; else if (pad.fromTouch?.[k]) pad.h[k] = false; }
      pad.fromTouch = pad.fromTouch || {}; pad.fromTouch[k] = !!T[k];
    }
  }
}
const QUOTES = {
  sword: '阴阳相生，一剑归宗。Yin and yang are one — and so is my blade.',
  ice: '冰心不改，寒枪无情。A frozen heart never wavers.',
  earth: '山不动，我不退。Like the mountain, I do not yield.',
  soul: '万魂归幡，汝亦不例外。Every soul returns to my banner — yours too.',
  axe: '风起之处，斧光所至。Where the wind rises, my axes follow.',
  monk: '阿弥陀佛，施主承让了。Amitabha — thank you for the lesson, friend.',
  dragon: '双龙出鞘，天下无敌。When twin dragons leave their sheaths, none stand before them.',
  mage: '雷霆所指，万邪辟易。Where my thunder points, all evil scatters.',
  lord: '天裂之处，便是尔等归途。Where the heavens split, your road to hell begins.',
  demon: '血海无涯，众生皆为吾食。The sea of blood is endless — and you are its tide.',
};
