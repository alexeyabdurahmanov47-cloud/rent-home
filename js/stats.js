// Настоящий счётчик посетителей. Числа хранит бесплатный сервис Abacus (abacus.jasoncameron.dev), поэтому они общие для всех.
// Личных данных не отправляем: только «плюс один» к счётчику.
const API = 'https://abacus.jasoncameron.dev', SITE = 'alexeyabdurahmanov47-cloud.github.io', H = location.hostname;
export const SITE_URL = 'https://alexeyabdurahmanov47-cloud.github.io/rent-home/';
export const NS = H === SITE ? 'arbita-rent-home' : /^(localhost|127\.0\.0\.1)$/.test(H) ? 'arbita-dev' : null; // на других адресах счётчик выключен
const BEAT = 30e3, KEY = 'arbita.seen', bot = navigator.webdriver && H === SITE || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent) && H === SITE;
const mem = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return null; } }, keep = p => { try { localStorage.setItem(KEY, JSON.stringify({ ...mem(), ...p })); return true; } catch (e) { return false; } };
if (/[?&]me=off\b/.test(location.search)) keep({ off: 1 });
export const myGuest = () => mem()?.g || 0;
export const counted = () => !!NS && !bot && !!mem() && !mem().off;
export const setCounted = on => { keep({ off: on ? 0 : 1 }); if (on) start(); };
const START = '2026-12-25'; // день запуска счётчика
export const dayKey = (n = 0) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10); // день по Ташкенту
const hour = () => new Date(Date.now() + 5 * 36e5).getUTCHours();
const hit = k => fetch(`${API}/hit/${NS}/${k}`, { cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => j.value);
// Журнал заходов: у каждого браузера свой номер гостя, у каждого захода своя запись «кто и когда». Имён, адресов и точного места в ней нет.
const pack7 = b => { let v = 0n; for (let k = 0; k < 7; k++) v = v << 8n | BigInt(b[k] || 0); return v << 6n | 32n; }, u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255], nowS = () => Math.floor(Date.now() / 1000);
async function logVisit() {
  let g = mem().g; if (!g) { g = await hit('gid'); keep({ g }); }
  if (!mem().gs) { await create('g-' + g, pack7([...u32(nowS()), (matchMedia('(pointer:coarse)').matches ? 1 : 0) | (/Tashkent|Samarkand/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 2 : 0)])); keep({ gs: 1 }); }
  const v = await hit('visits'); await create('w-' + v, pack7([g >> 16 & 255, g >> 8 & 255, g & 255, ...u32(nowS())]));
}
export const linkGuest = async n => { const g = mem()?.g; if (g) await create('gr-' + g, n); }; // этот гость зарегистрировался под номером n
let on = false;
async function start() {
  if (!counted()) return; const m = mem(), d = dayKey();
  try {
    if (!m.p) { keep({ p: 1 }); try { await hit('people'); } catch (e) { keep({ p: 0 }); throw e; } hit(matchMedia('(pointer:coarse)').matches ? 'v-phone' : 'v-pc').catch(() => 0); hit(/Tashkent|Samarkand/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'c-uz' : 'c-other').catch(() => 0); }
    if (m.d !== d) { keep({ d }); try { await hit('d-' + d); } catch (e) { keep({ d: '' }); throw e; } }
    if (!sessionStorage.getItem('arbita.v')) { sessionStorage.setItem('arbita.v', '1'); await logVisit(); await hit('h-' + hour()); }
  } catch (e) { /* сервис недоступен: попробуем при следующем заходе */ }
  if (!on) { on = true; beat(); setInterval(beat, 1000); document.addEventListener('visibilitychange', beat); }
}
// Пока вкладка открыта перед глазами, раз в 30 секунд сообщаем «я здесь». Несколько вкладок считаются за одного человека.
function beat() { if (document.hidden || !counted()) return; const n = Date.now(), b = mem().b || 0; if (n - b < BEAT && n >= b) return; keep({ b: n }); hit('beat').catch(() => 0); }
export function seen(page) { if (!counted()) return; try { const k = 'arbita.p.' + page; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; } hit('p-' + page).catch(() => 0); }
// Регистрации без своей базы: ник, ID и дата записываются в новые счётчики начальным значением (по 7 байт в каждом).
// Записать поверх чужого нельзя, но прочитать может любой, кто разберётся в коде, поэтому пароли, телефоны и заказы сюда не идут.
export const canShare = !!NS && !bot;
async function create(k, v) { const r = await fetch(`${API}/create/${NS}/${k}?initializer=${v}`, { cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' }); if (!r.ok && r.status !== 409) throw r.status; }
export const nextReg = () => hit('reg'), regVisit = n => hit('rv-' + n).catch(() => 0);
export async function announce(n, u) {
  const nk = new TextEncoder().encode(u.nick), b = new Uint8Array(Math.ceil((9 + nk.length) / 7) * 7), dv = new DataView(b.buffer); b[0] = nk.length; dv.setUint32(1, +u.id.slice(3)); dv.setUint32(5, Math.floor(u.created / 1000)); b.set(nk, 9);
  for (let i = 0; i < b.length; i += 7) { let v = 0n; for (let k = 0; k < 7; k++) v = v << 8n | BigInt(b[i + k]); await create(`r-${n}-${i / 7}`, v << 6n | 32n); }
}
export const startStats = () => start();

// ——— чтение для админ-панели ———
let stamps = []; const wait = ms => new Promise(r => setTimeout(r, ms));
async function slot() { for (;;) { const n = Date.now(); stamps = stamps.filter(s => n - s < 10500); if (stamps.length < 22) { stamps.push(n); return; } await wait(10600 - (n - stamps[0])); } } // сервис принимает до 30 запросов за 10 секунд
export async function get(k) { // нет такого счётчика — значит, честный ноль
  for (let i = 0; i < 3; i++) { await slot(); const r = await fetch(`${API}/get/${NS}/${k}`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); if (r.status === 404) return 0; if (r.ok) return (await r.json()).value; if (r.status !== 429) throw Error(r.status); await wait(10500); } throw Error('429');
}
const past = () => { try { return JSON.parse(localStorage.getItem('arbita.days.' + NS)) || {}; } catch (e) { return {}; } };
export async function days(n, cb) { const c = past(); for (let i = 0; i < n; i++) { const d = dayKey(i); let v = d < START ? 0 : i > 1 ? c[d] : undefined; if (v === undefined) { v = await get('d-' + d); if (i > 1) { c[d] = v; try { localStorage.setItem('arbita.days.' + NS, JSON.stringify(c)); } catch (e) {} } } cb(i, v); } }
// Сколько человек на сайте: слушаем сигналы «я здесь» и считаем их за последнюю минуту
export function listen({ onCount, onBeat, onError }) {
  let es, last = null, ev = [], t0 = Date.now(), hist = [], fails = 0, dead = false;
  const open = () => { if (dead) return; last = null; es = new EventSource(`${API}/stream/${NS}/beat`); es.onmessage = m => { let v; try { v = JSON.parse(m.data).value; } catch (e) { return; } fails = 0; if (last !== null && v > last) { for (let i = 0; i < Math.min(500, v - last); i++) ev.push(Date.now()); onBeat?.(v - last); } last = v; }; es.onerror = () => { es.close(); if (dead) return; if (++fails > 3) onError?.(); setTimeout(open, Math.min(30e3, 2000 * fails)); }; }; open();
  const id = setInterval(() => { const n = Date.now(), age = n - t0; ev = ev.filter(x => n - x < 60e3); let v = age < 61e3 ? ev.filter(x => n - x < 30.5e3).length : Math.round(ev.length / 2 + .01); if (counted() && !document.hidden) v = Math.max(1, v); hist = [...hist, v].slice(-7); onCount([...hist].sort((a, b) => a - b)[hist.length >> 1], age > 32e3, Math.min(1, age / 32e3)); }, 1000);
  return () => { dead = true; es?.close(); clearInterval(id); };
}
// Все, кто зарегистрировался, с любых устройств: от новых к старым
const chunk = async k => { for (let i = 0; i < 3; i++) { await slot(); const r = await fetch(`${API}/get/${NS}/${k}`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); if (r.status === 404) return null; if (r.ok) { let v = BigInt((await r.text()).match(/"value"\s*:\s*(\d+)/)?.[1] || 0) >> 6n; const o = new Uint8Array(7); for (let q = 6; q >= 0; q--) { o[q] = Number(v & 255n); v >>= 8n; } return o; } if (r.status !== 429) throw Error(r.status); await wait(10500); } throw Error('429'); };
const box = k => { let c; try { c = JSON.parse(localStorage.getItem(k + NS)) || {}; } catch (e) { c = {}; } return { c, save() { try { localStorage.setItem(k + NS, JSON.stringify(c)); } catch (e) {} } }; }, rd = (b, i) => ((b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0) * 1000;
async function regOne(n, st) { if (st.c[n]) return st.c[n]; const a = await chunk(`r-${n}-0`); if (!a || a[0] < 2 || a[0] > 80) return null; const b = [...a], need = Math.ceil((9 + a[0]) / 7); for (let i = 1; i < need; i++) { const x = await chunk(`r-${n}-${i}`); if (!x) return null; b.push(...x); } const u = new Uint8Array(b), dv = new DataView(u.buffer); st.c[n] = { n, nick: new TextDecoder().decode(u.slice(9, 9 + a[0])).slice(0, 20), id: 'AR-' + String(dv.getUint32(1)).padStart(8, '0'), created: dv.getUint32(5) * 1000 }; st.save(); return st.c[n]; }
export async function registrations(cb, stop = () => false) {
  const st = box('arbita.ppl.'), total = await get('reg'); cb([], total); const out = [];
  for (let n = total; n > Math.max(0, total - 500) && !stop(); n--) { const r = await regOne(n, st); if (r) { out.push({ ...r }); cb(out, total); } }
  for (const u of out.slice(0, 40)) { if (stop()) return; u.visits = 1 + await get('rv-' + u.n); cb(out, total); }
}
// Живой журнал: сначала последние заходы, потом каждый новый сразу, как человек открыл сайт
export function journal(cb, onErr) {
  const lg = box('arbita.log.'), rg = box('arbita.ppl.'), rows = new Map(), who = new Map(); let dead = false, es, top = 0, low = Infinity, fails = 0, q = Promise.resolve(), timer;
  const person = g => { if (!who.has(g)) who.set(g, (async () => { const k = 'g' + g, p = { g }; let b = lg.c[k]; if (!b) { b = await chunk('g-' + g); if (b) { b = [...b]; lg.c[k] = b; lg.save(); } } if (b) { p.first = rd(b, 0); p.phone = !!(b[4] & 1); p.uz = !!(b[4] & 2); } let n = lg.c['r' + g]; if (!n) { n = await get('gr-' + g); if (n) { lg.c['r' + g] = n; lg.save(); } } if (n) p.reg = await regOne(n, rg); return p; })().catch(e => { who.delete(g); throw e; })); return who.get(g); };
  const show = () => { if (!dead) cb([...rows.values()].sort((a, b) => b.v - a.v), low > 1); };
  const one = async (v, fresh) => { if (dead || rows.has(v) || v < 1) return; let b = lg.c['w' + v]; for (let i = 0; !b && i < (fresh ? 4 : 1); i++) { if (i) await wait(1500); b = await chunk('w-' + v); } if (!b) return; if (!lg.c['w' + v]) { lg.c['w' + v] = [...b]; lg.save(); } const g = b[0] << 16 | b[1] << 8 | b[2], r = { v, g, at: rd(b, 3), fresh, p: null }; rows.set(v, r); show(); r.p = await person(g); show(); };
  const more = (n = 12) => { q = q.then(async () => { const from = low === Infinity ? top : low - 1, to = Math.max(1, from - n + 1); for (let v = from; v >= to && !dead; v--) { low = v; await one(v); } show(); }).catch(() => { if (!dead) onErr?.(); }); return q; };
  const open = () => { if (dead) return; es = new EventSource(`${API}/stream/${NS}/visits`); es.onmessage = m => { let v; try { v = JSON.parse(m.data).value; } catch (e) { return; } fails = 0; if (!top) { top = v; more(); return; } for (let k = top + 1; k <= v; k++) one(k, true).catch(() => 0); top = Math.max(top, v); }; es.onerror = () => { es.close(); if (dead) return; if (++fails > 3) onErr?.(); timer = setTimeout(open, Math.min(30e3, 2000 * fails)); }; };
  get('visits').then(v => { if (dead) return; if (!top) { top = v; v ? more() : show(); } open(); }).catch(() => { if (!dead) { onErr?.(); open(); } });
  // гость зарегистрировался позже: подставляем ник вместо номера
  let rc = null; const id = setInterval(async () => { try { const n = await get('reg'); if (rc !== null && n > rc) { who.clear(); for (const r of rows.values()) if (!r.p?.reg && !dead) r.p = await person(r.g); show(); } rc = n; } catch (e) {} }, 45e3);
  return { more, stop() { dead = true; es?.close(); clearTimeout(timer); clearInterval(id); } };
}
