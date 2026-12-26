// One country on foot: crossing borders without a break, what has been seen, and the map of it all.
'use strict';
(function () {
  const W = K.world, FX = K.fx, N = 36, SZ = 2160 / N;
  const shift = (o, x, z) => { if (!o) return; o.x -= x; o.z -= z; };
  // everything alive keeps its place in the country while the origin moves
  K.rebase = function (dx, dz) {
    for (const a of K.actors) { a.p.x -= dx; a.p.z -= dz; a.ch.root.position.x -= dx; a.ch.root.position.z -= dz; a.ch.root.computeWorldMatrix(true); if (a.goal) a.goal = [a.goal[0] - dx, a.goal[1] - dz]; if (a.path) a.path = a.path.map(p => [p[0] - dx, p[1] - dz]); if (a.wx !== undefined) { a.wx -= dx; a.wz -= dz; } }
    for (const p of FX.list) shift(p, dx, dz); for (const s of K.shots) shift(s, dx, dz); shift(K.camera3.position, dx, dz); K.camera3.computeWorldMatrix(true); K.camMove(dx, dz); const me = K.pl; me.on = me.wo = me.tgt = null;
  };
  K.arrive = function (id) { // a new region underfoot
    const s = K.S, R = K.REG[id]; s.reg = id; s.disc[id] = 1; K.resetGrid(); K.afterBuild(); K.ui.newMap(); K.trace = {}; if (!R.wx.includes(K.w.weather)) K.w.weather = pick(R.wx); if (K.companion) K.w.people[K.companion.npc].reg = id; if (K.w.pend) K.w.pend = null; K.crowdT = 1; K.ui.toast('You have entered ' + R.n); K.sfx('bell'); for (const k in K.WEATHERS) if (K.WEATHERS[k].reg === id && !s.wx[k] && !K.WEATHERS[k].secret && Math.random() < .5) s.wx[k] = { st: 1, n: 0 }; K.season && K.season(); s.st.borders = (s.st.borders || 0) + 1; K.save();
  };
  let inV = null, seenT = 0, meetT = 25;
  K.travelTick = function (dt) {
    const me = K.pl; if (W.room) return; if ((me.st === 'free' || me.st === 'dodge' || me.st === 'attack' || me.st === 'cast') && !K.talk) { const c = W.cross(me.p.x, me.p.z); if (c) { K.rebase(c[0], c[1]); K.arrive(W.region); } }
    const V = W.R.V || 78, d = hyp(me.p.x, me.p.z); if (inV !== W.region && d < V + 6) { inV = W.region; if (!K.tutT0) { K.ui.banner(W.R.v, W.R.n); } } if (inV && (d > V + 60 || inV !== W.region)) inV = null;
    if ((seenT -= dt) < 0) { seenT = .6; const s = K.S; if (!s.seen || s.seen.length !== N * N) s.seen = '0'.repeat(N * N); const [X, Z] = W.global(me.p.x, me.p.z), a = s.seen.split(''); let ch = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (a[j * N + i] === '0' && hyp((i + .5) * SZ - 1080 - X, (j + .5) * SZ - 1080 - Z) < 105) { a[j * N + i] = '1'; ch = 1; } if (ch) s.seen = a.join(''); }
    // people and trouble on the road
    if (d > V + 40 && me.gnd && !me.fight && !K.act && !K.talk) { meetT -= dt * (hyp(me.v.x, me.v.z) > 2 ? 1 : .2); if (meetT < 0) { meetT = 38 + Math.random() * 40; meet(me); } }
    for (let i = roam.length - 1; i >= 0; i--) if (roam[i].gone || roam[i].dist(me) > 110) { if (!roam[i].gone) roam[i].remove(); roam.splice(i, 1); }
  };
  const roam = [];
  function meet(me) { // ahead of you, on the nearest road
    let b = null, bd = 60; const a = me.yaw, fx = me.p.x + Math.sin(a) * 45, fz = me.p.z + Math.cos(a) * 45; for (const p of W.paths) for (let i = 1; i < p.length; i++) { const L = hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.ceil(L / 8); for (let k = 0; k <= n; k++) { const x = lerp(p[i - 1][0], p[i][0], k / n), z = lerp(p[i - 1][1], p[i][1], k / n), d = hyp(x - fx, z - fz); if (d < bd && hyp(x - me.p.x, z - me.p.z) > 24) { bd = d; b = [x, z, Math.atan2(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])]; } } }
    const x = b ? b[0] : fx, z = b ? b[1] : fz; if (Math.max(Math.abs(x), Math.abs(z)) > 352 || W.height(x, z) < 2) return; const r = Math.random(); if (r < .5 && b) { const from = pick(Object.keys(K.REG)), n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const A = new K.Actor(K.uniform ? K.uniform(from, i === 0 && Math.random() < .5 ? 'shinobi' : 'civ', Math.random) : K.PEOPLE.gen.look, { lod: 1 }); A.place(x + i * 1.3, z - i * 1.6); A.name = 'Traveller'; A.villager = 1; const dir = b[2] + (Math.cos(angDiff(b[2], a)) > 0 ? Math.PI : 0); A.brain = dt => { if (!A.common(dt)) return; if (K.talk && K.talk.a === A) { A.face(K.pl.p.x, K.pl.p.z, 8, dt); A.move(dt, 0, 0, 0); } else { let q = dir; const o = W.pathD(A.p.x + Math.sin(dir + .5) * 3, A.p.z + Math.cos(dir + .5) * 3) - W.pathD(A.p.x + Math.sin(dir - .5) * 3, A.p.z + Math.cos(dir - .5) * 3); q += clamp(-o * .3, -.7, .7); A.yaw = dampAng(A.yaw, q, 3, dt); A.move(dt, Math.sin(A.yaw), Math.cos(A.yaw), 1.5); } A.loco(dt); }; roam.push(A); } }
    else if (r < .82) { const lv = Math.max(1, K.S.lv - 1 + (Math.random() * 3 | 0)), kinds = r < .66 ? [K.WILD[W.region] || 'wolfw', K.WILD[W.region] || 'wolfw'] : K.S.lv > 9 ? ['rogue', 'assassin'] : ['thug', 'blade']; kinds.forEach((k, i) => K.spawnFoe(k, x + i * 3, z + i * 2, lv, { roam: 1 })); }
    else { K.S.items.scrap = (K.S.items.scrap || 0) + 1; FX.burst('glow', me.p.x, me.p.y + 1, me.p.z, [1, .85, .5], 8, 2, {}); K.ui.gain('+1 star iron, half buried by the road'); }
  }
  Object.assign(K.WILD, { iwakado: 'wolfw', shiosato: 'beetlew', kuraimori: 'boarw', mizukagami: 'snakew' });
  // ---------------- the map ----------------
  const MN = 360, ST = 2160 / MN; let cv = null, job = null; K.mapReady = () => cv && !job;
  K.mapWork = function (ms) { // painted a few rows at a time while you play
    if (cv && !job) return; if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = MN; job = { j: 0, g: cv.getContext('2d') }; job.im = job.g.createImageData(MN, 1); } const t0 = performance.now(); do { const j = job.j++, D = job.im.data; for (let i = 0; i < MN; i++) { const x = (i + .5) * ST - 1080, z = 1080 - (j + .5) * ST, h = W.groundG(x, z), sh = (W.groundG(x + 7, z + 7) - h) * 7, k = i * 4; let c; if (h < 1.2) c = h < -2 ? [92, 146, 168] : [120, 172, 182]; else { c = W.tint(x, z, h, clamp(Math.abs(sh) / 60), .5, 1).map(v => 62 + v * 178); const w = K.REG[K.cellAt(clamp(Math.round(x / 720), -1, 1), clamp(Math.round(z / 720), -1, 1))]; if (!w.hot && noise(x * .012 + (w.seed || 0), z * .012) > .52) c = c.map((v, q) => v * (q === 1 ? .9 : .78)); } D[k] = c[0] + sh; D[k + 1] = c[1] + sh; D[k + 2] = c[2] + sh; D[k + 3] = 255; } job.g.putImageData(job.im, 0, j); if (job.j >= MN) { job = null; return; } } while (performance.now() - t0 < ms);
  };
  const NAMES = [['tr', 'Training ground'], ['qu', 'Old shrine'], ['ca', 'Camp'], ['cv', 'Cave'], ['tp', 'Temple'], ['wo', 'Deep wood'], ['rd', 'Way-station']];
  K.mapPic = () => cv; const seen = K.seenAt = (X, Z) => { const s = K.S.seen, i = Math.floor((X + 1080) / SZ), j = Math.floor((Z + 1080) / SZ); return s && s[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)] === '1'; };
  // draws the country around (cx, cz) at s pixels per metre
  K.drawMap = function (g, w, h, cx, cz, s, big) {
    const X = x => (x - cx) * s + w / 2, Y = z => h / 2 - (z - cz) * s; g.fillStyle = '#5c92a8'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; if (cv) g.drawImage(cv, X(-1080), Y(1080), 2160 * s, 2160 * s); const inn = (x, z, p = 0) => X(x) > -p && X(x) < w + p && Y(z) > -p && Y(z) < h + p; g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgba(98,160,182,.95)'; g.lineWidth = Math.max(1.5, 13 * s); g.beginPath(); for (const [id, cz0] of [['fuyugama', 720], ['suzunari', 0], ['omokage', -720]]) { g.beginPath(); for (let z = -360; z <= 360; z += 24) g.lineTo(X(K.world.planOf(id).R.riverG(z)), Y(z + cz0)); g.stroke(); }
    for (const [c, l] of [['rgba(90,66,48,.55)', 7], ['#f2e4bd', 4.4]]) { g.strokeStyle = c; g.lineWidth = Math.max(c[0] === '#' ? 1.2 : 2.4, l * s); for (const p of W.roadsG()) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); } }
    if (!big) { const [ox, oz] = W.global(0, 0); g.fillStyle = '#5b4038'; for (const c of Object.values(W.cells)) { const L = c.id === W.region ? W.solids : c.ready ? c.s.w.solids : []; for (const b of L) if (b.k === 'box' && b.rise > .5 && inn(b.x + c.L.cx * 720, b.z + c.L.cz * 720, 10)) { g.save(); g.translate(X(b.x + c.L.cx * 720), Y(b.z + c.L.cz * 720)); g.rotate(b.yaw); g.fillRect(-b.hw * s, -b.hd * s, b.hw * 2 * s, b.hd * 2 * s); g.restore(); } } return [X, Y]; }
    // country not yet walked stays under parchment
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) * SZ - 1080, z = (j + .5) * SZ - 1080; if (!inn(x, z, SZ * s) || seen(x, z)) continue; g.fillStyle = 'rgba(226,210,172,.8)'; g.fillRect(X(x - SZ / 2) - .5, Y(z + SZ / 2) - .5, SZ * s + 1, SZ * s + 1); }
    const label = (t, x, z, f, c = '#3a2620') => { g.font = f; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(250,244,226,.92)'; g.strokeText(t, X(x), Y(z)); g.fillStyle = c; g.fillText(t, X(x), Y(z)); };
    for (const id in K.CELLS) { const R = K.REG[id], [a, b] = K.CELLS[id], x = a * 720, z = b * 720, k = K.S.disc[id] || seen(x, z); if (!inn(x, z, 160)) continue; if (s > .5 && k) for (const [q, n] of NAMES) { const p = R[q]; if (seen(x + p[0], z + p[1])) { g.fillStyle = '#5b4038'; g.beginPath(); g.arc(X(x + p[0]), Y(z + p[1]), 4, 0, TAU); g.fill(); label(n, x + p[0], z + p[1] - 14 / s, '600 12px "Zen Maru Gothic",sans-serif'); } }
      g.save(); g.translate(X(x), Y(z)); g.fillStyle = R.wild ? '#6a5a4a' : '#a8322a'; g.strokeStyle = '#fff6df'; g.lineWidth = 2.5; g.beginPath(); if (R.wild) g.arc(0, 0, 6, 0, TAU); else { g.moveTo(0, -12); g.lineTo(11, -2); g.lineTo(8, 9); g.lineTo(-8, 9); g.lineTo(-11, -2); g.closePath(); } g.fill(); g.stroke(); g.restore(); label(k ? R.v : R.wild ? '?' : R.v, x, z - 24 / s, `700 ${R.wild ? 13 : 17}px "Zen Maru Gothic",sans-serif`); if (k) label(R.n, x, z - 40 / s, '500 11px "Zen Maru Gothic",sans-serif', '#7a5a48'); }
    return [X, Y];
  };
  // mission markers survive borders: a goal in another region keeps its true position
  K.globalMark = m => m && [m[0], m[1], m[2]];
})();
