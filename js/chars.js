// Characters: part assembly, tinting, body shaping, faces, and a light clip-blending animator.
'use strict';
(function () {
  const rd = {};
  function part(file, name) {
    const key = file + name; if (rd[key]) return rd[key];
    const { j, b } = K.assets[file], e = j.parts[name], n = e.n; let o = e.o; const al = x => x + 3 & ~3, r = { n };
    r.P = new Int16Array(b, o, n * 3); o = al(o + n * 6); r.N = new Int8Array(b, o, n * 4); o = al(o + n * 4); r.U = new Uint16Array(b, o, n * 2); o = al(o + n * 4);
    r.J = new Uint8Array(b, o, n * 4); o = al(o + n * 4); r.W = new Uint8Array(b, o, n * 4); r.idx = {};
    for (const k in e.idx) r.idx[k] = new Uint16Array(b, e.o + e.idx[k][0], e.idx[k][1]);
    if (e.m) { r.m = {}; for (const k in e.m) r.m[k] = new Int16Array(b, e.o + e.m[k], n * 3); }
    if (e.tag !== undefined) r.tag = new Uint8Array(b, e.o + e.tag, n);
    return rd[key] = r;
  }
  K.part = part;
  K.GEAR = ['headband', 'mask', 'scarf', 'lapel', 'sash', 'coat', 'strap', 'bracers', 'shins', 'pauldrons', 'scroll', 'sword', 'pouch', 'bells'];
  K.defaultLook = sex => ({ sex, height: 1, build: 0, muscle: 0, shoulders: 0, chest: 0, waist: 0, arms: 0, legs: 0, head: 0, hips: 0, neck: 0, torso: 0, leglen: 0, armlen: 0, calves: 0, jaw: 0, jawline: 0, chin: 0, cheek: 0, cheekbone: 0, forehead: 0, facelen: 0, wide: 0, eyes: 0, eyegap: 0, eyetilt: 0, eyeheight: 0, brow: 0, browtilt: 0, nose: 0, nosew: 0, mouth: 0, mouthy: 0, ears: 0, hlen: 0, hvol: 0, scar: 'none', tattoo: 'none', tatCol: '#7a2430', freckles: 'none', pin: 'none',
    skin: '#f3cdb0', hair: sex === 'F' ? 'long' : 'tousled', hairCol: '#2b2a33', eyeCol: '#3f7fb5', outfit: 'A', top: '#39506b', trim: '#d9d2c0', bottom: '#2b2f3a', shoes: '#2a2624', accent: '#c8452f', metal: '#b98f45',
    gear: { headband: 1, sash: 1, lapel: 1, bracers: 1, shins: 1 } });

  let mats = null;
  K.charMats = function (scene) {
    if (mats && mats.scene === scene) return mats;
    const t = f => K.tex(f, scene); mats = { scene };
    for (const s of 'MF') {
      mats['body' + s] = K.toon('body' + s, scene, { tex: t('body_' + s + '.png'), cut: .35, soft: .07, rim: .3, warm: .15 });
      mats['face' + s] = K.toon('face' + s, scene, { tex: t('face_' + s + '.png'), cut: .42, soft: .25, bias: -.02, rim: .12, warm: .6 });
    }
    mats.hair = K.toon('hair', scene, { tex: t('hair.png'), cut: .35, soft: .09, rim: .4 }); return mats;
  };

  const NB = 52, BODY = 22;
  const SOCK = { sashtail: 'sash', plate: 'headband', bandtail: 'headband', scarftail: 'scarf' };
  // One set of proportions for skin, clothes, gear and joints. Whatever moves the body moves what it wears.
  K.warpOf = function (look) {
    const pos = K.assets['char_' + look.sex].j.pos, hip = pos[0][1], sp = pos[1][1], ch = pos[2][1], sh = Math.abs(pos[11][0]), el = Math.abs(pos[12][0]), wr = Math.abs(pos[13][0]), L = 1 + (look.leglen || 0) * .055, Tq = 1 + (look.torso || 0) * .05, A = 1 + (look.armlen || 0) * .06, dx = look.shoulders * .019 + look.build * .013 + look.muscle * .007, hx = (look.hips || 0) * .011 + look.build * .007;
    return (x, y) => { const s = x < 0 ? -1 : 1, a = Math.abs(x); let X = a + dx * smooth(.02, sh * .95, a) * smooth(sp, ch + .05, y); if (a > sh && y > hip + .1) X += (Math.min(a, wr) - sh) * (A - 1); if (y < hip + .08 && a < .32) X += hx * smooth(.0, .06, a) * smooth(hip + .08, hip - .04, y); return [X * s, y < hip ? y * L : hip * L + (y - hip) * Tq]; };
  };
  function buildBody(look, lod) {
    const f = 'char_' + look.sex, F = look.sex === 'F', j = K.assets[f].j, pos = j.pos, L = K.layers(look), list = L.map(n => [n, '0']); list.unshift(['skin', 'Z']);
    const hat = Object.keys(K.HATS).some(k => look.gear[k]), bandBase = .104; if (look.gear.headband && !hat) { list.push(['headband', '0'], ['plate', '0'], ['bandtail', '0']); if (look.sign) list.push(['plate_' + look.sign, '0']); }
    if (look.back) list.push(['back_' + look.back, '0']); if (look.capeS) list.push(['cape_' + look.capeS, '0']); if (look.armS) list.push(['arm_' + look.armS, '0']); const hid = K.covered(look.sex, L);
    let nv = 0, ni = 0; const ps = list.map(([n, k]) => { const p = K.baked(look.sex, n) || (K.isWear(n) ? K.wearPart(look.sex, n, L) : part(f, n)); let I = p.idx[lod && p.idx[k + 'l'] ? k + 'l' : k]; if (n === 'skin' && hid) { const q = []; for (let i = 0; i < I.length; i += 3) if (!(hid[I[i]] && hid[I[i + 1]] && hid[I[i + 2]])) q.push(I[i], I[i + 1], I[i + 2]); I = q; } nv += p.n; ni += I.length; return [n, p, I]; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 4), J = new Float32Array(nv * 4), W = new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const col = {}; for (const k of ['skin', 'top', 'trim', 'bottom', 'shoes', 'accent', 'metal']) col[k] = hex(look[k]);
    col.white = hex(look.white || '#efe8da'); col.ink = mix3(col.bottom, [.04, .03, .05], .75); col.lea = mix3(col.shoes, [.45, .3, .2], .5); const warp = K.warpOf(look), HD = pos[5], HW = warp(HD[0], HD[1]), hs = 1 + look.head * .08, fw = K.faceWarp(look), WC = look.wcol || {}; const hip = pos[0][1], knee = pos[15][1], wrist = Math.abs(pos[9][0]), elbow = Math.abs(pos[8][0]), shx = Math.abs(pos[7][0]), chY = pos[3][1], spY = pos[1][1];
    const tee = look.tee ? hex(look.tee) : null;
    let v = 0, ii = 0;
    for (const [n, p, I0] of ps) {
      const band = K.bandR && !hat && (n === 'headband' || n === 'plate' || n === 'bandtail' || n.startsWith('plate_')), base = v, ov = WC[n] || (/^(plate|back|cape|arm)_/.test(n) ? WC.sign : null), tn = tee && n.startsWith('tunic'), pc = p.C && K.PAL.map(k => ov && ov.all ? hex(ov.all) : ov && ov[k] ? hex(ov[k]) : tn && k === 'top' ? tee : col[k]);
      for (let k = 0; k < p.n; k++, v++) {
        let x = p.P[k * 3] / 1e4, y = p.P[k * 3 + 1] / 1e4, z = p.P[k * 3 + 2] / 1e4; const nx = p.N[k * 4] / 127, ny = p.N[k * 4 + 1] / 127, nz = p.N[k * 4 + 2] / 127, ax = Math.abs(x);
        let c = p.C ? pc[p.C[k]] : col.trim;
        if (p.C) { } else if (n === 'skin') c = col.skin; else if (n === 'bandtail' || n === 'headband') c = col.accent; else if (n === 'plate') c = col.metal; else if (n === 'sword') c = col.lea;
        if (!p.C && ov && ov.all) c = hex(ov.all);
        // body shape: push along normals by region
        let d = 0; const torso = ax < shx + .02 && y > hip - .08 && y < pos[4][1];
        const arm = ax > shx && y > hip + .1, lg = y < hip - .02 && ax < .32;
        if (torso) { d += look.build * .03 + look.muscle * .012 * smooth(spY, chY, y); d += look.chest * .018 * smooth(spY + .06, chY, y) * (1 - smooth(chY + .06, pos[4][1], y)); d += look.waist * .022 * (1 - Math.min(1, Math.abs(y - spY - .04) / .14)); }
        if (arm && ax < wrist) d += (look.build * .008 + look.muscle * .013 + look.arms * .012) * smooth(shx, shx + .06, ax) * (1 - smooth(wrist - .08, wrist, ax));
        if (lg && y > pos[16][1] + .04) d += (look.build * .012 + look.muscle * .008 + look.legs * .014) * smooth(hip, hip - .08, y) * smooth(pos[16][1], knee, y + .1);
        if (y < hip + .1 && y > hip - .16 && ax < .3) d += (look.hips || 0) * .017 * smooth(hip + .1, hip, y) * smooth(hip - .16, hip - .06, y);
        if (y > pos[4][1] - .03 && y < HD[1] + .01 && ax < .075) d += (look.neck || 0) * .009 * smooth(pos[4][1] - .03, pos[4][1] + .01, y);
        if (lg && y < knee) d += (look.calves || 0) * .009 * smooth(knee, knee - .1, y) * smooth(pos[16][1], pos[16][1] + .1, y);
        x += nx * d; y += ny * d * .3; z += nz * d; if (band) { const hx = x - HD[0], hz = z - HD[2], a = Math.atan2(hx, hz) / TAU * 32 + 32, i = Math.floor(a), t = a - i, R = lerp(K.bandR[i % 32], K.bandR[(i + 1) % 32], t) + (n === 'headband' ? .004 : .006), h = hyp(hx, hz), o = Math.max(0, R - bandBase); if (h > .02) { x += hx / h * o; z += hz / h * o; } } let hw = 0; for (let q = 0; q < 4; q++) if (p.J[k * 4 + q] === 5) hw += p.W[k * 4 + q] / 255; const wp = warp(x, y); if (hw > .02) { const hx = x - HD[0], hy = y - HD[1], hz = z - HD[2], fq = n === 'skin' ? [hx, hy, hz] : fw(hx, hy, hz); x = lerp(wp[0], HW[0] + fq[0] * hs, hw); y = lerp(wp[1], HW[1] + fq[1] * hs, hw); z = lerp(z, HD[2] + fq[2] * hs, hw); } else { x = wp[0]; y = wp[1]; }
        P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; N[v * 3] = nx; N[v * 3 + 1] = ny; N[v * 3 + 2] = nz; U[v * 2] = p.U[k * 2] / 65535; U[v * 2 + 1] = p.U[k * 2 + 1] / 65535;
        const sh = p.S ? p.S[k] / 200 : 1; C[v * 4] = c[0] * sh; C[v * 4 + 1] = c[1] * sh; C[v * 4 + 2] = c[2] * sh; C[v * 4 + 3] = 1;
        for (let q = 0; q < 4; q++) { J[v * 4 + q] = p.J[k * 4 + q]; W[v * 4 + q] = p.W[k * 4 + q] / 255; }
      }
      for (let k = 0; k < I0.length; k++) I[ii++] = I0[k] + base;
    }
    return { P, N, U, C, J, W, I };
  }
  // Face shaping as one smooth field, so masks, bands and the face itself always agree.
  const FM = {}; function faceInfo(sex) { if (FM[sex]) return FM[sex]; const p = part('char_' + sex, 'face'), o = { ex: 0, ey: 0, my: 0, by: 0 }, c = {}; for (let k = 0; k < p.n; k++) { const t = p.tag[k], x = p.P[k * 3] / 1e4, y = p.P[k * 3 + 1] / 1e4; c[t] = (c[t] || 0) + 1; if (t === 6) { o.ex += Math.abs(x); o.ey += y; } if (t === 1) o.my += y; if (t === 5) o.by += y; } o.ex /= c[6]; o.ey /= c[6]; o.my /= c[1]; o.by /= c[5]; let nz = -9; for (let k = 0; k < p.n; k++) if (p.tag[k] === 0) { const y = p.P[k * 3 + 1] / 1e4, z = p.P[k * 3 + 2] / 1e4; if (z > nz && y < o.ey && y > o.my) { nz = z; o.ny = y; } } o.nz = nz; let cy = 9; for (let k = 0; k < p.n; k++) if (p.tag[k] === 0 && p.P[k * 3 + 2] > 300) cy = Math.min(cy, p.P[k * 3 + 1] / 1e4); o.cy = cy; return FM[sex] = o; }
  const gs = (d2, r) => Math.exp(-d2 / (r * r));
  K.faceWarp = function (L) {
    const { ex, ey, my, ny, nz, cy } = faceInfo(L.sex), v = k => L[k] || 0;
    return (x, y, z) => {
      const s = x < 0 ? -1 : 1, a = Math.abs(x), fr = smooth(-.01, .05, z); let X = x, Y = y, Z = z;
      const lo = smooth(ey - .01, my - .02, y) * smooth(-.09, -.02, y - cy + .03); X *= 1 + v('jaw') * .1 * lo; X *= 1 - v('jawline') * .16 * smooth(my + .008, cy, y) * fr; // width, then taper towards the chin
      const ck = gs((y - cy - .008) ** 2 + x * x * .5, .02) * fr; Y -= v('chin') * .0075 * ck; Z += v('chin') * .004 * ck;
      const q = gs((y - (ey + my) / 2) ** 2 + (a - .052) ** 2, .024) * fr; X += s * v('cheek') * .0052 * q; Z += v('cheek') * .003 * q; const qb = gs((y - ey + .024) ** 2 + (a - .058) ** 2, .017) * fr; X += s * v('cheekbone') * .0044 * qb; Z += v('cheekbone') * .003 * qb;
      const fh = smooth(ey + .03, ey + .1, y); Y += v('forehead') * .011 * fh; Z += v('forehead') * .004 * fh * fr; Y += (y - ey) * v('facelen') * .085 * fr; X *= 1 + v('wide') * .045;
      const nw = gs((y - ny) ** 2 + x * x * 1.6, .0135) * fr * smooth(nz - .035, nz - .008, z); Z += v('nose') * .0065 * nw; Y -= v('nose') * .002 * nw; X += s * v('nosew') * .0028 * gs((y - ny) ** 2 + (a - .006) ** 2, .008) * fr;
      if (a > .066 && z < .035 && y > my - .005 && y < ey + .045) { const e = smooth(.066, .078, a) * smooth(.035, .015, z); X += s * v('ears') * .008 * e; Y += (y - ny) * v('ears') * .24 * e; } return [X, Y, Z];
    };
  };
  function buildFace(look) {
    const p = part('char_' + look.sex, 'face'), n = p.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 4), { ex, ey, my, by } = faceInfo(look.sex), fw = K.faceWarp(look);
    const sk = hex(look.skin), hr = mix3(hex(look.hairCol), [.06, .04, .05], .55), ir = hex(look.eyeCol), iL = look.eye2 ? hex(look.eye2) : ir, gx = (look.eyegap || 0) * .0042, eh = (look.eyeheight || 0) * .0045, tl = (look.eyetilt || 0) * .16;
    for (let k = 0; k < n; k++) {
      let x = p.P[k * 3] / 1e4, y = p.P[k * 3 + 1] / 1e4; const z0 = p.P[k * 3 + 2] / 1e4, t = p.tag[k], s = x < 0 ? -1 : 1, dx = x - s * ex, dy = y - ey, g = gs(dx * dx + dy * dy * 1.4, .0332) * (z0 > 0 ? 1 : 0), G = look.eyes * .16 * g;
      x += dx * G + s * gx * g; y += dy * G + eh * g + s * dx * tl * g; // eyes as one unit: lid, iris and socket move together
      if (t === 5) { y += look.brow * .006 * (1 - 2 * smooth(.01, .05, Math.abs(x))) + s * (x - s * ex) * (look.browtilt || 0) * .3 + eh; }
      const m = gs(x * x / 1 + (y - my) * (y - my) * 3, .03) * (z0 > .04 ? 1 : 0); x *= 1 + look.mouth * .3 * m; y += (look.mouthy || 0) * .0055 * m; const w = fw(x, y, z0);
      P[k * 3] = w[0]; P[k * 3 + 1] = w[1]; P[k * 3 + 2] = w[2]; for (let q = 0; q < 3; q++) N[k * 3 + q] = p.N[k * 4 + q] / 127; U[k * 2] = p.U[k * 2] / 65535; U[k * 2 + 1] = p.U[k * 2 + 1] / 65535;
      const c = t === 0 ? sk : t === 3 || t === 4 || t === 5 ? hr : t === 6 ? (x < 0 ? iL : ir) : t === 2 ? [1.1, 1.18, 1.24] : t === 1 ? mix3(sk, [1, 1, 1], .4) : [1, 1, 1]; C.set([c[0], c[1], c[2], 1], k * 4);
    }
    return { P, N, U, C, I: p.idx['0'], p };
  }

  // ---- animation ----
  const clips = {};
  function clip(n) {
    let c = clips[n]; if (c) return c; const a = K.assets.anims, m = a.j.clips[n]; if (!m) throw new Error('No clip ' + n);
    const [o, fr, dur] = m; return clips[n] = { fr, dur, q: new Int16Array(a.b, o, fr * BODY * 4), f: new Int16Array(a.b, o + fr * BODY * 8, 30 * 4), h: new Int16Array(a.b, o + fr * BODY * 8 + 240, fr * 3) };
  }
  K.clip = clip;
  function nl(out, i, x, y, z, w, wt) { // accumulate quaternion with hemisphere check
    if (out[i] * x + out[i + 1] * y + out[i + 2] * z + out[i + 3] * w < 0) wt = -wt; out[i] += x * wt; out[i + 1] += y * wt; out[i + 2] += z * wt; out[i + 3] += w * wt;
  }
  const SPINE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], UP = new Uint8Array(22); for (const i of SPINE) UP[i] = 1;
  let uid = 0;
  class Char {
    constructor(scene, look, opt = {}) {
      this.scene = scene; this.opt = opt; this.id = ++uid; this.root = new B3.TransformNode('ch' + this.id, scene); this.head = new B3.TransformNode('hd' + this.id, scene); this.head.parent = this.root; this.head.rotationQuaternion = new B3.Quaternion();
      this.layers = []; this.upper = null; this.t = Math.random() * 3; this.q = new Float32Array(NB * 4); this.wq = new Float32Array(NB * 4); this.wp = new Float32Array(NB * 3); this.hipOff = [0, 0, 0];
      this.skM = new Float32Array((NB + 1) * 16); for (let i = 0; i <= NB; i++) this.skM[i * 16] = this.skM[i * 16 + 5] = this.skM[i * 16 + 10] = this.skM[i * 16 + 15] = 1;
      this.lean = 0; this.leanF = 0; this.lookYaw = 0; this.lookPitch = 0; this.seal = 0; this.sealK = 0; this.fist = 0; this.expr = ''; this.blinkT = 2 + Math.random() * 3; this.exprW = 0; this.talk = 0; this.visible = true; this.setLook(look);
    }
    setLook(look) {
      this.look = look = Object.assign(K.defaultLook(look.sex), look); const s = this.scene, M = K.charMats(s), lod = this.opt.lod ? 1 : 0; const old = [this.body, this.face, this.hair];
      const j = this.j = K.assets['char_' + look.sex].j, warp = K.warpOf(look), live = !!this.opt.live; this.par = j.parent; this.rest = j.pos.map(p => { const w = warp(p[0], p[1]); return [w[0], w[1], p[2]]; });
      // while a slider moves, the same mesh is updated in place: no flicker, no rebuild
      const mk = (n, g, mat, par, o) => { if (live && o && o.getTotalVertices() === g.P.length / 3 && o.getTotalIndices() === g.I.length) { o.updateVerticesData('position', g.P); o.updateVerticesData('normal', g.N); o.updateVerticesData('color', g.C); o.updateVerticesData('uv', g.U); if (g.J) { o.updateVerticesData('matricesIndices', g.J); o.updateVerticesData('matricesWeights', g.W); } o.setIndices(g.I); o.material = mat; return o; } const m = new B3.Mesh(n + this.id, s), d = new B3.VertexData(); d.positions = g.P; d.normals = g.N; d.uvs = g.U; d.colors = g.C; d.indices = g.I; if (g.J) { d.matricesIndices = g.J; d.matricesWeights = g.W; } d.applyToMesh(m, live || n === 'face'); m.hasVertexAlpha = false; m.material = mat; m.parent = par; m.isPickable = false; m.alwaysSelectAsActiveMesh = false; return m; };
      const hg = K.buildHair(look, lod), b = buildBody(look, lod); this.body = mk('body', b, M['body' + look.sex], this.root, old[0]); this.tris = b.I.length / 3;
      if (!this.skel) {
        const sk = this.skel = new B3.Skeleton('sk' + this.id, 'sk' + this.id, s); for (let i = 0; i < NB; i++) new B3.Bone('b' + i, sk, null, B3.Matrix.Identity()); const me = this;
        sk._computeTransformMatrices = function (t) { t.set(me.skM); }; this._dirty = () => sk._markAsDirty();
      }
      this.body.skeleton = this.skel; this.body.numBoneInfluencers = 4;
      this.body.setBoundingInfo(new B3.BoundingInfo(new B3.Vector3(-1.1, -.4, -1.1), new B3.Vector3(1.1, 2.1, 1.1)));
      const f = this.fc = buildFace(look); this.face = mk('face', f, K.faceMat(s, look, M['face' + look.sex]), this.head, old[1]); this.faceBase = f.P.slice(); this.faceNow = f.P.slice();
      this.hair = mk('hair', hg, M.hair, this.head, old[2]);
      this.meshes = [this.body, this.face, this.hair]; old.forEach((m, i) => { if (m && m !== this.meshes[i]) { if (K.onMeshSwap) K.onMeshSwap(m, this.meshes[i]); m.dispose(); } }); if (this.opt.outline) this.outline(true);
      this.root.scaling.setAll(look.height); this.exprNow = null; this.hipH = this.rest[0][1];
    }
    outline(on) { for (const m of [this.body, this.hair, this.face]) { m.renderOutline = on && m !== this.face; m.outlineWidth = m === this.hair ? .0032 : .0042; m.outlineColor = new B3.Color3(.09, .06, .09); } }
    // play a base-layer clip. o: speed, loop, fade, from (sec), hold, force
    play(n, o = {}) {
      const top = this.layers[this.layers.length - 1]; if (top && top.n === n && !o.force) { if (o.speed !== undefined) top.sp = o.speed; return top; }
      const c = clip(n), L = { n, c, t: o.from || 0, sp: o.speed ?? 1, loop: o.loop !== false, w: 0, fade: o.fade ?? .16, end: o.to || c.dur, done: false }; this.layers.push(L); if (this.layers.length > 4) this.layers.shift(); if (this.layers.length === 1) L.w = 1; return L;
    }
    playUpper(n, o = {}) { if (!n) { if (this.upper) this.upper.out = true; return; } const c = clip(n); this.upper = { n, c, t: o.from || 0, sp: o.speed ?? 1, loop: !!o.loop, w: this.upper ? this.upper.w : 0, fade: o.fade ?? .1, end: o.to || c.dur, out: false }; return this.upper; }
    _add(L, wt, msk) {
      const { c } = L, Q = this.q; let f = clamp(L.t / c.dur) * (c.fr - 1); const a = Math.floor(f), b = Math.min(c.fr - 1, a + 1); f -= a; const s = 1 / 32767, S = BODY * 4, q = c.q;
      for (let i = 0; i < BODY; i++) { if (msk && !msk[i]) continue; const A = a * S + i * 4, D = b * S + i * 4; for (let e = 0; e < 1; e++) nl(Q, i * 4, (q[A] + (q[D] - q[A]) * f) * s, (q[A + 1] + (q[D + 1] - q[A + 1]) * f) * s, (q[A + 2] + (q[D + 2] - q[A + 2]) * f) * s, (q[A + 3] + (q[D + 3] - q[A + 3]) * f) * s, wt); }
      for (let i = 0; i < 30; i++) nl(Q, (BODY + i) * 4, c.f[i * 4] * s, c.f[i * 4 + 1] * s, c.f[i * 4 + 2] * s, c.f[i * 4 + 3] * s, wt);
      if (!msk) for (let e = 0; e < 3; e++) this.hipOff[e] += (c.h[a * 3 + e] + (c.h[b * 3 + e] - c.h[a * 3 + e]) * f) / 1e4 * wt;
    }
    rot(i, ax, ay, az, ang) { // post-multiply local rotation about parent-space axis
      const s = Math.sin(ang / 2), w = Math.cos(ang / 2), x = ax * s, y = ay * s, z = az * s, Q = this.q, k = i * 4, a = Q[k], b = Q[k + 1], c = Q[k + 2], d = Q[k + 3];
      Q[k] = w * a + x * d + y * c - z * b; Q[k + 1] = w * b - x * c + y * d + z * a; Q[k + 2] = w * c + x * b - y * a + z * d; Q[k + 3] = w * d - x * a - y * b - z * c;
    }
    update(dt) {
      this.t += dt; const Ls = this.layers; for (const L of Ls) { L.t += dt * L.sp; if (L.t < 0) L.t += L.end; if (L.t >= L.end) { if (L.loop) L.t %= L.end; else { L.t = L.end; L.done = true; } } }
      if (!this.visible) return; this.q.fill(0); this.hipOff[0] = this.hipOff[1] = this.hipOff[2] = 0; let rem = 1;
      for (let i = Ls.length - 1; i >= 0; i--) { const L = Ls[i]; if (i === Ls.length - 1) L.w = Math.min(1, L.w + dt / Math.max(.001, L.fade)); const w = i === 0 ? rem : rem * (L.w * L.w * (3 - 2 * L.w)); if (w > .001) this._add(L, w, null); rem -= w; if (rem < .002 || i > 0 && i === Ls.length - 1 && L.w >= 1) { Ls.splice(0, i); break; } }
      const u = this.upper; if (u) {
        u.t += dt * u.sp; if (u.t >= u.end) { if (u.loop) u.t %= u.end; else { u.t = u.end; u.out = true; } } u.w = clamp(u.w + (u.out ? -1 : 1) * dt / u.fade); if (u.w <= 0 && u.out) this.upper = null; else {
          const Q = this.q; for (let i = 0; i < NB; i++) if (i >= BODY || UP[i]) for (let e = 0; e < 4; e++) Q[i * 4 + e] *= 1 - u.w; this._add(u, u.w, UP); }
      }
      const Q = this.q; for (let i = 0; i < NB; i++) { const k = i * 4, l = 1 / (Math.hypot(Q[k], Q[k + 1], Q[k + 2], Q[k + 3]) || 1); Q[k] *= l; Q[k + 1] *= l; Q[k + 2] *= l; Q[k + 3] *= l; }
      if (this.lookYaw || this.lookPitch) { this.rot(4, 0, 1, 0, this.lookYaw * .4); this.rot(5, 0, 1, 0, this.lookYaw * .6); this.rot(5, 1, 0, 0, this.lookPitch); }
      if (this.pose) this.pose(this);
      this.sealK = damp(this.sealK, this.seal ? 1 : 0, 16, dt); if (this.opt.lod && !this.near) this.fk(); else this.motion(dt); if (this.sealK > .01) { this.handSeal(); this.fk(); } this.skin(); this.faceUpdate(dt);
    }
    fk() {
      const { q, wq, wp, par, rest, look } = this;
      for (let i = 0; i < NB; i++) {
        const k = i * 4, p = par[i], a = q[k], b = q[k + 1], c = q[k + 2], d = q[k + 3];
        if (p < 0) { wq[0] = a; wq[1] = b; wq[2] = c; wq[3] = d; wp[0] = rest[0][0] + this.hipOff[0] * this.hipH; wp[1] = rest[0][1] + this.hipOff[1] * this.hipH; wp[2] = rest[0][2] + this.hipOff[2] * this.hipH; if (this.lean || this.leanF) { const e = this.lean / 2, g = this.leanF / 2; const sz = Math.sin(-e), cz = Math.cos(e), sx = Math.sin(g), cx = Math.cos(g); const X = sx * cz, Y = -sx * sz, Z = cx * sz, Wq = cx * cz; const r = [Wq * a + X * d + Y * c - Z * b, Wq * b - X * c + Y * d + Z * a, Wq * c + X * b - Y * a + Z * d, Wq * d - X * a - Y * b - Z * c]; wq[0] = r[0]; wq[1] = r[1]; wq[2] = r[2]; wq[3] = r[3]; } continue; }
        const e = p * 4, x = wq[e], y = wq[e + 1], z = wq[e + 2], w = wq[e + 3];
        wq[k] = w * a + x * d + y * c - z * b; wq[k + 1] = w * b - x * c + y * d + z * a; wq[k + 2] = w * c + x * b - y * a + z * d; wq[k + 3] = w * d - x * a - y * b - z * c;
        let ox = rest[i][0] - rest[p][0], oy = rest[i][1] - rest[p][1], oz = rest[i][2] - rest[p][2];
        const tx = 2 * (y * oz - z * oy), ty = 2 * (z * ox - x * oz), tz = 2 * (x * oy - y * ox); wp[i * 3] = wp[p * 3] + ox + w * tx + y * tz - z * ty; wp[i * 3 + 1] = wp[p * 3 + 1] + oy + w * ty + z * tx - x * tz; wp[i * 3 + 2] = wp[p * 3 + 2] + oz + w * tz + x * ty - y * tx;
      }
    }
    skin() {
      const { wq, wp, rest, skM } = this;
      for (let i = 0; i < NB; i++) {
        const k = i * 4, x = wq[k], y = wq[k + 1], z = wq[k + 2], w = wq[k + 3], m = i * 16, r = rest[i];
        const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y + w * z), c = 2 * (x * z - w * y), d = 2 * (x * y - w * z), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z + w * x), g = 2 * (x * z + w * y), h = 2 * (y * z - w * x), l = 1 - 2 * (x * x + y * y);
        skM[m] = a; skM[m + 1] = b; skM[m + 2] = c; skM[m + 4] = d; skM[m + 5] = e; skM[m + 6] = f; skM[m + 8] = g; skM[m + 9] = h; skM[m + 10] = l;
        skM[m + 12] = wp[i * 3] - (r[0] * a + r[1] * d + r[2] * g); skM[m + 13] = wp[i * 3 + 1] - (r[0] * b + r[1] * e + r[2] * h); skM[m + 14] = wp[i * 3 + 2] - (r[0] * c + r[1] * f + r[2] * l);
      }
      this.skel._markAsDirty(); const h = this.head, s = 1 + this.look.head * .08; h.position.set(wp[15], wp[16], wp[17]); h.rotationQuaternion.set(wq[20], wq[21], wq[22], wq[23]); h.scaling.setAll(s);
    }
    // two-bone reach of both hands to a point before the chest, with finger shapes for five seals
    handSeal() {
      const k = this.sealK, sh = this.seal || this._ls || 1; this._ls = sh; const c = this.wp, up = [c[9], c[10], c[11]], H = this.wq.slice(0, 4), S = [[0, 0], [.03, .02], [-.04, .01], [.0, .05], [.05, -.01]][(sh - 1) % 5];
      const f = qrot(this.wq, 3, 0, .02 + S[0], .2 + S[1]); const T = [up[0] + f[0], up[1] + f[1], up[2] + f[2]];
      for (const s of [0, 1]) {
        const a = s ? 11 : 7, b = a + 1, h = a + 2, sg = s ? 1 : -1; const off = qrot(this.wq, 3, sg * .022, sg * [0, .02, 0, -.015, .03][(sh - 1) % 5], 0); const t = [T[0] + off[0], T[1] + off[1], T[2] + off[2]];
        const A = [c[a * 3], c[a * 3 + 1], c[a * 3 + 2]], l1 = dist3(A, [c[b * 3], c[b * 3 + 1], c[b * 3 + 2]]), l2 = dist3([c[b * 3], c[b * 3 + 1], c[b * 3 + 2]], [c[h * 3], c[h * 3 + 1], c[h * 3 + 2]]) * 1.25; let D = [t[0] - A[0], t[1] - A[1], t[2] - A[2]], L = Math.min(Math.hypot(...D), l1 + l2 - .01); D = D.map(v => v / Math.hypot(...D));
        const pole = qrot(this.wq, 3, sg * .8, -.7, -.1); const dp = D[0] * pole[0] + D[1] * pole[1] + D[2] * pole[2]; let pp = pole.map((v, i) => v - D[i] * dp); const pl = Math.hypot(...pp); pp = pp.map(v => v / pl);
        const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca), E = A.map((v, i) => v + D[i] * l1 * ca + pp[i] * l1 * sa);
        const r0 = [sg, 0, 0], d1 = nrm(E.map((v, i) => v - A[i])), d2 = nrm(t.map((v, i) => v - E[i])); const w1 = arc(r0, d1), w2 = qm(arc(r0, d2), axq([1, 0, 0], sg * 0)); const upv = nrm(qrot(this.wq, 3, -sg * .12, 1, .15)); let w3 = arc(r0, upv); const palm = qv(w3, [0, -1, 0]), want = nrm(qrot(this.wq, 3, -sg, 0, 0)); w3 = qm(arcAbout(palm, want, upv), w3);
        setW(this, a, w1, k, a - 1); setW(this, b, w2, k, a, w1); setW(this, h, w3, k, b, w2);
        const fb = 22 + s * 15; const curl = [[0, 0, 0, 0], [0, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0], [0, 1, 0, 1]][(sh - 1) % 5];
        for (let g = 1; g < 5; g++) for (let e = 0; e < 3; e++) { const i = fb + g * 3 + e, q = axq([0, 0, 1], sg * -(curl[g - 1] ? 1.35 : .06)); for (let z = 0; z < 4; z++) this.q[i * 4 + z] = lerp(this.q[i * 4 + z], q[z], k); norm4(this.q, i * 4); }
      }
    }
    faceUpdate(dt) {
      if (this.opt.lod && !this.expr) return; this.blinkT -= dt; let bl = 0; if (this.blinkT < .16) { bl = 1 - Math.abs(this.blinkT - .08) / .08; if (this.blinkT <= 0) this.blinkT = 2 + Math.random() * 4; } bl = clamp(bl);
      this.exprW = damp(this.exprW, this.expr ? 1 : 0, 12, dt); if (this.expr) this._ex = this.expr; const mo = this.talk > 0 ? (this.talk -= dt, Math.abs(Math.sin(this.t * 11)) * .7) : 0;
      const key = (bl * 6 | 0) + '|' + (this._ex || '') + (this.exprW * 8 | 0) + '|' + (mo * 6 | 0); if (key === this.exprNow) return; this.exprNow = key;
      const P = this.faceNow, S = this.faceBase, m = this.fc.p.m, e = this._ex && this._ex !== 'none' ? m[this._ex] : null, ew = this.exprW / 2e5, bw = bl * (this._ex === 'joy' ? 1 - this.exprW : 1) / 2e5, aw = mo / 2e5;
      for (let i = 0; i < P.length; i++) P[i] = S[i] + (e ? e[i] * ew : 0) + m.blink[i] * bw + m.a[i] * aw; this.face.updateVerticesData('position', P);
    }
    bonePos(i, out = new B3.Vector3()) { const R = this.root, q = R.rotationQuaternion; if (q) { const s = R.scaling.x, x = this.wp[i * 3] * s, y = this.wp[i * 3 + 1] * s, z = this.wp[i * 3 + 2] * s, tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); out.set(R.position.x + x + q.w * tx + q.y * tz - q.z * ty, R.position.y + y + q.w * ty + q.z * tx - q.x * tz, R.position.z + z + q.w * tz + q.x * ty - q.y * tx); return out; } const w = this.root.getWorldMatrix(); B3.Vector3.TransformCoordinatesFromFloatsToRef(this.wp[i * 3], this.wp[i * 3 + 1], this.wp[i * 3 + 2], w, out); return out; }
    show(v) { if (this.visible !== v) { this.visible = v; this.root.setEnabled(v); } }
    dispose() { this.meshes.forEach(m => m.dispose()); this.skel.dispose(); this.head.dispose(); this.root.dispose(); }
  }
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const qm = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]];
  const axq = (a, t) => { const s = Math.sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(t / 2)]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const arc = (a, b) => { const c = cross(a, b), d = dot(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return l < 1e-5 ? [0, 1, 0, 0] : q.map(x => x / l); };
  const qv = (q, v) => { const t = cross(q, v).map(x => 2 * x), u = cross(q, t); return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]]; };
  const arcAbout = (a, b, n) => axq(n, Math.atan2(dot(cross(a, b), n), dot(a, b)));
  const qrot = (W, i, x, y, z) => qv([W[i * 4], W[i * 4 + 1], W[i * 4 + 2], W[i * 4 + 3]], [x, y, z]);
  function norm4(q, i) { const l = Math.hypot(q[i], q[i + 1], q[i + 2], q[i + 3]) || 1; q[i] /= l; q[i + 1] /= l; q[i + 2] /= l; q[i + 3] /= l; }
  function setW(ch, i, w, k, p, pw) { const P = pw || [ch.wq[p * 4], ch.wq[p * 4 + 1], ch.wq[p * 4 + 2], ch.wq[p * 4 + 3]], l = qm([-P[0], -P[1], -P[2], P[3]], w), Q = ch.q, o = i * 4, s = Q[o] * l[0] + Q[o + 1] * l[1] + Q[o + 2] * l[2] + Q[o + 3] * l[3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) Q[o + e] = lerp(Q[o + e], l[e] * s, k); norm4(Q, o); }
  K.Char = Char;
})();
