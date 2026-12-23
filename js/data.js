// Демо-данные ARBITA: города, районы и правила, по которым собираются объявления.
// Город: [страна, ru, en, uz, широта, долгота, цена 1-комн. квартиры в млн сум/мес, районы [ru, en|uz, lat, lon]]
export const CITIES = {
  tashkent: ['UZ', 'Ташкент', 'Tashkent', 'Toshkent', 41.3111, 69.2797, 5.2, [
    ['Сквер Амира Темура', 'Amir Temur xiyoboni', 41.3135, 69.2838], ['Алайский базар', 'Oloy bozori', 41.3188, 69.2822],
    ['Чорсу', 'Chorsu', 41.3247, 69.2372], ['Лабзак', 'Labzak', 41.3322, 69.2655], ['Ц-1', 'C-1', 41.3122, 69.2921],
    ['Проспект Навои', 'Navoiy shoh ko‘chasi', 41.3178, 69.2515], ['Минор', 'Minor', 41.3372, 69.2768],
    ['Хадра', 'Xadra', 41.3231, 69.2446], ['Мирабад', 'Mirobod', 41.3012, 69.2795], ['Чиланзар', 'Chilonzor', 41.2790, 69.2060],
    ['Сергели', 'Sergeli', 41.2270, 69.2200], ['Мирзо-Улугбек', 'Mirzo Ulug‘bek', 41.3290, 69.3350],
    ['Юнусабад', 'Yunusobod', 41.3650, 69.2880], ['Яккасарай', 'Yakkasaroy', 41.2870, 69.2560],
    ['Учтепа', 'Uchtepa', 41.2960, 69.1750], ['Яшнабад', 'Yashnobod', 41.2950, 69.3330]]],
  samarkand: ['UZ', 'Самарканд', 'Samarkand', 'Samarqand', 39.6547, 66.9758, 3.4, [['Регистан', 'Registon', 39.6560, 66.9790], ['Университетский бульвар', 'Universitet xiyoboni', 39.6500, 66.9600]]],
  bukhara: ['UZ', 'Бухара', 'Bukhara', 'Buxoro', 39.7747, 64.4286, 2.9, [['Ляби-Хауз', 'Labi Hovuz', 39.7735, 64.4205]]],
  fergana: ['UZ', 'Фергана', 'Fergana', 'Farg‘ona', 40.3864, 71.7864, 2.8, [['Центр', 'Markaz', 40.3880, 71.7830]]],
  namangan: ['UZ', 'Наманган', 'Namangan', 'Namangan', 40.9983, 71.6726, 2.6, [['Парк Бабура', 'Bobur bog‘i', 41.0000, 71.6680]]],
  nukus: ['UZ', 'Нукус', 'Nukus', 'Nukus', 42.4531, 59.6103, 2.3, [['Центр', 'Markaz', 42.4600, 59.6150]]],
  almaty: ['KZ', 'Алматы', 'Almaty', 'Olmaota', 43.2389, 76.8897, 6.1, [['Бостандык', 'Bostandyk', 43.2220, 76.9100], ['Алмалы', 'Almaly', 43.2540, 76.9180]]],
  astana: ['KZ', 'Астана', 'Astana', 'Ostona', 51.1280, 71.4304, 5.6, [['Есиль', 'Yesil', 51.1250, 71.4250]]],
  bishkek: ['KG', 'Бишкек', 'Bishkek', 'Bishkek', 42.8746, 74.5698, 5.0, [['Проспект Чуй', 'Chuy Avenue', 42.8760, 74.6050], ['Джал', 'Djal', 42.8330, 74.5720]]],
  dushanbe: ['TJ', 'Душанбе', 'Dushanbe', 'Dushanbe', 38.5598, 68.7870, 4.3, [['Проспект Рудаки', 'Rudaki Avenue', 38.5770, 68.7850]]],
  moscow: ['RU', 'Москва', 'Moscow', 'Moskva', 55.7558, 37.6173, 9.4, [['Хамовники', 'Khamovniki', 55.7300, 37.5760], ['Измайлово', 'Izmailovo', 55.7890, 37.7800], ['Сокол', 'Sokol', 55.8050, 37.5150]]],
  spb: ['RU', 'Санкт-Петербург', 'Saint Petersburg', 'Sankt-Peterburg', 59.9343, 30.3351, 6.9, [['Петроградская сторона', 'Petrogradsky', 59.9650, 30.3060], ['Купчино', 'Kupchino', 59.8430, 30.3780]]],
  kazan: ['RU', 'Казань', 'Kazan', 'Qozon', 55.7963, 49.1088, 4.9, [['Вахитовский', 'Vakhitovsky', 55.7880, 49.1300]]],
  istanbul: ['TR', 'Стамбул', 'Istanbul', 'Istanbul', 41.0082, 28.9784, 9.8, [['Кадыкёй', 'Kadıköy', 40.9850, 29.0400], ['Бешикташ', 'Beşiktaş', 41.0520, 29.0050]]],
  antalya: ['TR', 'Анталья', 'Antalya', 'Antaliya', 36.8969, 30.7133, 7.6, [['Коньяалты', 'Konyaaltı', 36.8830, 30.6500]]],
  dubai: ['AE', 'Дубай', 'Dubai', 'Dubay', 25.2048, 55.2708, 22.5, [['Дейра', 'Deira', 25.2700, 55.3250], ['Марина', 'Marina', 25.0780, 55.1420]]],
  tbilisi: ['GE', 'Тбилиси', 'Tbilisi', 'Tbilisi', 41.7151, 44.8271, 6.6, [['Ваке', 'Vake', 41.7090, 44.7600], ['Сабуртало', 'Saburtalo', 41.7280, 44.7560]]],
  baku: ['AZ', 'Баку', 'Baku', 'Boku', 40.4093, 49.8671, 5.4, [['Насими', 'Nasimi', 40.3900, 49.8450]]],
  seoul: ['KR', 'Сеул', 'Seoul', 'Seul', 37.5665, 126.9780, 9.9, [['Мапхо', 'Mapo', 37.5600, 126.9080], ['Каннам', 'Gangnam', 37.5000, 127.0370]]],
  tokyo: ['JP', 'Токио', 'Tokyo', 'Tokio', 35.6762, 139.6503, 8.6, [['Сибуя', 'Shibuya', 35.6620, 139.7000], ['Асакуса', 'Asakusa', 35.7140, 139.7950]]],
  shanghai: ['CN', 'Шанхай', 'Shanghai', 'Shanxay', 31.2304, 121.4737, 10.2, [['Цзинъань', 'Jing’an', 31.2290, 121.4480]]],
  bangkok: ['TH', 'Бангкок', 'Bangkok', 'Bangkok', 13.7563, 100.5018, 6.3, [['Сукхумвит', 'Sukhumvit', 13.7360, 100.5620]]],
  kualalumpur: ['MY', 'Куала-Лумпур', 'Kuala Lumpur', 'Kuala-Lumpur', 3.1390, 101.6869, 5.8, [['Бангсар', 'Bangsar', 3.1290, 101.6700]]],
  delhi: ['IN', 'Дели', 'Delhi', 'Dehli', 28.6139, 77.2090, 4.1, [['Хауз-Кхас', 'Hauz Khas', 28.5490, 77.2000]]],
  berlin: ['DE', 'Берлин', 'Berlin', 'Berlin', 52.5200, 13.4050, 13.4, [['Кройцберг', 'Kreuzberg', 52.4990, 13.4030], ['Панков', 'Pankow', 52.5690, 13.4020]]],
  warsaw: ['PL', 'Варшава', 'Warsaw', 'Varshava', 52.2297, 21.0122, 9.7, [['Мокотув', 'Mokotów', 52.1940, 21.0280]]],
  prague: ['CZ', 'Прага', 'Prague', 'Praga', 50.0755, 14.4378, 10.6, [['Жижков', 'Žižkov', 50.0860, 14.4600]]],
  paris: ['FR', 'Париж', 'Paris', 'Parij', 48.8566, 2.3522, 15.9, [['Бельвиль', 'Belleville', 48.8720, 2.3850]]],
  barcelona: ['ES', 'Барселона', 'Barcelona', 'Barselona', 41.3874, 2.1686, 14.8, [['Грасия', 'Gràcia', 41.4030, 2.1560]]],
  rome: ['IT', 'Рим', 'Rome', 'Rim', 41.9028, 12.4964, 12.7, [['Трастевере', 'Trastevere', 41.8880, 12.4680]]],
  london: ['GB', 'Лондон', 'London', 'London', 51.5072, -0.1276, 27.5, [['Кэмден', 'Camden', 51.5390, -0.1420], ['Гринвич', 'Greenwich', 51.4790, -0.0050]]],
  newyork: ['US', 'Нью-Йорк', 'New York', 'Nyu-York', 40.7128, -74.0060, 41.0, [['Бруклин', 'Brooklyn', 40.6780, -73.9500], ['Астория', 'Astoria', 40.7640, -73.9230]]],
  toronto: ['CA', 'Торонто', 'Toronto', 'Toronto', 43.6532, -79.3832, 19.8, [['Кенсингтон', 'Kensington', 43.6540, -79.4010]]],
  cairo: ['EG', 'Каир', 'Cairo', 'Qohira', 30.0444, 31.2357, 3.6, [['Маади', 'Maadi', 29.9600, 31.2700]]],
  saopaulo: ['BR', 'Сан-Паулу', 'São Paulo', 'San-Paulu', -23.5505, -46.6333, 7.2, [['Пиньейрос', 'Pinheiros', -23.5640, -46.6920]]],
  buenosaires: ['AR', 'Буэнос-Айрес', 'Buenos Aires', 'Buenos-Ayres', -34.6037, -58.3816, 6.7, [['Палермо', 'Palermo', -34.5800, -58.4250]]],
  sydney: ['AU', 'Сидней', 'Sydney', 'Sidney', -33.8688, 151.2093, 24.6, [['Ньютаун', 'Newtown', -33.8970, 151.1790]]],
  capetown: ['ZA', 'Кейптаун', 'Cape Town', 'Keyptaun', -33.9249, 18.4241, 7.9, [['Обсерватори', 'Observatory', -33.9380, 18.4700]]],
};

export const TYPES = ['apartment', 'room', 'house', 'dorm', 'garage', 'office', 'shop', 'warehouse', 'building'];
export const HOME = new Set(['apartment', 'room', 'house', 'dorm']);
// С какого возраста сдают: 0 — любой возраст. До 18 лет договор подписывает родитель или опекун.
export const AGES = [0, 14, 16, 18, 21, 25];
export const FLAGS = ['nodep', 'furnished', 'pets', 'kids', 'students', 'foreigners'];

// Официальные курсы ЦБ Узбекистана на 23.12.2026: сколько сум стоит 1 единица
export const RATES = { date: '23.12.2026', UZS: 1, USD: 12058.04, EUR: 12900.90, RUB: 146.08, KZT: 26.01, KGS: 137.84, TJS: 1300.06, TRY: 234.30, AED: 3282.80, GBP: 15427.06, CNY: 1798.28, KRW: 9.01, JPY: 74.61, GEL: 4668.23 };

export function rng(seed) { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const HOSTS = ['Азиз', 'Мадина', 'Тимур', 'Нигора', 'Олег', 'Севара', 'Марк', 'Лола', 'Рустам', 'Елена', 'Жасур', 'Анна'];
const HOSTS_L = ['Aziz', 'Madina', 'Timur', 'Nigora', 'Oleg', 'Sevara', 'Mark', 'Lola', 'Rustam', 'Elena', 'Jasur', 'Anna'];

// Тип и число комнат для каждого места в городе, по кругу
const PLAN = [['apartment', 1], ['apartment', 2], ['room', 1], ['office', 3], ['apartment', 1], ['shop', 1], ['house', 4], ['apartment', 3], ['garage', 1], ['room', 1], ['warehouse', 1], ['apartment', 2], ['building', 12], ['apartment', 1], ['house', 3], ['garage', 1]];

function price(type, rooms, area, base, r) {
  const k = { apartment: .62 + .38 * rooms, room: .46, dorm: .24, house: .8 + .5 * rooms, garage: .13, office: area * .019, shop: area * .026, warehouse: area * .0062, building: area * .0105 }[type];
  const p = base * k * (.88 + r() * .26);
  return Math.max(.3, p < 3 ? Math.round(p * 20) / 20 : Math.round(p * 10) / 10) * 1e6;
}

export function demoListings() {
  const out = []; let i = 0;
  const YOUNG = new Set(['tashkent', 'samarkand', 'bukhara', 'fergana', 'namangan', 'nukus', 'almaty', 'astana', 'bishkek', 'dushanbe', 'moscow', 'kazan', 'istanbul', 'tbilisi', 'seoul', 'berlin', 'prague', 'london', 'toronto']);
  const DAY = 864e5, now = Date.now();
  for (const [key, c] of Object.entries(CITIES)) {
    c[7].forEach((d, di) => {
      const kinds = key === 'tashkent' ? [PLAN[di]] : c[7].length === 1 ? [PLAN[(i * 5 + 1) % 16], PLAN[(i * 3 + 4) % 16]] : [PLAN[(i * 7 + di * 3) % 16], ...(di ? [] : [PLAN[(i * 5 + 2) % 16]])];
      if (YOUNG.has(key) && (!di || (key === 'tashkent' && di % 5 === 2))) kinds.push(['dorm', 1]);
      kinds.forEach(([type, rooms], ki) => {
        const r = rng(key + di + ki), h = Math.floor(r() * HOSTS.length);
        const area = Math.round({ apartment: 20 + rooms * 19, room: 14, dorm: 11, house: 45 + rooms * 26, garage: 19, office: 40 + rooms * 22, shop: 58, warehouse: 420, building: 1300 }[type] * (.9 + r() * .3));
        const floors = { apartment: [5, 9, 16][Math.floor(r() * 3)], room: 5 + Math.floor(r() * 5), dorm: 4, house: 1 + (i % 2), garage: 1, office: 8 + Math.floor(r() * 10), shop: 1, warehouse: 1, building: 4 + Math.floor(r() * 3) }[type];
        const flags = FLAGS.filter((f, fi) => r() < [.42, .74, .38, .55, .62, .58][fi] && (HOME.has(type) || f === 'nodep' || f === 'foreigners'));
        const a = r(), age = type === 'dorm' ? [0, 14, 16][i % 3] : HOME.has(type) ? (a < .14 ? 0 : a < .24 ? 14 : a < .36 ? 16 : a < .78 ? 18 : a < .9 ? 21 : 25) : a < .75 ? 18 : a < .9 ? 21 : 25;
        out.push({
          id: `${key}-${di + 1}${['', 'b', 'c'][ki]}`, demo: true, type, rooms, area, floors, floor: Math.min(floors, 1 + Math.floor(r() * floors)),
          cc: c[0], city: key, d, lat: d[2] + [0, .006, -.005][ki], lon: d[3] + [0, -.004, .006][ki],
          price: price(type, rooms, area, c[6], r), age, flags,
          host: [HOSTS[h], HOSTS_L[h]], created: now - (((i * 37) % 61) / 61) * 27 * DAY - (i % 24) * 36e5 * .7, hue: Math.floor(r() * 5),
        });
        i++;
      });
    });
  }
  return out;
}
