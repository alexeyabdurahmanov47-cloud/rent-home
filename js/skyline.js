// 3D-диаграмма «город цен»
import { clamp, project, reduced } from './kit.js';
import { env } from './models.js';
const T = window.THREE, BOX = new T.BoxGeometry(1, 1, 1), pm = (c, r, m) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
function box(g, w, h, d, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(BOX, m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
export function skyline(st) { // st.rows: [{label, v}]
  return stage => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 200); const L = new T.DirectionalLight('#ffe9bd', 2.2); L.position.set(9, 14, 10); scene.add(L); env(stage.gl(), 'sky').then(e => { scene.environment = e; stage.dirty = true; }); const BASE = pm('#1c1a14', .35, .6), SLAB = pm('#0c0b08', .5, .7); const N = st.rows.length, one = !!st.one, per = one ? N : Math.ceil(N / 2), max = Math.max(1, ...st.rows.map(r => r.v)); box(scene, per * 2.3 + 1, .3, one ? 3 : 6.4, pm('#b98a12', .3, 1), 0, -.3); box(scene, per * 2.3 + .7, .04, 1, BASE, 0, 0);
    const bars = st.rows.map((r, i) => { const row = i < per ? 0 : 1, x = ((i % per) - (per - 1) / 2) * 2.3, z = one ? 0 : row ? 2 : -2, h = Math.max(.12, r.v / max * 6), g = new T.Group(), m = pm('#ffc21a', .24, .85); const b = box(g, 1.06, h, 1.06, m); for (let y = .3; y < h - .1; y += .3) box(g, 1.085, .035, 1.085, SLAB, 0, y); g.position.set(x, 0, z); scene.add(g); b.userData.i = i; return { g, b, m, h, top: new T.Vector3(x, h + .25, z) }; });
    const ray = new T.Raycaster(); let asp = 1, born = null; st.pick = (nx, ny) => { ray.setFromCamera(new T.Vector2(nx, ny), camera); const h = ray.intersectObjects(bars.map(b => b.b))[0]; return h ? h.object.userData.i : -1; };
    return { scene, camera, tone: 1.7, fit(a) { asp = a; }, tick(t, dt, stage) { born ??= t; const D = Math.max(one ? 24 : 26, (per * 2.3 + (one ? 2.4 : 3)) / asp / .43); camera.position.set(Math.sin(st.az) * Math.cos(st.el) * D, 2.3 + Math.sin(st.el) * D, Math.cos(st.az) * Math.cos(st.el) * D); camera.lookAt(0, one ? 3.4 : 2.3, 0);
      bars.forEach((b, i) => { const k = reduced ? 1 : clamp((t - born - i * .07) / .8), e = 1 - Math.pow(1 - k, 3); b.g.scale.y = Math.max(.001, e); b.m.color.set(st.hot === i ? '#ffffff' : '#ffc21a'); }); st.proj = (w, h) => bars.map(b => { const p = project(b.top.clone().setY(b.top.y * b.g.scale.y), camera, w, h); return [p[0], p[1]]; }); } };
  };
}
