// Реалистичные 3D-модели: геометрия и запечённый в Blender свет (models/), фото-текстуры (tex/).
import { HOME } from './data.js';
import { lerp, clamp, smooth } from './kit.js';
import { INFO } from './info.js';
import { MT } from './materials.js';
const T = window.THREE;
// ——— какая модель у объявления ———
export function modelOf(l) {
  const f = l.floors || 1, ext = { apartment: f <= 6 ? 'apt5' : f <= 12 ? 'apt9' : 'apt16', room: f <= 6 ? 'apt5' : 'apt9', dorm: 'building', house: f > 1 ? 'house2' : 'house1' }[l.type] || l.type;
  const int = { apartment: l.rooms <= 1 ? 'int1' : l.rooms === 2 ? 'int2' : 'int3', house: 'int3', room: 'room', dorm: 'dorm', garage: 'igarage', office: 'ioffice', shop: 'ishop', warehouse: 'iwarehouse', building: 'ioffice' }[l.type], w = INFO[ext].walls;
  return { ext, int, wall: w[(l.hue || 0) % w.length], walls: w };
}
export const picOf = (l, inside) => { const m = modelOf(l); return inside ? `img/r/${m.int}.webp` : `img/r/${m.ext}_${m.wall}.webp`; };
export const insideFirst = l => l.type === 'room' || (l.type === 'dorm' && (l.hue || 0) % 3 !== 2) || (l.type === 'apartment' && (l.hue || 0) % 2 === 1);

// ——— материалы ———
const tl = new T.TextureLoader(), texs = new Map(), mats = new Map(), envs = new WeakMap();
function tex(n, srgb, sc) { const k = n + srgb + sc; if (texs.has(k)) return texs.get(k); const t = tl.load(`tex/${n}.webp`, () => bump()); t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; const s = Array.isArray(sc) ? sc : [sc, sc]; t.repeat.set(1 / s[0], 1 / s[1]); texs.set(k, t); return t; }
const waiting = new Set(); const bump = () => waiting.forEach(f => f());
export const onLoadTick = f => { waiting.add(f); return () => waiting.delete(f); };
function material(name, lm, range, kind) {
  const [base, side] = name.split('@'), key = base + '|' + (lm ? lm.uuid : kind); if (mats.has(key)) return mats.get(key);
  const d = MT[base] || [null, null, 1, .8, 0, '#cccccc'], m = new T.MeshStandardMaterial({ roughness: d[3], metalness: d[4], color: d[5] === 1 ? '#ffffff' : d[5] });
  if (d[0]) m.map = tex(d[0], true, d[2]); if (d[1]) { m.normalMap = tex(d[1] + '_n', false, d[2]); const k = base.startsWith('paint') ? .35 : 1; m.normalScale.set(k, k); }
  if (base === 'lamp') { m.emissive.set('#ffe9c4'); m.emissiveIntensity = 2.4; } if (base === 'pane') { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = .22; }
  if (lm) { m.lightMap = lm; m.lightMapIntensity = range * Math.PI; m.envMapIntensity = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '')); }; m.customProgramCacheKey = () => 'lm'; }
  mats.set(key, m); return m;
}
const leafMat = () => { if (mats.has('leaf')) return mats.get('leaf'); const m = new T.MeshStandardMaterial({ map: tex('leaf', true, 1), alphaTest: .42, side: T.DoubleSide, roughness: .9, envMapIntensity: 1.6, emissive: '#9a9466', emissiveMap: tex('leaf', true, 1), emissiveIntensity: .75 }); mats.set('leaf', m); return m; };
const barkMat = () => { if (mats.has('bark')) return mats.get('bark'); const m = new T.MeshStandardMaterial({ map: tex('bark', true, 1), roughness: 1 }); mats.set('bark', m); return m; };

// ——— загрузка ———
const gl = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder), files = new Map();
const file = n => { if (!files.has(n)) files.set(n, gl.loadAsync(`models/${n}.glb`).then(g => g.scene)); return files.get(n); };
export async function build(name, wall) {
  const i = INFO[name], g = new T.Group(), lmp = files.get('lm:' + name) || tl.loadAsync(`models/${name}_lm.jpg`).then(t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.channel = 1; t.anisotropy = 4; return t; }); files.set('lm:' + name, lmp);
  const [src, lm] = await Promise.all([file(name), lmp]), o = src.clone(true); g.sides = {};
  o.traverse(m => { if (!m.isMesh) return; const nm = m.material.name.replace(/[._]\d+$|_x$/, ''), side = nm.split('@')[1]; m.name = nm; m.material = material(nm === 'WALL' ? wall || i.walls[0] : nm, lm, i.LM); if (side) (g.sides[side] ??= []).push(m); if (nm === 'WALL') (g.walls ??= []).push(m); });
  g.setWall = w => g.walls?.forEach(m => { m.material = material(w, lm, i.LM); }); g.add(o); g.info = i;
  if (i.V?.length) { const vt = tex('view', true, 1); for (const [k, x, y, z, w, h] of i.V) { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: vt, color: '#ffffff' })), u = q.geometry.attributes.uv; for (let n = 0; n < 4; n++) u.setXY(n, .25 + u.getX(n) * .5, 1 - (.08 + u.getY(n) * .84)); q.position.set(x, y, z); q.rotation.y = { N: 0, S: Math.PI, E: -Math.PI / 2, W: Math.PI / 2 }[k]; (g.sides[k] ??= []).push(q); g.add(q); } }
  const ps = [...new Set(i.P.map(p => p[0]))]; await Promise.all(ps.map(async n => { const s = await file('p_' + n), leaf = /tree|shrub/.test(n); s.traverse(m => { if (!m.isMesh || m.userData.set) return; m.userData.set = 1; const q = m.material, N = q.name; q.aoMap = null; if (leaf) m.material = N.startsWith('leaf') ? leafMat() : barkMat(); else if (/^Paint/.test(N)) { q.color.set(/1/.test(N) ? '#c9ccd0' : '#26272b'); q.map = null; q.metalness = .55; q.roughness = .28; } else if (/Mystere/.test(N)) { q.map = null; q.color.set('#d9a21c'); } }); for (const [, p, r, k] of i.P.filter(q => q[0] === n)) { const c = s.clone(true); c.position.set(...p); c.rotation.y = r; c.scale.multiplyScalar(k); g.add(c); } }));
  return g;
}
export async function env(r, n = 'sky') { let e = envs.get(r); if (!e) envs.set(r, e = {}); return e[n] ??= fetch(`tex/${n}.json`).then(x => x.json()).then(j => { const b = atob(j.rgbe), N = j.w * j.h, a = new Float32Array(N * 4); for (let y = 0; y < j.h; y++) for (let x = 0; x < j.w; x++) { const i = (y * j.w + x) * 4, o = ((j.h - 1 - y) * j.w + x) * 4, k = 2 ** (b.charCodeAt(i + 3) - 128) / 256; for (let c = 0; c < 3; c++) a[o + c] = (b.charCodeAt(i + c) + .5) * k; a[o + 3] = 1; } const t = new T.DataTexture(a, j.w, j.h, T.RGBAFormat, T.FloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; t.mapping = T.EquirectangularReflectionMapping; const p = new T.PMREMGenerator(r), q = p.fromEquirectangular(t).texture; p.dispose(); return q; }); }
export function cull(g, cam) { // ближние к камере стены комнаты скрываем
  if (!g.sides) return; const c = cam.position; for (const [k, a, s] of [['N', 'z', -1], ['S', 'z', 1], ['E', 'x', 1], ['W', 'x', -1]]) { const v = c[a] * s < g.half?.[a] * .98; g.sides[k]?.forEach(m => { m.visible = v; }); }
}
// Сцена для просмотра модели: st = {az, el, zoom, spin}
export function diorama(l, st, inside = false) {
  return stage => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .2, 600), M = modelOf(l), name = inside ? M.int : M.ext, i = INFO[name]; let asp = 1, g = null, born = 0; const v = { scene, camera, tone: inside ? 1.75 : 1.05, fit(a) { asp = a; } };
    const off = onLoadTick(() => { stage.dirty = true; });
    Promise.all([build(name, M.wall), env(stage.gl(), inside ? 'room' : 'sky')]).then(([m, e]) => { if (stage.v !== v) return; g = v.model = m; scene.environment = e; if (inside) { const b = new T.Box3().setFromObject(m); m.half = { x: b.max.x * .9, z: b.max.z * .9 }; } scene.add(m); born = performance.now(); stage.dirty = true; stage.onready?.(); }).catch(() => stage.onfail?.());
    v.dispose = off; v.setWall = w => g?.setWall(w);
    v.tick = (t, dt) => {
      if (st.spin && !st.held) { st.vel = lerp(st.vel || 0, st.spin, .04); st.az += st.vel * dt * 60; }
      const H = i.H, R = Math.max(i.R * (inside ? .93 : 1.03), H * .58), y = inside ? .95 : H * .4, k = g ? 1 - Math.pow(1 - clamp((performance.now() - born) / 1100), 3) : 0, D = R / Math.tan(15 * Math.PI / 180) * (asp < 1.15 ? 1.15 / asp : 1) * (st.zoom || 1) * (1.12 - .12 * k);
      camera.position.set(Math.sin(st.az) * Math.cos(st.el) * D, y + Math.sin(st.el) * D, Math.cos(st.az) * Math.cos(st.el) * D); camera.lookAt(0, y, 0); if (g && inside) cull(g, camera);
    }; return v;
  };
}
// Прогулка при прокрутке: st.p от 0 до 1 — подлёт к дому, затем комната изнутри
export function walk(st) {
  return stage => {
    const out = new T.Scene(), inn = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .05, 600), v = { scene: out, camera, tone: .95, fit(a) { v.a = a; } }; let A, B; const l = { type: 'apartment', floors: 5, rooms: 1, hue: 0 }, M = modelOf(l), off = onLoadTick(() => { stage.dirty = true; }); v.dispose = off;
    Promise.all([build(M.ext, 'brick'), env(stage.gl(), 'sky')]).then(([g, e]) => { A = g; out.environment = e; out.add(g); stage.onready?.(); }).catch(() => 0); Promise.all([build(M.int), env(stage.gl(), 'room')]).then(([g, e]) => { B = g; inn.environment = e; inn.add(g); }).catch(() => 0);
    const C1 = [[-34, 24, 44, 0, 6, -2, 34], [-9, 6.5, 24, -1, 6, -4, 34], [1.9, 7.4, 6.2, 2.3, 7.1, -3, 34]], C2 = [[3.2, 1.7, .4, -2.6, 1.0, -1.2, 62], [.2, 1.55, 1.5, -3.2, .9, -1.2, 62], [-.7, 1.5, -.3, -3.6, .8, -1.3, 56]], S = .56;
    v.tick = t => { const p = st.p, inside = p > S && B, K = inside ? C2 : C1, q = clamp(inside ? (p - S) / (1 - S) : p / S) * 2, i = Math.min(1, Math.floor(q)), k = smooth(0, 1, q - i), c = K[i].map((a, j) => lerp(a, K[i + 1][j], k)), w = Math.sin(t * .4) * .012; camera.position.set(c[0] + w * 6, c[1], c[2]); camera.fov = c[6] * (v.a < 1 ? 1.25 : 1); camera.lookAt(c[3], c[4], c[5]); v.scene = inside ? inn : out; v.tone = inside ? 1.8 : 1.05; st.fade = 1 - clamp(Math.abs(p - S) / .035); };
    return v;
  };
}
