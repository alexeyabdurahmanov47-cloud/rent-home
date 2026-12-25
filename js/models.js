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
export function material(name, lm, range, kind) {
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
export async function furnish(P) { // деревья, мебель, машины
  const g = new T.Group();
  const ps = [...new Set(P.map(p => p[0]))]; await Promise.all(ps.map(async n => { const s = await file('p_' + n), leaf = /tree|shrub/.test(n); s.traverse(m => { if (!m.isMesh || m.userData.set) return; m.userData.set = 1; const q = m.material, N = q.name; q.aoMap = null; if (leaf) m.material = N.startsWith('leaf') ? leafMat() : barkMat(); else if (/^Paint/.test(N)) { q.color.set(/1/.test(N) ? '#c9ccd0' : '#26272b'); q.map = null; q.metalness = .55; q.roughness = .28; } else if (/Mystere/.test(N)) { q.map = null; q.color.set('#d9a21c'); } }); for (const [, p, r, k] of P.filter(q => q[0] === n)) { const c = s.clone(true); c.position.set(...p); c.rotation.y = r; c.scale.multiplyScalar(k); g.add(c); } }));
  return g;
}
export async function build(name, wall) {
  const i = INFO[name], g = new T.Group(), lmp = files.get('lm:' + name) || tl.loadAsync(`models/${name}_lm.jpg`).then(t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.channel = 1; t.anisotropy = 4; return t; }); files.set('lm:' + name, lmp);
  const [src, lm] = await Promise.all([file(name), lmp]), o = src.clone(true); g.sides = {};
  o.traverse(m => { if (!m.isMesh) return; const nm = m.material.name.replace(/[._]\d+$|_x$/, ''), side = nm.split('@')[1]; m.name = nm; m.material = material(nm === 'WALL' ? wall || i.walls[0] : nm, lm, i.LM); if (side) (g.sides[side] ??= []).push(m); if (nm === 'WALL') (g.walls ??= []).push(m); });
  g.setWall = w => g.walls?.forEach(m => { m.material = material(w, lm, i.LM); }); g.add(o); g.info = i;
  if (i.V?.length) { const vt = tex('view', true, 1); for (const [k, x, y, z, w, h] of i.V) { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: vt, color: '#ffffff' })), u = q.geometry.attributes.uv; for (let n = 0; n < 4; n++) u.setXY(n, .25 + u.getX(n) * .5, 1 - (.08 + u.getY(n) * .84)); q.position.set(x, y, z); q.rotation.y = { N: 0, S: Math.PI, E: -Math.PI / 2, W: Math.PI / 2 }[k]; (g.sides[k] ??= []).push(q); g.add(q); } }
  g.add(await furnish(i.P));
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
// Стройка при прокрутке: st.p от 0 до 1 — кран ставит этажи и крышу, затем камера залетает в квартиру
const Z = [0, 2.8, 5.75, 8.7, 11.65], TOP = [2.8, 5.75, 8.7, 11.65, 12.4], CR = [13.3, -8.6], MZ = -3, PICK = -29, HIGH = 25.6, SL = 4.95;
async function site() {
  const I = INFO.site, lmap = n => tl.loadAsync(`models/${n}_lm.jpg`).then(t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.channel = 1; t.anisotropy = 4; return t; });
  const [ga, gb, gg, gc, La, L1, L0] = await Promise.all([file('site'), file('site_n'), file('siteg'), file('crane'), lmap('site'), lmap('siteg'), lmap('siteg0')]), root = new T.Group(), fl = Array.from({ length: 5 }, () => new T.Group()), crane = {}, mix = { value: 0 };
  const each = (src, f) => src.clone(true).traverse(m => { if (m.isMesh) f(m, m.material.name.replace(/[._]\d+$/, '')); }), put = (g, m) => { m.updateWorldMatrix(true, false); const c = m.clone(false); c.geometry = m.geometry; m.matrixWorld.decompose(c.position, c.quaternion, c.scale); g.add(c); return c; };
  each(ga, (m, n) => { const [b, f] = n.split('@F'); put(fl[+f[0]], m).material = material(b, La, I.LM); });
  each(gb, (m, n) => { const [b, f] = n.split('@F'); put(fl[+f[0]], m).material = material(b, null, 1, 'site'); });
  each(gg, (m, n) => { const q = material(n, L1, I.LM1).clone(); q.onBeforeCompile = s => { s.uniforms.uL0 = { value: L0 }; s.uniforms.uMix = mix; s.uniforms.uK = { value: I.LM0 / I.LM1 }; s.fragmentShader = 'uniform sampler2D uL0;uniform float uMix;uniform float uK;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '').replace('vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );', 'vec4 lightMapTexel = mix( texture2D( uL0, vLightMapUv ) * uK, texture2D( lightMap, vLightMapUv ), uMix );')); }; q.customProgramCacheKey = () => 'site'; put(root, m).material = q; });
  for (const k of 'MJTKS') crane[k] = new T.Group(); each(gc, (m, n) => { const [b, k] = n.split('@'); put(crane[k[0]], m).material = material(b, null, 1, 'crane'); });
  const base = new T.Group(), rope = [-.16, .16].map(z => { const c = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 6), new T.MeshStandardMaterial({ color: '#3a3b3d', roughness: .5, metalness: .8 })); c.userData.z = z; return c; }); base.position.set(CR[0], 0, CR[1]); base.add(crane.M, crane.J); crane.J.add(crane.T); root.add(base, ...fl, crane.K, crane.S, ...rope);
  const props = await furnish(I.P); root.add(props);
  // q — сколько деталей уже поставлено (0…5), дробная часть — путь следующей
  root.at = (q, t) => {
    const k = Math.min(4, Math.floor(q)), u = q >= 5 ? 1 : q - k, go = smooth(0, .44, u), down = smooth(.42, .74, u), back = smooth(.77, 1, u); let z = lerp(PICK, MZ, go), land = TOP[k] + SL, hook = lerp(HIGH, land, down);
    if (u > .75) { const last = k === 4; z = lerp(MZ, last ? MZ - 9 : PICK, smooth(.86, 1, u)); hook = lerp(land, HIGH, smooth(.76, .9, u)); }
    const sway = u < .75 ? Math.sin(t * 1.3) * .012 * (1 - down) : 0, dy = hook - SL - TOP[k]; fl.forEach((f, i) => { f.visible = i <= k; if (i < k || u >= .74) { if (i <= k) { f.position.set(0, 0, 0); f.rotation.z = 0; } } else if (i === k) { f.position.set(0, dy, z - MZ); f.rotation.z = sway; } });
    const dx = -CR[0], dz = z - CR[1], r = Math.hypot(dx, dz); crane.J.rotation.y = Math.atan2(-dz, dx); crane.T.position.x = r; crane.K.position.set(0, hook, z); crane.S.position.copy(crane.K.position); crane.S.rotation.z = sway; rope.forEach(c => { const H = 28.2 - hook - .5; c.scale.y = H; c.position.set(0, hook + .5 + H / 2, z + c.userData.z); }); mix.value = clamp((k + (u > .7 ? 1 : 0) * smooth(.7, .8, u)) / 4);
  };
  return root;
}
export function walk(st) {
  return stage => {
    const out = new T.Scene(), inn = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .05, 600), v = { scene: out, camera, tone: 1.05, fit(a) { v.a = a; } }, S = .85; let A, B; const off = onLoadTick(() => { stage.dirty = true; }); v.dispose = off;
    out.fog = new T.Fog(0, 74, 100); out.fog.color.setRGB(13 / 255, 12 / 255, 8 / 255);
    Promise.all([site(), env(stage.gl(), 'sky')]).then(([g, e]) => { A = g; out.environment = e; out.add(g); stage.onready?.(); stage.dirty = true; }).catch(() => stage.onfail?.()); Promise.all([build('int1'), env(stage.gl(), 'room')]).then(([g, e]) => { B = g; inn.environment = e; inn.add(g); }).catch(() => 0);
    const C2 = [[3.2, 1.7, .4, -2.6, 1.0, -1.2, 62], [.2, 1.55, 1.5, -3.2, .9, -1.2, 62], [-.7, 1.5, -.3, -3.6, .8, -1.3, 56]], SW = .925;
    v.tick = t => {
      const p = st.p, q = clamp(p / S) * 5, inside = p > SW && B, W = stage.c.clientWidth, H = stage.c.clientHeight, por = v.a < 1; st.step = Math.min(3, Math.floor(q)); let c, sh = 0;
      if (inside) { const k = clamp((p - SW) / (1 - SW)) * 2, i = Math.min(1, Math.floor(k)); c = C2[i].map((a, j) => lerp(a, C2[i + 1][j], smooth(0, 1, k - i))); }
      else { const o = smooth(0, S, p), az = lerp(-.62, .3, o) + Math.sin(t * .2) * .015, R = por ? 106 : 66, D = [Math.sin(az) * R, lerp(17, 13, o), Math.cos(az) * R - 3, 1.5, lerp(13.2, 14, o), -3, 38], f = smooth(S, SW, p), E = [1.9, 7.4, 6.2, 2.3, 7.1, -3, 34]; c = D.map((a, j) => lerp(a, E[j], f)); sh = 1 - f; out.fog.near = R + 10; out.fog.far = R + 40; }
      camera.position.set(c[0], c[1], c[2]); camera.fov = c[6] * (inside && por ? 1.25 : 1); camera.lookAt(c[3], c[4], c[5]); camera.setViewOffset(W, H, por ? 0 : -W * .17 * sh, por ? H * .2 * sh : 0, W, H);
      A?.at(q, t); v.scene = inside ? inn : out; v.tone = inside ? 1.8 : 1.1; st.fade = 1 - clamp(Math.abs(p - SW) / .02);
    };
    return v;
  };
}
