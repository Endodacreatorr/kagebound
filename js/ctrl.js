// Controls page, on-screen button editor, key binding, full screen.
'use strict';
(function () {
  const U = K.ui, PG = U.PG, BIND = U.BIND, act = U.act, I = K.input, $id = i => document.getElementById(i), $$ = q => [...document.querySelectorAll(q)], B = document.body, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NAME = { atk: 'Attack', hvy: 'Heavy attack', jump: 'Jump', dash: 'Dodge', block: 'Guard', lock: 'Lock on', ult: 'Ultimate', crouch: 'Crouch', thr: 'Throw', form: 'Beast form', j0: 'Technique 1', j1: 'Technique 2', j2: 'Technique 3', j3: 'Technique 4', use: 'Talk and use', stick: 'Move stick' };
  const KN = { up: 'Forward', down: 'Back', left: 'Left', right: 'Right', atk: 'Attack', hvy: 'Heavy attack', jump: 'Jump', dash: 'Dodge', block: 'Guard', use: 'Talk and use', j0: 'Technique 1', j1: 'Technique 2', j2: 'Technique 3', j3: 'Technique 4', ult: 'Ultimate', lock: 'Lock on', crouch: 'Crouch', thr: 'Throw', tool: 'Change thrown tool', eat: 'Eat', form: 'Beast form', formoff: 'Leave beast form', map: 'Open map', bag: 'Open bag' };
  const keyName = c => ({ Mouse0: 'Left click', Mouse1: 'Wheel click', Mouse2: 'Right click', Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt', AltRight: 'Right Alt', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', ArrowLeft: 'Left arrow', ArrowRight: 'Right arrow' }[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Numpad '));

  // ---------------- layouts: upright and sideways each keep their own, and so does each hand ----------------
  const slot = () => (innerWidth > innerHeight ? 'l' : 'p') + (K.set.lefty ? 'L' : ''), items = () => $$('#pad button, #useb, #stick'), idOf = e => e.id === 'stick' ? 'stick' : e.dataset.b;
  const all = () => { if (!K.set.lay2) { const o = {}; for (const k in K.set.lay || {}) o[k] = { x: K.set.lay[k][0], y: K.set.lay[k][1] }; K.set.lay2 = { p: o, l: JSON.parse(JSON.stringify(o)) }; } return K.set.lay2; };
  let L = {};
  const padK = () => { const p = $id('pad'), r = p.getBoundingClientRect(); return p.offsetWidth ? r.width / p.offsetWidth : 1; };
  const place = e => { const v = L[idOf(e)] || {}; if (e.id === 'stick') return I.rest && I.rest(); e.style.translate = v.x || v.y ? `${v.x || 0}px ${v.y || 0}px` : ''; e.style.scale = v.s && v.s !== 1 ? v.s : ''; e.classList.toggle('off', !!v.h); };
  U.stickK = () => (K.set.stk || 1) * (K.set.stf && innerWidth < 480 ? .9 : 1); U.stickAt = () => { const v = L.stick || {}, r = 62 * U.stickK(), g = innerWidth < 480 ? 5 : 26, x = (K.set.lefty ? innerWidth - r - g : r + g) + (v.x || 0), y = innerHeight - r - 34 + (v.y || 0); return [clamp(x, r * .7, innerWidth - r * .7), clamp(y, r * .7, innerHeight - r * .7)]; };
  U.applyLay = () => {
    const kb = B.classList.contains('kbm'); B.classList.remove('kbm'); L = all()[slot()] || {}; const lf = !!K.set.lefty; B.classList.toggle('lefty', lf); document.documentElement.style.setProperty('--op', K.set.opa ?? 1);
    for (const e of $$('#pad > *')) { e.style.right = ''; if (lf) { const c = getComputedStyle(e); e.style.right = 270 - parseFloat(c.right) - parseFloat(c.width) + 'px'; } }
    items().forEach(place); B.classList.toggle('kbm', kb);
  };
  addEventListener('resize', () => { if (edit) edit.end(false); U.applyLay(); });

  // ---------------- editor ----------------
  let edit = null; const bar = $id('laybar');
  U.layout = () => {
    if (edit) return; U.close(); K.paused = true; B.classList.add('edit'); B.classList.remove('kbm'); const key = slot(), old = JSON.stringify(L); L = JSON.parse(old); let cur = null, d = null; const ub = $id('useb'), uh = ub.classList.contains('hide'), ut = $id('usel').textContent; ub.classList.remove('hide'); $id('usel').textContent = 'Talk'; I.rest(); $id('toast').classList.remove('on'); $id('banner').classList.remove('on');
    bar.innerHTML = `<p id="lnm"></p><label id="lsz"><span>Size</span><input type="range" min=".6" max="1.6" step=".05" aria-label="Size of this button"></label><div><button class="gh" id="lhd">Hide</button><button class="gh" id="lrs">Reset all</button><button class="gh" id="lcn">Cancel</button><button id="lok">Save</button></div>`; const rg = bar.querySelector('input');
    const show = () => { const id = cur && idOf(cur), v = id && L[id] || {}; $id('lnm').textContent = cur ? NAME[id] : 'Drag a button to move it. Tap one to change its size.'; $id('lsz').style.visibility = cur ? '' : 'hidden'; $id('lhd').disabled = !cur || id === 'stick'; $id('lhd').textContent = v.h ? 'Show' : 'Hide'; if (cur) rg.value = id === 'stick' ? K.set.stk || 1 : v.s || 1; items().forEach(e => e.classList.toggle('pick', e === cur)); };
    // keep every button on the glass
    const keep = e => { if (e.id === 'stick') return; const r = e.getBoundingClientRect(), k = e.closest('#pad') ? padK() : 1, v = L[idOf(e)]; if (!v) return; v.x = (v.x || 0) + (Math.max(0, 4 - r.left) - Math.max(0, r.right - innerWidth + 4)) / k; v.y = (v.y || 0) + (Math.max(0, 4 - r.top) - Math.max(0, r.bottom - innerHeight + 4)) / k; place(e); };
    const f = ev => {
      if (bar.contains(ev.target) && !d) return; ev.preventDefault(); ev.stopImmediatePropagation();
      if (ev.type === 'pointerdown') { if (d) return; const e = ev.target.closest && ev.target.closest('#pad button, #useb, #stick'); cur = e || null; show(); if (e) { const v = L[idOf(e)] = L[idOf(e)] || {}, st = e.id === 'stick'; if (st) { const c = U.stickAt(); L.stick.x = (v.x || 0); d = { e, id: ev.pointerId, x: ev.clientX - (v.x || 0), y: ev.clientY - (v.y || 0), k: 1, c }; } else { const k = e.closest('#pad') ? padK() : 1; d = { e, id: ev.pointerId, x: ev.clientX - (v.x || 0) * k, y: ev.clientY - (v.y || 0) * k, k }; } } }
      else if (d && ev.pointerId === d.id) { if (ev.type === 'pointermove') { const v = L[idOf(d.e)]; v.x = (ev.clientX - d.x) / d.k; v.y = (ev.clientY - d.y) / d.k; place(d.e); } else { keep(d.e); d = null; } }
    }, T = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']; T.forEach(t => addEventListener(t, f, { capture: true, passive: false }));
    const stk0 = K.set.stk, esc = e => { if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); edit.end(false); } }; addEventListener('keydown', esc, true);
    rg.oninput = () => { if (!cur) return; if (cur.id === 'stick') { K.set.stk = +rg.value; I.rest(); return; } const id = idOf(cur); (L[id] = L[id] || {}).s = +rg.value; place(cur); keep(cur); };
    $id('lhd').onclick = () => { const id = idOf(cur), v = L[id] = L[id] || {}; v.h = v.h ? 0 : 1; place(cur); show(); }; $id('lrs').onclick = () => { L = {}; K.set.stk = 1; items().forEach(place); cur = null; show(); };
    edit = { end(ok) { T.forEach(t => removeEventListener(t, f, { capture: true })); removeEventListener('keydown', esc, true); edit = null; if (ok) all()[key] = L; else K.set.stk = stk0; items().forEach(e => e.classList.remove('pick')); B.classList.remove('edit'); ub.classList.toggle('hide', uh); $id('usel').textContent = ut; K.paused = false; I.hit = {}; I.hold = {}; U.applyLay(); K.saveSet(); if (ok) U.toast('Controls saved'); } };
    $id('lok').onclick = () => edit.end(true); $id('lcn').onclick = () => edit.end(false); show();
  };

  // ---------------- full screen ----------------
  const root = document.documentElement, isF = () => !!(document.fullscreenElement || document.webkitFullscreenElement), ICO = ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'];
  U.full = async () => { try { if (isF()) return await (document.exitFullscreen || document.webkitExitFullscreen).call(document); const q = root.requestFullscreen || root.webkitRequestFullscreen; if (!q) throw 0; await q.call(root, { navigationUI: 'hide' }); } catch (_) { U.toast('This app blocks full screen. Open the game link in Chrome and try there.'); } };
  const fsb = document.createElement('button'); fsb.id = 'fsb'; $id('tr').append(fsb); const tb = document.createElement('button'); tb.id = 'bfull'; tb.className = 'gh'; document.querySelector('#title nav').append(tb); fsb.onclick = tb.onclick = () => U.full();
  const fsT = () => { const f = isF(); fsb.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ICO[+f]}"/></svg>`; fsb.setAttribute('aria-label', f ? 'Leave full screen' : 'Full screen'); tb.textContent = f ? 'Leave full screen' : 'Full screen'; const r = document.querySelector('[data-c2=full] b'); if (r) r.textContent = f ? 'On' : 'Off'; }; for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, fsT); fsT();

  // ---------------- controls page ----------------
  const on = v => v ? 'On' : 'Off', row = (k, n, v, t = '') => `<button class="srow" data-c2="${k}"><span>${n}${t ? `<small>${t}</small>` : ''}</span><b>${v}</b></button>`, arr = v => `<i>&#9664;</i>${v}<i>&#9654;</i>`, sl = (k, n, a, b, st, v) => `<label class="srow"><span>${n}</span><b><input type="range" data-s2="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></b></label>`;
  PG.controls = () => {
    const s = K.set; return `<h4>Screen buttons</h4><div class="srows">${row('layout', 'Button layout', 'Move, resize, hide')}${row('lefty', 'Attack buttons', arr(s.lefty ? 'Left side' : 'Right side'))}${sl('btn', 'All buttons size', .8, 1.25, .05, s.btn)}${sl('opa', 'Button visibility', .3, 1, .05, s.opa ?? 1)}${row('gtog', 'Guard', arr(s.gtog ? 'Tap on, tap off' : 'Hold'))}</div>
<h4>Move stick</h4><div class="srows">${row('stf', 'Position', arr(s.stf ? 'Fixed' : 'Follows thumb'))}${sl('stk', 'Stick size', .7, 1.4, .05, s.stk || 1)}${row('arun', 'Run', arr(s.arun ? 'Easy push' : 'Full push'))}</div>
<h4>Camera</h4><div class="srows">${sl('sens', 'Speed', .4, 2.2, .1, s.sens)}${sl('sensy', 'Up and down speed', .4, 1.6, .1, s.sensy ?? 1)}${row('inv', 'Flip up and down', arr(on(s.inv)))}${row('autocam', 'Camera follows you', arr(on(s.autocam)))}</div>
<h4>Keyboard and mouse</h4><p class="mut">Choose an action, then press the new key or mouse button. If it is taken, the two swap. Left click attacks, right click is heavy and wheel click locks on unless you give them to something else.</p><div class="srows">${row('matk', 'Left click attacks', arr(on(s.matk)))}${Object.keys(KN).map(k => `<button class="srow" data-kb="${k}"><span>${KN[k]}</span><b>${keyName(I.keys.of(k))}</b></button>`).join('')}</div>
<div class="row"><button class="gh" data-c2="reset">Reset all controls</button></div>`;
  };
  let listen = null; const stop = () => { if (listen) { removeEventListener('keydown', listen, true); removeEventListener('pointerdown', listen, true); listen = null; } };
  BIND.controls = () => {
    stop(); const s = K.set, save = () => { K.saveSet(); U.applyLay(); };
    act('[data-c2]', d => { const k = d.c2; if (k === 'layout') return U.layout(); if (k === 'reset') { const r = document.querySelector('[data-c2=reset]'); if (!r.dataset.ok) { r.dataset.ok = 1; r.textContent = 'Tap again to reset everything'; return; } for (const q of ['lay', 'lay2', 'lefty', 'opa', 'gtog', 'stf', 'stk', 'arun', 'sensy', 'inv', 'mdrag', 'devm', 'nokeys', 'keys']) delete s[q]; s.btn = 1; s.sens = 1; s.autocam = 1; I.keys.build(); K.applySet(); save(); U.toast('Controls reset'); return U.draw(); } s[k] = s[k] ? 0 : 1; if (k === 'gtog') I.hold.block = 0; save(); U.draw(); });
    $$('#page [data-s2]').forEach(e => e.oninput = () => { s[e.dataset.s2] = +e.value; K.applySet(); save(); });
    act('[data-kb]', d => { const b = document.querySelector(`[data-kb="${d.kb}"]`); if (listen) { stop(); return U.draw(); } b.classList.add('wait'); b.querySelector('b').textContent = 'Press a key'; listen = e => { const ms = e.type === 'pointerdown'; if (ms && e.pointerType !== 'mouse') { stop(); setTimeout(() => U.draw(), 0); return; } e.preventDefault(); e.stopImmediatePropagation(); if (ms) { const eat = v => { v.preventDefault(); v.stopImmediatePropagation(); }; for (const t of ['click', 'contextmenu', 'auxclick']) { addEventListener(t, eat, true); setTimeout(() => removeEventListener(t, eat, true), 350); } } const c = ms ? 'Mouse' + e.button : e.code; stop(); if (c && c !== 'Escape' && c !== 'Tab') { const M = s.keys = Object.assign({}, s.keys), was = I.keys.of(d.kb), o = Object.keys(I.keys.def).find(q => q !== d.kb && I.keys.of(q) === c); M[d.kb] = c; if (o) { M[o] = was; U.toast(`${KN[o]} is now ${keyName(was)}`); } I.keys.build(); K.saveSet(); } U.draw(); }; addEventListener('keydown', listen, true); addEventListener('pointerdown', listen, true); });
  };
  const close0 = U.close; U.close = function () { stop(); return close0.apply(this, arguments); }; const open1 = U.open; U.open = function () { stop(); return open1.apply(this, arguments); };
  // the general settings page points here
  const set0 = PG.settings, bs0 = BIND.settings; PG.settings = () => set0().replace('<div class="srows">', `<div class="srows">${row('full', 'Full screen', on(isF()))}${row('go', 'Controls', 'Buttons, stick, keys')}`); BIND.settings = () => { bs0(); act('[data-c2]', d => d.c2 === 'full' ? U.full() : U.open('controls')); };
  // the guard button stays lit while a tapped guard is up
  const t0 = I.tick, gb = document.querySelector('#pad [data-b=block]'); let gl = 0; I.tick = dt => { t0(dt); const g = K.set.gtog && I.hold.block ? 1 : 0; if (g !== gl) { gl = g; gb.classList.toggle('held', !!g); } };
})();
