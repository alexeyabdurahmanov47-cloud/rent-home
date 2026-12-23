// Процедурные 3D-модели: здания восьми типов снаружи и планировки внутри.
import { rng, HOME } from './data.js';
import { isNight, lerp, clamp, smooth } from './kit.js';
const T = window.THREE;
const WALLS = ['#fff6d6', '#ffd21f', '#c9b3ff', '#9be8bf', '#ffffff'], ROOFS = ['#6a25e0', '#14784a', '#1d1b14', '#6a25e0', '#ffc400'];
const ACC = '#7c3aed', GLASS = '#7a5cd0';
const mats = new Map();
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o); if (mats.has(k)) return mats.get(k);
  const m = new T.MeshStandardMaterial({ color: c, roughness: .82, metalness: 0, ...o }); m._shared = true; mats.set(k, m); return m;
}
const glass = lit => isNight() && lit ? mat('#ffd75e', { emissive: '#ffb800', emissiveIntensity: .75 }) : mat(isNight() ? '#2f2350' : GLASS, { roughness: .25, metalness: .25 });
const BOX = new T.BoxGeometry(1, 1, 1); BOX._k = 1;
export function box(g, w, h, d, m, x = 0, y = 0, z = 0, ry = 0) {
  const o = new T.Mesh(BOX, typeof m === 'string' ? mat(m) : m); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
export function cyl(g, r1, r2, h, m, x = 0, y = 0, z = 0, seg = 20) {
  const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), typeof m === 'string' ? mat(m) : m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function tree(g, x, z, s = 1, y = 0) { cyl(g, .09 * s, .12 * s, .8 * s, '#4b3a12', x, y, z, 6); const o = new T.Mesh(new T.IcosahedronGeometry(.62 * s, 1), mat('#27b36c', { flatShading: true })); o.position.set(x, y + 1.25 * s, z); o.castShadow = true; g.add(o); }
function car(g, x, z, c = ACC, ry = 0, y = 0) { const k = new T.Group(); box(k, 1.9, .42, .92, c, 0, .2); box(k, 1.05, .36, .82, glass(0), -.08, .6); box(k, 1.02, .05, .84, c, -.08, .95); for (const a of [-.6, .6]) for (const b of [-.44, .44]) { const w = cyl(k, .2, .2, .12, '#0a0906', a, .14, b, 12); w.rotation.x = Math.PI / 2; w.position.y = .2; } k.position.set(x, y, z); k.rotation.y = ry; g.add(k); return k; }
function prism(g, w, h, d, m, y, over = .3) { // двускатная крыша
  const s = new T.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(0, h); s.lineTo(w / 2 + over, 0); s.closePath();
  const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d + over * 2, bevelEnabled: false }), mat(m)); o.position.set(0, y, -d / 2 - over); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function windows(g, list) { // [w,h,d,x,y,z,lit]
  for (const lit of [0, 1]) { const l = list.filter(v => !!v[6] === !!lit); if (!l.length) continue;
    const m = new T.InstancedMesh(BOX, glass(lit), l.length), o = new T.Object3D(); l.forEach((v, i) => { o.scale.set(v[0], v[1], v[2]); o.position.set(v[3], v[4], v[5]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); g.add(m); }
}
function plate(g, s, c) { box(g, s, .5, s, c, 0, -.5); box(g, s + .3, .25, s + .3, '#ffd21f', 0, -.75); }

export function exterior(l) {
  const g = new T.Group(), r = rng(l.id + 'x'), n = isNight(), hue = l.hue ?? 0, wall = WALLS[hue % 5], roof = ROOFS[hue % 5];
  const grass = '#123c28', pave = '#4a4635'; let size = 9;
  const lit = () => r() < .55;
  if (l.type === 'apartment' || l.type === 'room') {
    const f = clamp(l.floors || 5, 3, 14), W = 5.4, D = 3.6, fh = .78, H = f * fh; plate(g, size, grass); box(g, W + 1.2, .06, D + 1.4, pave, 0, 0, .1);
    box(g, W, H, D, wall); box(g, W + .2, .22, D + .2, roof, 0, H); box(g, 1.2, .55, 1.1, wall, -1.2, H + .2, 0); box(g, .7, .3, .7, '#c9d6d4', 1.3, H + .2, .5);
    const win = [], mine = clamp((l.floor || 2) - 1, 1, f - 1), col = 1 + Math.floor(r() * 2);
    for (let y = 0; y < f; y++) for (let x = 0; x < 5; x++) {
      const X = -W / 2 + .62 + x * 1.04, Y = y * fh + .46; if (y === 0 && x === 2) continue;
      win.push([.56, .44, .06, X, Y, D / 2 + .02, lit()], [.56, .44, .06, X, Y, -D / 2 - .02, lit()]);
      if (y && x === col) { const b = y === mine ? ACC : '#ffffff'; box(g, .92, .3, .42, b, X, Y - .42, D / 2 + .2); }
      if (y && x === 4 - col && y % 2) box(g, .92, .3, .42, roof, X, Y - .42, D / 2 + .2);
    }
    for (let y = 0; y < f; y++) for (let z = 0; z < 3; z++) for (const s of [-1, 1]) win.push([.06, .44, .5, s * (W / 2 + .02), y * fh + .46, -1.1 + z * 1.1, lit()]);
    windows(g, win); box(g, .8, .66, .1, '#14120a', 0, 0, D / 2 + .05); box(g, 1.3, .1, .8, ACC, 0, .74, D / 2 + .4);
    tree(g, -3.6, 3.2, 1.2); tree(g, 3.7, 3.3, 1); tree(g, -3.8, -3.2, 1.4); tree(g, 3.8, -2.6, .9); car(g, 2.1, 3.6, hue % 2 ? '#ffc400' : '#ffffff', .12);
    box(g, 1.1, .16, .34, '#a87a1c', -1.7, .3, 3.1); g.userData.h = H;
  } else if (l.type === 'house') {
    plate(g, size, grass); const two = (l.floors || 1) > 1, H = two ? 3 : 1.75; box(g, 4.6, .16, 3.8, '#4a4635'); box(g, 4.3, H, 3.4, wall, 0, .12); prism(g, 4.3, 1.6, 3.4, roof, H + .1, .35); box(g, .5, 1.3, .5, '#a87a1c', 1.2, H + .6, -.6);
    const win = []; for (const y of two ? [1, 2.35] : [1]) for (const x of [-1.35, 1.35]) { win.push([.85, .72, .08, x, y, 1.74, 1], [.85, .72, .08, x, y, -1.74, lit()]); box(g, 1.05, .08, .2, '#fff', x, y - .47, 1.78); }
    for (const z of [-.8, .8]) for (const s of [-1, 1]) win.push([.08, .7, .7, s * 2.17, 1, z, lit()]); windows(g, win);
    box(g, .8, 1.25, .1, ACC, 0, .16, 1.74); box(g, 1.5, .1, 1.1, roof, 0, 1.55, 2.2); for (const x of [-.65, .65]) box(g, .1, 1.45, .1, '#fff', x, .1, 2.65); box(g, 1.2, .08, 2.2, pave, 0, 0, 3.3);
    for (let i = 0; i < 9; i++) for (const z of [4.2]) if (Math.abs(i - 4) > .9) box(g, .8, .5, .08, '#ffffff', -4 + i, 0, z); tree(g, -3.3, 1.6, 1.5); tree(g, 3.4, -2.6, 1.3); tree(g, -3.4, -2.8, 1); car(g, 3.3, 2.3, '#ffc400', Math.PI / 2); g.userData.h = H + 1.6;
  } else if (l.type === 'garage') {
    size = 7; plate(g, size, pave); box(g, 3.6, 2.1, .16, wall, 0, 0, -1.9); for (const s of [-1, 1]) box(g, .16, 2.1, 3.9, wall, s * 1.72, 0, 0); box(g, 3.9, .24, 4.3, roof, 0, 2.1); box(g, .5, 2.1, .16, wall, -1.5, 0, 1.9); box(g, .5, 2.1, .16, wall, 1.5, 0, 1.9);
    for (let i = 0; i < 3; i++) box(g, 2.5, .22, .08, i % 2 ? '#ffffff' : '#dfe9e6', 0, 1.4 + i * .23, 1.92); box(g, 2.5, .08, .12, ACC, 0, 1.33, 1.94); car(g, 0, .5, ACC, Math.PI / 2); box(g, .4, .8, .5, '#ffc400', -1.3, 0, -1.4); for (let i = 0; i < 3; i++) { const w = cyl(g, .34, .34, .2, '#0a0906', 2.4, i * .2, 1.1, 16); w.castShadow = true; } tree(g, -2.7, 2.5, .9); g.userData.h = 2.3;
  } else if (l.type === 'office') {
    plate(g, size, pave); const f = clamp(l.floors || 10, 6, 16), H = f * .72; box(g, 3.6, H, 3.6, mat('#4a22a8', { roughness: .18, metalness: .4 })); const win = [];
    for (let y = 0; y < f; y++) { box(g, 3.72, .09, 3.72, '#ffffff', 0, y * .72 + .62); for (let x = 0; x < 5; x++) if (n && r() < .5) { win.push([.6, .5, .05, -1.4 + x * .7, y * .72 + .35, 1.81, 1]); win.push([.05, .5, .6, 1.81, y * .72 + .35, -1.4 + x * .7, r() < .5]); } }
    if (n) windows(g, win); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { box(g, .06, H, .06, '#e9f4f3', -1.8 + i * .72, 0, s * 1.82); box(g, .06, H, .06, '#e9f4f3', s * 1.82, 0, -1.8 + i * .72); }
    box(g, 1.6, .9, 1.6, roof, 0, H); cyl(g, .04, .05, 1.8, ACC, .4, H + .9, 0, 6); box(g, 2, .12, 1.2, ACC, 0, 1, 2.3); box(g, 1.2, .95, .1, '#14120a', 0, 0, 1.86); tree(g, -3.4, 3.2, 1.1); tree(g, 3.4, 3.2, 1.1); tree(g, 3.5, -3.2, .9); g.userData.h = H + 1.5;
  } else if (l.type === 'shop') {
    size = 7.6; plate(g, size, pave); box(g, 4.8, 2.3, 3.2, wall); box(g, 5, .3, 3.4, roof, 0, 2.3); windows(g, [[1.6, 1.3, .08, -1.35, 1.05, 1.63, 1], [1.2, 1.3, .08, 1.6, 1.05, 1.63, 1]]); box(g, .85, 1.7, .1, '#14120a', .28, 0, 1.62);
    for (let i = 0; i < 10; i++) { const a = box(g, .48, .07, 1.1, i % 2 ? '#ffffff' : ACC, -2.16 + i * .48, 1.85, 2.05); a.rotation.x = .38; } box(g, 2.6, .6, .14, '#ffc400', 0, 2.65, 1.5); for (let i = 0; i < 4; i++) { box(g, .5, .36, .4, '#a87a1c', -2.4 + i * .56, 0, 2.6); const o = new T.Mesh(new T.IcosahedronGeometry(.2, 1), mat(['#ffc400', ACC, '#27b36c', '#fff6d6'][i])); o.position.set(-2.4 + i * .56, .42, 2.6); g.add(o); } tree(g, 3.1, 2.7, 1); g.userData.h = 3;
  } else if (l.type === 'warehouse') {
    size = 10; plate(g, size, pave); box(g, 6.2, 1.9, 4.6, wall); const s = new T.Mesh(new T.CylinderGeometry(2.42, 2.42, 6.4, 28, 1, false, 0, Math.PI), mat(roof)); s.rotation.set(0, 0, Math.PI / 2); s.scale.set(.42, 1, 1); s.position.y = 1.9; s.rotation.x = 0; s.castShadow = true; g.add(s);
    for (let i = 0; i < 3; i++) { box(g, 1.3, 1.3, .1, i === 1 ? ACC : '#dfe9e6', -1.9 + i * 1.9, .1, 2.32); for (let j = 0; j < 4; j++) box(g, 1.3, .03, .13, '#8fa5a8', -1.9 + i * 1.9, .35 + j * .28, 2.33); } box(g, 6.2, .2, .8, '#6b664f', 0, 0, 2.6);
    const t = new T.Group(); box(t, 1.9, 1.05, 1, '#ffffff', -.4, .3); box(t, .75, .8, .95, '#ffc400', 1, .25); box(t, .06, .3, .8, glass(0), 1.39, .62); for (const a of [-1, -.1, 1]) for (const b of [-.45, .45]) { const w = cyl(t, .22, .22, .12, '#0a0906', a, 0, b, 12); w.rotation.x = Math.PI / 2; w.position.y = .22; } t.position.set(1.3, 0, 4); g.add(t);
    for (let i = 0; i < 5; i++) box(g, .55, .5, .55, '#a87a1c', -3.6 + (i % 3) * .6, i > 2 ? .5 : 0, 3.7 + (i % 2) * .08); g.userData.h = 3;
  } else {
    size = 10; plate(g, size, grass); const f = clamp(l.floors || 4, 3, 6), H = f * .95; box(g, 7.6, .3, 5.6, pave); box(g, 6.6, H, 4, wall, 0, .3); box(g, 2.4, H + .7, 4.5, wall, 0, .3); box(g, 6.9, .25, 4.3, roof, 0, H + .3); box(g, 2.7, .3, 4.8, roof, 0, H + 1); const win = [];
    for (let y = 0; y < f; y++) for (let x = 0; x < 8; x++) { const X = -2.9 + x * .83; const mid = Math.abs(X) < 1.2; if (mid && y === 0) continue; for (const s of [-1, 1]) win.push([.42, .56, .06, X, .3 + y * .95 + .55, s * (mid ? 2.27 : 2.02), lit()]); } windows(g, win);
    for (let i = 0; i < 4; i++) cyl(g, .12, .14, 1.1, '#ffffff', -.95 + i * .63, .3, 2.75, 12); box(g, 2.4, .16, .9, '#ffffff', 0, 1.4, 2.7); box(g, .9, .85, .08, ACC, 0, .3, 2.28); for (const s of [-1, 1]) { tree(g, s * 4, 3.6, 1.2); tree(g, s * 4.1, -3.4, 1.4); } g.userData.h = H + 1.2;
  }
  g.userData.size = size; return g;
}

// ——— внутри ———
const F = {
  bed(g, x, z, ry, w = 1.7) { const k = new T.Group(); box(k, w, .3, 2.1, '#a87a1c'); box(k, w - .08, .22, 2, '#ffffff', 0, .3); box(k, w - .06, .12, 1.3, '#7c3aed', 0, .46, .36); box(k, w, .85, .12, '#a87a1c', 0, 0, -1.05); for (const s of w > 1.3 ? [-.4, .4] : [0]) box(k, .6, .14, .38, '#ffe3ae', s, .52, -.72); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  sofa(g, x, z, ry) { const k = new T.Group(); box(k, 2, .42, .85, ACC); box(k, 2, .55, .24, ACC, 0, .42, -.32); for (const s of [-1, 1]) box(k, .22, .65, .85, ACC, s, 0); box(k, .5, .36, .14, '#ffc400', -.5, .44, -.1); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  tv(g, x, z, ry) { const k = new T.Group(); box(k, 1.7, .35, .4, '#ffffff'); box(k, 1.4, .8, .07, '#14120a', 0, .5); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  desk(g, x, z, ry) { const k = new T.Group(); box(k, 1.3, .07, .65, '#d9a520', 0, .72); for (const a of [-.6, .6]) box(k, .07, .72, .6, '#ffffff', a); box(k, .62, .4, .05, '#14120a', 0, .85, -.14); box(k, .5, .08, .5, '#14784a', 0, .42, .65); box(k, .5, .55, .07, '#14784a', 0, .5, .9); cyl(k, .04, .04, .42, '#8fa5a8', 0, 0, .65, 6); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  wardrobe(g, x, z, ry) { const k = new T.Group(); box(k, 1.5, 1.7, .55, '#f3dcb4'); box(k, .03, 1.6, .02, '#8a6a42', 0, .05, .29); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  kitchen(g, x, z, ry, w = 2.6) { const k = new T.Group(); box(k, w, .8, .6, '#ffffff'); box(k, w + .04, .07, .64, '#14784a', 0, .8); box(k, .6, .02, .45, '#14120a', -w / 4, .87); box(k, .5, .03, .4, '#b8cccc', w / 5, .86); box(k, .7, 1.7, .62, '#dce8e6', w / 2 + .38, 0); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
  table(g, x, z) { cyl(g, .55, .55, .07, '#d9a520', x, .7, z, 24); cyl(g, .07, .2, .7, '#ffffff', x, 0, z, 10); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4; cyl(g, .2, .2, .42, '#ffc400', x + Math.cos(a) * .85, 0, z + Math.sin(a) * .85, 12); } },
  bath(g, x, z) { box(g, 1.6, .5, .75, '#ffffff', x, 0, z); box(g, 1.4, .04, .55, '#a98cff', x, .47, z); },
  wc(g, x, z) { cyl(g, .2, .15, .38, '#ffffff', x, 0, z, 14); box(g, .4, .72, .18, '#ffffff', x, 0, z - .28); },
  plant(g, x, z) { cyl(g, .2, .14, .34, '#14784a', x, 0, z, 10); const o = new T.Mesh(new T.IcosahedronGeometry(.36, 1), mat('#27b36c', { flatShading: true })); o.position.set(x, .68, z); o.castShadow = true; g.add(o); },
  rug(g, x, z, w, d, c) { box(g, w, .03, d, c, x, 0, z); }, shelf(g, x, z, ry) { const k = new T.Group(); for (let i = 0; i < 4; i++) { box(k, 1.9, .06, .6, '#8fa5a8', 0, .1 + i * .55); for (let j = 0; j < 3; j++) if ((i + j) % 3) box(k, .45, .36, .45, ['#a87a1c', '#ffc400', '#d9a520'][j], -.6 + j * .6, .16 + i * .55); } for (const a of [-.95, .95]) box(k, .06, 2.1, .6, '#14784a', a); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); },
};
export function interior(l) {
  const g = new T.Group(), n = isNight(), wh = 1.5, wc = '#fffaf0', wood = '#e9c257', tile = '#c9b3ff', wm = mat(wc);
  const wall = (x1, z1, x2, z2, door) => { const L = Math.hypot(x2 - x1, z2 - z1), h = Math.abs(x2 - x1) > .01; const seg = (a, b) => { if (b - a < .05) return; const m = (a + b) / 2 / L; box(g, h ? b - a : .14, wh, h ? .14 : b - a, wm, lerp(x1, x2, m), 0, lerp(z1, z2, m)); }; if (door == null) seg(-.07, L + .07); else { seg(-.07, door - .45); seg(door + .45, L + .07); } };
  let W, D;
  if (HOME.has(l.type)) {
    const beds = l.type === 'room' ? 1 : clamp(l.rooms, 1, 5), cw = 3.6, bd = 3.6, fd = 3; W = Math.max(cw * beds, l.type === 'room' ? 4.4 : 5.6); D = l.type === 'room' ? 3.8 : bd + fd; const c = W / (l.type === 'room' ? 1 : beds), x0 = -W / 2, z0 = -D / 2;
    box(g, W + .5, .3, D + .5, '#ffd21f', 0, -.32); box(g, W, .04, D, wood, 0, -.03);
    wall(x0, z0, -x0, z0); wall(x0, z0, x0, -z0);
    if (l.type === 'room') { wall(-x0, z0, -x0, -z0, 2.7); F.rug(g, .2, .4, 2, 1.4, '#ffd21f'); F.bed(g, x0 + .85, z0 + 1.3, 0, 1.1); F.desk(g, .5, z0 + .5, 0); F.wardrobe(g, -x0 - 1, z0 + .42, 0); F.plant(g, x0 + .4, -z0 - .5); }
    else {
      const zm = z0 + bd; for (let i = 0; i < beds; i++) { const cx = x0 + c * (i + .5); wall(x0 + c * i, zm, x0 + c * (i + 1), zm, c / 2); if (i) wall(x0 + c * i, z0, x0 + c * i, zm);
        if (i === 0 && beds > 1) { F.rug(g, cx, z0 + 1.7, 2.3, 1.7, '#ffd21f'); F.sofa(g, cx, z0 + 2.6, Math.PI); F.tv(g, cx, z0 + .4, 0); F.plant(g, x0 + .4, z0 + .5); }
        else { F.rug(g, cx, z0 + 1.6, 2.3, 1.6, ['#c9b3ff', '#ffe98f', '#ffd21f'][i % 3]); F.bed(g, cx - (beds === 1 ? 1.4 : .5), z0 + 1.3, 0, i % 2 || beds < 3 ? 1.7 : 1.1); if (i > 1 || beds === 1) F.desk(g, cx + (beds === 1 ? .9 : 1.05), z0 + .5, 0); else F.wardrobe(g, cx + 1.05, z0 + .42, 0); if (beds === 1) F.sofa(g, W / 2 - .7, z0 + 2.2, -Math.PI / 2); } }
      const bx = -x0 - 2.3; box(g, 2.3, .05, fd, tile, -x0 - 1.15, -.025, zm + fd / 2); wall(bx, zm, bx, -z0, 1.6); F.bath(g, -x0 - 1, zm + .55); F.wc(g, -x0 - .5, zm + 2); box(g, 3.4, .05, fd, tile, x0 + 1.7, -.025, zm + fd / 2); F.kitchen(g, x0 + .42, zm + 1.45, Math.PI / 2, 1.9); F.table(g, x0 + 2.2, zm + 1.7); if (W > 8) F.shelf(g, x0 + 5, zm + .5, 0); wall(-x0, z0, -x0, -z0);
    }
  } else {
    W = { garage: 4.6, shop: 7, office: 8.4, warehouse: 10, building: 10 }[l.type]; D = { garage: 6, shop: 5, office: 6, warehouse: 7, building: 7 }[l.type]; const x0 = -W / 2, z0 = -D / 2;
    box(g, W + .5, .3, D + .5, '#ffd21f', 0, -.32); box(g, W, .04, D, l.type === 'office' || l.type === 'building' ? wood : '#cfc9b4', 0, -.03); wall(x0, z0, -x0, z0); wall(x0, z0, x0, -z0); wall(-x0, z0, -x0, -z0, D * .6);
    if (l.type === 'garage') { const c = car(g, .1, .5, ACC, Math.PI / 2); c.scale.setScalar(1.7); F.shelf(g, -.9, z0 + .45, 0); for (let i = 0; i < 4; i++) cyl(g, .33, .33, .2, '#0a0906', 1.6, i * .2, z0 + .6, 16); }
    if (l.type === 'shop') { for (let i = 0; i < 3; i++) F.shelf(g, x0 + 1.5 + i * 2, z0 + .45, 0); box(g, 2.2, .95, .7, '#14784a', 1.4, 0, 1.2); box(g, .5, .35, .3, '#14120a', 1.2, .95, 1.2); F.shelf(g, -1.6, .6, 0); F.plant(g, x0 + .5, 2); }
    if (l.type === 'office') { for (let i = 0; i < 6; i++) F.desk(g, x0 + 1.2 + (i % 3) * 1.8, z0 + .8 + Math.floor(i / 3) * 2.1, 0); wall(x0 + 5.9, z0, x0 + 5.9, -z0, 4.6); F.table(g, -x0 - 1.2, z0 + 1.6); F.sofa(g, -x0 - 1.2, 1.9, Math.PI); F.plant(g, x0 + .5, -z0 - .5); }
    if (l.type === 'warehouse') { for (let i = 0; i < 8; i++) F.shelf(g, x0 + 1.4 + (i % 4) * 2.2, z0 + .6 + Math.floor(i / 4) * 2.4, 0); for (let i = 0; i < 7; i++) box(g, .7, .6, .7, i % 2 ? '#a87a1c' : '#d9a520', x0 + 1 + (i % 4) * .75, i > 3 ? .6 : 0, 2.4); }
    if (l.type === 'building') { wall(x0, 0, -x0, 0, W / 2); for (const x of [-1.7, 1.7]) wall(x, z0, x, 0, 2.6); for (const x of [-3.4, 0, 3.4]) { F.desk(g, x - .5, z0 + .8, 0); F.plant(g, x + 1, z0 + .5); } F.sofa(g, -3, 1.1, 0); F.table(g, 0, 2); F.kitchen(g, 3, .5, 0, 2.2); }
  }
  g.userData.size = Math.max(W, D) + 1; g.userData.h = 1.5; return g;
}

export function lights(scene, s = 10) {
  scene.add(new T.HemisphereLight('#ffffff', '#8a7a3a', 1.75));
  const d = new T.DirectionalLight('#fff3cf', 2.4); d.position.set(s * .8, s * 1.5, s * .9); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .03; const c = d.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = .1; c.far = s * 5; scene.add(d); return d;
}
// Сцена-диорама: st = {az, el, zoom}
export function diorama(l, st, inside = false) {
  return () => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, .1, 200), m = inside ? interior(l) : exterior(l); scene.add(m);
    const S = m.userData.size, H = m.userData.h; lights(scene, Math.max(S, H) * .95);
    let asp = 1; const born = performance.now();
    return { scene, camera, model: m, fit(a) { asp = a; }, tick(t, dt) {
      if (st.spin && !st.held) { st.vel = lerp(st.vel || 0, st.spin, .04); st.az += st.vel * dt * 60; }
      const k = st.intro ? 1 - Math.pow(1 - clamp((performance.now() - born) / 900), 3) : 1; m.scale.setScalar(.6 + .4 * k);
      const rad = Math.max(S * .74, (H + 2) * .6 + S * .16), dist = rad / Math.tan(13 * Math.PI / 180) * (asp < 1 ? 1 / asp : 1) * (st.zoom || 1), y = inside ? 0 : H * .44;
      camera.position.set(Math.sin(st.az) * Math.cos(st.el) * dist, y + Math.sin(st.el) * dist, Math.cos(st.az) * Math.cos(st.el) * dist); camera.lookAt(0, y, 0);
    } };
  };
}

// Дом, который собирается по этажам при прокрутке: st.p от 0 до 1
export function tower(st, floors = 4) {
  return () => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, .1, 200), n = isNight(); lights(scene, 13); const g = new T.Group(); scene.add(g);
    plate(g, 11, '#123c28'); box(g, 6.6, .1, 6, '#4a4635'); tree(g, -4.4, 3.6, 1.5); tree(g, -4.4, -3.6, 1.7); tree(g, 2.9, 4.5, 1.1); car(g, .2, 4.6, '#ffc400', .1);
    const col = ['#ffd21f', '#b79aff', '#fff6d6', '#7c3aed'], fl = [];
    for (let i = 0; i < floors; i++) { const f = new T.Group(); box(f, 5.4, .16, 4.4, '#ffffff'); box(f, 5.2, 1.9, .16, col[i], 0, .16, -2); for (const s of [-1, 1]) box(f, .16, 1.9, 4.1, col[i], s * 2.52, .16);
      if (i === 0) { box(f, 1, 1.5, .1, ACC, 0, .16, 1.95); for (const s of [-1, 1]) box(f, 1.7, 1.9, .16, col[i], s * 1.75, .16, 2); box(f, 1.2, .8, .1, '#ffffff', -1.6, .7, 2.06); box(f, .35, .45, .04, '#14784a', -1.9, .85, 2.12); for (let j = 0; j < 3; j++) box(f, .5, .07, .04, '#8fa5a8', -1.35, .88 + j * .17, 2.12); }
      if (i === 1) { const k = new T.Group(); F.desk(k, -1.2, -1.2, 0); F.sofa(k, 1.1, -1.1, 0); F.table(k, .8, .9); F.plant(k, -2, 1.2); k.position.y = .16; f.add(k); }
      if (i === 2) { const k = new T.Group(); F.shelf(k, -1.3, -1.5, 0); box(k, 1.2, .9, .8, '#14784a', .9, 0, -.6); for (let j = 0; j < 5; j++) cyl(k, .24, .24, .07, '#ffc400', .7 + (j % 2) * .06, .9 + j * .075, -.6, 18); F.plant(k, 2, 1.2); k.position.y = .16; f.add(k); }
      if (i === 3) { const k = new T.Group(); F.bed(k, -1.1, -.8, 0); F.wardrobe(k, 1.2, -1.6, 0); F.rug(k, .9, .6, 1.9, 1.5, '#7c3aed'); F.plant(k, 2, 1.3); k.position.y = .16; f.add(k); }
      if (i) for (let j = 0; j < 7; j++) box(f, .06, .5, .06, '#ffffff', -2.4 + j * .8, .16, 2.1); if (i) box(f, 5.2, .06, .08, i === 3 ? ACC : '#ffffff', 0, .64, 2.1);
      g.add(f); fl.push(f); }
    const roof = new T.Group(); prism(roof, 5.2, 1.5, 4.2, '#14784a', 0, .4); box(roof, .5, 1.2, .5, '#14784a', 1.4, .5, -.7); g.add(roof); fl.push(roof);
    const cr = new T.Group(); cyl(cr, .16, .2, 15, '#ffc400', 0, 0, 0, 4); for (let i = 0; i < 14; i++) box(cr, .5, .07, .5, '#ffc400', 0, i * 1.05 + .5); box(cr, 9, .22, .22, '#ffc400', -2.6, 14.6); box(cr, 1, .7, .7, '#8fa5a8', 1.8, 14); box(cr, .8, .8, .8, '#ffffff', 0, 13.6); cr.position.set(4.6, 0, -2.6); g.add(cr); const rope = box(cr, .05, 1, .05, '#4d6a70', -4.6, 0);
    let asp = 1; return { scene, camera, fit(a) { asp = a; }, tick(t) {
      const p = st.p * (floors + 1) * 1.02; let hook = 13; fl.forEach((f, i) => { const k = clamp(p - i * 1 + .35, 0, 1), y = i * 2.06 + .1, e = k < .75 ? smooth(0, .75, k) : 1; f.visible = k > .01; f.position.y = lerp(11.5, y, e); f.rotation.y = (1 - e) * .5; const b = k > .75 ? Math.sin((k - .75) * 4 * Math.PI) * .07 * (1 - k) * 4 : 0; f.scale.set(1 + b, 1 - b, 1 + b); if (k > 0 && k < 1) hook = f.position.y + 2; });
      st.floorY = i => fl[i].position.y + 1; cr.rotation.y = -.35 + Math.sin(t * .4) * .02; rope.scale.y = 14.6 - hook; rope.position.y = (14.6 + hook) / 2;
      const az = lerp(-.75, .62, st.p) + Math.sin(t * .3) * .03, y = lerp(3.6, 6, st.p), d = 38 * (asp < .9 ? .9 / asp : 1); camera.position.set(Math.sin(az) * d, y + 9, Math.cos(az) * d); camera.lookAt(.4, y, 0); st.cam = camera;
    } };
  };
}
