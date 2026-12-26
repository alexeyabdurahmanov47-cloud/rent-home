// Админ-панель: вход через сейф, живые посетители, управление объявлениями
import { TYPES, AGES } from './data.js';
import { t, lang, num, ago, title, TYPE_PL, ageT } from './i18n.js';
import { S, save, where, everything, unpublish, moderate, admReset, adm, isAdmin, login, logout } from './store.js';
import { Stage, dragOrbit, reduced } from './kit.js';
import { picOf, insideFirst } from './models.js';
import { skyline } from './skyline.js';
import { vault, tower, scaleOf } from './ops.js';
import { NS, SITE_URL, counted, setCounted, dayKey, get, days, listen, registrations, journal, myGuest } from './stats.js';
import { cloud, access, claim, people, allOrders, setOrder } from './account.js';
import { DEMO, EX_DAY } from './demo-people.js';
import { dt, ST, errT } from './cabinet.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const PAGES = [['home', 'nHome'], ['catalog', 'nCat'], ['place', 'oPlace'], ['route', 'nRoute'], ['chat', 'nChat'], ['host', 'nHost'], ['dashboard', 'nDash']];
let tab = 'ov';
export function adminPage(x) { return isAdmin() ? panel(x) : gate(x); }

function gate({ place, go }) {
  place.innerHTML = `<section class="adm lockp"><canvas id="ad-v" aria-hidden="true"></canvas><form id="ad-f"><h1>${t('nAdm')}</h1><p>${t('adP')}</p><div class="fld"><label for="ad-p">${t('pass')}</label><input id="ad-p" type="password" autocomplete="current-password" aria-describedby="ad-e"><p class="err" id="ad-e" role="alert"></p></div><button class="btn" type="submit">${t('logIn')}</button></form></section>`;
  const st = { typed: 0, mx: 0, my: 0 }, i = $('#ad-p'), f = $('#ad-f'), sec = $('.lockp'); new Stage($('#ad-v'), vault(st), { maxDpr: 1.75 }); i.focus({ preventScroll: true });
  i.oninput = () => { st.typed = i.value.length; $('#ad-e').textContent = ''; i.removeAttribute('aria-invalid'); }; sec.onpointermove = e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5; };
  f.onsubmit = async e => { e.preventDefault(); if (st.open) return; if (!await login(i.value)) { st.err = performance.now(); $('#ad-e').textContent = t('badPass'); i.setAttribute('aria-invalid', true); i.select(); return; }
    let gone = 0; const next = () => { if (!gone++ && f.isConnected) go('admin', 1); }; if (reduced || document.documentElement.classList.contains('nogl')) return next(); st.open = 1; st.onopen = next; sec.classList.add('opening'); i.blur(); setTimeout(next, 5000); };
}

function panel(x) {
  const { place, go, esc, onClean } = x; tab = { ov: 1, us: 1, or: 1, ls: 1 }[tab] ? tab : 'ov'; const ls = everything();
  place.innerHTML = `<section class="adm"><aside><h1>${t('nAdm')}</h1><nav aria-label="${t('nAdm')}">${[['ov', 'oOv'], ['us', 'uT'], ['or', 'uO'], ['ls', 'oLs']].map(([k, n]) => `<button type="button" data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${t(n)}${k === 'ls' ? `<b>${num(ls.length)}</b>` : ''}</button>`).join('')}</nav><button type="button" class="out" id="ad-o">${t('logOut')}</button></aside><div class="amain" id="ad-m"></div></section>`;
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; go('admin', 1); }); $('#ad-o').onclick = () => { logout(); go('admin', 1); };
  ({ ls: listings, us: users, or: orders }[tab] || overview)({ ...x, m: $('#ad-m') });
}

// ——— обзор ———
// Живой журнал настоящих заходов
function visitors(el, { esc, onClean }) {
  if (!NS) return; el.innerHTML = `<div class="apan jr"><h2><i class="dot"></i>${t('jH')}</h2><p class="sub">${t('jP')} ${t('jWho')}</p><ul id="j-l"><li class="none">${t('zLoad')}</li></ul><button type="button" class="btn sm ghost" id="j-m" hidden>${t('jMore')}</button></div>`;
  const loc = v => new Date(v + 5 * 36e5).toISOString(), today = () => loc(Date.now()).slice(0, 10), when = v => { const l = loc(v), s = Date.now() - v; return s < 60e3 ? t('jNow') : (l.slice(0, 10) === today() ? '' : `${+l.slice(8, 10)}.${l.slice(5, 7)}, `) + l.slice(11, 16); }; let last = [];
  const draw = (rows, more) => { last = [rows, more]; const u = $('#j-l'); if (!u) return; u.innerHTML = rows.map(r => { const p = r.p || {}, n = p.reg?.nick || t('jG', { n: r.g }); return `<li class="${r.fresh ? 'fresh' : ''}"><span class="ava s">${p.reg ? esc([...n][0].toUpperCase()) : r.g}</span><div><b>${esc(n)}</b>${r.g === myGuest() ? `<em>${t('jMe')}</em>` : ''}<span>${p.reg ? esc(p.reg.id) + ', ' : ''}${r.p ? `${t(p.phone ? 'jPh' : 'jPc')}, ${t(p.uz ? 'jUz' : 'jOt')}, ${t(p.first && r.at - p.first < 60e3 ? 'jNew' : 'jBack')}` : '…'}</span></div><time>${when(r.at)}</time></li>`; }).join('') || `<li class="none">${t('jNone', { d: dt(Date.UTC(2026, 11, 26, 17)) })}</li>`; $('#j-m').hidden = !more || !rows.length; };
  const j = journal(draw, () => { const u = $('#j-l'); if (u && !last[0]?.length) u.innerHTML = `<li class="none">${t('oErr')}</li>`; }), id = setInterval(() => last[0]?.length && draw(...last), 30e3); $('#j-m').onclick = e => { const b = e.currentTarget; b.disabled = true; j.more(20).then(() => { b.disabled = false; }); }; onClean(() => { j.stop(); clearInterval(id); });
}
let ex = false;
function overview(x) {
  const { m, go } = x, box = document.createElement('div'); m.innerHTML = `<div class="seg exs" role="group" aria-label="${t('eSw')}"><button type="button" data-e="0" aria-pressed="${!ex}">${t('eReal')}</button><button type="button" data-e="1" aria-pressed="${ex}">${t('eEx')}</button></div>`; m.append(box);
  $$('[data-e]', m).forEach(b => b.onclick = () => { ex = b.dataset.e === '1'; go('admin', 1); }); (ex ? sample : live)({ ...x, m: box });
}
// Пример: те же блоки, но всё посчитано по журналу заходов придуманных людей
function sample({ m, esc }) {
  const loc = v => new Date(v + 5 * 36e5).toISOString(), hm = v => loc(v).slice(11, 16), lab = d => `${+d.slice(8)}.${d.slice(5, 7)}`, end = Date.parse(EX_DAY), D = Array.from({ length: 14 }, (_, i) => new Date(end - (13 - i) * 864e5).toISOString().slice(0, 10)), by = {}, hv = Array(24).fill(0), pg = {}; let all = 0;
  for (const u of DEMO) u.log.forEach((v, k) => { const d = loc(v).slice(0, 10); ((by[d] ||= new Map()).get(u) || by[d].set(u, []).get(u)).push(v); hv[+loc(v).slice(11, 13)]++; all++; u.pages[k].forEach(p => { pg[p] = (pg[p] || 0) + 1; }); });
  const cnt = d => by[d]?.size || 0, best = Object.keys(by).sort((a, b) => cnt(b) - cnt(a))[0], ph = DEMO.filter(u => u.phone).length, uz = DEMO.filter(u => u.uz).length, bars = rows => { const s = Math.max(1, ...rows.map(r => r[1])); return rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${num(v)}</b><i style="--w:${v / s * 100}%"></i></div>`).join(''); }, hm1 = Math.max(...hv); let day = D.at(-1);
  m.innerHTML = `<p class="exn">${t('eNote', { n: DEMO.length })}</p><div class="live"><div class="nums"><div class="now"><h2>${t('ePpl')}</h2><b class="y">${num(DEMO.length)}</b><p></p></div><dl><div><dt>${t('eDay', { d: lab(EX_DAY) })}</dt><dd>${num(cnt(EX_DAY))}</dd></div><div><dt>${t('oVis')}</dt><dd>${num(all)}</dd></div><div><dt>${t('eTop')}</dt><dd>${lab(best)}: ${num(cnt(best))}</dd></div></dl></div>
    <figure class="house"><canvas id="ad-t" aria-hidden="true"></canvas><figcaption><b>${t('oHouse')}</b><span><i class="w"></i>${t('eWin')}</span><span>${t('eEx')}</span></figcaption></figure></div>
    <div class="apan"><h2>${t('oDays')}</h2><p class="sub">${t('eEx')}. ${t('ePick')}</p><div class="d3 pk"><canvas id="ad-d" aria-hidden="true"></canvas><div id="ad-dl">${D.map(d => `<button type="button" data-d="${d}"><b>${num(cnt(d))}</b>${lab(d)}</button>`).join('')}</div></div><div id="ad-day" aria-live="polite"></div></div>
    <div class="a3"><div class="apan"><h2>${t('oHrs')}</h2><p class="sub">${t('eEx')}</p><div class="hrs">${hv.map((v, i) => `<div title="${i}:00, ${num(v)}"><i style="--h:${v / hm1 * 100}%"></i><span>${i % 6 ? '' : i}</span></div>`).join('')}</div></div><div class="apan"><h2>${t('oPg')}</h2><p class="sub">${t('eEx')}</p><div class="bars">${bars(PAGES.map(([k, n]) => [t(n), pg[k] || 0]).sort((a, b) => b[1] - a[1]))}</div></div><div class="apan"><h2>${t('oWho')}</h2><p class="sub">${t('eEx')}</p><div class="bars">${bars([[t('oPh'), ph], [t('oPc'), DEMO.length - ph], [t('oUz'), uz], [t('oOt'), DEMO.length - uz]])}</div></div></div>`;
  const cv = $('#ad-t'), st = { people: DEMO.length, online: 0, az: -.55, el: .16, min: .03, max: .6 }; new Stage(cv, tower(st), { maxDpr: 1.5 }); dragOrbit(cv, st);
  const dc = $('#ad-d'), dl = $('#ad-dl'), ds = { one: 1, az: -.14, el: .2, min: .04, max: 1, hot: -1, rows: D.map(d => ({ label: lab(d), v: cnt(d) })) }, sk = new Stage(dc, skyline(ds)); dragOrbit(dc, ds); sk.after = (w, h) => { const p = ds.proj?.(w, h) || []; [...dl.children].forEach((e, i) => { if (p[i]) e.style.transform = `translate(${p[i][0]}px,${p[i][1]}px) translate(-50%,-100%)`; }); };
  const pick = d => { day = d; [...dl.children].forEach(b => { b.classList.toggle('hot', b.dataset.d === d); b.setAttribute('aria-pressed', b.dataset.d === d); }); $('#ad-day').innerHTML = `<h3>${t('eCame', { d: lab(d), n: num(cnt(d)) })}</h3><ul class="came">${[...(by[d] || [])].sort((a, b) => a[1][0] - b[1][0]).map(([u, v]) => `<li><b>${esc(u.nick)}</b><span>${v.map(hm).join(', ')}</span></li>`).join('')}</ul>`; }; dl.onclick = e => { const b = e.target.closest('[data-d]'); if (b) pick(b.dataset.d); }; pick(day);
}
function live(x) {
  const { m, esc, onClean } = x;
  if (!NS) { m.innerHTML = `<div class="apan off"><h2>${t('oNow')}</h2><p>${t('oOff')}</p><a class="btn" href="${SITE_URL}#admin" target="_blank" rel="noopener">${t('oOpen')}</a></div>`; return; }
  const today = dayKey(), D = Array.from({ length: 14 }, (_, i) => dayKey(13 - i)), lab = d => `${+d.slice(8)}.${d.slice(5, 7)}`;
  m.innerHTML = `<div class="live"><div class="nums"><div class="now"><h2><i class="dot"></i>${t('oNow')}</h2><b id="n-on" aria-live="polite">0</b><p id="n-st"></p></div><dl><div><dt>${t('oPpl')}</dt><dd id="n-people">…</dd></div><div><dt>${t('oDay')}</dt><dd id="n-day">…</dd></div><div><dt>${t('oVis')}</dt><dd id="n-visits">…</dd></div></dl></div>
    <figure class="house"><canvas id="ad-t" aria-hidden="true"></canvas><figcaption><b>${t('oHouse')}</b><span><i class="w"></i>${t('oW1')}</span><span><i class="g"></i>${t('oW2')}</span><span id="n-per"></span></figcaption></figure></div><div id="ad-j"></div>
    <div class="apan"><h2>${t('oDays')}</h2><div class="d3"><canvas id="ad-d" aria-hidden="true"></canvas><div id="ad-dl"></div></div><table class="vh"><caption>${t('oDays')}</caption><tbody id="ad-db"></tbody></table></div>
    <div class="a3"><div class="apan"><h2>${t('oHrs')}</h2><p class="sub">${t('oHrsN')}</p><div class="hrs" id="ad-h"></div></div><div class="apan"><h2>${t('oPg')}</h2><div class="bars" id="ad-pg"></div></div><div class="apan"><h2>${t('oWho')}</h2><div class="bars" id="ad-w"></div></div></div>
    <div class="apan how"><div><h2>${t('oHow')}</h2><p>${t('oHowP')}</p></div><label class="sw2"><input type="checkbox" id="ad-me" ${counted() ? 'checked' : ''}><span>${t('oMe')}</span></label></div>`;
  visitors($('#ad-j'), x); let gone = false; onClean(() => { gone = true; }); const st = { people: 0, online: 0, az: -.55, el: .16, min: .03, max: .6 }, cv = $('#ad-t'); new Stage(cv, tower(st), { maxDpr: 1.5 }); dragOrbit(cv, st);
  const roll = (e, v) => { if (!e || gone) return; const a = +e.dataset.v || 0; e.dataset.v = v; if (reduced || a === v) { e.textContent = num(v); return; } const t0 = performance.now(), f = n => { if (+e.dataset.v !== v || !e.isConnected) return; const k = Math.min(1, (n - t0) / 700); e.textContent = num(a + (v - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const stx = $('#n-st'), fail = () => { if (!gone) { stx.textContent = t('oErr'); stx.classList.add('bad'); } }, fine = s => { stx.classList.remove('bad'); stx.textContent = s; };
  const ppl = v => { st.people = v; roll($('#n-people'), v); $('#n-per').textContent = t('oHouseN', { n: num(scaleOf(v)) }); };
  // графики
  const val = {}, ds = { one: 1, az: -.14, el: .2, min: .04, max: 1, hot: -1, rows: D.map(d => ({ label: lab(d), v: 0 })) }, dc = $('#ad-d'), dl = $('#ad-dl'); const sk = new Stage(dc, skyline(ds)); dragOrbit(dc, ds);
  sk.after = (w, h) => { const p = ds.proj?.(w, h) || []; [...dl.children].forEach((e, i) => { if (p[i]) e.style.transform = `translate(${p[i][0]}px,${p[i][1]}px) translate(-50%,-100%)`; }); };
  const drawD = () => { const v = JSON.stringify(D.map(d => val[d] || 0)); if (v === ds.sig) return; ds.sig = v; ds.rows = D.map(d => ({ label: lab(d), v: val[d] || 0 })); dl.innerHTML = D.map(d => `<span class="${d === today ? 'hot' : ''}"><b>${val[d] === undefined ? '…' : num(val[d])}</b>${lab(d)}</span>`).join(''); $('#ad-db').innerHTML = D.map(d => `<tr><th>${lab(d)}</th><td>${val[d] ?? ''}</td></tr>`).join(''); sk.rebuild(); }; drawD();
  const bars = (id, rows) => { const s = Math.max(1, ...rows.map(r => r[1])); $(id).innerHTML = rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${num(v)}</b><i style="--w:${v / s * 100}%"></i></div>`).join(''); };
  const hv = Array(24).fill(0), drawH = () => { const s = Math.max(1, ...hv); $('#ad-h').innerHTML = hv.map((v, i) => `<div title="${i}:00, ${num(v)}"><i style="--h:${v / s * 100}%"></i><span>${i % 6 ? '' : i}</span></div>`).join(''); }; drawH();
  const pg = PAGES.map(([k, n]) => [t(n), 0, k]), who = [['oPh', 'v-phone'], ['oPc', 'v-pc'], ['oUz', 'c-uz'], ['oOt', 'c-other']].map(([n, k]) => [t(n), 0, k]); bars('#ad-pg', pg); bars('#ad-w', who);
  const top = async () => { const [p, d, v] = await Promise.all([get('people'), get('d-' + today), get('visits')]); if (gone) return; ppl(p); val[today] = d; roll($('#n-day'), d); roll($('#n-visits'), v); drawD(); };
  (async () => { try { await top(); await days(14, (i, v) => { val[dayKey(i)] = v; }); if (gone) return; drawD(); await Promise.all(pg.map(async r => { r[1] = await get('p-' + r[2]); })); if (gone) return; bars('#ad-pg', [...pg].sort((a, b) => b[1] - a[1])); await Promise.all(who.map(async r => { r[1] = await get(r[2]); })); if (gone) return; bars('#ad-w', who); for (let h = 0; h < 24 && !gone; h++) { hv[h] = await get('h-' + h); if (!gone && (h % 6 === 5)) drawH(); } } catch (e) { fail(); } })();
  const id = setInterval(() => { if (!document.hidden) top().catch(fail); }, 20e3); onClean(() => clearInterval(id)); fine(t('oWait', { n: 32 }));
  const stop = listen({ onCount: (n, ok, k) => { if (gone) return; st.online = n; roll($('#n-on'), n); fine(ok ? t('oLive') : t('oWait', { n: Math.max(1, Math.ceil(32 * (1 - k))) })); }, onBeat: () => { st.pulse = 1; }, onError: fail }); onClean(stop);
  $('#ad-me').onchange = e => { setCounted(e.target.checked); };
}

// ——— люди и заказы ———
async function guard(m, x) { // с общей базой список открыт только владельцу
  let a; try { a = await access(); } catch (e) { if (m.isConnected) m.innerHTML = `<div class="apan off"><p>${errT(e)}</p></div>`; return false; } if (!m.isConnected) return false; if (a === 'ok') return true;
  m.innerHTML = `<div class="apan off"><h2>${t(x.head)}</h2><p>${t({ login: 'uLog', claim: 'uClaim', denied: 'uDen' }[a])}</p>${a === 'claim' ? `<button type="button" class="btn" id="u-c">${t('uClaimB')}</button>` : `<a class="btn" href="#account">${t('nAcc')}</a>`}</div>`; if (a === 'claim') $('#u-c').onclick = async e => { e.currentTarget.disabled = true; try { await claim(); } catch (y) { x.toast(errT(y)); } x.go('admin', 1); }; return false;
}
async function users(x) {
  const { m, esc, onClean } = x; if (!await guard(m, { ...x, head: 'uT' })) return; let gone = false, real = null, err = '', q = '', lim = 25; onClean(() => { gone = true; });
  const head = `<thead><tr><th>${t('acNick')}</th><th>ID</th><th>${t('uFirst')}</th><th class="n">${t('acVis')}</th></tr></thead>`, row = u => `<tr><th scope="row"><span class="ava s">${esc([...u.nick][0]?.toUpperCase() || '?')}</span>${esc(u.nick)}</th><td class="mono">${esc(u.id)}</td><td>${dt(u.created)}</td>${u.demo ? `<td>${dt(u.last)}, ${new Date(u.last + 5 * 36e5).toISOString().slice(11, 16)}</td>` : ''}<td class="n">${u.visits ? num(u.visits) : '…'}</td></tr>`, hit = u => !q || `${u.nick} ${u.id}`.toLowerCase().includes(q);
  m.innerHTML = `<div class="adk ppl"><div><b id="u-a">…</b><span>${t('uAll')}</span></div><div><b id="u-r">…</b><span>${t('uReg')}</span></div><div><b id="u-g">…</b><span>${t('uSee')}</span></div></div><label class="vh" for="u-q">${t('uFind')}</label><input id="u-q" class="uq" type="search" placeholder="${t('uFind')}">
    <h2>${t('uWho')}</h2><p class="note">${t('uLoc')}</p><div class="scroll"><table class="utb">${head}<tbody id="u-l"></tbody></table></div>
    <div id="u-j"></div><h2 class="ex">${t('uDemo')}</h2><p class="note">${t('uDemoN', { n: DEMO.length })}</p><div class="scroll"><table class="utb dm">${head.replace('<th class="n">', `<th>${t('eLast')}</th><th class="n">`)}<tbody id="u-d"></tbody></table></div><button type="button" class="btn ghost more" id="u-m" hidden></button>`;
  const draw = () => { if (gone) return; const r = (real || []).filter(hit), d = DEMO.filter(hit), none = k => `<tr><td colspan="5" class="none">${k}</td></tr>`; $('#u-l').innerHTML = r.map(row).join('') || none(err || (real === null ? t('zLoad') : t(q ? 'uNo' : 'uYet'))); $('#u-d').innerHTML = d.slice(0, lim).map(row).join('') || none(t('uNo')); const b = $('#u-m'); b.hidden = d.length <= lim; b.textContent = t('oMore', { n: Math.min(25, d.length - lim) }); }; draw();
  $('#u-q').oninput = e => { q = e.target.value.trim().toLowerCase(); lim = 25; draw(); }; $('#u-m').onclick = () => { lim += 25; draw(); };
  visitors($('#u-j'), x); let all = null, reg = null; const top = () => { if (gone) return; if (all !== null) $('#u-a').textContent = num(all); if (reg !== null) $('#u-r').textContent = num(reg); if (all !== null && reg !== null) $('#u-g').textContent = num(Math.max(0, all - reg)); };
  if (NS) get('people').then(v => { all = v; top(); }).catch(() => 0); else $('#u-a').textContent = $('#u-g').textContent = '–';
  try { if (cloud || !NS) { real = await people(); reg = real.length; top(); draw(); } else await registrations((ls, n) => { reg = n; if (ls.length || !n) real = ls; top(); draw(); }, () => gone); if (real === null) { real = []; draw(); } } catch (e) { err = NS && !cloud ? t('oErr') : errT(e); draw(); }
}
async function orders(x) {
  const { m, esc, toast } = x; if (!await guard(m, { ...x, head: 'uO' })) return; let ls; try { ls = await allOrders(); } catch (e) { m.innerHTML = `<div class="apan off"><p>${errT(e)}</p></div>`; return; } if (!m.isConnected) return;
  m.innerHTML = `${cloud ? '' : `<p class="note">${t('uOrdL')}</p>`}${ls.length ? `<ul class="ords adm2">${ls.map(o => `<li><div><b><a href="#place-${esc(o.l)}">${esc(o.title)}</a></b><span>${esc(o.place)}</span></div><div><span>${esc(o.nick)}</span><b class="mono">${esc(o.who)}</b></div><div><span>${esc(o.key)}</span><b>${esc(t('zFrom', { d: dt(o.from), n: num(o.months) }))}</b></div><div><span>${t('start')}</span><b>${num(o.sum)} ${t('som')}</b></div><span class="pill s-${esc(o.status)}">${t(ST[o.status] || 'zNew')}</span>${o.status === 'new' ? `<div class="acts2"><button type="button" class="btn sm" data-k="${esc(o.key)}" data-s="ok">${t('uYes')}</button><button type="button" class="btn sm ghost" data-k="${esc(o.key)}" data-s="no">${t('uNope')}</button></div>` : '<i></i>'}</li>`).join('')}</ul>` : `<div class="apan off"><h2>${t('uO')}</h2><p>${t('uOrdN')}</p></div>`}`;
  m.onclick = async e => { const b = e.target.closest('[data-k]'); if (!b) return; b.disabled = true; try { await setOrder(b.dataset.k, b.dataset.s); toast(t('savedOk')); orders(x); } catch (y) { b.disabled = false; toast(errT(y)); } };
}

// ——— объявления ———
function listings({ m, go, toast, esc, cname }) {
  let lim = 20; const q0 = { q: '', f: '', s: 'new' };
  m.innerHTML = `<div class="ahead"><div class="adk" id="ad-k"></div><button type="button" class="btn sm ghost" id="ad-r">${t('aReset')}</button></div><p class="note">${t('aNote')}</p>
    <div class="adt"><label class="vh" for="ad-q">${t('aFind')}</label><input id="ad-q" type="search" placeholder="${t('aFind')}"><label class="vh" for="ad-s">${t('aShow')}</label><select id="ad-s"><option value="">${t('aEvery')}</option><option value="hid">${t('aHid')}</option><option value="usr">${t('aUsr')}</option><option value="ed">${t('aEd')}</option>${TYPES.map(k => `<option value="${k}">${t(TYPE_PL[k])}</option>`).join('')}</select><label class="vh" for="ad-z">${t('oSort')}</label><select id="ad-z"><option value="new">${t('oS1')}</option><option value="hi">${t('oS2')}</option><option value="lo">${t('oS3')}</option></select></div>
    <div class="adhd" aria-hidden="true"><span>${t('oObj')}</span><span>${t('oState')}</span><span>${t('aPrice')}</span><span>${t('aAge')}</span><span>${t('oAct')}</span></div><ul class="adl" id="ad-l"></ul><button type="button" class="btn ghost more" id="ad-more" hidden></button>`;
  const stats = () => { const ls = everything(), a = adm(); $('#ad-k').innerHTML = [[ls.length, 'aAll'], [ls.filter(l => l.hidden).length, 'aHid'], [ls.filter(l => !l.demo).length, 'aUsr'], [Object.keys(a.edit).length, 'aEd']].map(([n, k]) => `<div><b>${num(n)}</b><span>${t(k)}</span></div>`).join(''); };
  const pill = l => `<span class="pill ${l.hidden ? 'h' : adm().edit[l.id] ? 'e' : ''}">${t(l.hidden ? 'aHid' : adm().edit[l.id] ? 'aEd' : 'oSt1')}</span>`;
  const row = l => `<li data-id="${l.id}" class="${l.hidden ? 'off' : ''}"><img src="${picOf(l, insideFirst(l))}" alt="" loading="lazy" width="88" height="66"><div class="who"><a href="#place-${l.id}">${esc(title(l))}</a><span>${esc(where(l))}, ${esc(cname(l.cc))}</span><span>${esc(l.host[lang() === 'ru' ? 0 : 1])}, ${ago(l.created)}</span></div>${pill(l)}<label><span>${t('aPrice')}</span><input inputmode="numeric" data-f="price" value="${num(l.price)}"></label><label><span>${t('aAge')}</span><select data-f="age">${AGES.map(a => `<option value="${a}" ${a === l.age ? 'selected' : ''}>${ageT(a)}</option>`).join('')}</select></label><div class="acts2"><button type="button" class="btn sm" data-a="hide">${t(l.hidden ? 'showB' : 'hideB')}</button><button type="button" class="btn sm ghost" data-a="del">${t('aDel')}</button></div></li>`;
  const draw = () => { const q = q0.q, f = q0.f, a = adm(), by = { new: (x, y) => !!x.demo - !!y.demo || y.created - x.created, hi: (x, y) => y.price - x.price, lo: (x, y) => x.price - y.price }[q0.s]; const ls = everything().filter(l => (!f || (f === 'hid' ? l.hidden : f === 'usr' ? !l.demo : f === 'ed' ? a.edit[l.id] : l.type === f)) && (!q || `${title(l)} ${where(l)} ${cname(l.cc)} ${l.host.join(' ')} ${l.id}`.toLowerCase().includes(q))).sort(by); $('#ad-l').innerHTML = ls.slice(0, lim).map(row).join('') || `<li class="none">${t('aNone')}</li>`; const b = $('#ad-more'); b.hidden = ls.length <= lim; b.textContent = t('oMore', { n: Math.min(20, ls.length - lim) }); stats(); }; draw();
  $('#ad-q').oninput = e => { q0.q = e.target.value.trim().toLowerCase(); lim = 20; draw(); }; $('#ad-s').onchange = e => { q0.f = e.target.value; lim = 20; draw(); }; $('#ad-z').onchange = e => { q0.s = e.target.value; draw(); }; $('#ad-more').onclick = () => { lim += 20; draw(); };
  const sure = (b, txt, f) => { if (b.dataset.q) return f(); const was = b.textContent; b.dataset.q = 1; b.textContent = txt; b.classList.add('danger'); setTimeout(() => { if (b.isConnected) { delete b.dataset.q; b.textContent = was; b.classList.remove('danger'); } }, 5000); };
  const again = (li, l) => { li.outerHTML = row(l); stats(); };
  $('#ad-r').onclick = e => sure(e.currentTarget, t('aResetQ'), () => { admReset(); toast(t('savedOk')); go('admin', 1); });
  $('#ad-l').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const li = b.closest('li'), id = li.dataset.id, l = everything().find(x => x.id === id); if (b.dataset.a === 'hide') { moderate(id, 'hide', !l.hidden); toast(t(l.hidden ? 'shOk' : 'hidOk')); again(li, { ...l, hidden: !l.hidden }); $(`[data-id="${id}"] [data-a=hide]`).focus(); } else sure(b, t('aDelQ'), async () => { b.disabled = true; try { if (l.demo) moderate(id, 'del'); else await unpublish(id); toast(t('delOk')); draw(); } catch (x) { b.disabled = false; toast(t('loadErr')); } }); };
  $('#ad-l').onchange = e => { const i = e.target.closest('[data-f]'); if (!i) return; const li = i.closest('li'), id = li.dataset.id; if (i.dataset.f === 'age') moderate(id, 'edit', { age: +i.value }); else { const n = +i.value.replace(/\D/g, ''); if (!(n > 0)) { i.setAttribute('aria-invalid', true); toast(t('ePrice')); return; } moderate(id, 'edit', { price: n }); } toast(t('savedOk')); again(li, everything().find(l => l.id === id)); };
}
