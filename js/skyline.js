// 3D-диаграмма «город цен»
import { clamp, project, reduced } from './kit.js';
import { box, lights } from './models.js';
const T = window.THREE;
export function skyline(st) { // st.rows: [{label, v}]
  return () => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, .1, 200);  lights(scene, 11); const N = st.rows.length, per = Math.ceil(N / 2), max = Math.max(...st.rows.map(r => r.v)); box(scene, per * 2.3 + 1, .3, 6.4, '#ffd21f', 0, -.3); box(scene, per * 2.3 + .7, .04, 1, '#4a4635', 0, 0);
    const bars = st.rows.map((r, i) => { const row = i < per ? 0 : 1, x = ((i % per) - (per - 1) / 2) * 2.3, z = row ? 2 : -2, h = Math.max(.12, r.v / max * 6), g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#ffd21f', roughness: .6 }); const b = box(g, 1.06, h, 1.06, m); for (let y = .42; y < h - .15; y += .42) box(g, 1.09, .05, 1.09, '#14120a', 0, y); g.position.set(x, 0, z); scene.add(g); b.userData.i = i; return { g, b, m, h, top: new T.Vector3(x, h + .25, z) }; });
    const ray = new T.Raycaster(); let asp = 1, born = null; st.pick = (nx, ny) => { ray.setFromCamera(new T.Vector2(nx, ny), camera); const h = ray.intersectObjects(bars.map(b => b.b))[0]; return h ? h.object.userData.i : -1; };
    return { scene, camera, fit(a) { asp = a; }, tick(t, dt, stage) { born ??= t; const D = Math.max(26, (per * 2.3 + 3) / asp / .43); camera.position.set(Math.sin(st.az) * Math.cos(st.el) * D, 2.3 + Math.sin(st.el) * D, Math.cos(st.az) * Math.cos(st.el) * D); camera.lookAt(0, 2.3, 0);
      bars.forEach((b, i) => { const k = reduced ? 1 : clamp((t - born - i * .07) / .8), e = 1 - Math.pow(1 - k, 3); b.g.scale.y = Math.max(.001, e); b.m.color.set(st.hot === i ? '#ffffff' : '#ffd21f'); }); st.proj = (w, h) => bars.map(b => { const p = project(b.top.clone().setY(b.top.y * b.g.scale.y), camera, w, h); return [p[0], p[1]]; }); } };
  };
}
