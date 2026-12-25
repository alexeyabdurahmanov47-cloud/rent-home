// Состояние сайта: личное — в браузере, объявления — в общей базе артефакта, если она доступна.
import { demoListings, CITIES, RATES } from './data.js';
import { num, t, locale, lang, L, D2, title } from './i18n.js';
const KEY = 'arbita.v1', bus = new EventTarget();
const def = { lang: 'ru', cur: 'UZS', age: 18, fav: [], msgs: [], mine: [], local: [], adm: null, me: null, draft: null };
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
export const S = { ...def, ...saved };
if (!Array.isArray(S.msgs)) S.msgs = [];
export const save = p => { Object.assign(S, p); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
export const on = (e, f) => bus.addEventListener(e, f);
export const emit = e => bus.dispatchEvent(new Event(e));
const demo = demoListings(); let remote = [];
// Правки админа: скрытые, удалённые и изменённые объявления
export const adm = () => ({ hide: [], del: [], edit: {}, ...(S.adm || {}) });
export const everything = () => { const a = adm(); return [...remote, ...S.local.filter(l => !remote.some(r => r.id === l.id)), ...demo].filter(l => !a.del.includes(l.id)).map(l => ({ ...l, ...a.edit[l.id], hidden: a.hide.includes(l.id) })); };
export const all = () => everything().filter(l => !l.hidden);
export function moderate(id, what, v) { const a = adm(); if (what === 'hide') a.hide = v ? [...new Set([...a.hide, id])] : a.hide.filter(x => x !== id); if (what === 'del') a.del = [...new Set([...a.del, id])]; if (what === 'edit') a.edit = { ...a.edit, [id]: { ...a.edit[id], ...v } }; save({ adm: a }); emit('listings'); }
export const admReset = () => { save({ adm: null }); emit('listings'); };
// Вход в админку. Сайт статический, поэтому это замок от случайных глаз, а не защита данных.
const PASS = 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3';
export const isAdmin = () => { try { return sessionStorage.getItem('arbita.adm') === PASS; } catch (e) { return false; } };
export async function login(p) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p)), h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); if (h !== PASS) return false; try { sessionStorage.setItem('arbita.adm', h); } catch (e) {} return true; }
export const logout = () => { try { sessionStorage.removeItem('arbita.adm'); } catch (e) {} };
export const find = id => all().find(l => l.id === id);
let db = null, assets = null, uid = null, admin = false, boxes = new Map(), inbox = [];
// Переписка арендатора лежит в его личном разделе; читают её он сам и хозяева с правом редактора
function watch(u) {
  if (boxes.has(u)) return; boxes.set(u, []);
  db.collection(`chats/${u}/msgs`).onSnapshot(s => { boxes.set(u, s.docs.map(d => ({ ...d.data(), id: d.id })).filter(m => typeof m.th === 'string' && typeof m.l === 'string' && KINDS.has(m.kind)).map(m => ({ ...m, box: u, me: m.from === uid, text: String(m.text ?? '').slice(0, 2000), at: +m.at || 0 }))); inbox = [...boxes.values()].flat(); emit('chat'); }, () => {});
}
export const myId = () => uid;
export const online = () => !!(db && uid);
export async function connect() {
  if (!window.claude?.use) return;
  assets = await window.claude.use('assets').catch(() => null); db = await window.claude.use('db').catch(() => null); if (!db) return;
  uid = await window.claude.use('user').then(u => u?.id()).catch(() => null);
  admin = await window.claude.use('user').then(u => u?.canEdit()).catch(() => false) || false;
  if (uid) { watch(uid); if (admin) db.collection('chatidx').onSnapshot(s => s.docs.forEach(d => watch(d.id)), () => {}); }
  db.collection('listings').onSnapshot(s => { remote = s.docs.map(d => clean({ ...d.data(), id: d.id })).filter(Boolean); emit('listings'); }, () => {});
}
let idx = false;
const KINDS = new Set(['text', 'loc', 'view', 'terms', 'ok']);
export const messages = () => [...S.msgs, ...inbox.filter(m => m.box === uid || find(m.l)?.owner === uid)].sort((a, b) => a.at - b.at);
export const threadOf = l => `${l.id}~${!l.demo && l.owner && uid ? uid : 'me'}`;
export const canReach = l => !!l && !l.demo && online() && !!l.owner && l.reach && l.owner !== uid;
export async function post(m, to) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), msg = { at: Date.now(), ...m };
  if (to && online()) {
    const { me, ...body } = { ...msg, from: uid, to }, box = to === find(m.l)?.owner ? uid : to;   // раздел всегда принадлежит арендатору
    await db.doc(`chats/${box}/msgs/${id}`).set(body); if (box === uid && !idx) { await db.doc(`chatidx/${uid}`).set({ at: Date.now() }); idx = true; }
    if (!inbox.some(x => x.id === id)) inbox = [...inbox, { ...body, id, box, me: true }];
  }
  else save({ msgs: [...S.msgs, { ...msg, id }].slice(-400) });
  emit('chat');
}
const TYPES = new Set(['apartment', 'room', 'house', 'dorm', 'garage', 'office', 'shop', 'warehouse', 'building']);
const n = (v, a, b, d) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d), s = (v, k) => String(v ?? '').slice(0, k);
function clean(l) { // чужие данные приводим к ожидаемому виду
  if (!TYPES.has(l.type) || !/^[\w-]+$/.test(l.id)) return null;
  return { id: l.id, type: l.type, rooms: n(l.rooms, 1, 30, 1), area: n(l.area, 1, 1e6, 1), floors: n(l.floors, 1, 80, 1), floor: n(l.floor, 1, 80, 1), cc: s(l.cc, 2), cityText: s(l.cityText, 80), lat: n(l.lat, -84, 84, 0), lon: n(l.lon, -180, 180, 0), price: n(l.price, 0, 1e13, 0), age: [0, 14, 16, 18, 21, 25].includes(+l.age) ? +l.age : 18, flags: Array.isArray(l.flags) ? l.flags.map(f => s(f, 20)) : [], host: [s(l.host?.[0] ?? l.host, 40), s(l.host?.[0] ?? l.host, 40)], contact: s(l.contact, 60), owner: s(l.owner, 200), reach: l.reach === true, desc: s(l.desc, 1200), created: n(l.created, 0, 9e15, Date.now()), hue: n(l.hue, 0, 4, 0), photos: Array.isArray(l.photos) ? l.photos.slice(0, 4).map(p => s(p, 400000)).filter(p => /^[\w-]+$/.test(p) || /^data:image\/jpeg;base64,[\w+/=]+$/.test(p)) : [] };
}
export const photoUrl = p => (p.startsWith('data:') ? p : '/_blob/' + p);
export async function publish(l, blobs) {
  const doc = { ...l, owner: uid || '', reach: !!admin, photos: [] }; let shared = false;
  if (db) try { if (assets) for (const b of blobs) doc.photos.push((await assets.upload(b)).id); const { id, ...body } = doc; await db.doc('listings/' + id).set(body); shared = true; remote = [clean(doc), ...remote.filter(r => r.id !== id)]; } catch (e) { doc.photos = []; }
  if (!shared) { doc.photos = []; for (const b of blobs) doc.photos.push(await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); })); save({ local: [clean(doc), ...S.local] }); }
  save({ mine: [l.id, ...S.mine], draft: null }); emit('listings'); return shared;
}
export async function unpublish(id) { if (remote.some(r => r.id === id) && db) { await db.doc('listings/' + id).delete(); remote = remote.filter(r => r.id !== id); } save({ local: S.local.filter(l => l.id !== id), mine: S.mine.filter(m => m !== id) }); emit('listings'); }
// ——— деньги ———
const SYM = { USD: '$', EUR: '€', RUB: '₽', GBP: '£', KZT: '₸', JPY: '¥', CNY: '¥', KRW: '₩', TRY: '₺', GEL: '₾' };
export const conv = (v, a, b) => v * RATES[a] / RATES[b];
export function money(som, c = S.cur) { if (c === 'UZS') return `${num(som)} ${t('som')}`; const v = conv(som, 'UZS', c), s = v < 100 ? v.toLocaleString(lang() === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: 1 }) : num(v); return SYM[c] ? (lang() === 'en' || c === 'USD' || c === 'GBP' ? SYM[c] + s : `${s} ${SYM[c]}`) : `${s} ${c}`; }
export function short(som, c = S.cur) { const v = conv(som, 'UZS', c), f = x => x.toLocaleString(lang() === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: x < 10 ? 1 : 0 }), s = v >= 1e6 ? `${f(v / 1e6)} ${t('mln')}` : v >= 1e4 ? `${f(v / 1e3)} ${t('ths')}` : num(v); return c === 'UZS' ? s + (v >= 1e6 ? '' : '') : SYM[c] ? (c === 'USD' || c === 'GBP' ? SYM[c] + s : `${s} ${SYM[c]}`) : `${s} ${c}`; }
export const shortU = som => S.cur === 'UZS' ? `${short(som)} ${t('som')}` : short(som);
export const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const city = l => (l.city ? L(CITIES[l.city], 1) : l.cityText);
export const district = l => (l.d ? D2(l.d) : '');
export const where = l => (l.city ? `${district(l)}, ${city(l)}` : l.cityText);
export async function liveRates() { try { const r = await fetch('https://cbu.uz/ru/arkhiv-kursov-valyut/json/', { signal: AbortSignal.timeout(6000) }); const j = await r.json(); for (const x of j) if (RATES[x.Ccy] && +x.Rate > 0) RATES[x.Ccy] = +x.Rate / (+x.Nominal || 1); if (j[0]?.Date) RATES.date = j[0].Date; emit('rates'); } catch (e) { /* остаётся курс, записанный в js/data.js */ } }
