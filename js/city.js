// Главный экран: настоящий центр Ташкента в 3D (контуры домов, улицы, парки — OpenStreetMap).
import { loadTash, toLocal } from './geo.js';
import { isNight, reduced, clamp, lerp, smooth, onFrame } from './kit.js';
const T = window.THREE, FX = 950, FZ = 1000; // центр сцены, метры
export class City {
  constructor(canvas, { progress, pins = [], onPins, scroll }) {
    this.c = canvas; this.scroll = scroll; this.pinData = pins; this.onPins = onPins; this.p = 0; this.night = isNight();
    try { this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { this.failed = true; return; }
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); this.r.setClearColor(0, 0);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(38, 1, 8, 9000); this.u = { uRise: { value: reduced ? 9999 : 0 }, uNight: { value: this.night ? 1 : 0 }, uTime: { value: 0 } };
    this.small = Math.min(innerWidth, innerHeight) < 600; this.visible = true;
    this.io = new IntersectionObserver(e => this.visible = e[0].isIntersecting); this.io.observe(canvas);
    loadTash(progress).then(t => { this.build(t); this.t0 = null; this.ready = true; }).catch(() => { this.failed = true; });
    this.off = onFrame((t, dt) => this.tick(t, dt));
  }
  pal() { return { fog: '#241d06', ground: '#15130c', road: '#8d7618', minor: '#3d3716', green: '#17301f', water: '#3a55d6', walls: ['#3a3830', '#2f2e2a', '#3b2566', '#45402c', '#1d4a35'], roof: ['#4a473c', '#3a382f', '#6a3fd0'], tree: '#1f8a55' }; }
  build(t) {
    const P = this.pal(), S = this.scene, RAD = this.small ? 1500 : 2300, u = this.u; S.fog = new T.Fog(P.fog, 1500, 5200);
    S.add(new T.HemisphereLight('#ffffff', this.night ? '#5a4a14' : '#5a4a14', 2.1)); const sun = new T.DirectionalLight('#fff0c0', 1.9); sun.position.set(900, 1100, 500); S.add(sun);
    const flat = (polys, y, color) => { const pos = [], idx = []; for (const p of polys) { if (p.length < 6) continue; const n = pos.length / 3, c = []; for (let i = 0; i < p.length; i += 2) { c.push(new T.Vector2(p[i], p[i + 1])); pos.push(p[i], y, p[i + 1]); } const cw = T.ShapeUtils.area(c) < 0; for (const f of T.ShapeUtils.triangulateShape(c, [])) idx.push(n + f[0], n + f[cw ? 1 : 2], n + f[cw ? 2 : 1]); } return this.mesh(pos, idx, color); };
    const near = (x, z, r = RAD) => (x - FX) ** 2 + (z - FZ) ** 2 < r * r;
    const gr = new T.Mesh(new T.CircleGeometry(7000, 48), new T.MeshBasicMaterial({ color: P.ground })); gr.rotation.x = -Math.PI / 2; gr.position.set(FX, -1, FZ); S.add(gr);
    S.add(flat(t.g.filter(p => near(p[0], p[1], 4200)), .5, P.green), flat(t.w.filter(p => near(p[0], p[1], 4200)), 1.4, P.water));
    const rib = (list, y, color, k = 1) => { const pos = [], idx = []; for (const { w, p } of list) for (let i = 0; i + 3 < p.length; i += 2) { let dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1]; const L = Math.hypot(dx, dz); if (L < .5) continue; dx /= L; dz /= L; const h = w * k / 2, n = pos.length / 3, x1 = p[i] - dx * h * .5, z1 = p[i + 1] - dz * h * .5, x2 = p[i + 2] + dx * h * .5, z2 = p[i + 3] + dz * h * .5; pos.push(x1 - dz * h, y, z1 + dx * h, x1 + dz * h, y, z1 - dx * h, x2 - dz * h, y, z2 + dx * h, x2 + dz * h, y, z2 - dx * h); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); } return this.mesh(pos, idx, color); };
    S.add(rib(t.ww, 1.2, P.water, 1.1), rib(t.r.filter(r => r.t === 2 && near(r.p[0], r.p[1])), 2, P.minor), rib(t.r.filter(r => r.t < 2), 2.6, P.road, 1.5));
    // дома
    const pos = [], nor = [], uv = [], col = [], sd = [], idx = [], C = new T.Color(), walls = P.walls.map(c => new T.Color(c)), roofs = P.roof.map(c => new T.Color(c)), sel = this.pinData.map(l => ({ l, xz: toLocal(l.lat, l.lon), d: 1e9 }));
    const list = t.b.filter(b => near(b.p[0], b.p[1])); list.forEach((b, i) => { let x = 0, z = 0, n = b.p.length / 2; for (let j = 0; j < b.p.length; j += 2) { x += b.p[j]; z += b.p[j + 1]; } b.c = [x / n, z / n]; if (b.h > 7) for (const s of sel) { const d = Math.hypot(b.c[0] - s.xz[0], b.c[1] - s.xz[1]); if (d < s.d) { s.d = d; s.b = b; } } });
    const chosen = new Map(sel.filter(s => s.b && s.d < 400).map(s => [s.b, s])), acc = new T.Color('#ffd21f'), acc2 = new T.Color('#ffe46b');
    list.forEach((b, i) => {
      const p = b.p, n = p.length / 2; if (n < 3) return; const c = []; for (let j = 0; j < p.length; j += 2) c.push(new T.Vector2(p[j], p[j + 1])); const pin = chosen.has(b), h = b.h * 1.25 + 1, seed = Math.hypot(b.c[0] - FX, b.c[1] - FZ), cw = T.ShapeUtils.area(c) < 0;
      C.copy(pin ? acc : walls[(i * 7) % 11 % 5]); for (let j = 0; j < n; j++) { const a = c[j], e = c[(j + 1) % n], L = a.distanceTo(e); if (L < .4) continue; let nx = (e.y - a.y) / L, nz = -(e.x - a.x) / L; if (cw) { nx = -nx; nz = -nz; } const k = pos.length / 3; pos.push(a.x, 0, a.y, e.x, 0, e.y, e.x, h, e.y, a.x, h, a.y); for (let q = 0; q < 4; q++) { nor.push(nx, 0, nz); sd.push(seed); const ao = q < 2 ? .72 : 1; col.push(C.r * ao, C.g * ao, C.b * ao); } uv.push(0, 0, L, 0, L, h, 0, h); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
      const k = pos.length / 3; C.copy(pin ? acc2 : roofs[b.h < 9 ? (i % 3 ? 2 : 0) : i % 2]); for (const v of c) { pos.push(v.x, h, v.y); nor.push(0, 1, 0); uv.push(-1, -1); sd.push(seed); col.push(C.r, C.g, C.b); } for (const f of T.ShapeUtils.triangulateShape(c, [])) idx.push(k + f[0], k + f[cw ? 1 : 2], k + f[cw ? 2 : 1]); b.c3 = h;
    });
    const g = new T.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); at('position', pos, 3); at('normal', nor, 3); at('uv', uv, 2); at('color', col, 3); at('seed', sd, 1); g.setIndex(idx.length > 65535 * 1 ? new T.BufferAttribute(new Uint32Array(idx), 1) : idx);
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); s.vertexShader = 'attribute float seed;uniform float uRise;varying vec2 vW;varying float vS;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vW=uv;vS=seed;float rk=clamp((uRise-seed)/420.,0.,1.);transformed.y*=rk*rk*(3.-2.*rk)*(1.+.18*sin(rk*3.1416));');
      s.fragmentShader = 'uniform float uNight;uniform float uTime;varying vec2 vW;varying float vS;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float wn=0.,wl=0.;if(vW.y>0.){vec2 q=vec2(vW.x/3.6,vW.y/3.9),f=fract(q);vec2 a=fwidth(q);float fd=1.-smoothstep(.25,.75,max(a.x,a.y));wn=smoothstep(.24-a.x,.24+a.x,f.x)*(1.-smoothstep(.76-a.x,.76+a.x,f.x))*smoothstep(.3-a.y,.3+a.y,f.y)*(1.-smoothstep(.78-a.y,.78+a.y,f.y))*fd;wl=step(.52,h2(floor(q)+floor(vS)));}
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.68,.76),vec3(.02,.03,.08),uNight),wn*.72);`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=uNight*wn*wl*vec3(1.,.72,.12)*1.1;');
    }; const bm = new T.Mesh(g, m); bm.frustumCulled = false; S.add(bm);
    // деревья
    const tr = []; const step = this.small ? 6 : 2; for (let i = 0; i < t.tr.length; i += step) if (near(t.tr[i], t.tr[i + 1], RAD * .8)) tr.push(t.tr[i], t.tr[i + 1]);
    const tm = new T.InstancedMesh(new T.IcosahedronGeometry(5.2, 0), new T.MeshLambertMaterial({ color: P.tree, flatShading: true }), tr.length / 2), o = new T.Object3D(); for (let i = 0; i < tr.length; i += 2) { const s = .7 + ((i * 13) % 7) / 10; o.position.set(tr[i], 6.5 * s, tr[i + 1]); o.scale.set(s, s * 1.25, s); o.rotation.y = i; o.updateMatrix(); tm.setMatrixAt(i / 2, o.matrix); } S.add(tm); this.trees = tm;
    // телебашня
    const tv = t.lm.find(l => l.h > 300); if (tv) { const k = new T.Group(), M = new T.MeshLambertMaterial({ color: '#fff6d6' }), A = new T.MeshLambertMaterial({ color: '#7c3aed' }), c = (a, b, h, y, mm = M) => { const q = new T.Mesh(new T.CylinderGeometry(a, b, h, 12), mm); q.position.y = y + h / 2; k.add(q); }; c(9, 13, 220, 0); c(20, 14, 12, 98); c(23, 17, 14, 200); c(5, 8, 80, 220); c(1.6, 3.4, 90, 300, A); for (let i = 0; i < 3; i++) { const q = new T.Mesh(new T.CylinderGeometry(4, 6, 118, 8), M); const a = i * 2.094; q.position.set(Math.cos(a) * 27, 50, Math.sin(a) * 27); q.rotation.set(-Math.sin(a) * .42, 0, Math.cos(a) * .42); k.add(q); } k.position.set(tv.x, 0, tv.y); k.scale.setScalar(1.5); S.add(k); }
    // машины едут по настоящим улицам
    const es = t.e.filter(e => e.len > 180 && near(e.p[0], e.p[1], RAD * .9)); const N = Math.min(this.small ? 60 : 190, es.length); this.cars = Array.from({ length: N }, (_, i) => { const e = es[(i * 37) % es.length]; return { e, d: (i * 53) % e.len, v: 9 + (i % 5) * 2, s: i % 2 ? 1 : -1 }; });
    this.cm = new T.InstancedMesh(new T.BoxGeometry(11, 5, 5.4), new T.MeshBasicMaterial(), N); const cc = ['#ffe46b', '#a47bff', '#fff6d6']; this.cars.forEach((_, i) => this.cm.setColorAt(i, new T.Color(cc[i % cc.length]))); this.cm.frustumCulled = false; S.add(this.cm);
    // метки объявлений с орбитами
    this.pins = [...chosen.values()].map(s => { const k = new T.Group(), y = s.b.c3 + 42, A = new T.MeshBasicMaterial({ color: '#ffd21f' }), Y = new T.MeshBasicMaterial({ color: '#2ee08a' }); const ball = new T.Mesh(new T.OctahedronGeometry(13, 0), A), ring = new T.Mesh(new T.TorusGeometry(27, 1.7, 6, 40), Y), stem = new T.Mesh(new T.CylinderGeometry(1, 1, 30, 5), A), sat = new T.Mesh(new T.SphereGeometry(4.4, 10, 8), Y); stem.position.y = -26; ring.rotation.x = 1.25; k.add(ball, ring, stem, sat); k.position.set(s.b.c[0], y, s.b.c[1]); S.add(k); return { l: s.l, k, ball, sat, at: k.position.clone().add(new T.Vector3(0, 30, 0)) }; });
  }
  mesh(pos, idx, color) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(idx), 1)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide })); m.frustumCulled = false; return m; }
  tick(t, dt) {
    if (!this.ready || !this.visible || !this.c.isConnected) return; const sp = this.scroll(); if (sp < 0) { this.t0 = null; this.p = 0; return; } const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return;
    if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; }
    this.t0 ??= t; const age = t - this.t0; this.u.uRise.value = reduced ? 9999 : 60 + age * 900 * (1 + age * .5); this.u.uTime.value = t; if (this.trees) this.trees.scale.y = reduced ? 1 : smooth(.6, 2.4, age) + .001;
    this.p = reduced ? sp : lerp(this.p, sp, 1 - Math.exp(-dt * 5)); const p = this.p, sway = reduced ? 0 : t;
    // [азимут, радиус, высота, цель x, z, y, сдвиг кадра]
    const K = [[.1, 260, 3000, 1000, 900, 0, 0], [.35, 1500, 560, 1050, 880, 60, .02], [1.15, 520, 120, 1487, 1330, 40, .02], [-0.35, 1700, 1750, 1500, 900, 0, .16]], q = clamp(p) * 3, i = Math.min(2, Math.floor(q)), k = smooth(0, 1, q - i), A = K[i], B = K[i + 1], v = A.map((a, j) => lerp(a, B[j], k)), pt = w < h ? 1.25 : 1;
    const az = v[0] + sway * .022 + (this.mx || 0) * .05; this.cam.position.set(v[3] + Math.sin(az) * v[1] * pt, v[2] * pt, v[4] + Math.cos(az) * v[1] * pt); this.cam.lookAt(v[3], v[5], v[4]); this.cam.setViewOffset(w, h, w > 900 ? -w * v[6] * .55 : 0, -h * v[6] * (w > 900 ? .3 : 1), w, h);
    const O = this.o ??= new T.Object3D(); this.cars.forEach((c, n) => { c.d += c.v * dt * 1.6; if (c.d > c.e.len) c.d = 0; let d = c.s > 0 ? c.d : c.e.len - c.d; const P = c.e.p; let x = P[0], z = P[1], a = 0; for (let j = 0; j + 3 < P.length; j += 2) { const dx = P[j + 2] - P[j], dz = P[j + 3] - P[j + 1], L = Math.hypot(dx, dz); if (d <= L || j + 5 >= P.length) { const f = Math.min(1, d / L); a = -Math.atan2(dz, dx); x = P[j] + dx * f - dz / L * 3.5 * c.s; z = P[j + 1] + dz * f + dx / L * 3.5 * c.s; break; } d -= L; } O.position.set(x, 5.2, z); O.rotation.y = a; O.updateMatrix(); this.cm.setMatrixAt(n, O.matrix); }); this.cm.instanceMatrix.needsUpdate = true;
    const big = lerp(1, 1.6, smooth(.6, 1, p)) * (this.small ? 1.5 : 1); for (const n of this.pins) { n.ball.rotation.y = t * 1.2; const a = t * 1.7 + n.at.x; n.sat.position.set(Math.cos(a) * 27, Math.sin(a) * 27 * -.31 * 0 + Math.sin(a) * 8.5, Math.sin(a) * 25.6); n.k.scale.setScalar(big * (reduced ? 1 : smooth(1.4, 2.6, age) + .001)); }
    this.r.render(this.scene, this.cam);
    this.onPins?.(this.pins.map(n => { const s = n.at.clone().project(this.cam); return { l: n.l, x: (s.x + 1) / 2 * w, y: (1 - s.y) / 2 * h, z: s.z, d: this.cam.position.distanceTo(n.at) }; }), p, w, h);
  }
  setNight() { if (this.failed || !this.ready) return; this.night = isNight(); this.u.uNight.value = this.night ? 1 : 0; const old = this.scene; this.scene = new T.Scene(); loadTash().then(t => { this.build(t); old.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }); }
  dispose() { this.off?.(); this.io?.disconnect(); this.scene?.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.r?.dispose(); this.r?.forceContextLoss(); this.ready = false; }
}
