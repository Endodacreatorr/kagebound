// Phone or keyboard and mouse: works out which one is in use and changes the screen to suit, at any moment.
'use strict';
(function () {
  const U = K.ui, I = K.input, KY = I.keys, B = document.body, $id = i => document.getElementById(i), pad = $id('pad'), glass = $id('touch'), PG = U.PG, BIND = U.BIND;
  const live = () => K.play && !K.paused && !K.talk && !K.busy, typing = e => /INPUT|TEXTAREA/.test(e.target.tagName || '');
  // ---------------- which device ----------------
  const SHORT = { Mouse0: 'Click', Mouse1: 'Wheel', Mouse2: 'R-click', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192' }, cap = c => SHORT[c] || c.replace(/^Key|^Digit|^Numpad/, '');
  const best = k => (k === 'atk' ? 'Mouse0' : k === 'hvy' ? 'Mouse2' : 0) && KY.map[k === 'atk' ? 'Mouse0' : 'Mouse2'] === k ? cap(k === 'atk' ? 'Mouse0' : 'Mouse2') : cap(KY.of(k));
  const hints = document.createElement('div'); hints.id = 'keys'; $id('hud').append(hints);
  U.keyCaps = () => { document.querySelectorAll('#pad button, #useb').forEach(b => b.dataset.key = best(b.dataset.b)); const r = [[[best('up'), best('left'), best('down'), best('right')].join(' '), 'Move'], [best('atk'), 'Attack'], [best('hvy'), 'Heavy'], [best('jump'), 'Jump'], [best('dash'), 'Dodge'], [best('block'), 'Guard'], [best('lock'), 'Lock on'], [best('crouch'), 'Crouch'], ['Esc', 'Menu'], ['F1', 'Hide this']]; hints.innerHTML = r.map(([k, n]) => `<div><kbd>${k}</kbd>${n}</div>`).join(''); };
  let shown = ''; const sync = () => { const m = B.classList.contains('edit') ? 'touch' : K.dev, s = m + (K.set.nokeys ? 1 : 0); if (s === shown) return; shown = s; B.classList.toggle('kbm', m === 'kbm'); hints.classList.toggle('hide', !!K.set.nokeys); if (m === 'kbm') U.keyCaps(); };
  K.setDev = d => { if (K.set.devm) d = K.set.devm === 1 ? 'touch' : 'kbm'; if (K.dev === d) return; K.dev = d; if (d === 'touch') free(); sync(); };
  addEventListener('pointerdown', e => K.setDev(e.pointerType === 'mouse' ? 'kbm' : 'touch'), true);
  addEventListener('keydown', e => { if (e.isTrusted !== false && K.play && !typing(e) && KY.map[e.code]) K.setDev('kbm'); }, true);

  // ---------------- mouse look ----------------
  let had = 0, blocked = 0, letgo = 0, want = 0, drag = 0; const locked = () => document.pointerLockElement === glass, held = {};
  const grab = () => { if (blocked || K.set.mdrag || locked() || !glass.requestPointerLock) return; try { const p = glass.requestPointerLock(); p && p.catch && p.catch(() => { }); } catch (_) { fail(); } };
  const fail = () => { if (!had && !blocked) { blocked = 1; U.toast('Hold the right mouse button to look around.'); } };
  function free() { want = 0; for (const b in held) { I.release(held[b]); delete held[b]; } drag = 0; if (locked()) { letgo = 1; document.exitPointerLock(); } }
  document.addEventListener('pointerlockerror', fail);
  // Esc frees the mouse in every browser, so treat it as asking for the menu
  document.addEventListener('pointerlockchange', () => { if (locked()) { had = want = 1; letgo = 0; return; } for (const b in held) { I.release(held[b]); delete held[b]; } if (!letgo && live() && document.hasFocus()) U.toggle(); letgo = 0; });
  glass.addEventListener('contextmenu', e => e.preventDefault()); pad.addEventListener('contextmenu', e => e.preventDefault());
  glass.addEventListener('mousedown', e => { if (K.dev !== 'kbm' || !live()) return; e.preventDefault(); const free1 = blocked || K.set.mdrag; if (!locked() && !free1) return grab(); if (free1 && e.button === 2) { drag = 1; return; } const k = KY.map['Mouse' + e.button]; if (k) { held[e.button] = k; I.press(k); } });
  addEventListener('mouseup', e => { if (e.button === 2) drag = 0; const k = held[e.button]; if (k) { delete held[e.button]; I.release(k); } });
  addEventListener('mousemove', e => { if (!live() || !(locked() || drag)) return; const s = (locked() ? .0024 : .0052) * K.set.sens, c = v => Math.max(-250, Math.min(250, v)); I.lx += c(e.movementX) * s; I.ly += c(e.movementY) * s * (K.set.sensy ?? 1) * (K.set.inv ? -1 : 1); });
  addEventListener('blur', () => { drag = 0; for (const b in held) delete held[b]; });
  let was = false; setInterval(() => { sync(); const l = !!live(); if (locked() && !l) { letgo = 1; document.exitPointerLock(); want = 1; } else if (l && !was && want && K.dev === 'kbm') grab(); was = l; }, 80);
  // the mouse aims the camera itself, so it stops swinging round on its own
  const t0 = I.tick; I.tick = dt => { t0(dt); if (locked()) K.cam.free = Math.max(K.cam.free || 0, .3); };

  // ---------------- keys outside the fight ----------------
  addEventListener('keydown', e => {
    if (!K.play || e.repeat || typing(e) || B.classList.contains('edit')) return; const k = KY.map[e.code];
    if (e.code === 'F1') { e.preventDefault(); K.set.nokeys = K.set.nokeys ? 0 : 1; K.saveSet(); sync(); return; }
    if (K.talk) { const bs = [...$id('to').querySelectorAll('button')], n = /^(Digit|Numpad)[1-9]$/.test(e.code) ? +e.code.slice(-1) - 1 : bs.length === 1 && (k === 'use' || k === 'jump' || e.code === 'Enter') ? 0 : -1; if (n >= 0 && bs[n]) { e.preventDefault(); e.stopImmediatePropagation(); bs[n].click(); } return; }
    if (k !== 'map' && k !== 'bag') return; const open = !$id('menu').classList.contains('hide'); if (open) { e.preventDefault(); U.cur() === k ? U.close() : U.open(k); } else if (live()) { e.preventDefault(); U.open(k); }
  }, true);

  // ---------------- settings ----------------
  const p0 = PG.controls, b0 = BIND.controls, row = (k, n, v) => `<button class="srow" data-c3="${k}"><span>${n}</span><b><i>&#9664;</i>${v}<i>&#9654;</i></b></button>`;
  PG.controls = () => `<h4>Playing with</h4><div class="srows">${row('devm', 'Device', ['Automatic', 'Phone', 'Keyboard, mouse'][K.set.devm || 0])}</div>` + p0().replace(/<button class="srow" data-c2="matk">.*?<\/button>/, row('mdrag', 'Mouse look', K.set.mdrag ? 'Hold right button' : 'Move the mouse') + row('nokeys', 'Key hints', K.set.nokeys ? 'Off' : 'On'));
  BIND.controls = () => { b0(); U.act('[data-c3]', d => { const s = K.set, k = d.c3; if (k === 'devm') { s.devm = ((s.devm || 0) + 1) % 3; K.setDev(K.dev); } else s[k] = s[k] ? 0 : 1; K.saveSet(); sync(); U.draw(); }); };
  K.dev = ''; U.devInit = () => K.setDev(matchMedia('(hover:hover) and (pointer:fine)').matches ? 'kbm' : 'touch');
})();
