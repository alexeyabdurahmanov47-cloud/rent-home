// География: загрузка карт, проекции, расстояния, маршруты по улицам Ташкента.
import { CITIES } from './data.js';
export const geo = { world: null, names: {}, cities: null, tash: null };
const got = {};
export function load(name, onProgress) {
  return got[name] ??= (async () => {
    const r = await fetch(`data/${name}.json`); if (!r.ok) throw Error(name);
    const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress?.(n); }
    return JSON.parse(await new Blob(parts).text());
  })();
}
export async function loadWorld() {
  if (geo.world) return geo;
  const [w, n] = await Promise.all([load('world'), load('countries')]);
  const [sx, sy] = w.transform.scale, [tx, ty] = w.transform.translate;
  const arcs = w.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * sx + tx, y * sy + ty]; }); });
  const ring = ids => { const o = []; for (const i of ids) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; o.push(...(o.length ? a.slice(1) : a)); } return o; };
  geo.names = n;
  geo.world = w.objects.countries.geometries.filter(g => g.arcs).map(g => {
    const polys = (g.type === 'Polygon' ? [g.arcs] : g.arcs).map(p => p.map(ring)); let best = null, ba = 0; const bb = [180, 90, -180, -90];
    for (const p of polys) { const b = [180, 90, -180, -90]; for (const [x, y] of p[0]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } const a = (b[2] - b[0]) * (b[3] - b[1]); if (a > ba) { ba = a; best = b; } bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]); }
    return { cc: g.id, polys, bb, main: best, at: [(best[0] + best[2]) / 2, (best[1] + best[3]) / 2], area: ba };
  });
  return geo;
}
export const loadCities = async () => geo.cities ??= await load('cities');
export async function loadTash(cb) {
  if (geo.tash) return geo.tash;
  const t = await load('tashkent', cb); if (geo.tash) return geo.tash;
  const dec = (a, s) => { const o = new Float32Array(a.length - s); let x = 0, y = 0; for (let i = s; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o[i - s] = x; o[i - s + 1] = y; } return o; };
  t.b = t.b.map(b => ({ h: b[0], p: dec(b, 1) })); t.r = t.r.map(r => ({ t: r[0], w: r[1], n: t.names[r[2]], p: dec(r, 3) }));
  t.w = t.w.map(a => dec(a, 0)); t.g = t.g.map(a => dec(a, 0)); t.ww = t.ww.map(a => ({ w: a[0], p: dec(a, 1) }));
  t.e = t.e.map(e => ({ a: e[0], b: e[1], one: e[2], len: e[4], p: dec(e, 5) }));
  t.adj = Array.from({ length: t.nodes.length / 2 }, () => []);
  t.e.forEach((e, i) => { t.adj[e.a].push([e.b, i, 1]); t.adj[e.b].push([e.a, i, 0]); });   // пешком и на велосипеде едем в обе стороны
  return geo.tash = t;
}
// ——— проекции ———
export const merc = (lon, lat) => [(lon + 180) / 360, .5 - Math.log(Math.tan(Math.PI / 4 + Math.max(-84, Math.min(84, lat)) * Math.PI / 360)) / (2 * Math.PI)];
export const unmerc = (x, y) => [x * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI];
export const toLocal = (lat, lon, o = geo.tash.origin) => [(lon - o.lon) * o.mLon, -(lat - o.lat) * o.mLat];
export const fromLocal = (x, z, o = geo.tash.origin) => [o.lat - z / o.mLat, o.lon + x / o.mLon];
export const inTash = (lat, lon) => { if (!geo.tash) return false; const [x, z] = toLocal(lat, lon), b = geo.tash.bounds; return x > b[0] && x < b[1] && z > b[2] && z < b[3]; };
export function km(a, b) { const r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
export function countryAt(lat, lon) { if (!geo.world) return ''; for (const c of geo.world) { if (lon < c.bb[0] || lon > c.bb[2] || lat < c.bb[1] || lat > c.bb[3]) continue; for (const p of c.polys) if (inRing(lon, lat, p[0])) return c.cc; } return ''; }
export function nearestCity(p) { let best = null, d = 1e9; for (const [k, c] of Object.entries(CITIES)) { const q = km(p, { lat: c[4], lon: c[5] }); if (q < d) { d = q; best = k; } } return { key: best, km: d }; }

function streets(a, b) { // кратчайший путь по графу улиц
  const t = geo.tash, N = t.nodes, near = ([x, z]) => { let bi = 0, bd = 1e12; for (let i = 0; i < t.adj.length; i++) { if (!t.adj[i].length) continue; const d = (N[2 * i] - x) ** 2 + (N[2 * i + 1] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return [bi, Math.sqrt(bd)]; };
  const A = toLocal(a.lat, a.lon), B = toLocal(b.lat, b.lon), [s, sd] = near(A), [g, gd] = near(B), dist = new Float64Array(t.adj.length).fill(Infinity), prev = [], heap = [[0, s]]; dist[s] = 0;
  const push = v => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; const x = 2 * i + 1, y = x + 1; if (x < heap.length && heap[x][0] < heap[m][0]) m = x; if (y < heap.length && heap[y][0] < heap[m][0]) m = y; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) { const [d, u] = pop(); if (d > dist[u]) continue; if (u === g) break; for (const [v, ei, fw] of t.adj[u]) { const nd = d + t.e[ei].len; if (nd < dist[v]) { dist[v] = nd; prev[v] = [u, ei, fw]; push([nd, v]); } } }
  if (!isFinite(dist[g])) return null;
  const path = []; for (let v = g; v !== s;) { const [u, ei, fw] = prev[v], p = t.e[ei].p, seg = []; for (let i = 0; i < p.length; i += 2) seg.push([p[i], p[i + 1]]); if (fw) seg.reverse(); path.push(...seg); v = u; }
  path.reverse(); return { km: (dist[g] + sd + gd) / 1000, line: [A, ...path, B].map(([x, z]) => { const [la, lo] = fromLocal(x, z); return [lo, la]; }) };
}
// Маршрут: расстояние и время на каждом виде транспорта (минуты)
export function route(a, b) {
  const straight = km(a, b), ca = countryAt(a.lat, a.lon), cb = b.cc || countryAt(b.lat, b.lon), same = ca && ca === cb; let r = null;
  if (inTash(a.lat, a.lon) && inTash(b.lat, b.lon)) r = streets(a, b);
  const exact = !!r, road = r ? r.km : straight * (straight < 60 ? 1.32 : 1.24), modes = [];
  const add = (id, min, dist = road, note) => modes.push({ id, min: Math.max(1, min), km: dist, note });
  if (straight < 60) {
    add('walk', road / 4.8 * 60); if (road < 45) add('bike', road / 14 * 60);
    const T = CITIES.tashkent;
    if (geo.tash && km(a, { lat: T[4], lon: T[5] }) < 25 && km(b, { lat: T[4], lon: T[5] }) < 25 && straight > 1.2) {
      const st = p => geo.tash.metro.map(m => [km(p, { lat: m[3], lon: m[2] }), m]).sort((x, y) => x[0] - y[0])[0], s = st(a), e = st(b);
      if (s[1] !== e[1] && s[0] < 4 && e[0] < 4) { const ride = km({ lat: s[1][3], lon: s[1][2] }, { lat: e[1][3], lon: e[1][2] }) * 1.25; add('metro', (s[0] + e[0]) * 1.3 / 4.8 * 60 + ride / 36 * 60 + 6, ride + (s[0] + e[0]) * 1.3, [s[1][0], e[1][0]]); }
    }
    add('bus', road / 17 * 60 + 9); add('car', road / 27 * 60 + 3);
  } else {
    if (same) { add('car', road / 78 * 60); add('coach', road / 62 * 60 + 30); }
    if (straight > 250) add('plane', straight / 780 * 60 + 180, straight);
    if (!modes.length) add('car', road / 70 * 60 + 60);
  }
  const line = r ? r.line : arc(a, b); modes.sort((x, y) => x.min - y.min);
  return { straight, road, exact, same, modes, line, best: modes[0].id };
}
function arc(a, b) { const r = Math.PI / 180, v = p => [Math.cos(p.lat * r) * Math.cos(p.lon * r), Math.cos(p.lat * r) * Math.sin(p.lon * r), Math.sin(p.lat * r)], A = v(a), B = v(b), w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])); if (w < .002) return [[a.lon, a.lat], [b.lon, b.lat]]; const o = []; let pl = null; for (let i = 0; i <= 64; i++) { const k = i / 64, s = Math.sin((1 - k) * w) / Math.sin(w), e = Math.sin(k * w) / Math.sin(w), p = [0, 1, 2].map(j => A[j] * s + B[j] * e); let lo = Math.atan2(p[1], p[0]) / r; if (pl != null) { while (lo - pl > 180) lo -= 360; while (lo - pl < -180) lo += 360; } pl = lo; o.push([lo, Math.asin(p[2]) / r]); } return o; }

// ——— поиск места по названию: районы, города, метро, улицы Ташкента ———
const CY = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'k', ғ: 'g', ҳ: 'h' };
const norm = s => [...s.toLowerCase()].map(c => CY[c] ?? c).join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(metro|metrosi|ulisa|ul|kochasi|shoh|prospekt|tumani|raion|gorod|stansiya|bekati)\b/g, ' ').replace(/yo|o/g, 'a').replace(/[xq]/g, c => (c === 'x' ? 'h' : 'k')).replace(/y/g, 'i').replace(/ii/g, 'i').replace(/[^a-z0-9 ]/g, '').replace(/(.)\1/g, '$1').replace(/ +/g, ' ').trim();
let index = null;
function places() {
  if (index && index.t === !!geo.tash) return index; const o = []; const add = (ru, uz, lat, lon, kind, w) => o.push({ ru, uz, lat, lon, kind, w, k: [norm(ru), norm(uz)] });
  for (const c of Object.values(CITIES)) { add(c[1], c[3], c[4], c[5], 'city', 2); for (const d of c[7]) add(`${d[0]}, ${c[1]}`, `${d[1]}, ${c[3]}`, d[2], d[3], 'area', c[0] === 'UZ' ? 4 : 1); }
  if (geo.tash) { for (const m of geo.tash.metro) add(`Метро ${m[0]}`, `${m[0]} metrosi`, m[3], m[2], 'metro', 3); const seen = new Set(); for (const r of geo.tash.r) { if (!r.n || r.t > 2 || seen.has(r.n)) continue; seen.add(r.n); const i = Math.floor(r.p.length / 4) * 2, [la, lo] = fromLocal(r.p[i], r.p[i + 1]); add(r.n, r.n, la, lo, 'street', 1); } for (const l of geo.tash.lm) { const [la, lo] = fromLocal(l.x, l.y); add(l.n, l.n, la, lo, 'mark', 2); } }
  o.t = !!geo.tash; return index = o;
}
export function geocode(q, n = 6) { const k = norm(q); if (k.length < 2) return []; const ws = k.split(' ').filter(w => w.length > 1); return places().map(p => { let s = 0; for (const x of p.k) { const v = x === k ? 100 : x.startsWith(k) ? 60 : x.includes(k) ? 40 : ws.length && ws.every(w => x.includes(w)) ? 30 : k.length > 5 && ws.some(w => w.length > 4 && x.startsWith(w.slice(0, -1))) ? 14 : 0; s = Math.max(s, v); } return [s ? s + p.w : 0, p]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1].ru.length - b[1].ru.length).slice(0, n).map(x => x[1]); }
