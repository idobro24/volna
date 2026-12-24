'use strict';
{
// ---------- Память телефона ----------
const KEY = 'volna.v1';
// Фоны: имя, подпись, цвет полосы вверху экрана
const BGS = [['sunset', 'Закат', '#6E5672'], ['dawn', 'Рассвет', '#FBE0DF'], ['wave', 'Гребень', '#5E6F7C']];
const DEF = { bg: 'sunset', len: 28, plen: 5, hormones: false, ovu: true, sex: true, no: [], music: 'guitar' };
let S = { days: {}, set: { ...DEF }, buy: {}, ready: false };
let canSave = true;
function normalize(o) {
  const days = {};
  if (o && typeof o.days === 'object' && o.days) for (const k in o.days) {
    const d = o.days[k];
    if (/^\d{4}-\d\d-\d\d$/.test(k) && d && typeof d === 'object') days[k] = {
      p: [0.5, 1, 2, 3].includes(d.p) ? d.p : 0, e: !!d.e, n: String(d.n || '').slice(0, 2000),
      f: [1, 2, 3].includes(d.f) ? d.f : 0, m: String(d.m || ''), s: Array.isArray(d.s) ? d.s.map(String) : [],
      // Близость: одна запись на каждый раз, «ЧЧ:ММ» или пусто, если время не указано
      x: Array.isArray(d.x) ? d.x.slice(0, 50).map(t => (/^\d\d:\d\d$/.test(t) ? t : '')) : [] };
  }
  const t = (o && o.set) || {};
  return { days, ready: !!(o && o.ready), buy: (o && typeof o.buy === 'object' && o.buy) || {},
    set: { bg: BGS.some(b => b[0] === t.bg) ? t.bg : 'sunset', len: clamp(+t.len || 28, 15, 90), plen: clamp(+t.plen || 5, 1, 12), hormones: !!t.hormones, ovu: t.ovu !== false, sex: t.sex !== false, no: Array.isArray(t.no) ? t.no.map(String) : [], music: TUNES.some(x => x[0] === t.music) ? t.music : 'guitar' } };
}
function load() { try { const raw = localStorage.getItem(KEY); if (raw) S = normalize(JSON.parse(raw)); } catch (e) { canSave = false; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; toast('Телефон не даёт сохранить запись'); } }

// ---------- Помощники ----------
const $ = s => document.querySelector(s);
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dt = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const today = () => key(new Date());
const add = (k, n) => { const d = dt(k); d.setDate(d.getDate() + n); return key(d); };
const diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const fmt = (k, o = { day: 'numeric', month: 'long' }) => dt(k).toLocaleDateString('ru-RU', o);
const word = (n, a, b, c) => { const x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 12 || y > 14) ? b : c; };
const times = n => n + ' ' + word(n, 'раз', 'раза', 'раз');
const xs = k => (S.set.sex && S.days[k] && S.days[k].x) || [];
/* Сердечек столько, сколько раз: первое сверху, дальше по кругу: вправо, влево, вправо */
const hearts = n => { if (!n) return ''; const st = Math.min(33, 360 / n); return `<i class="hs${n > 11 ? ' many' : ''}" aria-hidden="true">${Array.from({ length: n }, (_, j) => { const a = (j % 2 ? (j + 1) / 2 : -j / 2) * st * Math.PI / 180; return `<i style="left:${(50 + 50 * Math.sin(a)).toFixed(1)}%;top:${(50 - 50 * Math.cos(a)).toFixed(1)}%">♥\uFE0E</i>`; }).join('')}</i>`; };
const heart = (a, n) => `<button class="hb${n ? ' on' : ''}" data-a="${a}" aria-label="Отметить близость${n ? ', уже ' + times(n) : ''}">${icon('cycle')}${n ? `<b>${n}</b>` : ''}</button>`;
const days = n => n + ' ' + word(n, 'день', 'дня', 'дней');
const ICONS = {
  today: 'M3 14c3-5 6-5 9 0s6 5 9 0M3 19c3-3 6-3 9 0s6 3 9 0M16 6.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0', cal: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
  food: 'M12 8c-3-3-8-1-8 4 0 5 4 9 6 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 6-4 6-9 0-5-5-7-8-4zM12 8c0-3 1-5 4-5', move: 'M13 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 9l-1 6 4 3 1 4M11 15l-3 3-3 3M12 9l4 3h3M12 9l-4 2-1 3',
  cycle: 'M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 6-8 11-8 11z', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11.200v5.300M12 7.600v.010', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14' };
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

// ---------- Расчёт цикла ----------
const bleed = k => (S.days[k] ? S.days[k].p : 0) >= 1;

// Месячные: дни с кровью, между которыми не больше одного дня пропуска
function periods() {
  const list = [];
  Object.keys(S.days).filter(bleed).sort().forEach(k => {
    const last = list[list.length - 1];
    if (last && diff(last.end, k) <= 2) last.end = k; else list.push({ start: k, end: k });
  });
  list.forEach(p => { p.closed = !!S.days[p.end].e; p.len = diff(p.start, p.end) + 1; });
  return list;
}
function cycles(ps = periods()) {
  return ps.slice(1).map((p, i) => ({ start: ps[i].start, len: diff(ps[i].start, p.start), plen: ps[i].len })).filter(c => c.len >= 15 && c.len <= 90);
}
const mean = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
function model() {
  const ps = periods(), cs = cycles(ps), six = cs.slice(-6);
  const known = ps.filter(p => p.closed || p.len > 1).slice(-6);
  const L = six.length >= 2 ? mean(six.map(c => c.len)) : S.set.len;
  const P = known.length >= 2 ? mean(known.map(p => p.len)) : S.set.plen;
  const last = ps[ps.length - 1] || null, now = today();
  let next = null, late = 0;
  if (last && !S.set.hormones && diff(last.start, now) <= 90) {
    next = add(last.start, L);
    late = Math.max(0, diff(next, now));
  }
  return { ps, cs, six, L, P: Math.min(P, L - 8), last, next, late, sure: six.length >= 2 };
}
// Что за день: номер, фаза, прогноз ли это
function info(k, m) {
  const now = today();
  let start = null, end = null, forecast = false, per = null;
  for (const p of m.ps) if (p.start <= k) { start = p.start; per = p; }
  if (!start) return { ph: 'none', day: 0 };
  const idx = m.ps.indexOf(per);
  if (idx < m.ps.length - 1) end = m.ps[idx + 1].start;
  if (S.set.hormones) return { ph: bleed(k) ? 'men' : 'none', day: diff(start, k) + 1 };
  if (!end) {
    if (!m.next) return { ph: bleed(k) ? 'men' : 'none', day: diff(start, k) + 1 };
    end = m.next;
    if (k >= end) {
      if (k <= now) return { ph: 'late', day: diff(start, k) + 1 };
      // Дни впереди: если месячные задержались, считаем, что они начнутся завтра
      const base = m.late > 0 || end <= now ? add(now, 1) : end;
      const n = Math.floor(diff(base, k) / m.L);
      start = add(base, n * m.L); end = add(start, m.L); forecast = true; per = null;
    }
  }
  const day = diff(start, k) + 1, left = diff(k, end);
  let men = bleed(k);
  if (!men && forecast) men = day <= m.P;
  if (!men && per && per === m.last && !per.closed && k > per.end) { men = day <= m.P; if (men && k > now) forecast = true; }
  if (k > now) forecast = true;
  const ph = men ? 'men' : left > 16 ? 'fol' : left >= 12 ? 'ovu' : 'lut';
  return { ph, day, left, forecast, len: diff(start, end) };
}

// ---------- Перо ----------
// Картинка feather.webp. SPINE — высота стержня в 33 точках слева направо (0 — верх картинки, 1 — низ),
// по ней огонёк сегодняшнего дня ложится точно на перо.
const SPINE = [0.882, 0.888, 0.889, 0.882, 0.869, 0.848, 0.819, 0.781, 0.738, 0.689, 0.635, 0.580, 0.525, 0.473, 0.425, 0.383, 0.348, 0.319, 0.298, 0.292, 0.298, 0.314, 0.340, 0.374, 0.419, 0.477, 0.545, 0.621, 0.701, 0.776, 0.836, 0.869, 0.876];
const SPINE_FROM = 0.0242, SPINE_TO = 0.9782;
function sea(m, k) {
  const W = 390, H = 158, i = info(k, m), L = i.len || m.L, F = { x: 4, y: 26, w: 382, h: 66 };
  const pic = `<image class="feather" href="feather.webp" x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" preserveAspectRatio="none"/>`;
  if (i.ph === 'none' || S.set.hormones) return `<svg class="sea" viewBox="0 0 ${W} ${H - 34}" aria-hidden="true">${pic}</svg>`;
  const x = d => F.x + F.w * (SPINE_FROM + (SPINE_TO - SPINE_FROM) * (d - 1) / (L - 1));
  const y = d => { const q = (d - 1) / (L - 1) * (SPINE.length - 1), n = Math.min(SPINE.length - 2, Math.floor(q)); return F.y + F.h * (SPINE[n] + (SPINE[n + 1] - SPINE[n]) * (q - n)); };
  const parts = [['men', 1, m.P], ['fol', m.P + 1, L - 16], ['ovu', Math.max(m.P + 1, L - 15), L - 11], ['lut', Math.max(m.P + 1, L - 10), L]].filter(p => p[2] - p[1] >= 2);
  const names = parts.map(p => `<text x="${clamp(x((p[1] + p[2]) / 2), 46, W - 40).toFixed(0)}" y="138" text-anchor="middle" font-size="14" letter-spacing=".2" font-weight="${i.ph === p[0] ? 400 : 300}" opacity="${i.ph === p[0] ? 1 : .88}" fill="var(--on)">${PHASES[p[0]].short}</text>`).join('');
  const d = clamp(i.day, 1, L), px = x(d).toFixed(1), py = y(d).toFixed(1);
  return `<svg class="sea" viewBox="0 0 ${W} ${H}" role="img" aria-label="День ${i.day} цикла на пере">
<defs><radialGradient id="glow"><stop offset="0" style="stop-color:var(--spark)" stop-opacity=".95"/><stop offset=".28" style="stop-color:var(--spark)" stop-opacity=".45"/><stop offset="1" style="stop-color:var(--spark)" stop-opacity="0"/></radialGradient></defs>
${pic}<circle cx="${px}" cy="${py}" r="20" fill="url(#glow)"/><circle cx="${px}" cy="${py}" r="3.8" fill="var(--dot)"/>${names}</svg>`;
}

// ---------- Экраны ----------
let tab = 'today', view = today(), month = today().slice(0, 7), exTag = '', lastDay = today();
const TABS = [['today', 'Сегодня'], ['cal', 'Календарь'], ['food', 'Продукты'], ['move', 'Движение'], ['cycle', 'Мой цикл']];
const list = (a, c) => `<ul class="dot ${c || ''}">${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
const title = (t, extra = '') => `<header class="top"><h1>${t}</h1>${extra || gear()}</header>`;
const gear = () => `<span class="tools"><button class="icon" data-a="info" aria-label="О приложении и связь">${icon('info')}</button><button class="icon" data-a="settings" aria-label="Настройки">${icon('gear')}</button></span>`;

function week() {
  const w = (dt(view).getDay() + 6) % 7, mon = add(view, -w), m = model();
  return `<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(n => {
    const k = add(mon, n);
    return `<button data-a="view" data-k="${k}" class="${k === view ? 'on' : ''}" ${k === view ? 'aria-current="date"' : ''} aria-label="${fmt(k)}">${fmt(k, { weekday: 'short' }).toLowerCase()}<b class="${mark(k, m)}">${dt(k).getDate()}${hearts(xs(k).length)}</b></button>`;
  }).join('')}</div>`;
}
function mark(k, m) {
  const i = info(k, m), c = [];
  if (bleed(k)) c.push('d-men');
  else if (i.ph === 'men') c.push('d-exp');
  else if (i.ph === 'ovu' && S.set.ovu) c.push('d-ovu');
  if (k === today()) c.push('d-today');
  const d = S.days[k];
  if (d && (d.m || d.f || d.n || d.s.length || d.p === .5)) c.push('mark');
  return c.join(' ');
}
function headline(k, i, m) {
  if (i.ph === 'none' && !i.day) return ['Отметь начало', 'и волна оживёт'];
  if (S.set.hormones) return ['День ' + i.day, 'с начала последнего кровотечения'];
  if (i.ph === 'none') return ['День ' + i.day, 'месячных давно не было, прогноз не строю'];
  if (i.ph === 'late') { const n = diff(m.next, k); return n ? ['Задержка ' + n + ' ' + word(n, 'день', 'дня', 'дней'), 'ждали ' + fmt(m.next)] : ['День ' + i.day, 'месячные могут начаться сегодня']; }
  if (i.ph === 'men') return ['День ' + i.day, i.forecast && k > today() ? 'вероятно, месячные' : 'идут месячные'];
  return ['День ' + i.day, 'до месячных примерно ' + days(i.left)];
}
function vToday() {
  const m = model(), i = info(view, m), [h, sub] = headline(view, i, m), now = today(), past = view <= now;
  const P = PHASES[i.ph === 'none' ? 'fol' : i.ph], has = i.ph !== 'none';
  let acts = '';
  if (past) {
    const cur = m.last && m.last.start <= view && diff(m.last.end, view) <= Math.max(3, m.P) && !m.last.closed && (bleed(view) || i.ph === 'men');
    acts = cur
      ? `<button class="btn men" data-a="end">Последний день</button>`
      : bleed(view) ? '' : `<button class="btn men" data-a="start">Месячные начались</button>`;
    acts += `<button class="btn alt" data-a="log" data-k="${view}">${S.set.sex ? 'Отметить' : icon('plus') + 'Отметить день'}</button>`;
    if (S.set.sex) acts += heart('sex', xs(view).length);
  }
  const ask = m.last && !m.last.closed && !S.set.hormones && m.last.len < m.P && diff(m.last.start, now) >= m.P && view === now;
  const e = S.days[view], food = has ? pickFood([i.ph]).slice(0, 4) : [], set = pickSet(i.ph, view);
  return `<div class="hero"><div class="in"><header class="top"><div class="soft">${fmt(view, { weekday: 'long', day: 'numeric', month: 'long' })}</div>${gear()}</header>${week()}</div>
<div class="say"><h1>${h}</h1><p>${sub}</p></div>${sea(m, view)}</div>
<div class="row acts">${acts || `<button class="btn alt" data-a="view" data-k="${now}">Вернуться к сегодня</button>`}</div>
<div class="stack" style="margin-top:16px">
${ask ? `<section class="card"><h3>Когда закончились месячные?</h3><p class="soft small">Начались ${fmt(m.last.start)}. Так прогноз станет точнее.</p><input type="date" id="endDate" aria-label="Последний день месячных" min="${m.last.start}" max="${now}" value="${add(m.last.start, m.P - 1)}"><button class="btn wide" data-a="endDate">Сохранить</button></section>` : ''}
${S.set.hormones ? `<section class="card"><h2>На гормональной контрацепции</h2><p>Обычно овуляции нет, поэтому фазы не показываю: гормоны даёт препарат. Кровотечение в перерыве похоже на месячные, но устроено иначе. Отметки и продукты работают как обычно.</p></section>`
  : has ? `<section class="card phase ${i.ph}"><h2>${P.name}</h2><p>${P.now}</p><div class="duo"><div><h3>Обычно легче</h3>${list(P.easy)}</div><div><h3>Бывает сложнее</h3>${list(P.hard)}</div></div><p>${P.self}</p>${m.sure ? '' : '<p class="small soft">Мы с тобой только знакомимся, поэтому расчёт примерный. После двух полных циклов он подстроится под тебя.</p>'}</section>` : ''}
${food.length ? `<section class="card"><div class="head"><h3>Что приготовить</h3><button class="link" data-a="tab" data-t="food">На неделю</button></div><p>${food.map(f => f[0].split(/[,:]/)[0].toLowerCase()).join(', ').replace(/^./, c => c.toUpperCase())}</p><p class="soft">Например: ${pickMeals([i.ph]).slice(0, 2).map(x => x[0].toLowerCase()).join(' или ')}.</p></section>` : ''}
<button class="ex setrow" data-a="set1" data-id="${set.id}"><img src="set-${set.id}.webp" alt="" width="1080" height="720"><span><b>${set.name}</b><span class="soft small">${set.when}. ${setMin(set)}</span></span></button>
</div>`;
}

function vCal() {
  const m = model(), [y, mo] = month.split('-').map(Number), first = new Date(y, mo - 1, 1, 12), n = new Date(y, mo, 0).getDate(), off = (first.getDay() + 6) % 7;
  let c = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(d => `<span>${d}</span>`).join('') + '<i></i>'.repeat(off);
  for (let d = 1; d <= n; d++) { const k = month + '-' + pad(d); c += `<button data-a="log" data-k="${k}" class="${mark(k, m)}" aria-label="${fmt(k)}${xs(k).length ? ', близость: ' + times(xs(k).length) : ''}">${d}${hearts(xs(k).length)}</button>`; }
  const name = first.toLocaleDateString('ru-RU', { month: 'long' }).replace(/^./, x => x.toUpperCase()) + ' ' + y;
  const soon = m.next && m.late === 0 ? `Следующие месячные примерно ${fmt(m.next)}${m.sure ? '' : ', расчёт пока приблизительный'}.` : m.late ? `Месячные ждали ${fmt(m.next)}. Как начнутся, отметь, и прогноз пересчитается.` : '';
  return title('Календарь') + `<div class="stack"><section class="card"><div class="head"><button class="icon" data-a="mon" data-n="-1" aria-label="Предыдущий месяц">${icon('left')}</button><h2>${name}</h2><button class="icon" data-a="mon" data-n="1" aria-label="Следующий месяц">${icon('right')}</button></div><div class="cal">${c}</div>
<div class="key"><span><i class="d-men"></i>месячные</span>${S.set.hormones ? '' : `<span><i class="d-exp"></i>прогноз</span>${S.set.ovu ? '<span><i class="d-ovu"></i>примерно овуляция</span>' : ''}`}${S.set.sex ? '<span><i class="hk">♥\uFE0E</i>близость</span>' : ''}</div></section>
${soon ? `<section class="card"><p>${soon}</p></section>` : ''}
<p class="soft small">Нажми на любой день, чтобы отметить месячные, симптомы или настроение, в том числе за прошлые месяцы.</p>
${S.set.ovu && !S.set.hormones ? '<p class="soft small">Дни овуляции — только ориентир. Они не защищают от беременности: она возможна и в другие дни.</p>' : ''}</div>`;
}

// ---------- Продукты ----------
const fits = f => (f === 'milk-only' ? S.set.no.includes('dairy') : !f.split(' ').some(x => S.set.no.includes(x)));
const pickFood = phs => FOODS.filter(f => fits(f[3]) && f[2].split(' ').some(p => phs.includes(p === 'men' && phs.includes('late') ? 'late' : p) || (phs.includes('late') && p === 'lut')));
const pickMeals = phs => MEALS.filter(f => fits(f[2]) && f[1].split(' ').some(p => phs.includes(p) || (phs.includes('late') && p === 'lut')));
function plan() {
  const m = model(), now = today(), d = [0, 1, 2, 3, 4, 5, 6].map(n => { const k = add(now, n), i = info(k, m); return { k, ph: i.ph === 'none' ? 'fol' : i.ph }; });
  const count = {};
  d.forEach(x => { count[x.ph] = (count[x.ph] || 0) + 1; });
  const phs = Object.keys(count).filter(p => count[p] >= 2 || Object.keys(count).length === 1).sort((a, b) => count[b] - count[a]);
  // Сначала то, что подходит нескольким фазам недели, и не больше 14 пунктов
  const share = f => f[2].split(' ').reduce((s, p) => s + (count[p] || 0) + (p === 'lut' ? count.late || 0 : 0), 0);
  const main = pickFood(phs).sort((a, b) => share(b) - share(a)).slice(0, 14);
  return { d, phs, items: main, meals: pickMeals(phs).slice(0, 5) };
}
const NO = [['meat', 'Без мяса'], ['fish', 'Без рыбы'], ['dairy', 'Без молочного'], ['egg', 'Без яиц'], ['nut', 'Без орехов'], ['gluten', 'Без глютена']];
const weekKey = () => { const n = today(); return add(n, -((dt(n).getDay() + 6) % 7)); };
function vFood() {
  const p = plan(), b = S.buy.w === weekKey() ? S.buy.items || [] : [];
  const names = p.phs.map(x => PHASES[x].name.toLowerCase());
  return title('Продукты') + `<div class="stack">
<section class="card"><p>${S.set.hormones || info(today(), model()).ph === 'none' ? 'Простой разнообразный список на ближайшие семь дней.' : 'Список на семь дней вперёд. Впереди: ' + names.join(', потом ') + '.'}</p>${S.set.hormones ? '' : `<div class="strip">${p.d.map(x => `<div class="${x.ph}">${fmt(x.k, { weekday: 'short' })}<br><b>${dt(x.k).getDate()}</b></div>`).join('')}</div>`}</section>
<section class="card"><div class="head"><h2>Список покупок</h2><button class="link" data-a="copyFood">Скопировать</button></div>
${FOOD_GROUPS.map(g => { const a = p.items.filter(f => f[1] === g); return a.length ? `<h3 style="margin-top:16px">${g}</h3><ul class="food">${a.map(f => `<li><label><input type="checkbox" data-buy="${f[0]}" ${b.includes(f[0]) ? 'checked' : ''}><span><b>${f[0]}</b><small>${f[4]}</small></span></label></li>`).join('')}</ul>` : ''; }).join('')}</section>
<section class="card"><h2>Идеи блюд</h2>${list(p.meals.map(x => x[0]), 'fol')}</section>
<section class="card"><h3>Что не предлагать</h3><div class="chips">${NO.map(([v, t]) => `<button class="chip" style="background-clip:padding-box" data-a="no" data-v="${v}" aria-pressed="${S.set.no.includes(v)}">${t}</button>`).join('')}</div></section>
<p class="soft small">Доказанной «диеты по фазам» нет, и есть строго по списку не нужно. Это обычная сытная еда, подобранная под самочувствие недели. Если есть аллергия, болезнь или назначенная диета, слушай врача.</p></div>`;
}

// ---------- Движение ----------
function pickEx(tag, ph) {
  const n = Math.floor(dt(today()) / 864e5);
  if (tag === 'all') return EXERCISES;
  if (tag) return EXERCISES.filter(e => e.tags.split(' ').includes(tag));
  const a = EXERCISES.filter(e => e.ph.split(' ').includes(ph === 'none' ? 'fol' : ph));
  return a.map((_, i) => a[(i + n) % a.length]).slice(0, 4);
}
const pose = (e, ph) => {
  // Фигура стоит на линии пола (y = 152) и вписана в поле 248 × 142
  const k = Math.min(248 / e.size[0], 142 / e.size[1]), w = e.size[0] * k, h = e.size[1] * k, x = (280 - w) / 2;
  const wall = e.id === 'wall' ? `<path d="M${(x + w * .875).toFixed(1)} 8V152" stroke="var(--c)" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>` : '';
  return `<div class="pic ${ph}"><svg viewBox="0 0 280 162" role="img" aria-label="${e.name}"><path d="M16 152H264" stroke="var(--c)" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>${wall}<image href="ex-${e.id}.webp" x="${x.toFixed(1)}" y="${(153 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/></svg></div>`;
};
const dur = s => s < 60 ? s + '\u00a0сек' : s % 60 ? Math.floor(s / 60) + '\u00a0мин ' + s % 60 + '\u00a0сек' : s / 60 + '\u00a0мин';
const exCard = (e, ph) => `<button class="ex" data-a="ex" data-id="${e.id}">${pose(e, ph === 'none' ? 'fol' : ph)}<span><b>${e.name}</b><span class="soft small">${e.about}. ${dur(e.sec)}</span></span></button>`;
function vMove() {
  const i = info(today(), model());
  const best = pickSet(i.ph, today()).id;
  return title('Движение') + `<div class="stack"><div class="sets">${SETS.map(s => `<button class="set" data-a="set1" data-id="${s.id}"><img src="set-${s.id}.webp" alt="" width="1080" height="720"><span><b>${s.name}</b><span class="soft small">${s.when}. ${setMin(s)}${s.id === best ? '<em>Подойдёт сегодня</em>' : ''}</span></span></button>`).join('')}</div>
<p class="soft small">Любой комплекс можно выбрать в любой день, если тебе в нём хорошо. Это идеи, а не расписание тренировок.</p>
<h2 class="part">Отдельные упражнения</h2><div class="chips">${EX_TAGS.map(([v, t]) => `<button class="chip" data-a="tag" data-v="${v}" aria-pressed="${exTag === v}">${t}</button>`).join('')}</div>
${pickEx(exTag, i.ph).map(e => exCard(e, i.ph)).join('')}
<p class="soft small">Во время месячных двигаться можно, если есть желание. Регулярное движение у многих заметно уменьшает боль. Делай без боли и рывков. При беременности, травмах или болезнях сначала спроси врача.</p></div>`;
}
// ---------- Комплексы ----------
const LEAD = 8; // секунд, чтобы устроиться в новой позе
const setMin = s => 'Около\u00a0' + Math.round(s.steps.reduce((n, x) => n + x.sec + LEAD, 0) / 60) + '\u00a0мин';
function pickSet(ph, k) {
  const d = S.days[k], tired = d && (d.f === 1 || d.s.some(x => /Боль внизу|Сильная боль|Поясница/.test(x)));
  return tired ? SETS[0] : SETS.find(s => s.ph.split(' ').includes(ph)) || SETS[1];
}
let play = null, bell = null, lock = null, sound = true;
// Музыка своя, записана для «Волны». В файле 80 секунд по кругу и ещё 2 с повтора, чтобы не было слышно шва.
let tune = null; const tuneData = {};
function wakeAudio() {
  try { bell = bell || new (window.AudioContext || window.webkitAudioContext)(); if (bell.state !== 'running') bell.resume(); } catch (e) { bell = null; }
  // С нашей музыкой звук слышен и в беззвучном режиме; без неё не мешаем музыке из других приложений
  try { if (navigator.audioSession) navigator.audioSession.type = S.set.music === 'off' ? 'ambient' : 'playback'; } catch (e) { /* не поддерживается */ }
}
function musicStop(sec = 1.2) {
  const t = tune; tune = null; if (!t) return;
  if (t.el) { t.el.pause(); return; }
  if (!t.src) return;
  const n = bell.currentTime; t.g.gain.cancelScheduledValues(n); t.g.gain.setValueAtTime(t.g.gain.value, n); t.g.gain.linearRampToValueAtTime(0, n + sec); t.src.stop(n + sec + .1);
}
async function musicStart() {
  const id = S.set.music;
  if (tune && tune.id === id) return;
  musicStop(.6);
  if (id === 'off' || !sound || !bell) return;
  const t = tune = { id }, url = `music-${id}.mp3`;
  try {
    if (!tuneData[id]) { for (const k in tuneData) delete tuneData[k]; const r = await fetch(url); if (!r.ok) throw 0; const raw = await r.arrayBuffer(); tuneData[id] = await new Promise((ok, no) => bell.decodeAudioData(raw, ok, no)); }
    if (tune !== t) return;
    const s = bell.createBufferSource(), g = bell.createGain(), n = bell.currentTime;
    s.buffer = tuneData[id]; s.loop = true; s.loopStart = 1; s.loopEnd = 81;
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.8, n + 2.5);
    s.connect(g).connect(bell.destination); s.start(0, 0); t.src = s; t.g = g;
  } catch (e) {
    if (tune !== t) return;
    t.el = new Audio(url); t.el.loop = true; t.el.play().catch(() => { if (tune === t) { tune = null; toast('Музыка не загрузилась'); } });
  }
}
function ding() {
  if (!sound || !bell) return;
  const t = bell.currentTime;
  [[528, .16], [792, .06]].forEach(([f, v]) => {
    const o = bell.createOscillator(), g = bell.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2);
    o.connect(g).connect(bell.destination); o.start(t); o.stop(t + 2.3);
  });
}
function awake(on) {
  if (!on) { if (lock) lock.release().catch(() => {}); lock = null; return; }
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { if (play && play.id) lock = l; else l.release(); }).catch(() => {});
}
function stopPlay() { if (play) clearInterval(play.id); play = null; awake(false); musicStop(); }
function openSet(id) {
  stopPlay(); stopTimer();
  const s = SETS.find(x => x.id === id), rows = [];
  s.steps.forEach(x => { if (x.c !== 2) rows.push(x); });
  sheet(s.name, `<div id="player"><img class="cover" src="set-${s.id}.webp" alt="" width="1080" height="720"><p>${s.about}</p><button class="btn wide" data-a="play" data-id="${s.id}">Начать. ${setMin(s)}</button>
<div><h3 style="margin-bottom:10px">Музыка</h3><div class="chips" role="group" aria-label="Музыка">${TUNES.map(([v, l]) => `<button class="chip" data-a="tune" data-v="${v}" aria-pressed="${S.set.music === v}">${l}</button>`).join('')}</div><p class="soft small" style="margin-top:10px">Нажми, чтобы послушать. Выбор запомню.</p></div>
<ol class="poses">${rows.map(x => `<li><span>${x.n}</span><span class="soft small">${dur(x.sec)}${x.c ? ' × 2' : ''}</span></li>`).join('')}</ol>
<p class="soft small">Позы сменяются сами, и экран не гаснет, если телефон это умеет. Любую позу можно пропустить. Если больно или кружится голова, остановись и отдохни.</p></div>`);
}
function showStep() {
  const s = play.set, x = s.steps[play.i], n = s.steps.length;
  play.lead = true; play.left = LEAD;
  $('#player').innerHTML = `<div class="dots" role="img" aria-label="Поза ${play.i + 1} из ${n}">${s.steps.map((_, k) => `<i class="${k < play.i ? 'was' : k === play.i ? 'now' : ''}"></i>`).join('')}</div>
${x.pic ? `<div class="shot${x.pic.startsWith('set-') ? '' : ' fig'}${x.pic2 ? ' duet' : ''}"><img src="${x.pic}.webp" alt=""${x.flip ? ' class="flip"' : ''}>${x.pic2 ? `<img src="${x.pic2}.webp" alt=""><span>выдох</span><span>вдох</span>` : ''}</div>` : ''}
<div aria-live="polite"><h3 class="pose">${x.n}${x.c ? `<span class="soft small">круг ${x.c} из 2</span>` : ''}</h3><p${x.pic ? '' : ' class="big"'}>${x.t}</p></div>
<div class="timer" id="tick" role="timer"></div>
<div class="row"><button class="btn alt" data-a="pose" data-n="-1"${play.i ? '' : ' disabled'}>Назад</button><button class="btn" data-a="hold">${play.id ? 'Пауза' : 'Продолжить'}</button><button class="btn alt" data-a="pose" data-n="1">Дальше</button></div>
<button class="link" data-a="sound">${sound ? 'Выключить звук' : 'Включить звук'}</button>`;
  tick();
}
function tick() {
  const c = $('#tick'); if (!c || !play) return;
  c.innerHTML = play.lead ? `<small>Устраивайся</small>${play.left}` : Math.floor(play.left / 60) + ':' + pad(play.left % 60);
}
function run() {
  play.until = Date.now() + play.left * 1000;
  play.id = setInterval(() => {
    const l = Math.max(0, Math.ceil((play.until - Date.now()) / 1000));
    if (l === play.left && l) return;
    play.left = l; tick();
    if (l) return;
    ding();
    if (play.lead) { play.lead = false; play.left = play.set.steps[play.i].sec; play.until = Date.now() + play.left * 1000; tick(); }
    else goStep(1);
  }, 200);
  awake(true);
}
function goStep(n) {
  const on = !!play.id, s = play.set;
  clearInterval(play.id); play.id = null;
  if (play.i + n >= s.steps.length) {
    musicStop(6); stopPlay();
    $('#player').innerHTML = `<img class="cover" src="set-${s.id}.webp" alt="" width="1080" height="720"><p class="big">${s.end}</p><button class="btn wide" data-a="close">Готово</button>`;
    return;
  }
  play.i = Math.max(0, play.i + n);
  if (on) play.id = 1;
  showStep();
  if (on) run();
}
let timer = null, left = 0;
function openEx(id) {
  const e = EXERCISES.find(x => x.id === id), i = info(today(), model());
  stopTimer(); left = e.sec;
  sheet(e.name, `${pose(e, i.ph === 'none' ? 'fol' : i.ph)}<p>${e.about}.</p><ol class="steps">${e.steps.map(s => `<li>${s}</li>`).join('')}</ol><div class="timer" id="clock" role="timer">${clock()}</div><div class="row"><button class="btn" data-a="go">Начать</button><button class="btn alt" data-a="again" data-n="${e.sec}">Сначала</button></div><p class="soft small">Если стало больно, остановись.</p>`);
}
const clock = () => Math.floor(left / 60) + ':' + pad(left % 60);
function stopTimer() { clearInterval(timer); timer = null; }
function runTimer(b) {
  if (timer) { stopTimer(); b.textContent = 'Продолжить'; return; }
  if (left <= 0) return;
  const until = Date.now() + left * 1000;
  b.textContent = 'Пауза';
  timer = setInterval(() => {
    left = Math.max(0, Math.round((until - Date.now()) / 1000));
    const c = $('#clock'); if (!c) return stopTimer();
    c.textContent = clock();
    if (!left) { stopTimer(); c.textContent = 'Готово'; b.textContent = 'Начать'; if (navigator.vibrate) navigator.vibrate(200); }
  }, 250);
}

// ---------- Мой цикл ----------
function insights(m) {
  // Самочувствие по фазам считаем только по прошлым дням с отметками
  const st = {}, now = today();
  if (!S.set.hormones) Object.keys(S.days).forEach(k => {
    if (k > now) return;
    const d = S.days[k], ph = info(k, m).ph; if (ph === 'none') return;
    const x = st[ph] = st[ph] || { n: 0, f: [], c: {} };
    if (d.f || d.m || d.s.length) x.n++;
    if (d.f) x.f.push(d.f);
    [...d.s, d.m].filter(Boolean).forEach(t => { x.c[t] = (x.c[t] || 0) + 1; });
  });
  return ['men', 'fol', 'ovu', 'lut'].filter(p => st[p] && st[p].n >= 2).map(p => {
    const x = st[p], top = Object.entries(x.c).sort((a, b) => b[1] - a[1]).slice(0, 4);
    return { p, n: x.n, top, f: x.f.length >= 2 ? x.f.reduce((a, b) => a + b, 0) / x.f.length : 0 };
  });
}
function alerts(m) {
  const a = [], c = m.six.slice(-3), now = today();
  if (S.set.hormones) return a;
  if (m.ps.slice(-3).some(p => p.len > 7)) a.push('Месячные длились больше 7 дней.');
  if (c.filter(x => x.len < 21).length >= 2) a.push('Два последних цикла или больше были короче 21 дня.');
  if (c.filter(x => x.len > 35).length >= 2) a.push('Два последних цикла или больше были длиннее 35 дней.');
  if (m.last && diff(m.last.start, now) > 90) a.push('Месячных не было больше трёх месяцев.');
  if (Object.keys(S.days).filter(k => diff(k, now) <= 90 && S.days[k].s.includes('Сильная боль')).length >= 2) a.push('Сильная боль отмечена несколько раз за три месяца.');
  return a;
}
const PH = ['men', 'fol', 'ovu', 'lut'];
function sexCard(m) {
  const now = today(), all = Object.keys(S.days).filter(k => k <= now && xs(k).length).sort().reverse();
  if (!all.length) return `<section class="card"><h2>Близость</h2><p>Здесь появится статистика. Нажимай на сердечко на экране «Сегодня» или в любом дне календаря: каждое нажатие считается отдельным разом.</p></section>`;
  const count = l => l.reduce((n, k) => n + xs(k).length, 0), ago = diff(all[0], now);
  const mon = [5, 4, 3, 2, 1, 0].map(n => { const p = key(new Date(+now.slice(0, 4), +now.slice(5, 7) - 1 - n, 1, 12)).slice(0, 7); return { p, n: count(all.filter(k => k.startsWith(p))) }; });
  const top = Math.max(...mon.map(x => x.n), 1), label = p => dt(p + '-01').toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '');
  // По фазам считаем только дни, для которых цикл известен
  const ph = PH.map(p => ({ p, n: S.set.hormones ? 0 : count(all.filter(k => info(k, m).ph === p)) })), sum = ph.reduce((a, x) => a + x.n, 0);
  return `<section class="card"><h2>Близость</h2>
<div class="nums"><div><b>${mon[5].n}</b>${word(mon[5].n, 'раз', 'раза', 'раз')} в этом месяце</div><div><b>${mon[4].n}</b>${word(mon[4].n, 'раз', 'раза', 'раз')} в прошлом</div><div>${ago ? `<b>${ago}</b>${word(ago, 'день', 'дня', 'дней')} назад последний раз` : '<b class="now">♥︎</b>последний раз сегодня'}</div></div>
<div class="cols" role="img" aria-label="По месяцам: ${mon.map(x => label(x.p) + ' ' + x.n).join(', ')}">${mon.map((x, q) => `<div class="${q === 5 ? 'on' : ''}"><b>${x.n || ''}</b><i style="height:${x.n ? Math.max(12, Math.round(x.n / top * 96)) : 4}px"></i><span>${label(x.p)}</span></div>`).join('')}</div>
${sum ? `<h3>По фазам цикла</h3><div class="split" aria-hidden="true">${ph.filter(x => x.n).map(x => `<i class="${x.p}" style="flex:${x.n}"></i>`).join('')}</div><div class="legend">${ph.map(x => `<span class="${x.p}${x.n ? '' : ' zero'}"><i></i>${PHASES[x.p].short}<b>${x.n}</b></span>`).join('')}</div>` : ''}
<details class="days"><summary>По дням</summary><div class="xl">${all.slice(0, 20).map(k => { const i = info(k, m), n = xs(k).length; return `<button data-a="log" data-k="${k}" aria-label="${fmt(k)}, ${times(n)}"><span>${fmt(k)}</span><span class="soft small">${i.day && i.ph !== 'none' ? 'день ' + i.day : ''}</span><b class="hh">${n > 6 ? '♥︎ × ' + n : '♥︎'.repeat(n)}</b></button>`; }).join('')}</div>${all.length > 20 ? '<p class="soft small">Более ранние дни отмечены сердечками в календаре.</p>' : ''}</details></section>`;
}
// Что повторяется в каждой фазе: силы делениями, отметки полосками
function insightCard(ins) {
  const max = Math.max(1, ...ins.flatMap(x => x.top.map(t => t[1])));
  return `<section class="card"><h2>Как бывает у тебя</h2>${ins.length ? ins.map(x => { const f = x.f ? x.f < 1.67 ? 1 : x.f < 2.34 ? 2 : 3 : 0; return `<div class="how ${x.p}"><div class="head"><h3>${PHASES[x.p].name}</h3>${f ? `<span class="pow" role="img" aria-label="Сил обычно ${['мало', 'средне', 'много'][f - 1]}">силы <i class="on"></i><i class="${f > 1 ? 'on' : ''}"></i><i class="${f > 2 ? 'on' : ''}"></i></span>` : ''}</div>${x.top.map(([t, n]) => `<div class="hb2"><span>${esc(t)}</span><i><u style="width:${Math.round(n / max * 100)}%"></u></i><b>${n}</b></div>`).join('')}</div>`; }).join('') + '<p class="soft small">Числа — сколько дней с такой отметкой.</p>' : '<p>Отмечай силы, настроение и симптомы. После нескольких отметок покажу, что повторяется именно у тебя: это точнее общих описаний.</p>'}</section>`;
}
function vCycle() {
  const m = model(), al = alerts(m), ins = insights(m), l = m.six.map(c => c.len), known = m.ps.filter(p => p.closed || p.len > 1), max = Math.max(35, ...l);
  const cur = info(today(), m).ph;
  return title('Мой цикл') + `<div class="stack">
${al.length ? `<section class="card ovu phase"><h3>Стоит обсудить с врачом</h3>${list(al, 'ovu')}<p class="small">Это не диагноз. Часто причина простая, но проверить лучше.</p></section>` : ''}
<section class="card"><h2>Статистика</h2>${l.length ? `<div class="nums"><div><b>${mean(l)}</b>${word(mean(l), 'день', 'дня', 'дней')} цикл в среднем</div><div><b>${known.length ? mean(known.slice(-6).map(p => p.len)) : '–'}</b>столько дней идут месячные</div><div><b>${l.length > 1 ? Math.max(...l) - Math.min(...l) : '–'}</b>на столько дней отличаются циклы</div></div>
<div>${m.six.slice().reverse().map(c => `<div class="bar"><span>${fmt(c.start, { day: 'numeric', month: 'short' })}</span><i><u style="width:${clamp(c.plen / max * 100, 2, 100)}%"></u></i><b>${c.len}</b></div>`).join('')}</div><p class="soft small">Полоска — цикл, розовая часть — месячные. Сдвиг на несколько дней от месяца к месяцу обычен.</p>` : '<p>Здесь появятся длина цикла и сравнение по месяцам, когда ты отметишь начало двух месячных. Прошлые можно добавить в календаре.</p>'}</section>
${S.set.sex ? sexCard(m) : ''}
${insightCard(ins)}
<section class="card"><h2>Цикл простыми словами</h2><p>Цикл похож на море: то прилив, то отлив. Поэтому в разные дни ты и чувствуешь себя по-разному, и это не каприз. Первый день месячных — день 1. Обычно от начала до начала проходит от 21 до 35 дней, и ровно 28 бывает далеко не у всех.</p></section>
${['men', 'fol', 'ovu', 'lut'].map(p => { const x = PHASES[p]; return `<details class="${p}" ${p === cur ? 'open' : ''}><summary>${x.name}</summary><div><p>${x.now}</p><p><b>Обычно легче</b></p>${list(x.easy, p)}<p><b>Бывает сложнее</b></p>${list(x.hard, p)}<p>${x.self}</p></div></details>`; }).join('')}
<p class="soft small">Так бывает у многих, но не у всех. Если у тебя по-другому, это тоже нормально: верь своим ощущениям и своим отметкам.</p>
<details><summary>Когда идти к врачу</summary><div class="men"><p><b>Срочно</b></p>${list(DOCTOR.now, 'men')}<p><b>Записаться на приём</b></p>${list(DOCTOR.soon, 'men')}</div></details></div>`;
}

// ---------- Окна ----------
let back = null;
function sheet(t, html) {
  const open = $('#sheet').hidden;
  if (open) back = document.activeElement;
  $('#sheet-body').innerHTML = `<div class="head"><h2 id="sheet-title">${t}</h2><button class="icon" data-a="close" aria-label="Закрыть">${icon('x')}</button></div>${html}`;
  $('#sheet').hidden = false; document.body.style.overflow = 'hidden';
  if (open) { $('.sheet-box').scrollTop = 0; $('#sheet-body .icon').focus({ preventScroll: true }); }
}
function closeSheet() { saveNote(); stopTimer(); stopPlay(); $('#sheet').hidden = true; document.body.style.overflow = ''; render(false); if (back && back.isConnected) back.focus({ preventScroll: true }); }
let logKey = null;
const day = k => S.days[k] || { p: 0, e: false, f: 0, m: '', s: [], n: '', x: [] };
function put(k, d) { if (!d.p && !d.f && !d.m && !d.s.length && !d.n && !(d.x && d.x.length)) delete S.days[k]; else S.days[k] = d; save(); }
function saveNote() { const n = $('#note'); if (n && logKey) { const d = { ...day(logKey), n: n.value.trim() }; put(logKey, d); } }
function xBlock() {
  const n = (day(logKey).x || []).length;
  return `<h3>Близость${n ? ': ' + times(n) : ''}</h3><div class="xr">${heart('xAdd', n)}${n ? `<button class="icon minus" data-a="xDel" aria-label="Убрать один раз">−</button>` : ''}<span class="soft small">${n ? 'Сердечко добавляет раз, минус убирает.' : 'Нажми на сердечко столько раз, сколько было.'}</span></div>`;
}
function openLog(k) {
  $('#toast').hidden = true;
  logKey = k;
  const d = day(k), future = k > today(), i = info(k, model());
  const t = fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
  const group = (name, a, val, type) => `<div><h3 style="margin-bottom:10px">${name}</h3><div class="chips" role="group" aria-label="${name}">${a.map(([v, l]) => `<button class="chip" data-a="set" data-f="${type}" data-v="${v}" aria-pressed="${type === 's' ? d.s.includes(v) : val === v}">${l}</button>`).join('')}</div></div>`;
  if (future) return sheet(t, `<p>${i.day ? 'Прогноз: ' + (i.ph === 'none' ? 'день ' + i.day : PHASES[i.ph].name.toLowerCase() + ', день ' + i.day) + '.' : 'Этот день ещё впереди.'}</p><p class="soft">Отметить самочувствие можно, когда день наступит.</p>`);
  sheet(t, group('Месячные', FLOWS, d.p, 'p') + (S.set.sex ? `<div id="xs">${xBlock()}</div>` : '') + group('Сколько сил', ENERGY, d.f, 'f') + group('Настроение', MOODS.map(x => [x, x]), d.m, 'm') + group('Симптомы', SYMPTOMS.map(x => [x, x]), 0, 's')
    + `<label class="f">Заметка<textarea id="note" maxlength="2000" placeholder="Что хочется запомнить">${esc(d.n)}</textarea></label><button class="btn wide" data-a="close">Готово</button>`);
}
const stepper = (id, label, v) => `<div class="f">${label}<div class="step"><button data-a="step" data-id="${id}" data-n="-1" aria-label="Меньше">−</button><output id="${id}">${days(v)}</output><button data-a="step" data-id="${id}" data-n="1" aria-label="Больше">+</button></div></div>`;
// Ник в Telegram без @
const TG = 'irish_dobr';
const VER = 19;
// Окошко «Что нового» само открывается один раз, если номер NEWS больше того, что уже видели
const NEWS = 19, NEWS_KEY = 'volna.news';
const newsSeen = () => { try { return +localStorage.getItem(NEWS_KEY) || 0; } catch (e) { return NEWS; } };
const newsDone = () => { try { localStorage.setItem(NEWS_KEY, NEWS); } catch (e) { /* не страшно */ } };
function openNews() {
  newsDone();
  sheet('Что нового', `<div class="about"><h3>Близость</h3><p>На экране «Сегодня» появилось сердечко. Нажми столько раз, сколько было: каждое нажатие считается отдельно.</p>
<p><b>Прошлые дни.</b> Выбери день в полоске недели или в календаре и нажми сердечко там. Лишнее убирает минус.</p>
<p><b>Календарь.</b> Сердечек вокруг числа столько, сколько раз. В «Моём цикле» появилась статистика: по месяцам и по фазам цикла.</p>
<p class="soft">Не нужно? Выключи «Отмечать близость» в настройках.</p>
<h3>Связь</h3><p>Кнопка «i» вверху: коротко о приложении и мой Telegram.</p>
<h3>Мелочи</h3><p>Двойное нажатие больше не увеличивает экран, а перо не моргает, когда ставишь отметку.</p>
<button class="btn wide" data-a="close">Понятно</button></div>`);
}
function openInfo() {
  sheet('О приложении', `<div class="about"><p>«Волна» спокойно рассказывает о цикле: что сейчас происходит в теле, что даётся легче, а что труднее.</p>
<h3>Связь</h3><p>Есть идея или что-то не работает? Напиши мне.</p>
<a class="btn wide" href="https://t.me/${TG}" target="_blank" rel="noopener">Написать в Telegram</a>
<h3>Как пользоваться</h3>
<p><b>Сегодня.</b> День и фаза цикла простыми словами, отметки самочувствия и близости.</p><p><b>Календарь.</b> Прошлые месячные и примерный прогноз.</p><p><b>Продукты и движение.</b> Идеи еды на неделю, упражнения и комплексы с музыкой.</p><p><b>Мой цикл.</b> Твоя статистика.</p>
<h3>Твои записи</h3><p>Хранятся только на этом телефоне и никуда не отправляются. Если удалить приложение, они исчезнут, поэтому иногда сохраняй копию в настройках.</p>
<h3>Важно</h3><p>Прогноз примерный: он не подходит для контрацепции и не заменяет врача.</p>
<button class="btn alt wide" data-a="news">Что нового</button>
<p class="soft small ver">@${TG}. Версия ${VER}</p></div>`);
}
function openSettings() {
  const m = model();
  sheet('Настройки', `${stepper('len', 'Длина цикла', S.set.len)}${stepper('plen', 'Сколько идут месячные', S.set.plen)}
<p class="soft small">${m.sure ? 'Сейчас прогноз считается по твоим последним циклам: ' + days(m.L) + '. Эти числа запасные.' : 'Эти числа нужны, пока не накопится два полных цикла.'}</p>
<label class="sw"><span>Принимаю гормональную контрацепцию<br><span class="soft small">Скрою фазы и прогноз</span></span><input type="checkbox" id="hormones" data-set="hormones" ${S.set.hormones ? 'checked' : ''}></label>
<label class="sw"><span>Показывать примерную овуляцию</span><input type="checkbox" id="ovu" data-set="ovu" ${S.set.ovu ? 'checked' : ''}></label>
<label class="sw"><span>Отмечать близость<br><span class="soft small">Если выключить, кнопка и история скроются, записи останутся</span></span><input type="checkbox" id="sex" data-set="sex" ${S.set.sex ? 'checked' : ''}></label>
<h3>Фон</h3><div class="bgs">${BGS.map(([v, t]) => `<button data-a="bg" data-v="${v}" aria-pressed="${S.set.bg === v}"><img src="bg-${v}.webp" alt="">${t}</button>`).join('')}</div>
<h3>Твои записи</h3><p class="soft small">Хранятся только на этом телефоне и никуда не отправляются. Если удалить приложение или очистить данные браузера, они пропадут, поэтому иногда делай копию.</p>
<div class="row"><button class="btn alt" data-a="copyAll">Скопировать всё</button><button class="btn alt" data-a="restore">Вернуть из копии</button></div>
<button class="link" style="color:var(--men)" data-a="wipe">Удалить все записи</button>`);
}
let undoTimer = null;
function toast(t, undo) {
  const el = $('#toast'); clearTimeout(undoTimer);
  el.innerHTML = `<span>${esc(t)}</span>` + (undo ? '<button>Отменить</button>' : ''); el.hidden = false;
  if (undo) el.lastChild.onclick = () => { undo(); el.hidden = true; };
  undoTimer = setTimeout(() => { el.hidden = true; }, undo ? 7000 : 3000);
}
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); toast(ok); }
  catch (e) { sheet('Скопируй текст', `<textarea readonly style="min-height:220px">${esc(text)}</textarea><button class="btn wide" data-a="close">Готово</button>`); }
}

// ---------- Первый вход ----------
function vStart() {
  const n = today();
  return `<div class="hero" style="padding-top:env(safe-area-inset-top,0px)"><div class="say" style="padding-top:44px"><h1>Волна</h1><p>Спокойно о твоём цикле</p></div>${sea({ ps: [], L: 28, P: 5 }, n)}</div>
<div class="stack" style="margin-top:18px"><section class="card"><label class="f">Когда начались последние месячные<input type="date" id="first" max="${n}" min="${add(n, -90)}"></label><p class="soft small">Если не помнишь точно, подойдёт примерный день.</p>
${stepper('plen', 'Сколько обычно идут', S.set.plen)}${stepper('len', 'Сколько дней от начала до начала', S.set.len)}
<label class="sw"><span>Принимаю гормональную контрацепцию</span><input type="checkbox" id="hormones" data-set="hormones" ${S.set.hormones ? 'checked' : ''}></label>
<button class="btn men wide" data-a="begin">Начать</button><button class="link wide" data-a="skip">Не помню, отмечу позже</button></section>
<p class="soft small">Записи остаются на твоём телефоне. Приложение помогает наблюдать за собой, но не ставит диагнозы и не заменяет врача.</p></div>`;
}

// ---------- Отрисовка и нажатия ----------
const VIEWS = { today: vToday, cal: vCal, food: vFood, move: vMove, cycle: vCycle };
function paint() {
  document.body.dataset.bg = S.set.bg;
  $('meta[name=theme-color]').content = BGS.find(b => b[0] === S.set.bg)[2];
}
// Меняем только то, что изменилось: иначе картинка пера перерисовывается и моргает
function morph(a, b) {
  const x = [...a.childNodes], y = [...b.childNodes];
  while (x.length && y.length && x[0].isEqualNode(y[0])) { x.shift(); y.shift(); }
  while (x.length && y.length && x[x.length - 1].isEqualNode(y[y.length - 1])) { x.pop(); y.pop(); }
  if (x.length !== y.length) { const at = x.length ? x[x.length - 1].nextSibling : y.length ? after(a, b, y) : null; x.forEach(n => n.remove()); y.forEach(n => a.insertBefore(n, at)); return; }
  x.forEach((n, i) => {
    const m = y[i];
    if (n.nodeType !== 1 || n.nodeName !== m.nodeName || /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName)) { n.replaceWith(m); return; }
    [...n.attributes].forEach(q => { if (!m.hasAttribute(q.name)) n.removeAttribute(q.name); });
    [...m.attributes].forEach(q => { if (n.getAttribute(q.name) !== q.value) n.setAttribute(q.name, q.value); });
    morph(n, m);
  });
}
// Куда вставить новые элементы, если старых на этом месте нет
function after(a, b, y) { const rest = b.childNodes.length - [...b.childNodes].indexOf(y[y.length - 1]) - 1; return a.childNodes[a.childNodes.length - rest] || null; }
function render(top = true) {
  paint();
  const y = scrollY;
  $('#tabs').hidden = !S.ready;
  const html = (S.ready ? VIEWS[tab]() : vStart()) + '<p class="by" lang="en">Created by Irina Dobroslavskaya</p>';
  if (top) $('#view').innerHTML = html; else { const t = document.createElement('div'); t.innerHTML = html; morph($('#view'), t); }
  $('#tabs').innerHTML = TABS.map(([v, t]) => `<button data-a="tab" data-t="${v}" ${v === tab ? 'aria-current="page"' : ''}>${icon(v)}${t}</button>`).join('');
  scrollTo(0, top ? 0 : y);
}
function change(text, fn) {
  const was = JSON.stringify(S.days);
  fn(); save(); render(false);
  toast(text, () => { S.days = JSON.parse(was); save(); render(false); });
}
function fill(a, b) { for (let k = a; k <= b; k = add(k, 1)) if (!bleed(k)) S.days[k] = { ...day(k), p: 2 }; }
function closeAt(p, k) {
  for (let q = p.start; q <= p.end; q = add(q, 1)) if (S.days[q]) S.days[q].e = false;
  fill(p.start, k);
  for (let q = add(k, 1); q <= p.end; q = add(q, 1)) if (S.days[q]) put(q, { ...S.days[q], p: 0 });
  S.days[k].e = true;
}
const ACT = {
  tab(b) { tab = b.dataset.t; render(); },
  view(b) { view = b.dataset.k; render(false); },
  mon(b) { const [y, m] = month.split('-').map(Number), d = new Date(y, m - 1 + +b.dataset.n, 1, 12); month = key(d).slice(0, 7); render(false); },
  start() {
    const prev = periods().filter(p => p.start < view).pop(), gap = prev ? diff(prev.start, view) : 99;
    if (prev && diff(prev.end, view) > 2 && gap < 15) return sheet('Это новые месячные?', `<p>С начала прошлых прошло всего ${days(gap)}. Если это кровь между месячными, отмечу её отдельно, и прогноз не собьётся.</p><button class="btn men wide" data-a="startYes">Да, новые месячные</button><button class="btn alt wide" data-a="between">Нет, это между месячными</button>`);
    ACT.startYes();
  },
  startYes() { if (!$('#sheet').hidden) closeSheet(); const k = view; change('Начало месячных отмечено', () => { S.days[k] = { ...day(k), p: 2 }; }); },
  between() { closeSheet(); const k = view; change('Отмечено. Если повторится, скажи врачу', () => { S.days[k] = { ...day(k), p: .5 }; }); },
  end() { const p = periods().filter(x => x.start <= view).pop(), k = view; if (p) change('Последний день отмечен', () => closeAt(p, k)); },
  endDate() { const v = $('#endDate').value, p = periods().pop(); if (!v || v < p.start || v > today()) return toast('Проверь дату'); change('Сохранено', () => closeAt(p, v)); },
  log(b) { openLog(b.dataset.k); },
  sex() {
    const k = view;
    change('Близость отмечена', () => { const d = day(k); S.days[k] = { ...d, x: [...(d.x || []), ''] }; });
  },
  xAdd() { saveNote(); const d = day(logKey); put(logKey, { ...d, x: [...(d.x || []), ''] }); $('#xs').innerHTML = xBlock(); },
  xDel() { saveNote(); const d = day(logKey); put(logKey, { ...d, x: (d.x || []).slice(0, -1) }); $('#xs').innerHTML = xBlock(); },
  set(b) {
    saveNote();
    const d = { ...day(logKey), s: [...day(logKey).s] }, f = b.dataset.f, v = b.dataset.v;
    if (f === 's') { const i = d.s.indexOf(v); i < 0 ? d.s.push(v) : d.s.splice(i, 1); }
    else if (f === 'm') d.m = d.m === v ? '' : v;
    else { d[f] = f === 'f' && d.f === +v ? 0 : +v; if (f === 'p' && !(d.p >= 1)) d.e = false; }
    put(logKey, d);
    b.parentNode.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', f === 's' ? d.s.includes(c.dataset.v) : f === 'm' ? d.m === c.dataset.v : d[f] === +c.dataset.v));
  },
  bg(b) { S.set.bg = b.dataset.v; save(); paint(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  close: closeSheet, settings: openSettings, info: openInfo,
  no(b) { const v = b.dataset.v, i = S.set.no.indexOf(v); i < 0 ? S.set.no.push(v) : S.set.no.splice(i, 1); save(); render(false); },
  tag(b) { exTag = b.dataset.v; render(false); },
  ex(b) { openEx(b.dataset.id); }, go: runTimer,
  set1(b) { openSet(b.dataset.id); },
  play(b) {
    wakeAudio(); musicStart();
    play = { set: SETS.find(x => x.id === b.dataset.id), i: 0, id: 1 }; $('.sheet-box').scrollTop = 0; showStep(); run();
  },
  hold(b) {
    if (play.id) { clearInterval(play.id); play.id = null; awake(false); musicStop(); b.textContent = 'Продолжить'; }
    else { wakeAudio(); musicStart(); run(); b.textContent = 'Пауза'; }
  },
  pose(b) { goStep(+b.dataset.n); },
  sound(b) { sound = !sound; b.textContent = sound ? 'Выключить звук' : 'Включить звук'; if (sound) { wakeAudio(); if (play && play.id) musicStart(); ding(); } else musicStop(.4); },
  tune(b) {
    const same = tune && tune.id === b.dataset.v;
    S.set.music = b.dataset.v; save(); sound = true;
    document.querySelectorAll('[data-a=tune]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (same) return musicStop();
    wakeAudio(); musicStart();
  },
  again(b) { stopTimer(); left = +b.dataset.n; $('#clock').textContent = clock(); $('[data-a=go]').textContent = 'Начать'; },
  copyFood() { const p = plan(), bought = S.buy.w === weekKey() ? S.buy.items || [] : []; copy(p.items.filter(f => !bought.includes(f[0])).map(f => '• ' + f[0]).join('\n'), 'Список скопирован'); },
  step(b) { const id = b.dataset.id; S.set[id] = clamp(S.set[id] + +b.dataset.n, id === 'len' ? 15 : 1, id === 'len' ? 90 : 12); save(); $('#' + id).textContent = days(S.set[id]); },
  begin() {
    const v = $('#first').value, n = today();
    if (!v || v > n || v < add(n, -90)) return toast('Выбери день начала месячных');
    // Днями с кровью считаем обычную длительность; точнее можно поправить в календаре
    const e = add(v, S.set.plen - 1); fill(v, e < n ? e : v); if (e < n) S.days[e].e = true;
    ACT.skip();
  },
  news() { openNews(); },
  skip() { S.ready = true; newsDone(); save(); view = today(); render(); },
  copyAll() { copy(JSON.stringify(S), 'Копия в буфере. Вставь её в Заметки'); },
  restore() { sheet('Вернуть из копии', '<label class="f">Вставь текст копии<textarea id="paste" style="min-height:160px"></textarea></label><p class="soft small">Нынешние записи заменятся записями из копии.</p><button class="btn wide" data-a="restoreYes">Вернуть записи</button>'); },
  restoreYes() {
    let o; try { o = JSON.parse($('#paste').value.trim()); } catch (e) { return toast('Текст копии не подходит'); }
    if (!o || typeof o.days !== 'object' || !o.set) return toast('Текст копии не подходит');
    S = normalize(o); S.ready = true; logKey = null; save(); closeSheet(); toast('Записи вернулись');
  },
  wipe() { sheet('Удалить все записи?', '<p>Месячные, симптомы, близость и заметки исчезнут с этого телефона. Вернуть их можно будет только из копии.</p><button class="btn men wide" data-a="wipeYes">Удалить</button><button class="btn alt wide" data-a="close">Оставить</button>'); },
  wipeYes() { S = { days: {}, set: { ...DEF, no: [] }, buy: {}, ready: false }; logKey = null; save(); tab = 'today'; closeSheet(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { if (ACT[b.dataset.a]) ACT[b.dataset.a](b); } else if (e.target.id === 'sheet' && !play) closeSheet();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.buy) {
    if (S.buy.w !== weekKey()) S.buy = { w: weekKey(), items: [] };
    S.buy.items = S.buy.items.filter(x => x !== t.dataset.buy); if (t.checked) S.buy.items.push(t.dataset.buy); save();
  }
  if (t.dataset.set) { S.set[t.dataset.set] = t.checked; save(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
// Приложение часто не закрывают, а сворачивают: наступил новый день — показываем его
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && play && play.id) { awake(true); if (bell && bell.state !== 'running') bell.resume(); }
  if (document.hidden) { saveNote(); return; }
  if (lastDay !== today()) { if (view === lastDay) view = today(); month = today().slice(0, 7); lastDay = today(); if ($('#sheet').hidden) render(false); }
});
load(); render();
if (S.ready && newsSeen() < NEWS) openNews();
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
