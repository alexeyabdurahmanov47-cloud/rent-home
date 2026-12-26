// Тестовые аккаунты: ники и заходы придуманы, это не посетители сайта. Показаны в админке отдельно, в счётчик не входят.
const N = ['velqro', 'luvex', 'aerix', 'nexora', 'vaylo', 'moonvex', 'хус хус хус', 'донк', 'симпл', 'узбекджигит', 'алишер', 'z1vert', 'abdulloh', 'Дина', 'Бобик', 'ргы', 'qween', 'milkaa', 'sussy', 'cutiq', 'babyy', 'l0vly', 'yuyuu', 'ninni', 'fifi', 'chuchu', 'kxtti', 'pookie', 'bubba', 'lalaa', 'miumiu', 'zowie', 'dollie', 'sweeti', 'pinkyy', 'xixii', 'wuwu', 'lussy', 'moonii', 't0t0', 'kookie', 'luvv', 'shushu', 'bibiq', 'yumii', 'meoww', 'qutie', 'nyxie', 'tinii', 'uwuu'];
const r = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); }, T0 = Date.UTC(2026, 11, 10), T1 = Date.UTC(2026, 11, 26, 12), H = 36e5, TZ = 5 * H, D = 24 * H;
const LAST = Date.UTC(2026, 11, 26), dayOf = v => Math.floor((v + TZ) / D) * D, at = (day, i, k) => day - TZ + Math.floor((9 + r(i, k) * (day === LAST ? 11 : 14.5)) * 60) * 6e4;
// Первый заход — день регистрации, остальные разбросаны до 26 декабря 2026.
export const TEST = N.map((nick, i) => {
  const d0 = dayOf(Math.round(T0 + r(i, 1) * (T1 - T0))), n = 1 + Math.floor(r(i, 4) ** 2 * 18), log = [at(d0, i, 9)]; for (let k = 1; k < n; k++) { const v = at(d0 + Math.floor(r(i, 20 + k) * ((LAST - d0) / D + 1)) * D, i, 60 + k); log.push(Math.max(v, log[0] + 6e5 * k)); } log.sort((a, b) => a - b);
  return { test: true, nick, id: 'AR-' + String(10000000 + Math.floor(r(i, 2) * 89999999)), created: log[0], last: log.at(-1), visits: log.length };
});
