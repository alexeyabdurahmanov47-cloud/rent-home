// Аккаунты и заказы. С FIREBASE в js/config.js — общая база, без него — только этот браузер.
import { FIREBASE as F } from './config.js';
import { canShare, nextReg, announce, regVisit, linkGuest } from './stats.js';
const KEY = 'arbita.acc', bus = new EventTarget(), read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, D = { users: [], orders: [], cur: null, tok: null, ...read() };
const put = p => { Object.assign(D, p); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
export const cloud = !!(F?.apiKey && F?.projectId), onAcc = f => bus.addEventListener('acc', f), ping = () => bus.dispatchEvent(new Event('acc'));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), enc = s => new TextEncoder().encode(s), low = n => n.trim().replace(/\s+/g, ' ').toLowerCase();
const newId = () => { const a = crypto.getRandomValues(new Uint32Array(1))[0]; return 'AR-' + (10000000 + a % 90000000); };
const slow = async (p, salt) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc(salt), iterations: 150000 }, await crypto.subtle.importKey('raw', enc(p), 'PBKDF2', false, ['deriveBits']), 256)); // пароль в открытом виде не хранится
export const nickOk = n => /^[\p{L}\p{N}_.\- ]{2,20}$/u.test(n.trim()) && /[\p{L}\p{N}]/u.test(n);
export class AccError extends Error { constructor(code) { super(code); this.code = code; } }

// ——— Firebase по REST ———
const A = F?.emu ? `${F.emu.auth}/identitytoolkit.googleapis.com/v1` : 'https://identitytoolkit.googleapis.com/v1', TK = F?.emu ? `${F.emu.auth}/securetoken.googleapis.com/v1` : 'https://securetoken.googleapis.com/v1', DB = `${F?.emu?.db || 'https://firestore.googleapis.com'}/v1/projects/${F?.projectId}/databases/(default)/documents`;
const pack = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) }])) }), open = d => ({ key: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : v.stringValue ?? ''])) });
const mail = async n => hex(await crypto.subtle.digest('SHA-256', enc(low(n)))).slice(0, 40) + '@arbita.example.com';
async function call(url, o = {}) { let r; try { r = await fetch(url, { ...o, signal: AbortSignal.timeout(12000) }); } catch (e) { throw new AccError('net'); } const j = await r.json().catch(() => ({})); if (!r.ok) { const m = String(j.error?.message || j[0]?.error?.message || ''); throw new AccError(/EMAIL_EXISTS/.test(m) ? 'taken' : /INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m) ? 'wrong' : /TOO_MANY/.test(m) ? 'many' : r.status === 404 ? 'none' : r.status === 403 ? 'denied' : 'net'); } return j; }
const sendAuth = (m, b) => call(`${A}/accounts:${m}?key=${F.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...b, returnSecureToken: true }) });
const keepTok = j => put({ tok: { t: j.idToken || j.id_token, r: j.refreshToken || j.refresh_token, u: j.localId || j.user_id, e: Date.now() + (+(j.expiresIn || j.expires_in) - 60) * 1000 } });
async function token() { if (!D.tok) throw new AccError('denied'); if (Date.now() > D.tok.e) keepTok(await call(`${TK}/token?key=${F.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: D.tok.r }) })); return D.tok.t; }
const doc = async (path, method = 'GET', body) => call(DB + path, { method, headers: { authorization: 'Bearer ' + await token(), 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
async function listAll(col) { const out = []; let p = ''; do { const j = await doc(`/${col}?pageSize=300${p && '&pageToken=' + encodeURIComponent(p)}`); out.push(...(j.documents || []).map(open)); p = j.nextPageToken || ''; } while (p && out.length < 6000); return out; }

// ——— кто вошёл ———
export const user = () => cloud ? (D.tok ? D.cur : null) : D.users.find(u => u.id === D.cur) || null;
export async function signUp(nick, pass) {
  nick = nick.trim().replace(/\s+/g, ' '); const now = Date.now(), u = { nick, id: newId(), created: now, last: now, visits: 1 };
  if (cloud) { keepTok(await sendAuth('signUp', { email: await mail(nick), password: pass })); try { await doc(`/users/${D.tok.u}`, 'PATCH', pack(u)); } catch (e) { put({ tok: null }); throw e; } put({ cur: u }); }
  else { if (D.users.some(x => low(x.nick) === low(nick))) throw new AccError('taken'); const salt = hex(crypto.getRandomValues(new Uint8Array(16))); put({ users: [...D.users, { ...u, salt, hash: await slow(pass, salt) }], cur: u.id }); }
  mark(); share(); ping(); return user();
}
export async function signIn(nick, pass) {
  if (cloud) { keepTok(await sendAuth('signInWithPassword', { email: await mail(nick), password: pass })); let u; try { u = open(await doc(`/users/${D.tok.u}`)); } catch (e) { if (e.code !== 'none') { put({ tok: null }); throw e; } const now = Date.now(); u = { nick: nick.trim().replace(/\s+/g, ' '), id: newId(), created: now, last: now, visits: 0 }; await doc(`/users/${D.tok.u}`, 'PATCH', pack(u)); } delete u.key; put({ cur: u }); }
  else { const u = D.users.find(x => low(x.nick) === low(nick)); if (!u || await slow(pass, u.salt) !== u.hash) throw new AccError('wrong'); put({ cur: u.id }); }
  mark(1); ping(); return user();
}
export const signOut = () => { put({ cur: null, tok: null }); ping(); };
const SES = 'arbita.accv'; function mark(count) { try { if (sessionStorage.getItem(SES) === user()?.id) return; sessionStorage.setItem(SES, user()?.id || ''); } catch (e) { return; } if (count) visit(); }
async function visit() { const u = user(); if (!u) return; const n = { last: Date.now(), visits: (u.visits || 0) + 1 }; if (cloud) { try { await doc(`/users/${D.tok.u}?updateMask.fieldPaths=last&updateMask.fieldPaths=visits`, 'PATCH', pack({ ...n })); put({ cur: { ...u, ...n } }); } catch (e) {} } else { edit(u.id, n); if (u.sent) regVisit(u.n); } }
// Без своей базы сообщаем владельцу ник и ID через счётчик. Если связь оборвалась, досылаем при следующем заходе.
let busy = false; const edit = (id, p) => put({ users: D.users.map(x => x.id === id ? { ...x, ...p } : x) });
async function share() { const u = user(); if (cloud || !canShare || !u || u.sent || busy) return; busy = true; try { let n = u.n; if (!n) { n = await nextReg(); edit(u.id, { n }); } await announce(n, u); await linkGuest(n); edit(u.id, { sent: 1 }); } catch (e) {} busy = false; }
export const startAcc = () => { if (user()) mark(1); share(); };

// ——— заказы: new → ok | no | cancel ———
export async function addOrder(o) { const u = user(); if (!u) throw new AccError('denied'); const key = 'Z' + Date.now().toString().slice(-6) + String(crypto.getRandomValues(new Uint8Array(1))[0] % 90 + 10), b = { uid: cloud ? D.tok.u : u.id, nick: u.nick, who: u.id, ...o, status: 'new', at: Date.now() }; if (cloud) await doc(`/orders/${key}?currentDocument.exists=false`, 'PATCH', pack(b)); else put({ orders: [{ key, ...b }, ...D.orders] }); return { key, ...b }; }
export async function myOrders() { const u = user(); if (!u) return []; if (!cloud) return D.orders.filter(o => o.uid === u.id); const j = await doc(':runQuery', 'POST', { structuredQuery: { from: [{ collectionId: 'orders' }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: D.tok.u } } } } }); return j.filter(x => x.document).map(x => open(x.document)).sort((a, b) => b.at - a.at); }
export async function setOrder(key, status) { if (cloud) await doc(`/orders/${key}?updateMask.fieldPaths=status`, 'PATCH', pack({ status })); else put({ orders: D.orders.map(o => o.key === key ? { ...o, status } : o) }); }

// ——— для админ-панели ———
export async function access() { if (!cloud) return 'ok'; if (!user()) return 'login'; try { return (open(await doc('/meta/admin')).uid === D.tok.u) ? 'ok' : 'denied'; } catch (e) { if (e.code === 'none') return 'claim'; throw e; } }
export const claim = () => doc('/meta/admin?currentDocument.exists=false', 'PATCH', pack({ uid: D.tok.u }));
export const people = async () => (cloud ? await listAll('users') : D.users.map(({ salt, hash, ...u }) => u)).sort((a, b) => b.last - a.last);
export const allOrders = async () => (cloud ? await listAll('orders') : [...D.orders]).sort((a, b) => b.at - a.at);
