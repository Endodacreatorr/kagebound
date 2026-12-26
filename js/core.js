// KAGEBOUND core: namespace, maths helpers, asset loading and the shared toon material.
'use strict';
const K = globalThis.K = { version: '0.5.2', dir: 'assets/' };
const B3 = globalThis.BABYLON;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const hyp = Math.hypot;
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function rng(seed) { let s = seed >>> 0; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.state = () => s; f.set = v => { s = v; }; return f; }
const _h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(_h(i, j), _h(i + 1, j), u), lerp(_h(i, j + 1), _h(i + 1, j + 1), u), v); }
const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

K.assets = {};
K.load = async function (onProgress) {
  const list = ['char_M', 'char_F', 'hair', 'anims', 'wear_M', 'wear_F', 'beasts']; let done = 0; const total = list.length * 2;
  const get = async (f, bin) => {
    const r = await fetch(K.dir + f); if (!r.ok) throw new Error('Could not load ' + f + ' (' + r.status + ')');
    const d = bin ? await r.arrayBuffer() : await r.json(); onProgress && onProgress(++done / total); return d;
  };
  await Promise.all(list.map(async n => { const [j, t] = await Promise.all([get(n + '.json'), get(n + '.data.json')]); const q = atob(t.z || t.b), u = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i); K.assets[n] = { j, b: t.z ? await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : u.buffer }; }));
  await K.loadFaces();
};

// ---- toon look: every material shares these uniforms -------------------------------------------
K.light = { sun: [1, .96, .88], shade: [.55, .58, .74], rim: [1, .9, .75], time: 0, wind: 1, glow: 0 };
class ToonPlugin extends B3.MaterialPluginBase {
  constructor(mat, opt) {
    super(mat, 'KToon', 200, { KTOON: false }); this.opt = Object.assign({ soft: .06, bias: 0, rim: .25, wind: 0, glow: 0, flash: 0 }, opt); this._enable(true);
  }
  prepareDefines(d) { d.KTOON = true; }
  getClassName() { return 'ToonPlugin'; }
  getUniforms() {
    return { ubo: [{ name: 'kSun', size: 4, type: 'vec4' }, { name: 'kShade', size: 4, type: 'vec4' }, { name: 'kRim', size: 4, type: 'vec4' }, { name: 'kMisc', size: 4, type: 'vec4' }],
      vertex: 'uniform vec4 kMisc;', fragment: 'uniform vec4 kSun,kShade,kRim,kMisc;' };
  }
  bindForSubMesh(u) {
    const L = K.light, o = this.opt;
    u.updateFloat4('kSun', L.sun[0], L.sun[1], L.sun[2], o.soft); const w = o.warm || 0; u.updateFloat4('kShade', lerp(L.shade[0], L.sun[0] * .86, w), lerp(L.shade[1], L.sun[1] * .72, w), lerp(L.shade[2], L.sun[2] * .74, w), o.bias);
    u.updateFloat4('kRim', L.rim[0], L.rim[1], L.rim[2], o.rim); u.updateFloat4('kMisc', L.time, o.wind * L.wind, o.glow * L.glow, o.flash);
  }
  getCustomCode(t) {
    if (t === 'vertex') return { CUSTOM_VERTEX_UPDATE_WORLDPOS: 'if(kMisc.y>0.){float kw=sin(kMisc.x*1.7+worldPos.x*.35+worldPos.z*.27)+.5*sin(kMisc.x*3.1+worldPos.x*.9);worldPos.x+=kw*kMisc.y*uvUpdatedK;worldPos.z+=kw*.6*kMisc.y*uvUpdatedK;}'.replace(/uvUpdatedK/g, '(position.y*.02+.03)') };
    return { CUSTOM_FRAGMENT_UPDATE_ALPHA: `
      #ifdef ALPHATEST
      if(baseColor.a<alphaCutOff) discard; alpha=1.;
      #endif
      `, CUSTOM_FRAGMENT_BEFORE_FOG: `
      float kl=smoothstep(.02+kShade.w,.02+kShade.w+kSun.w,diffuseBase.r);
      vec3 kc=baseColor.rgb*vDiffuseColor.rgb*mix(kShade.rgb,kSun.rgb,kl);
      #ifdef NORMAL
      float kr=pow(1.-clamp(abs(dot(normalize(vNormalW),viewDirectionW)),0.,1.),3.)*kRim.w; kc+=kRim.rgb*kr*(.35+.65*kl)*(.4+baseColor.rgb);
      #endif
      kc+=baseColor.rgb*vec3(1.,.72,.38)*kMisc.z+vEmissiveColor.rgb*baseColor.rgb; kc=mix(kc,vec3(1.),kMisc.w);
      color.rgb=kc;` };
  }
}
K.toon = function (name, scene, o = {}) {
  const m = new B3.StandardMaterial(name, scene); m.specularColor = B3.Color3.Black(); m.maxSimultaneousLights = 1;
  if (o.tex) { m.diffuseTexture = o.tex; if (o.cut) { o.tex.hasAlpha = true; m.transparencyMode = 1; m.alphaCutOff = o.cut; } }
  if (o.emissive) m.emissiveColor = new B3.Color3(...o.emissive);
  m.backFaceCulling = !!o.cull; m.twoSidedLighting = !o.cull; m.plugin = new ToonPlugin(m, o); return m;
};
K.tex = function (file, scene) { const t = new B3.Texture(K.dir + file, scene, false, false); t.wrapU = t.wrapV = 0; t.anisotropicFilteringLevel = 4; return t; };
// Growable geometry buffer used for all built scenery and character bodies.
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  tri(a, b, c) { this.i.push(a, b, c); }
  v(x, y, z, nx, ny, nz, u, v, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(c[0], c[1], c[2], 1); return this.p.length / 3 - 1; }
  quad(a, b, c, d, uv, col, col2) { // corners in order, flat normal
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const [x, y, w, h] = uv, k = this.count; col2 = col2 || col;
    this.v(...a, nx, ny, nz, x, y + h, col); this.v(...b, nx, ny, nz, x + w, y + h, col); this.v(...c, nx, ny, nz, x + w, y, col2); this.v(...d, nx, ny, nz, x, y, col2);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  mesh(name, scene, mat) {
    const m = new B3.Mesh(name, scene), d = new B3.VertexData(); d.positions = this.p; d.normals = this.n; d.uvs = this.u; d.colors = this.c; d.indices = this.i; d.applyToMesh(m); m.hasVertexAlpha = false; m.material = mat; return m;
  }
}
K.Geo = Geo;
