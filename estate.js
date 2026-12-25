/* =========================================================
   Общие данные комплекса и заявок. Файл читают две страницы:
   index.html (карта и «Витрина») и crm.html (CRM отдела продаж).
   Здесь нет ни страницы, ни сцены: только данные и правила.
   ========================================================= */
(function (root) {
'use strict';

/* All data of the demo complex is here. Replace this object to show real houses. */
const ESTATE = {
  name: 'ЖК «Кубоград»',
  note: 'Демо, цены и квартиры условные',
  whatsapp: '',              // sales phone, digits only with the country code. Empty: WhatsApp asks whom to send to
  // x0, z0, x1, z1: the footprint on the map, one floor is 3 blocks high
  houses: [
    { id: 1, name: 'Дом 1', floors: 10, rect: [-63, -101, -53, -88], accent: 0xb0603f },
    { id: 2, name: 'Дом 2', floors: 12, rect: [-53, -111, -38, -103], accent: 0x3f6f78 },
    { id: 3, name: 'Дом 3', floors: 8,  rect: [-39, -101, -30, -88], accent: 0xb88a3e },
  ],
  // status: free, booked or sold. view: the side the windows look at (S, N, W, E). price in tenge, area in square metres
  flats: [
    { house: 1, number: 14, rooms: 1, area: 41.6, floor: 4,  price: 16200000, due: 'II квартал 2027',  status: 'free',   view: 'S' },
    { house: 1, number: 23, rooms: 2, area: 59.8, floor: 6,  price: 22700000, due: 'II квартал 2027',  status: 'free',   view: 'W' },
    { house: 1, number: 31, rooms: 2, area: 62.4, floor: 8,  price: 24300000, due: 'II квартал 2027',  status: 'booked', view: 'S' },
    { house: 1, number: 38, rooms: 3, area: 84.5, floor: 10, price: 32900000, due: 'II квартал 2027',  status: 'free',   view: 'S' },
    { house: 2, number: 9,  rooms: 1, area: 38.9, floor: 3,  price: 15100000, due: 'IV квартал 2027', status: 'sold',   view: 'S' },
    { house: 2, number: 34, rooms: 1, area: 43.2, floor: 9,  price: 17500000, due: 'IV квартал 2027', status: 'free',   view: 'S' },
    { house: 2, number: 47, rooms: 2, area: 64.1, floor: 11, price: 26300000, due: 'IV квартал 2027', status: 'free',   view: 'S' },
    { house: 2, number: 55, rooms: 3, area: 91.7, floor: 12, price: 38500000, due: 'IV квартал 2027', status: 'free',   view: 'S' },
    { house: 3, number: 6,  rooms: 1, area: 40.3, floor: 2,  price: 14900000, due: 'Сдан',             status: 'sold',   view: 'S' },
    { house: 3, number: 19, rooms: 2, area: 57.5, floor: 5,  price: 21800000, due: 'Сдан',             status: 'booked', view: 'S' },
  ],
};
const STATUS = { free: 'Свободна', booked: 'Забронирована', sold: 'Продана' };

/* Flat plan. Three bands: rooms, a hall that touches every room, rooms. The sizes follow the area. */
const PLAN = {
  1: { ratio: 1.15, bands: [0.56, 0.16, 0.28], top: [['Комната', 0.6], ['Кухня', 0.4]], low: [['Гардероб', 0.48], ['Санузел', 0.52]] },
  2: { ratio: 1.3,  bands: [0.46, 0.14, 0.4],  top: [['Гостиная', 0.58], ['Кухня', 0.42]], low: [['Спальня', 0.7], ['Санузел', 0.3]] },
  3: { ratio: 1.55, bands: [0.45, 0.14, 0.41], top: [['Спальня', 0.31], ['Гостиная', 0.41], ['Кухня', 0.28]], low: [['Спальня', 0.5], ['Гардероб', 0.25], ['Санузел', 0.25]] },
};
function planOf({ rooms, area }){
  const p = PLAN[rooms], w = Math.sqrt(area * p.ratio), d = area / w, list = [];
  let y = 0;
  [p.top, [['Прихожая', 1]], p.low].forEach((row, i) => {
    let x = 0; const h = d * p.bands[i];
    for (const [name, part] of row) { list.push({ name, x, y, w: w * part, h, band: i, area: Math.round(w * part * h * 10) / 10 }); x += w * part; }
    y += h;
  });
  // rounding goes to the largest room, so the rooms add up to the area
  const big = list.reduce((a, b) => b.area > a.area ? b : a);
  big.area = Math.round((big.area + area - list.reduce((a, b) => a + b.area, 0)) * 10) / 10;
  return { w, d, rooms: list };
}

/* =========================================================
   Interior: what can be chosen and what it costs. Every price is made up for the demo, change them here.
   ========================================================= */
const DESIGN = {
  floor: { name: 'Пол', unit: 'м²', list: [
    { id: 'oak', name: 'Дуб светлый', price: 9500, color: '#cdb08a' },
    { id: 'chevron', name: 'Дуб ёлочкой', price: 16500, color: '#b48b5e' },
    { id: 'walnut', name: 'Орех', price: 14000, color: '#75503a' },
    { id: 'stone', name: 'Керамогранит', price: 12500, color: '#a8a49c' },
  ] },
  walls: { name: 'Стены', unit: 'м²', list: [
    { id: 'white', name: 'Белые', price: 2800, color: '#f1eee7' },
    { id: 'sand', name: 'Песочные', price: 3100, color: '#ddcdb4' },
    { id: 'sage', name: 'Шалфей', price: 3400, color: '#a9b39b' },
    { id: 'graphite', name: 'Графит', price: 3700, color: '#5b5f61' },
  ] },
  kitchen: { name: 'Кухня', unit: 'пог. м', list: [
    { id: 'white', name: 'Белая', price: 190000, color: '#efece5' },
    { id: 'oak', name: 'Дуб', price: 245000, color: '#b98f62' },
    { id: 'green', name: 'Тёмно-зелёная', price: 225000, color: '#3f5a4b' },
    { id: 'black', name: 'Графитовая', price: 235000, color: '#383b3d' },
  ] },
  fabric: { name: 'Диван и кровать', unit: 'мебель', list: [
    { id: 'linen', name: 'Лён', price: 1, color: '#d8d0c2' },
    { id: 'terra', name: 'Терракота', price: 1.05, color: '#a9593c' },
    { id: 'olive', name: 'Олива', price: 1.05, color: '#6f7350' },
    { id: 'smoke', name: 'Серый', price: 1, color: '#62676b' },
  ] },
};
const STYLES = [
  { id: 'light', name: 'Светлый', floor: 'oak', walls: 'white', kitchen: 'white', fabric: 'linen' },
  { id: 'warm', name: 'Тёплый', floor: 'chevron', walls: 'sand', kitchen: 'oak', fabric: 'terra' },
  { id: 'dark', name: 'Тёмный', floor: 'walnut', walls: 'graphite', kitchen: 'black', fabric: 'smoke' },
];
const CEILING = 2.7;                                       // height of a room, metres
const BATH = { tile: 13500, set: 520000 };                 // tiles a square metre, bath, basin, toilet and mixers
const WORK = 38000;                                        // work, a square metre of the flat
const GOODS = { Гостиная: 780000, Комната: 720000, Спальня: 610000, Кухня: 180000, Гардероб: 240000, Прихожая: 130000 };

const doorOf = q => ({ x0: q.x + q.w - 1.05, x1: q.x + q.w - 0.25, z: q.band ? q.y : q.y + q.h });           // from a room to the hall
const windowOf = q => q.band === 1 || /Санузел|Гардероб/.test(q.name) ? null : { cx: q.x + q.w / 2, w: Math.min(1.85, q.w * 0.56) };
const kitchenRun = q => q.w + Math.min(q.h * 0.58, 1.9) - 0.6; // the two sides of the kitchen without the corner counted twice

const pickOf = (key, id) => DESIGN[key].list.find(o => o.id === id);
/* Anything from an address or a storage becomes a full design, or null. */
function cleanDesign(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const d = {};
  for (const key in DESIGN) { if (!pickOf(key, raw[key])) return null; d[key] = raw[key]; }
  d.furniture = raw.furniture !== false;
  return d;
}
const styleDesign = s => cleanDesign(STYLES.find(x => x.id === s) || STYLES[0]);
const styleOf = d => STYLES.find(s => Object.keys(DESIGN).every(k => s[k] === d[k])) || null;
const designCode = d => [...Object.keys(DESIGN).map(k => d[k]), d.furniture ? 1 : 0].join('.');
function readCode(text) {
  const p = String(text || '').split('.'), keys = Object.keys(DESIGN); if (p.length !== keys.length + 1) return null;
  return cleanDesign({ ...Object.fromEntries(keys.map((k, i) => [k, p[i]])), furniture: p[keys.length] !== '0' });
}
function estimate(flat, design) {
  const plan = planOf(flat); let floor = 0, walls = 0, tile = 0, run = 0, goods = 0;
  for (const q of plan.rooms) {
    const win = windowOf(q), holes = (win ? win.w * 1.6 : 0) + (q.band === 1 ? plan.rooms.length - 1 : 1) * 0.8 * 2.1, side = 2 * (q.w + q.h) * CEILING - holes;
    if (q.name === 'Санузел') tile += q.area + side; else { floor += q.area; walls += side; }
    if (q.name === 'Кухня') run += kitchenRun(q);
    goods += GOODS[q.name] || 0;
  }
  const f = pickOf('floor', design.floor), w = pickOf('walls', design.walls), k = pickOf('kitchen', design.kitchen), c = pickOf('fabric', design.fabric);
  const near = n => Math.round(n / 1000) * 1000, count = (n, unit) => (Math.round(n * 10) / 10).toLocaleString('ru-RU') + '\u00a0' + unit;
  const lines = [
    { name: 'Пол: ' + f.name.toLowerCase(), size: count(floor, 'м²'), sum: near(floor * f.price) },
    { name: 'Стены: ' + w.name.toLowerCase(), size: count(walls, 'м²'), sum: near(walls * w.price) },
    { name: 'Кухня: ' + k.name.toLowerCase(), size: count(run, 'пог. м'), sum: near(run * k.price) },
    { name: 'Санузел: плитка и сантехника', size: count(tile, 'м²'), sum: near(tile * BATH.tile + BATH.set) },
    { name: 'Работы', size: count(flat.area, 'м²'), sum: near(flat.area * WORK) },
  ];
  if (design.furniture) lines.push({ name: 'Мебель, обивка: ' + c.name.toLowerCase(), size: 'комплект', sum: near(goods * c.price) });
  return { lines, total: lines.reduce((n, l) => n + l.sum, 0) };
}

/* =========================================================
   CRM: leads and bookings of the demo. They live in localStorage of this browser and go nowhere else.
   ========================================================= */
const KEY = 'aktobe3d.crm';
const BOOK_DAYS = 5;         // how long a new booking holds a flat, can be changed in the client card
const STAGES = [
  { id: 'new', name: 'Новая' },
  { id: 'talk', name: 'Связались' },
  { id: 'show', name: 'Показ' },
  { id: 'book', name: 'Бронь' },
  { id: 'deal', name: 'Договор' },
  { id: 'lost', name: 'Отказ' },
];
const SOURCES = ['Витрина', 'Звонок', 'Офис', 'Рекомендация'];
const REASONS = ['Дорого', 'Выбрали другой дом', 'Не одобрили ипотеку', 'Не отвечает', 'Другое'];
const stageName = id => (STAGES.find(s => s.id === id) || STAGES[0]).name;
const HOLDS = { book: 'booked', deal: 'sold' }; // these stages take the flat off sale

/* Days are kept as local dates, 2026-12-23, moments as milliseconds. */
const two = n => String(n).padStart(2, '0');
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return dayOf(d); };
const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !Number.isNaN(Date.parse(s));

/* A phone as digits with the country code, or '' when it is not a phone. 8 701 and 701 both become 7701. */
function normPhone(raw) {
  const text = String(raw || '').trim();
  if (/[^\d\s()+.-]/.test(text)) return '';
  let d = text.replace(/\D/g, '');
  if (text.startsWith('+')) return d.startsWith('7') ? (d.length === 11 ? d : '') : d.length >= 10 && d.length <= 15 ? d : '';
  if (d.length === 10) d = '7' + d;
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  return d.length === 11 && d[0] === '7' ? d : '';
}
const showPhone = d => /^7\d{10}$/.test(d) ? `+7 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}` : '+' + d;

const flatOf = n => ESTATE.flats.find(f => f.number === n) || null;
const leadOf = (state, id) => state.leads.find(l => l.id === id) || null;
const activeLeads = state => state.leads.filter(l => l.stage !== 'lost');

/* Who holds the flat. Without a record in the CRM the status comes from ESTATE. */
function flatState(state, number) {
  const own = state && state.flats[number], base = flatOf(number);
  return own || { status: base ? base.status : 'sold', lead: null, until: null };
}
const taken = (state, number, leadId) => { const f = flatState(state, number); return f.status !== 'free' && f.lead !== leadId; };
const refuse = (state, number) => ({ ok: false, error: `Квартира № ${number} уже ${flatState(state, number).status === 'sold' ? 'продана' : 'забронирована за другим клиентом'}.` });

const note = (lead, now, text, kind = 'step') => { lead.log.unshift({ t: now, kind, text }); };
function letGo(state, lead) {
  if (lead.flat && flatState(state, lead.flat).lead === lead.id) state.flats[lead.flat] = { status: 'free', lead: null, until: null };
}
function hold(state, lead, now) {
  const status = HOLDS[lead.stage]; if (!status) return;
  const was = flatState(state, lead.flat);
  state.flats[lead.flat] = { status, lead: lead.id, until: status === 'booked' ? (was.lead === lead.id && was.until) || addDays(now, BOOK_DAYS) : null };
}

let count = 0;
const newId = now => 'L' + now.toString(36) + (count++).toString(36) + Math.floor(Math.random() * 1296).toString(36);

/* Every action changes the state and answers { ok } or { ok: false, error }. */
function addLead(state, data, now) {
  const name = String(data.name || '').trim().slice(0, 80), phone = normPhone(data.phone), flat = data.flat ? +data.flat : null;
  const errors = {};
  if (!name) errors.name = 'Напишите имя';
  if (!phone) errors.phone = 'Нужен номер из 11 цифр, например +7 701 234 56 78';
  if (flat && !flatOf(flat)) errors.flat = 'Такой квартиры нет';
  if (Object.keys(errors).length) return { ok: false, errors };
  const design = flat ? cleanDesign(data.design) : null;
  const text = String(data.comment || '').trim().slice(0, 500), source = SOURCES.includes(data.source) ? data.source : SOURCES[0];
  // The same person about the same flat: one card, not two
  const same = state.leads.find(l => l.phone === phone && l.flat === flat && l.stage !== 'lost');
  if (same) {
    if (design) same.design = design;
    note(same, now, `Повторная заявка, ${source}${text ? ': ' + text : ''}`, 'note');
    return { ok: true, id: same.id, again: true };
  }
  const lead = { id: newId(now), name, phone, flat, stage: 'new', since: now, created: now, source, reason: '', next: null, log: [] };
  if (design) lead.design = design;
  note(lead, now, `Заявка: ${source}${design ? ', с выбранной отделкой' : ''}`);
  if (text) note(lead, now, text, 'note');
  state.leads.unshift(lead);
  return { ok: true, id: lead.id };
}
function setStage(state, id, stage, now) {
  const lead = leadOf(state, id);
  if (!lead || !STAGES.some(s => s.id === stage)) return { ok: false, error: 'Клиент не найден.' };
  if (lead.stage === stage) return { ok: true };
  if (HOLDS[stage]) {
    if (!lead.flat) return { ok: false, error: `Сначала выберите квартиру, потом этап «${stageName(stage)}».` };
    if (taken(state, lead.flat, id)) return refuse(state, lead.flat);
  }
  const from = lead.stage;
  lead.stage = stage; lead.since = now;
  if (HOLDS[stage]) hold(state, lead, now); else letGo(state, lead);
  if (stage !== 'lost') lead.reason = ''; else lead.next = null;
  note(lead, now, `${stageName(from)} → ${stageName(stage)}`);
  return { ok: true };
}
function setFlat(state, id, number, now) {
  const lead = leadOf(state, id), flat = number ? +number : null;
  if (!lead || (flat && !flatOf(flat))) return { ok: false, error: 'Квартира не найдена.' };
  if (lead.flat === flat) return { ok: true };
  if (HOLDS[lead.stage]) {
    if (!flat) return { ok: false, error: `На этапе «${stageName(lead.stage)}» квартира обязательна. Сначала смените этап.` };
    if (taken(state, flat, id)) return refuse(state, flat);
  }
  letGo(state, lead); lead.flat = flat; if (!flat) delete lead.design; hold(state, lead, now);
  note(lead, now, flat ? `Квартира: № ${flat}` : 'Квартира не выбрана');
  return { ok: true };
}
function setUntil(state, id, day, now) {
  const lead = leadOf(state, id), f = lead && lead.flat && state.flats[lead.flat];
  if (!f || f.lead !== id || f.status !== 'booked') return { ok: false, error: 'У клиента нет брони.' };
  if (!isDay(day)) return { ok: false, error: 'Выберите дату, до которой держим бронь.' };
  if (day < dayOf(now)) return { ok: false, error: 'Бронь не может закончиться в прошлом.' };
  if (f.until !== day) { f.until = day; note(lead, now, `Бронь до ${day.split('-').reverse().join('.')}`); }
  return { ok: true };
}
function setNext(state, id, date, text) {
  const lead = leadOf(state, id); if (!lead) return { ok: false, error: 'Клиент не найден.' };
  const what = String(text || '').trim().slice(0, 140);
  if (!isDay(date)) return { ok: false, error: 'Выберите дату следующего шага.' };
  if (!what) return { ok: false, error: 'Напишите, что сделать.' };
  lead.next = { date, text: what };
  return { ok: true };
}
function finishNext(state, id, now) {
  const lead = leadOf(state, id); if (!lead || !lead.next) return { ok: false, error: 'Следующего шага нет.' };
  note(lead, now, `Сделано: ${lead.next.text}`); lead.next = null;
  return { ok: true };
}
function addNote(state, id, text, now) {
  const lead = leadOf(state, id), t = String(text || '').trim().slice(0, 500);
  if (!lead || !t) return { ok: false, error: 'Напишите текст заметки.' };
  note(lead, now, t, 'note'); return { ok: true };
}
function setContact(state, id, data) {
  const lead = leadOf(state, id), name = String(data.name || '').trim().slice(0, 80), phone = normPhone(data.phone);
  if (!lead) return { ok: false, error: 'Клиент не найден.' };
  if (!name) return { ok: false, error: 'Имя не может быть пустым.' };
  if (!phone) return { ok: false, error: 'Нужен номер из 11 цифр, например +7 701 234 56 78' };
  lead.name = name; lead.phone = phone; return { ok: true };
}
function setReason(state, id, reason) {
  const lead = leadOf(state, id); if (!lead) return { ok: false, error: 'Клиент не найден.' };
  lead.reason = REASONS.includes(reason) ? reason : ''; return { ok: true };
}
function removeLead(state, id) {
  const lead = leadOf(state, id); if (!lead) return { ok: false, error: 'Клиент не найден.' };
  letGo(state, lead); state.leads = state.leads.filter(l => l !== lead); return { ok: true };
}

/* What a manager has to do today. Every list starts with the most urgent. */
function today(state, now) {
  const day = dayOf(now), soon = addDays(now, 2), open = activeLeads(state).filter(l => l.stage !== 'deal');
  return {
    fresh: open.filter(l => l.stage === 'new').sort((a, b) => a.since - b.since),
    tasks: activeLeads(state).filter(l => l.next && l.next.date <= day).sort((a, b) => a.next.date.localeCompare(b.next.date)),
    books: open.filter(l => l.stage === 'book' && (flatState(state, l.flat).until || '') <= soon)
      .sort((a, b) => (flatState(state, a.flat).until || '').localeCompare(flatState(state, b.flat).until || '')),
    idle: open.filter(l => l.stage !== 'new' && !l.next).sort((a, b) => a.since - b.since),
  };
}

/* Invented clients. The code 000 does not exist, so the numbers cannot reach a real person. */
function seed(now) {
  const H = 36e5, D = 24 * H;
  const rows = [];
  const state = { v: 1, rev: 0, leads: [], flats: {} };
  rows.forEach(([name, flat, stage, source, ago, next, text, hold], i) => {
    const t = now - ago, lead = { id: 'demo' + (i + 1), name, phone: '700000000' + two(i + 1), flat, stage, since: stage === 'new' ? t : t + ago / 2, created: t, source, reason: stage === 'lost' ? 'Дорого' : '', next: next && { date: addDays(now, next[0]), text: next[1] }, log: [] };
    note(lead, t, `Заявка: ${source}`); if (text) note(lead, t + 1, text, 'note');
    if (stage !== 'new') note(lead, lead.since, `${stageName('new')} → ${stageName(stage)}`);
    if (HOLDS[stage]) state.flats[flat] = { status: HOLDS[stage], lead: lead.id, until: hold ? addDays(now, hold) : null };
    state.leads.push(lead);
  });
  return state;
}

/* Storage. A broken record is put aside under another key and never thrown away silently. */
function tidy(s) {
  if (!s || s.v !== 1 || !Array.isArray(s.leads) || !s.flats || typeof s.flats !== 'object') return null;
  const ok = s.leads.every(l => l && typeof l.id === 'string' && typeof l.name === 'string' && /^\d{10,15}$/.test(l.phone)
    && STAGES.some(x => x.id === l.stage) && (l.flat === null || Number.isInteger(l.flat)) && Array.isArray(l.log)
    && (l.next === null || (l.next && isDay(l.next.date))));
  if (ok) for (const l of s.leads) if ('design' in l) { const d = cleanDesign(l.design); if (d) l.design = d; else delete l.design; }
  if (!ok || !Object.values(s.flats).every(f => f && STATUS[f.status])) return null;
  return { v: 1, rev: +s.rev || 0, leads: s.leads, flats: s.flats };
}
function read(box) {
  const raw = box.getItem(KEY); if (!raw) return null;
  let s = null; try { s = tidy(JSON.parse(raw)); } catch { /* handled below */ }
  if (!s) { box.setItem(KEY + '.broken', raw); box.removeItem(KEY); }
  return s;
}
function write(box, state) { state.rev++; box.setItem(KEY, JSON.stringify(state)); }

/* Puts the statuses of the CRM on the flats of the map. Answers whether anything changed. */
const BASE = new Map(ESTATE.flats.map(f => [f.number, f.status]));
function applyStatuses(state) {
  let changed = false;
  for (const f of ESTATE.flats) {
    const own = state && state.flats[f.number], s = own ? own.status : BASE.get(f.number);
    if (f.status !== s) { f.status = s; changed = true; }
  }
  return changed;
}

root.EstateCrm = { planOf, DESIGN, STYLES, CEILING, doorOf, windowOf, kitchenRun, pickOf, cleanDesign, styleDesign, styleOf, designCode, readCode, estimate,
  ESTATE, STATUS, KEY, STAGES, SOURCES, REASONS, HOLDS, stageName, dayOf, addDays, normPhone, showPhone, flatOf, leadOf, flatState, taken,
  addLead, setStage, setFlat, setUntil, setNext, finishNext, addNote, setContact, setReason, removeLead, today, seed, read, write, applyStatuses };
})(typeof window === 'undefined' ? globalThis : window);
