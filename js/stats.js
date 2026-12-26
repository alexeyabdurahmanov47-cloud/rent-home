// Настоящий счётчик посетителей. Числа хранит бесплатный сервис Abacus (abacus.jasoncameron.dev), поэтому они общие для всех.
// Личных данных не отправляем: только «плюс один» к счётчику.
const API = 'https://abacus.jasoncameron.dev', SITE = 'alexeyabdurahmanov47-cloud.github.io', H = location.hostname;
export const SITE_URL = 'https://alexeyabdurahmanov47-cloud.github.io/rent-home/';
export const NS = H === SITE ? 'arbita-rent-home' : /^(localhost|127\.0\.0\.1)$/.test(H) ? 'arbita-dev' : null; // на других адресах счётчик выключен
const BEAT = 30e3, KEY = 'arbita.seen', bot = navigator.webdriver && H === SITE || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent) && H === SITE;
const mem = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return null; } }, keep = p => { try { localStorage.setItem(KEY, JSON.stringify({ ...mem(), ...p })); return true; } catch (e) { return false; } };
if (/[?&]me=off\b/.test(location.search)) keep({ off: 1 });
export const counted = () => !!NS && !bot && !!mem() && !mem().off;
export const setCounted = on => { keep({ off: on ? 0 : 1 }); if (on) start(); };
const START = '2026-12-25'; // день запуска счётчика
export const dayKey = (n = 0) => new Date(Date.now() + 5 * 36e5 - n * 864e5).toISOString().slice(0, 10); // день по Ташкенту
const hour = () => new Date(Date.now() + 5 * 36e5).getUTCHours();
const hit = k => fetch(`${API}/hit/${NS}/${k}`, { cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => j.value);
let on = false;
async function start() {
  if (!counted()) return; const m = mem(), d = dayKey();
  try {
    if (!m.p) { keep({ p: 1 }); try { await hit('people'); } catch (e) { keep({ p: 0 }); throw e; } hit(matchMedia('(pointer:coarse)').matches ? 'v-phone' : 'v-pc').catch(() => 0); hit(/Tashkent|Samarkand/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'c-uz' : 'c-other').catch(() => 0); }
    if (m.d !== d) { keep({ d }); try { await hit('d-' + d); } catch (e) { keep({ d: '' }); throw e; } }
    if (!sessionStorage.getItem('arbita.v')) { sessionStorage.setItem('arbita.v', '1'); await hit('visits'); await hit('h-' + hour()); }
  } catch (e) { /* сервис недоступен: попробуем при следующем заходе */ }
  if (!on) { on = true; beat(); setInterval(beat, 1000); document.addEventListener('visibilitychange', beat); }
}
// Пока вкладка открыта перед глазами, раз в 30 секунд сообщаем «я здесь». Несколько вкладок считаются за одного человека.
function beat() { if (document.hidden || !counted()) return; const n = Date.now(), b = mem().b || 0; if (n - b < BEAT && n >= b) return; keep({ b: n }); hit('beat').catch(() => 0); }
export function seen(page) { if (!counted()) return; try { const k = 'arbita.p.' + page; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; } hit('p-' + page).catch(() => 0); }
export const registered = () => { if (NS && !bot && !mem()?.off) hit('reg').catch(() => 0); }; // общее число регистраций, без имён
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
