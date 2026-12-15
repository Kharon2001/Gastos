'use strict';

/* =========================================================
   Mis gastos — PWA. Datos en localStorage y, si está activada,
   una copia en la nube (Supabase).
   Los montos se guardan en centavos (enteros) para evitar
   errores de redondeo.
   ========================================================= */

const STORE_KEY = 'gastos.v1';
const CIUDAD = 'Mettingen';
const SEMANAS_POR_MES = 4.345;

const CATS = {
  super: { label: 'Súper',     short: 'Súper', color: '#2f7d6d' },
  drog:  { label: 'Droguería', short: 'Drog.', color: '#e0a43a' },
  extra: { label: 'Extra',     short: 'Extra', color: '#4a2f5c' },
};
const CAT_ORDER = ['super', 'drog', 'extra'];
const CAT_FROM_LABEL = { 'Súper': 'super', 'Droguería': 'drog', 'Extra': 'extra' };

/* Cuenta con papá: arranca el 3 dic 2026 con lo que quedó pendiente
   según el grupo «PAGOS NILS PROCREDIT» ($251,79). Desde ese día, los
   gastos de súper y droguería se le suman solos; los extras se preguntan. */
const PAPA_START = '2026-12-03';
const PAPA_OPENING = [
  ['2026-11-17', 9.95, 'EDEKA'], ['2026-11-17', 7.43, 'ALDI'], ['2026-11-18', 3.85, 'Rossmann'],
  ['2026-11-18', 28.22, 'Amazon'], ['2026-11-19', 2.91, 'ALDI'], ['2026-11-20', 32, 'Amazon (tu parte)'],
  ['2026-11-21', 11.62, 'ALDI'], ['2026-11-21', 8.37, 'EDEKA'], ['2026-11-23', 2.19, 'ALDI'],
  ['2026-11-24', 15.95, 'ALDI'], ['2026-11-24', 4.14, 'Rossmann'], ['2026-11-24', 9.75, 'EDEKA'],
  ['2026-11-25', 17.86, 'ALDI'], ['2026-11-27', 1.65, 'ALDI'], ['2026-11-27', 16.56, 'Súper (Trade Republic)'],
  ['2026-11-30', 23.12, 'ALDI'], ['2026-12-01', 7.63, 'ALDI'], ['2026-12-01', 10.00, 'EDEKA'],
  ['2026-12-01', 21.84, 'Amazon'], ['2026-12-02', 16.75, 'EDEKA'],
];
const LIMIT_DEFAULT = 10000; // centavos (100 USD por semana, súper + droguería)

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

const SEED_CSV = `2026-09-03,Droguería,22.77,Rossmann
2026-09-05,Súper,59.98,EDEKA
2026-09-05,Súper,7.99,ALDI
2026-09-07,Súper,15.30,ALDI
2026-09-09,Súper,2.32,ALDI
2026-09-09,Súper,5.30,ALDI
2026-09-10,Súper,11.27,ALDI
2026-09-11,Súper,26.56,EDEKA
2026-09-12,Extra,6.19,Bäckerei Justus
2026-09-12,Extra,19.19,Pizzeria Etna
2026-09-14,Súper,11.84,EDEKA
2026-09-14,Extra,32.52,Sport- und Modehaus
2026-09-15,Extra,4.06,Bäckerei Justus
2026-09-15,Súper,5.23,ALDI
2026-09-15,Extra,17.41,Freibad Mettingen
2026-09-16,Extra,4.86,Bäckerei Justus
2026-09-17,Extra,7.17,Kuchenlädchen
2026-09-17,Súper,10.81,ALDI
2026-09-18,Súper,15.42,ALDI
2026-09-20,Extra,26.44,Minh Long Asia Food
2026-09-21,Súper,24.62,ALDI
2026-09-22,Súper,7.44,ALDI
2026-09-23,Droguería,7.16,Rossmann
2026-09-24,Extra,17.53,Bäckerei Justus
2026-09-24,Súper,14.53,ALDI
2026-09-26,Súper,23.41,ALDI
2026-09-28,Súper,4.59,ALDI
2026-09-29,Droguería,2.15,Rossmann
2026-09-29,Súper,3.41,ALDI
2026-09-29,Súper,22.32,ALDI
2026-09-30,Súper,4.59,ALDI
2026-09-30,Súper,10.59,ALDI
2026-10-02,Súper,34.21,ALDI
2026-10-04,Extra,11.29,Charisma Fitness Club
2026-10-05,Súper,11.81,ALDI
2026-10-05,Droguería,1.75,TEDi
2026-10-05,Droguería,9.67,Rossmann
2026-10-06,Súper,14.76,ALDI
2026-10-06,Súper,3.37,ALDI
2026-10-07,Súper,4.78,ALDI
2026-10-08,Súper,4.16,EDEKA
2026-10-08,Súper,11.36,ALDI
2026-10-09,Súper,4.11,ALDI
2026-10-09,Súper,24.58,ALDI
2026-10-10,Súper,8.97,ALDI
2026-10-11,Extra,6.75,Traditionsbäckerei
2026-10-11,Extra,5.62,Traditionsbäckerei
2026-10-12,Súper,9.51,ALDI
2026-10-12,Súper,1.79,EDEKA
2026-10-13,Extra,32.80,Rossmann (calculadora)
2026-10-13,Súper,5.03,ALDI
2026-10-13,Súper,8.54,ALDI
2026-10-14,Súper,3.35,ALDI
2026-10-14,Súper,5.59,ALDI
2026-10-16,Súper,3.19,ALDI
2026-10-16,Droguería,9.28,Rossmann
2026-10-16,Súper,12.95,ALDI
2026-10-17,Droguería,9.49,Rossmann
2026-10-17,Súper,10.05,ALDI
2026-10-18,Extra,9.13,Traditionsbäckerei
2026-10-19,Súper,26.47,ALDI
2026-10-21,Extra,16.89,Iconic Van Chu
2026-10-22,Súper,20.70,ALDI
2026-10-23,Extra,4.28,Bäckerei Justus
2026-10-24,Extra,49.51,Deichmann
2026-10-24,Extra,15.72,Primark
2026-10-26,Súper,31.49,ALDI
2026-10-27,Súper,8.39,ALDI
2026-10-29,Súper,7.43,EDEKA
2026-10-29,Súper,16.07,ALDI
2026-11-02,Súper,1.11,ALDI
2026-11-03,Súper,24.67,ALDI
2026-11-03,Súper,5.03,ALDI
2026-11-04,Súper,3.00,ALDI
2026-11-05,Súper,2.02,ALDI
2026-11-06,Droguería,10.84,Rossmann
2026-11-06,Súper,12.86,EDEKA`;

/* ---------------- Utilidades ---------------- */

const $ = (sel) => document.querySelector(sel);
const pad = (n) => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Monto que «cuenta» desde 0 la primera vez que se abre la app. */
const money = (cents) => `<span class="cnt" data-c="${cents}">${fmt(cents)}</span>`;
/** 100,00 → «100»; 99,50 → «99,50» */
const fmtShort = (cents) => (cents % 100 ? fmt(cents) : (cents / 100).toLocaleString('es-ES'));

const fmt = (cents) => (cents / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "12,86" · "12.86" · "1.234,56" · "1,234.56" · "12" → centavos (o NaN) */
function parseAmount(str) {
  let s = String(str || '').replace(/usd|\$|\s/gi, '');
  if (!s) return NaN;
  const lastComma = s.lastIndexOf(','), lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    const dec = lastComma > lastDot ? ',' : '.';
    s = s.split(dec === ',' ? '.' : ',').join('').replace(',', '.');
  } else {
    s = s.replace(',', '.');
  }
  if (!/^\d*\.?\d*$/.test(s)) return NaN;
  const n = Number(s);
  return isFinite(n) ? Math.round(n * 100) : NaN;
}

// Fechas como texto "AAAA-MM-DD"; los cálculos se hacen en UTC para no
// depender de la zona horaria ni del horario de verano.
const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const toISO = (dt) => dt.toISOString().slice(0, 10);
const addDays = (s, n) => { const dt = toDate(s); dt.setUTCDate(dt.getUTCDate() + n); return toISO(dt); };
const todayISO = () => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`; };
const isISODate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(toDate(s));
/** Lunes de la semana de esa fecha */
const weekStart = (s) => { const dt = toDate(s); const dow = (dt.getUTCDay() + 6) % 7; dt.setUTCDate(dt.getUTCDate() - dow); return toISO(dt); };

function weekLabel(ws) {
  const a = toDate(ws), b = toDate(addDays(ws, 6));
  const am = MESES[a.getUTCMonth()], bm = MESES[b.getUTCMonth()];
  return am === bm
    ? `${a.getUTCDate()} – ${b.getUTCDate()} ${bm}`
    : `${a.getUTCDate()} ${am} – ${b.getUTCDate()} ${bm}`;
}
function weekShort(ws) {
  const a = toDate(ws), b = toDate(addDays(ws, 6));
  const am = MESES[a.getUTCMonth()], bm = MESES[b.getUTCMonth()];
  return am === bm ? `${a.getUTCDate()}–${b.getUTCDate()} ${bm}` : `${a.getUTCDate()} ${am}–${b.getUTCDate()} ${bm}`;
}
function dayLabel(s) {
  const d = toDate(s);
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
}

/* ---------------- SMS del banco ---------------- */

function categorize(store) {
  const s = String(store || '');
  if (/\b(aldi|edeka|lidl|rewe|netto)\b/i.test(s)) return 'super';
  if (/\b(rossmann|dm|tedi)\b/i.test(s)) return 'drog';
  return 'extra';
}

/** Devuelve null si no se reconoce; {declined:true,...} si fue declinada. */
function parseSMS(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const m = t.match(/compra en (?:POS en )?(.+?) por ([\d.,]+)\s*USD(?: el (\d{4}-\d{2}-\d{2}))?/i);
  const declined = /declinad/i.test(t);
  if (!m && !declined) return null;
  const res = { declined };
  if (m) {
    res.store = m[1].trim();
    res.cents = parseAmount(m[2]);
    res.date = m[3] && isISODate(m[3]) ? m[3] : null;
    res.cat = categorize(res.store);
  }
  return res;
}

/** Correo «Transferencia recibida» de ProCredit → { ref, from, cents } (o null). */
function parseDeposit(text) {
  const t = String(text || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
  if (!/transferencia (registrada a su cuenta|recibida)/i.test(t)) return null;
  const m = t.match(/\bOrdenante:\s*([^:]+?)\s+Monto:\s*([\d.,]+)/i);
  if (!m) return null;
  const cents = parseAmount(m[2]);
  if (!(cents > 0)) return null;
  const ref = (t.match(/Transferencia No:\s*(\d+)/i) || [])[1] || '';
  return { ref, from: m[1].trim(), cents };
}

/** Huella del SMS para no guardar dos veces el mismo (pegado a mano + automático). */
const smsKey = (text) => String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();

/* ---------------- Euros → dólares ----------------
   Tipo de cambio oficial del Banco Central Europeo (vía frankfurter.dev,
   gratis y sin cuenta), del día del gasto. Se guarda en el teléfono para
   poder usarlo sin conexión; también se puede escribir a mano. */

const FX_KEY = 'gastos.fx';
let fx = (() => { try { return JSON.parse(localStorage.getItem(FX_KEY)) || {}; } catch (e) { return {}; } })();
fx.byDate = fx.byDate || {}; // { 'AAAA-MM-DD': { rate, src: 'BCE' | 'manual', of: 'AAAA-MM-DD' } }
const saveFx = () => { try { localStorage.setItem(FX_KEY, JSON.stringify(fx)); } catch (e) { /* nada */ } };

/** Tipo conocido para esa fecha, o el último conocido (marcado como aproximado). */
function knownRate(date) {
  if (fx.byDate[date]) return { ...fx.byDate[date], approx: false };
  if (fx.last) return { ...fx.last, approx: true };
  return null;
}

const fxPending = {};
/** Busca el tipo del BCE para esa fecha (si hay internet) y lo guarda. */
function fetchRate(date) {
  const cached = fx.byDate[date];
  if (cached && (cached.src === 'manual' || date < todayISO())) return Promise.resolve(cached);
  if (!navigator.onLine) return Promise.resolve(null);
  if (fxPending[date]) return fxPending[date];
  const which = date >= todayISO() ? 'latest' : date;
  fxPending[date] = fetch(`https://api.frankfurter.dev/v1/${which}?base=EUR&symbols=USD`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const rate = d && d.rates && Number(d.rates.USD);
      if (!(rate > 0)) return null;
      const entry = { rate, src: 'BCE', of: d.date };
      fx.byDate[date] = entry;
      if (!fx.last || date >= (fx.lastFor || '')) { fx.last = entry; fx.lastFor = date; }
      saveFx();
      return entry;
    })
    .catch(() => null)
    .finally(() => { delete fxPending[date]; });
  return fxPending[date];
}

/* Con qué tarjeta se pagó: los dólares son de ProCredit y los euros de Trade Republic. */
const BANK_BY_CUR = { USD: 'ProCredit', EUR: 'Trade Republic' };
const bankOf = (it) => it.bank || (it.orig && it.orig.cur === 'EUR' ? 'Trade Republic' : 'ProCredit');

const fmtRate = (r) => r.toLocaleString('es-ES', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

/* "Como si lo hubiera pagado con la ProCredit":
   tipo del BCE + recargo (Mastercard cambia un poco peor que el BCE; ajustable)
   + comisión fija de ProCredit para compras de más de 100 USD (tarifario oct. 2026). */
const MARKUP_DEFAULT = 1;          // %
const PROCREDIT_FEE_OVER = 10000;  // centavos (100 USD)
const PROCREDIT_FEE = 196;         // centavos (1,70 + IVA)
const getMarkup = () => (typeof fx.markup === 'number' ? fx.markup : MARKUP_DEFAULT);
const fmtPct = (p) => p.toLocaleString('es-ES', { maximumFractionDigits: 2 });

function eurToUsdCents(eurCents, rate, markup = 0) {
  const usd = Math.round(eurCents * rate * (1 + markup / 100));
  return usd > PROCREDIT_FEE_OVER && markup > 0 ? usd + PROCREDIT_FEE : usd;
}

/* ---------------- Datos ---------------- */

function seedItems() {
  return SEED_CSV.trim().split('\n').map((line, i) => {
    const [date, cat, amount, store] = line.split(',');
    return { id: 'seed' + i, date, cat: CAT_FROM_LABEL[cat], cents: parseAmount(amount), store, createdAt: i };
  });
}

function newPapa() {
  return {
    start: PAPA_START,
    opening: PAPA_OPENING.map(([date, usd, store], i) => ({ id: 'ini' + i, date, cents: Math.round(usd * 100), store })),
    payments: [],
  };
}

function validPapa(p) {
  return p && isISODate(p.start) && Array.isArray(p.opening) && Array.isArray(p.payments);
}

function load() {
  let d = null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const x = JSON.parse(raw);
      if (x && Array.isArray(x.items)) d = x;
    }
  } catch (e) { /* datos dañados → se vuelve a la semilla */ }
  if (!d) d = { version: 1, items: seedItems() };
  let changed = false;
  if (!validPapa(d.papa)) { d.papa = newPapa(); changed = true; }
  if (!Number.isInteger(d.limit) || d.limit <= 0) { d.limit = LIMIT_DEFAULT; changed = true; }
  if (changed) persist(d, false);
  return d;
}

/**
 * Guarda en el teléfono. Con touch=true (un cambio tuyo) marca la hora del
 * cambio y, si la nube está activada, lo sube a Supabase unos segundos después.
 */
function persist(d = state, touch = true) {
  if (touch) d.savedAt = Date.now();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); }
  catch (e) { toast('No se pudo guardar en este dispositivo', true); }
  if (touch && typeof scheduleCloudSave === 'function') scheduleCloudSave();
}

function validItem(it) {
  return it && isISODate(it.date) && CATS[it.cat] && Number.isInteger(it.cents) && it.cents > 0;
}

/** Limpia una lista de gastos que viene de afuera (copia JSON o nube). */
function cleanItems(items) {
  return items.filter(validItem).map((i, n) => ({
    id: String(i.id || uid() + n), date: i.date, cat: i.cat, cents: i.cents,
    store: String(i.store || ''), createdAt: Number(i.createdAt) || n,
    ...(i.smsKey ? { smsKey: String(i.smsKey) } : {}),
    ...(i.bank === 'ProCredit' || i.bank === 'Trade Republic' ? { bank: i.bank } : {}),
    ...(i.papa === 'si' || i.papa === 'no' ? { papa: i.papa } : {}),
    ...(i.orig && i.orig.cur === 'EUR' && Number.isInteger(i.orig.cents) && i.orig.rate > 0
      ? { orig: { cur: 'EUR', cents: i.orig.cents, rate: Number(i.orig.rate), markup: Number(i.orig.markup) || 0 } } : {}),
  }));
}

let state = load();

/* ---------------- Cálculos ---------------- */

function weeksData() {
  const cur = weekStart(todayISO());
  const map = new Map();
  for (const it of state.items) {
    const ws = weekStart(it.date);
    if (!map.has(ws)) map.set(ws, { ws, super: 0, drog: 0, extra: 0 });
    map.get(ws)[it.cat] += it.cents;
  }
  const keys = [...map.keys()].sort();
  const first = keys[0] && keys[0] < cur ? keys[0] : cur;
  const last = keys.length && keys[keys.length - 1] > cur ? keys[keys.length - 1] : cur;
  const weeks = [];
  for (let ws = first; ws <= last; ws = addDays(ws, 7)) {
    weeks.push(map.get(ws) || { ws, super: 0, drog: 0, extra: 0 });
  }
  weeks.reverse(); // la más nueva arriba

  const thisWeek = weeks.find((w) => w.ws === cur);
  // El promedio usa solo semanas completas (la semana en curso no cuenta).
  const done = weeks.filter((w) => w.ws < cur);
  const base = done.length ? done : [thisWeek];
  const sum = (arr, f) => arr.reduce((a, w) => a + f(w), 0);
  const avgMain = sum(base, (w) => w.super + w.drog) / base.length;
  const avgExtra = sum(base, (w) => w.extra) / base.length;

  return { cur, weeks, thisWeek, doneCount: done.length, avgMain, avgExtra };
}

/* ---------------- Cuenta con papá ---------------- */

/** 'si' | 'no' | '?' (por confirmar) | null (antes de que empiece la cuenta). */
function papaOf(it) {
  if (it.papa === 'si' || it.papa === 'no') return it.papa;
  if (it.date < state.papa.start) return null;
  return it.cat === 'extra' ? '?' : 'si';
}

const byDate = (a, b) => a.date.localeCompare(b.date) || ((a.createdAt || 0) - (b.createdAt || 0));

function debtData() {
  const p = state.papa;
  const entries = [
    ...p.opening.map((o, i) => ({ ...o, createdAt: i })),
    ...state.items.filter((it) => papaOf(it) === 'si'),
  ].sort(byDate);
  const asks = state.items.filter((it) => papaOf(it) === '?').sort(byDate);
  const payments = [...p.payments].sort(byDate);
  const depAsks = payments.filter((x) => x.status === '?');
  const paidTotal = payments.filter((x) => x.status === 'si').reduce((a, x) => a + x.cents, 0);
  // Los pagos cubren primero las compras más viejas; lo que sobra queda a favor.
  let left = paidTotal, i = 0;
  while (i < entries.length && left >= entries[i].cents) { left -= entries[i].cents; i++; }
  const pending = entries.slice(i);
  const credit = left;
  const total = pending.reduce((a, e) => a + e.cents, 0) - credit;
  return { total, pending, credit, asks, depAsks, payments };
}

/* ---------------- UI: categorías ---------------- */

function renderCatButtons(container, onPick) {
  container.innerHTML = CAT_ORDER.map((k) => `
    <button type="button" class="cat-btn" role="radio" aria-checked="false" data-cat="${k}" style="--c:${CATS[k].color}">
      <span class="dot"></span>${CATS[k].label}
    </button>`).join('');
  container.addEventListener('click', (e) => {
    const b = e.target.closest('.cat-btn');
    if (!b) return;
    setCat(container, b.dataset.cat);
    onPick && onPick(b.dataset.cat);
  });
}
function setCat(container, cat) {
  container.querySelectorAll('.cat-btn').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cat === cat)));
}
function getCat(container) {
  const b = container.querySelector('.cat-btn[aria-checked="true"]');
  return b ? b.dataset.cat : null;
}

/* ---------------- UI: agregar ---------------- */

const addCats = $('#addCats');
renderCatButtons(addCats);
$('#date').value = todayISO();

/* Moneda del gasto: USD o EUR (se recuerda la última elegida). */
let addCur = (() => { try { return localStorage.getItem('gastos.cur') === 'EUR' ? 'EUR' : 'USD'; } catch (e) { return 'USD'; } })();

function setCur(cur, remember = true) {
  addCur = cur;
  if (remember) { try { localStorage.setItem('gastos.cur', cur); } catch (e) { /* nada */ } }
  $('#curToggle').querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cur === cur)));
  updateFxInfo();
}

const addDate = () => (isISODate($('#date').value) ? $('#date').value : todayISO());
const fxAsked = new Set(); // fechas ya consultadas en esta sesión

/** Pinta la línea "≈ 21,95 USD · 1 € = 1,0975 $ (BCE 26 nov)". */
function updateFxText() {
  const el = $('#fxInfo');
  el.hidden = addCur !== 'EUR';
  if (el.hidden) return;
  const r = knownRate(addDate());
  if (!r) {
    el.innerHTML = 'Trade Republic · buscando el tipo de cambio… <button type="button" data-fx-edit>escribirlo</button>';
    return;
  }
  const eur = parseAmount($('#amount').value);
  const m = getMarkup();
  const usd = `<strong>Trade Republic</strong> · ${eur > 0 ? `≈ <strong>${fmt(eurToUsdCents(eur, r.rate, m))} USD</strong> como ProCredit · ` : ''}`;
  const src = r.src === 'manual' ? 'a mano' : `BCE ${dayLabel(r.of).replace(/^\S+ /, '')}`;
  el.innerHTML = `${usd}1 € = ${fmtRate(r.rate)} $ (${src}${r.approx ? ', aprox.' : ''}) + ${fmtPct(m)} % <button type="button" data-fx-edit>cambiar</button>`;
}

/** Pinta y, si hace falta, busca el tipo del día del gasto (una vez por fecha). */
function updateFxInfo() {
  updateFxText();
  const date = addDate();
  if (addCur !== 'EUR' || fxAsked.has(date)) return;
  fxAsked.add(date);
  fetchRate(date).then((got) => { if (!got) fxAsked.delete(date); updateFxText(); });
}

$('#curToggle').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-cur]');
  if (b) setCur(b.dataset.cur);
});
$('#amount').addEventListener('input', () => { if (addCur === 'EUR') updateFxText(); });
$('#date').addEventListener('change', updateFxInfo);
$('#fxInfo').addEventListener('click', (e) => {
  if (!e.target.closest('[data-fx-edit]')) return;
  const date = addDate();
  const r = knownRate(date);
  const ans = prompt('¿Cuántos dólares vale 1 €?', r ? fmtRate(r.rate) : '1,10');
  if (ans === null) return;
  const rate = Number(String(ans).trim().replace(',', '.'));
  if (!(rate > 0.5 && rate < 2)) { toast('Tipo de cambio no válido', true); return; }
  fx.byDate[date] = { rate, src: 'manual', of: date };
  saveFx();
  updateFxText();
});
setCur(addCur);

let smsStore = '';

function showSmsInfo(html, warn) {
  const el = $('#smsInfo');
  el.hidden = !html;
  el.innerHTML = html || '';
  el.classList.toggle('is-warn', !!warn);
}

function applySMS() {
  const r = parseSMS($('#sms').value);
  smsStore = '';
  if (!$('#sms').value.trim()) { showSmsInfo(''); return null; }
  if (!r) { showSmsInfo('No reconocí el formato del SMS. Escribe el monto a mano.', true); return null; }
  if (r.declined) {
    showSmsInfo(`Compra declinada${r.store ? ` en ${esc(r.store)}` : ''}: no se guarda.`, true);
    return r;
  }
  setCur('USD', false); // los SMS de ProCredit vienen en dólares (no cambia la preferencia)
  $('#amount').value = fmt(r.cents);
  if (r.date) $('#date').value = r.date;
  setCat(addCats, r.cat);
  smsStore = r.store;
  showSmsInfo(`<strong>${esc(r.store)}</strong> · ${fmt(r.cents)} USD · ${r.date ? dayLabel(r.date) : 'hoy'} → ${CATS[r.cat].label}`);
  return r;
}

$('#sms').addEventListener('input', applySMS);
$('#pasteBtn').addEventListener('click', async () => {
  try {
    const t = await navigator.clipboard.readText();
    $('#sms').value = t;
    const r = applySMS();
    if (r && r.declined) toast('La compra fue declinada: no se guarda', true);
  } catch (e) {
    toast('Mantén presionado el cuadro y elige «Pegar»');
    $('#sms').focus();
  }
});
$('#clearSmsBtn').addEventListener('click', () => { $('#sms').value = ''; applySMS(); });

$('#addOpen').addEventListener('click', () => { $('#addDlg').showModal(); updateFxInfo(); });
$('#addClose').addEventListener('click', () => $('#addDlg').close());
$('#addDlg').addEventListener('click', (e) => { if (e.target === $('#addDlg')) $('#addDlg').close(); });

function resetAddForm() {
  $('#amount').value = '';
  $('#sms').value = '';
  smsStore = '';
  setCat(addCats, null);
  $('#date').value = todayISO();
  showSmsInfo('');
  $('#smsCard').open = false;
  setCur(localStorage.getItem('gastos.cur') === 'EUR' ? 'EUR' : 'USD', false);
}

$('#addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#sms').value.trim()) {
    const r = parseSMS($('#sms').value);
    if (r && r.declined) { toast('La compra fue declinada: no se guarda', true); return; }
  }
  const typed = parseAmount($('#amount').value);
  if (!(typed > 0)) { toast('Escribe un monto válido', true); $('#amount').focus(); return; }
  const cat = getCat(addCats);
  if (!cat) { toast('Elige una categoría', true); return; }
  const date = addDate();
  let cents = typed, orig = null;
  if (addCur === 'EUR') {
    const r = knownRate(date);
    if (!r) { toast('Falta el tipo de cambio: toca «escribirlo»', true); return; }
    const markup = getMarkup();
    cents = eurToUsdCents(typed, r.rate, markup);
    orig = { cur: 'EUR', cents: typed, rate: r.rate, markup };
  }
  const item = { id: uid(), date, cat, cents, store: smsStore, bank: BANK_BY_CUR[addCur], createdAt: Date.now() };
  if (orig) item.orig = orig;
  if (smsStore) item.smsKey = smsKey($('#sms').value);
  state.items.push(item);
  persist();
  $('#amount').blur();
  resetAddForm();
  $('#addDlg').close();
  renderAll();
  toast(`Guardado: ${fmt(cents)} USD${orig ? ` (${fmt(orig.cents)} €)` : ''} · ${CATS[cat].label} · ${item.bank}`);
});

function renderWeekCard(d) {
  const w = d.thisWeek;
  const lim = state.limit;
  const main = w.super + w.drog;
  const over = main > lim;
  const scale = Math.max(main, lim);
  const pct = (c) => ((c / scale) * 100).toFixed(2);
  const rest = over
    ? `<span class="over">Te pasaste ${fmt(main - lim)}</span>`
    : `Te quedan <strong class="num">${fmt(lim - main)}</strong>`;
  const extraW = Math.min(100, (w.extra / lim) * 100).toFixed(2);
  $('#weekCard').innerHTML = `
    <div class="wc-head"><span class="lbl">Súper + droguería</span><span class="wc-rest">${rest}</span></div>
    <div class="wc-val num${over ? ' is-over' : ''}">${money(main)}<small> de ${fmtShort(lim)} USD</small></div>
    <div class="lbar${over ? ' is-over' : ''}">
      <div class="lbar-fill">
        <span style="width:${pct(w.super)}%;background:var(--super)"></span>
        <span style="width:${pct(w.drog)}%;background:var(--drog)"></span>
      </div>
      ${over ? `<i class="lbar-mark" style="left:${pct(lim)}%"></i>` : ''}
    </div>
    <div class="legend wc-legend">
      <span><i style="background:var(--super)"></i>Súper ${fmt(w.super)}</span>
      <span><i style="background:var(--drog)"></i>Drog. ${fmt(w.drog)}</span>
    </div>
    <div class="wc-extra">
      <div class="wc-head"><span class="lbl">Extras</span><span class="wc-rest">sin límite</span></div>
      <div class="wc-val small num" style="color:var(--extra)">${money(w.extra)}<small> USD</small></div>
      <div class="lbar thin"><div class="lbar-fill"><span style="width:${extraW}%;background:var(--extra)"></span></div></div>
    </div>`;
}

function renderPapaCard() {
  const dd = debtData();
  const favor = dd.total < 0;
  const askRows = dd.asks.map((it) => `
    <div class="ask">
      <div class="ask-info">
        <span class="name">${esc(it.store || CATS[it.cat].label)}</span>
        <span class="meta">${dayLabel(it.date)} · ${CATS[it.cat].label} · <strong class="num">${fmt(it.cents)}</strong></span>
      </div>
      <div class="ask-btns">
        <button type="button" class="yes" data-item="${esc(it.id)}" data-v="si">Sí</button>
        <button type="button" class="no" data-item="${esc(it.id)}" data-v="no">No</button>
      </div>
    </div>`).join('');
  const depRows = dd.depAsks.map((x) => `
    <div class="ask dep">
      <div class="ask-info">
        <span class="name">Depósito de ${esc(x.from || '¿?')}</span>
        <span class="meta">${dayLabel(x.date)} · <strong class="num">+${fmt(x.cents)}</strong> · ¿es de papá?</span>
      </div>
      <div class="ask-btns">
        <button type="button" class="yes" data-pay="${esc(x.id)}" data-v="si">Sí</button>
        <button type="button" class="no" data-pay="${esc(x.id)}" data-v="no">No</button>
      </div>
    </div>`).join('');
  const nAsk = dd.asks.length + dd.depAsks.length;
  const paidRows = dd.payments.filter((x) => x.status === 'si').reverse().map((x) => `
    <button type="button" class="prow paid" data-delpay="${esc(x.id)}"><span>${x.manual ? 'Registrado a mano' : `Depósito de ${esc(x.from || 'papá')}`}<em>${dayLabel(x.date)}</em></span><span class="num">−${fmt(x.cents)}</span></button>`).join('');

  $('#papaCard').innerHTML = `
    <div class="pc-head">
      <span class="lbl">${favor ? 'Tienes a favor' : 'Te deben'}</span>
      <button type="button" class="pc-pill" id="payBtn">+ Registrar pago</button>
    </div>
    <div class="pc-val num">${money(Math.abs(dd.total))}<small>USD</small></div>
    ${nAsk ? `<div class="asks"><div class="asks-t">Por confirmar (${nAsk})</div>${depRows}${askRows}</div>` : ''}
    ${paidRows ? `<details class="pc-fold"><summary>Pagos recibidos</summary>${paidRows}<p class="pc-hint">Toca un pago para borrarlo.</p></details>` : ''}`;
}

$('#papaCard').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.item) {
    const it = state.items.find((i) => i.id === b.dataset.item);
    if (!it) return;
    it.papa = b.dataset.v;
    persist(); renderAll();
    toast(it.papa === 'si' ? `Sumado a papá: ${fmt(it.cents)}` : 'Lo pagas tú');
  } else if (b.dataset.pay) {
    const x = state.papa.payments.find((i) => i.id === b.dataset.pay);
    if (!x) return;
    x.status = b.dataset.v;
    persist(); renderAll();
    toast(x.status === 'si' ? `Pago de papá: −${fmt(x.cents)}` : 'Depósito ignorado');
  } else if (b.dataset.delpay) {
    const x = state.papa.payments.find((i) => i.id === b.dataset.delpay);
    if (!x || !confirm(`¿Borrar el pago de ${fmt(x.cents)} del ${dayLabel(x.date)}?`)) return;
    if (x.ref) x.status = 'no'; // si vino del correo, se queda marcado para no volver a entrar
    else state.papa.payments = state.papa.payments.filter((i) => i !== x);
    persist(); renderAll();
    toast('Pago borrado');
  } else if (b.id === 'payBtn') {
    $('#pAmount').value = '';
    $('#pDate').value = todayISO();
    $('#payDlg').showModal();
  }
});

$('#payCancel').addEventListener('click', () => $('#payDlg').close());
$('#payDlg').addEventListener('click', (e) => { if (e.target === $('#payDlg')) $('#payDlg').close(); });
$('#payForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const cents = parseAmount($('#pAmount').value);
  if (!(cents > 0)) { toast('Escribe un monto válido', true); return; }
  const date = isISODate($('#pDate').value) ? $('#pDate').value : todayISO();
  state.papa.payments.push({ id: uid(), date, cents, from: '', status: 'si', manual: true, createdAt: Date.now() });
  persist();
  $('#payDlg').close();
  renderAll();
  toast(`Pago registrado: −${fmt(cents)}`);
});

/* ---------------- UI: resumen ---------------- */

function renderSummary(d) {
  const w = d.thisWeek;
  const max = Math.max(1, ...d.weeks.map((x) => x.super + x.drog));
  const totals = d.weeks.reduce((a, x) => ({ super: a.super + x.super, drog: a.drog + x.drog }), { super: 0, drog: 0 });
  const semanas = d.doneCount === 1 ? '1 semana completa' : `${d.doneCount} semanas completas`;

  const rows = d.weeks.map((x) => {
    const tot = x.super + x.drog;
    const isCur = x.ws === d.cur;
    const fillW = (tot / max) * 100;
    const sW = tot ? (x.super / tot) * 100 : 0;
    return `
      <div class="wrow${isCur ? ' current' : ''}">
        <span class="wk">${weekShort(x.ws)}${isCur ? '*' : ''}</span>
        <div class="bar"><div class="bar-fill" style="width:${fillW.toFixed(2)}%">
          <span style="width:${sW.toFixed(2)}%;background:${CATS.super.color}"></span>
          <span style="width:${(100 - sW).toFixed(2)}%;background:${CATS.drog.color}"></span>
        </div></div>
        <span class="n">${fmt(x.super)}</span>
        <span class="n">${fmt(x.drog)}</span>
        <span class="n tot">${fmt(tot)}</span>
      </div>`;
  }).join('');

  $('#summary').innerHTML = `
    <div class="kpis">
      <div class="kpi main">
        <div class="lbl">Esta semana</div>
        <div class="val num">${fmt(w.super + w.drog)}<small>USD</small></div>
        <div class="sub num">Súper ${fmt(w.super)} · Drog. ${fmt(w.drog)}</div>
      </div>
      <div class="kpi">
        <div class="lbl">Promedio por semana</div>
        <div class="val num">${fmt(d.avgMain)}</div>
        <div class="sub">${d.doneCount ? semanas : 'semana en curso'}</div>
      </div>
      <div class="kpi">
        <div class="lbl">Aprox. por mes</div>
        <div class="val num">${fmt(d.avgMain * SEMANAS_POR_MES)}</div>
        <div class="sub">promedio × 4,345</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h2>Por semana</h2>
        <div class="legend"><span><i style="background:${CATS.super.color}"></i>Súper</span><span><i style="background:${CATS.drog.color}"></i>Droguería</span></div>
      </div>
      <div class="wtable">
        <div class="wrow head"><span>Semana</span><span></span><span class="n">Súper</span><span class="n">Drog.</span><span class="n">Total</span></div>
        ${rows}
        <div class="wrow total">
          <span>Total</span><div class="bar"></div>
          <span class="n">${fmt(totals.super)}</span>
          <span class="n">${fmt(totals.drog)}</span>
          <span class="n">${fmt(totals.super + totals.drog)}</span>
        </div>
      </div>
      <p class="foot">* Semana en curso (no cuenta en el promedio). Semanas de lunes a domingo.</p>
    </div>

    <div class="card">
      <div class="card-head"><h2>Extras</h2><span class="tag"><i></i>No entran en el promedio</span></div>
      <div class="extras-grid">
        <div><div class="lbl">Esta semana</div><div class="val num">${fmt(w.extra)}</div></div>
        <div><div class="lbl">Promedio por semana</div><div class="val num">${fmt(d.avgExtra)}</div></div>
      </div>
    </div>`;
}

/* ---------------- UI: movimientos ---------------- */

function papaTag(it) {
  const v = papaOf(it);
  if (v === 'si') return ' · <span class="ptag">papá</span>';
  if (v === '?') return ' · <span class="ptag ask">papá?</span>';
  return '';
}

function renderList() {
  if (!state.items.length) {
    $('#list').innerHTML = '<div class="card empty">Todavía no hay gastos.</div>';
    return;
  }
  const groups = new Map();
  for (const it of state.items) {
    const ws = weekStart(it.date);
    if (!groups.has(ws)) groups.set(ws, []);
    groups.get(ws).push(it);
  }
  const cur = weekStart(todayISO());
  $('#list').innerHTML = [...groups.keys()].sort().reverse().map((ws) => {
    const items = groups.get(ws).sort((a, b) => (b.date.localeCompare(a.date)) || (b.createdAt - a.createdAt));
    const main = items.filter((i) => i.cat !== 'extra').reduce((a, i) => a + i.cents, 0);
    const extra = items.filter((i) => i.cat === 'extra').reduce((a, i) => a + i.cents, 0);
    return `
      <div class="card wk-group">
        <div class="wk-head">
          <span class="t">${weekLabel(ws)}${ws === cur ? ' · en curso' : ''}</span>
          <span class="s">${fmt(main)}${extra ? ` · extra ${fmt(extra)}` : ''}</span>
        </div>
        ${items.map((it) => `
          <button type="button" class="mv" data-id="${esc(it.id)}">
            <span class="dot" style="background:${CATS[it.cat].color}"></span>
            <span class="info">
              <span class="name">${esc(it.store || CATS[it.cat].label)}</span>
              <span class="meta">${dayLabel(it.date)} · ${CATS[it.cat].label}${papaTag(it)}</span>
              <span class="meta bank${bankOf(it) === 'Trade Republic' ? ' tr' : ''}">${bankOf(it)}${it.orig ? ` · ${fmt(it.orig.cents)} €` : ''}</span>
            </span>
            <span class="amt">${fmt(it.cents)}</span>
            <span class="chev">›</span>
          </button>`).join('')}
      </div>`;
  }).join('');
}

/* ---------------- Editar / borrar ---------------- */

const dlg = $('#editDlg');
const editCats = $('#editCats');
renderCatButtons(editCats);
let editingId = null;

$('#list').addEventListener('click', (e) => {
  const b = e.target.closest('.mv');
  if (!b) return;
  const it = state.items.find((i) => i.id === b.dataset.id);
  if (!it) return;
  editingId = it.id;
  // Si se pagó en euros, se edita el monto en euros y se reconvierte con el mismo tipo.
  $('#eAmount').value = fmt(it.orig ? it.orig.cents : it.cents);
  $('#eAmountLbl').textContent = it.orig ? 'Monto (€)' : 'Monto (USD)';
  $('#eFx').hidden = !it.orig;
  if (it.orig) $('#eFx').textContent = `${bankOf(it)} · = ${fmt(it.cents)} USD · 1 € = ${fmtRate(it.orig.rate)} $ + ${fmtPct(it.orig.markup || 0)} %`;
  $('#eDate').value = it.date;
  $('#eStore').value = it.store || '';
  setCat(editCats, it.cat);
  setPapaSeg(papaOf(it));
  dlg.showModal();
});

function setPapaSeg(v) {
  $('#ePapaRow').hidden = v === null;
  $('#ePapa').querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v)));
}
$('#ePapa').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-v]');
  if (b) setPapaSeg(b.dataset.v);
});
const getPapaSeg = () => { const b = $('#ePapa').querySelector('[aria-checked="true"]'); return b ? b.dataset.v : null; };

$('#cancelBtn').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

$('#editForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const it = state.items.find((i) => i.id === editingId);
  if (!it) return dlg.close();
  const typed = parseAmount($('#eAmount').value);
  if (!(typed > 0)) { toast('Monto no válido', true); return; }
  if (!isISODate($('#eDate').value)) { toast('Fecha no válida', true); return; }
  if (it.orig) {
    it.orig.cents = typed;
    it.cents = eurToUsdCents(typed, it.orig.rate, it.orig.markup || 0);
  } else {
    it.cents = typed;
  }
  it.date = $('#eDate').value;
  it.cat = getCat(editCats) || it.cat;
  it.store = $('#eStore').value.trim();
  const pv = getPapaSeg();
  if (pv) it.papa = pv;
  persist();
  dlg.close();
  renderAll();
  toast('Cambios guardados');
});

$('#deleteBtn').addEventListener('click', () => {
  const it = state.items.find((i) => i.id === editingId);
  if (!it) return dlg.close();
  if (!confirm(`¿Borrar ${fmt(it.cents)} USD del ${dayLabel(it.date)}?`)) return;
  state.items = state.items.filter((i) => i.id !== editingId);
  persist();
  dlg.close();
  renderAll();
  toast('Gasto borrado');
});

/* ---------------- Exportar / importar ---------------- */

$('#exportBtn').addEventListener('click', async () => {
  const name = `gastos-${todayISO()}.json`;
  const json = JSON.stringify({ app: 'mis-gastos', version: 2, exportedAt: new Date().toISOString(), items: state.items, papa: state.papa, limit: state.limit }, null, 2);
  const file = new File([json], name, { type: 'application/json' });
  // En iPhone, el menú «Compartir» permite guardar en Archivos, iCloud, mandarlo por mail, etc.
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});

$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const items = Array.isArray(data) ? data : data.items;
    if (!Array.isArray(items)) throw new Error('formato');
    const ok = cleanItems(items);
    if (!ok.length) throw new Error('vacío');
    if (!confirm(`La copia tiene ${ok.length} gastos. ¿Reemplazar los ${state.items.length} actuales?`)) return;
    state = {
      version: 1, items: ok,
      papa: validPapa(data.papa) ? data.papa : state.papa,
      limit: Number.isInteger(data.limit) && data.limit > 0 ? data.limit : state.limit,
    };
    persist();
    renderAll();
    toast(`Copia importada: ${ok.length} gastos`);
  } catch (err) {
    toast('Ese archivo no es una copia válida', true);
  }
});

/* ---------------- Nube y SMS automáticos (Supabase) ----------------
   1) Nube: una copia completa de los datos vive en Supabase (tabla «datos»).
      Al abrir la app se baja si es más nueva; después de cada cambio se sube.
      Así, en un teléfono nuevo basta con poner la conexión y vuelve todo.
   2) SMS: el atajo del iPhone deja cada SMS del banco en un "buzón".
      Al abrir la app, se leen, se guardan como gastos y se vacía el buzón.
   La configuración vive solo en este teléfono (no está en el código). */

const SYNC_KEY = 'gastos.sync';
let sync = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })();
const syncReady = () => !!(sync.url && sync.key && sync.clave);
function saveSync() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); } catch (e) { /* nada */ } }

async function rpc(fn, body) {
  const res = await fetch(`${sync.url.replace(/\/+$/, '')}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: sync.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try { msg = JSON.parse(text).message || text; } catch (e) { /* texto plano */ }
    throw new Error(msg || 'HTTP ' + res.status);
  }
  return text ? JSON.parse(text) : null;
}

/* ----- Nube ----- */

const cloudPayload = () => ({
  app: 'mis-gastos', version: 2, savedAt: state.savedAt || 0,
  items: state.items, papa: state.papa, limit: state.limit,
});
const validCloud = (c) => c && typeof c === 'object' && Array.isArray(c.items);

/** Reemplaza los datos del teléfono por los de la nube. */
function adoptCloud(c) {
  state = {
    version: 1,
    items: cleanItems(c.items),
    papa: validPapa(c.papa) ? c.papa : state.papa,
    limit: Number.isInteger(c.limit) && c.limit > 0 ? c.limit : state.limit,
    savedAt: Number(c.savedAt) || 0,
  };
  persist(state, false);
  sync.pushedAt = state.savedAt;
  $('#weekLimit').value = fmt(state.limit);
  renderAll();
}

/** Baja la copia de la nube y decide con cuál quedarse. Devuelve true si hay que subir la del teléfono. */
async function cloudPull() {
  const c = await rpc('leer_datos', { clave: sync.clave });
  if (!validCloud(c)) { sync.linked = true; return true; } // la nube está vacía: se sube la del teléfono
  const cloudAt = Number(c.savedAt) || 0, localAt = state.savedAt || 0;
  if (!sync.linked) {
    // Primera vez en este teléfono: si los datos no coinciden, se pregunta.
    sync.linked = true;
    saveSync();
    if (cloudAt === localAt) return false;
    const n = cleanItems(c.items).length;
    const when = cloudAt ? new Date(cloudAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '¿?';
    if (!localAt || confirm(`En la nube hay una copia con ${n} gastos (último cambio: ${when}).\n\n¿Usarla en este teléfono?\n\nAceptar: usar la de la nube.\nCancelar: subir la de este teléfono y reemplazar la de la nube.`)) {
      adoptCloud(c);
      toast(`Datos recuperados de la nube: ${state.items.length} gastos`);
      return false;
    }
    state.savedAt = Date.now();
    persist(state, false);
    return true;
  }
  if (cloudAt > localAt) { adoptCloud(c); return false; }
  return localAt > (sync.pushedAt || 0);
}

/** Sube la copia del teléfono. Si la nube tenía algo más nuevo, se queda con eso. */
async function cloudPush() {
  if (!state.savedAt) { state.savedAt = Date.now(); persist(state, false); }
  const payload = cloudPayload();
  const newer = await rpc('guardar_datos', { clave: sync.clave, datos: payload });
  if (validCloud(newer)) adoptCloud(newer);
  else sync.pushedAt = payload.savedAt;
  sync.cloudAt = Date.now();
}

let cloudTimer;
/** Después de un cambio: espera un momento (por si haces varios seguidos) y sube. */
function scheduleCloudSave() {
  clearTimeout(cloudTimer);
  if (typeof syncReady === 'function' && syncReady()) cloudTimer = setTimeout(() => syncAll(), 1500);
}

function syncErr(e) {
  const m = String(e && e.message || e);
  if (/clave incorrecta/i.test(m)) return 'La clave secreta no coincide con la de Supabase.';
  if (/(leer|guardar)_datos/i.test(m)) return 'Falta activar la nube: ejecuta supabase-nube.sql en Supabase.';
  return 'No se pudo conectar: ' + m;
}

/* ----- Todo junto: nube ↓, SMS, nube ↑ ----- */

let syncing = false, syncAgain = false;
async function syncAll(manual) {
  if (!syncReady() || !navigator.onLine) {
    if (manual && !navigator.onLine) toast('Sin conexión a internet', true);
    renderSyncCard();
    return;
  }
  if (syncing) { syncAgain = true; return; }
  syncing = true;
  let needPush = false, cloudOk = false;
  try {
    try { needPush = await cloudPull(); cloudOk = true; sync.cloudError = ''; }
    catch (e) { sync.cloudError = syncErr(e); }
    await syncInbox(manual);
    if (cloudOk && (needPush || (state.savedAt || 0) > (sync.pushedAt || 0))) {
      clearTimeout(cloudTimer); // ya se sube ahora
      try { await cloudPush(); } catch (e) { sync.cloudError = syncErr(e); }
    } else if (cloudOk) sync.cloudAt = Date.now();
    if (manual && sync.cloudError) toast(sync.cloudError, true);
  } finally {
    saveSync();
    syncing = false;
    renderSyncCard();
    if (syncAgain) { syncAgain = false; syncAll(); }
  }
}

/* ----- Buzón de SMS ----- */

async function syncInbox(manual) {
  try {
    const rows = (await rpc('leer_sms', { clave: sync.clave })) || [];
    let added = 0, declined = 0, unknown = 0, deposits = 0;
    for (const row of rows) {
      const dep = parseDeposit(row.texto);
      if (dep) {
        const key = dep.ref || smsKey(row.texto);
        if (!state.papa.payments.some((x) => x.ref === key)) {
          const rd = row.recibido ? new Date(row.recibido) : new Date();
          const date = `${rd.getFullYear()}-${pad(rd.getMonth() + 1)}-${pad(rd.getDate())}`;
          state.papa.payments.push({ id: uid(), ref: key, date, cents: dep.cents, from: dep.from, status: '?', createdAt: Date.now() + deposits });
          deposits++;
        }
        continue;
      }
      const r = parseSMS(row.texto);
      if (r && r.declined) { declined++; continue; }
      if (!r || !(r.cents > 0)) { unknown++; continue; }
      const key = smsKey(row.texto);
      if (state.items.some((i) => i.smsKey === key)) continue; // ya estaba
      state.items.push({
        id: uid(), date: r.date || todayISO(), cat: r.cat, cents: r.cents,
        store: r.store, smsKey: key, bank: 'ProCredit', createdAt: Date.now() + added,
      });
      added++;
    }
    if (added || deposits) persist(); // primero se guarda en el teléfono…
    if (rows.length) await rpc('borrar_sms', { clave: sync.clave, ids: rows.map((r) => r.id) }); // …y luego se vacía el buzón
    sync.last = Date.now(); sync.error = '';
    if (added || deposits) renderAll();
    const parts = [];
    if (added) parts.push(added === 1 ? '1 gasto nuevo del banco' : `${added} gastos nuevos del banco`);
    if (deposits) parts.push(deposits === 1 ? '1 depósito por confirmar' : `${deposits} depósitos por confirmar`);
    if (declined) parts.push(declined === 1 ? '1 compra declinada (no guardada)' : `${declined} compras declinadas (no guardadas)`);
    if (unknown) parts.push(unknown === 1 ? '1 SMS no reconocido' : `${unknown} SMS no reconocidos`);
    if (parts.length) toast(parts.join(' · '), !added && !deposits);
    else if (manual) toast('No hay gastos nuevos');
  } catch (e) {
    sync.error = syncErr(e);
    if (manual) toast(sync.error, true);
  }
}

const hhmm = (t) => { const d = new Date(t); return `${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

function renderSyncCard() {
  $('#syncNow').hidden = !syncReady();
  if (!syncReady()) {
    $('#cloudStatus').textContent = '☁️ Nube: sin configurar. Tus datos están solo en este teléfono.';
    $('#syncStatus').textContent = '✉️ SMS: sin configurar. Los gastos se agregan a mano o pegando el SMS.';
    return;
  }
  const pending = (state.savedAt || 0) > (sync.pushedAt || 0);
  let c;
  if (sync.cloudError) c = '⚠️ Nube: ' + sync.cloudError;
  else if (pending) c = navigator.onLine ? '☁️ Nube: subiendo cambios…' : '☁️ Nube: hay cambios sin subir (sin internet).';
  else if (sync.cloudAt) c = `☁️ Nube: al día ✓ · ${hhmm(sync.cloudAt)}`;
  else c = '☁️ Nube: activada ✓';
  $('#cloudStatus').textContent = c;
  let s;
  if (sync.error) s = '⚠️ SMS: ' + sync.error;
  else if (sync.last) s = `✉️ SMS: activado ✓ · última revisión ${hhmm(sync.last)}`;
  else s = '✉️ SMS: activado ✓';
  $('#syncStatus').textContent = s;
}

$('#sUrl').value = sync.url || '';
$('#sKey').value = sync.key || '';
$('#sClave').value = sync.clave || '';
$('#syncFold').open = !syncReady();

$('#syncSave').addEventListener('click', async () => {
  let url = $('#sUrl').value.trim();
  if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
  const same = url === sync.url && $('#sClave').value.trim() === sync.clave;
  sync = { ...(same ? sync : {}), url, key: $('#sKey').value.trim(), clave: $('#sClave').value.trim() };
  saveSync();
  if (!syncReady()) { renderSyncCard(); toast('Faltan datos: URL, clave pública y clave secreta', true); return; }
  await syncAll(true);
  if (!sync.error && !sync.cloudError) $('#syncFold').open = false;
});
$('#syncNow').addEventListener('click', () => syncAll(true));
window.addEventListener('online', () => syncAll());

/* ---------------- Ajuste: recargo ProCredit ---------------- */

$('#fxMarkup').value = fmtPct(getMarkup());
$('#fxMarkup').addEventListener('change', () => {
  const raw = $('#fxMarkup').value.trim().replace('%', '').replace(',', '.');
  const p = Number(raw);
  if (raw === '' || !(p >= 0 && p <= 10)) {
    toast('Escribe un porcentaje entre 0 y 10', true);
    $('#fxMarkup').value = fmtPct(getMarkup());
    return;
  }
  fx.markup = Math.round(p * 100) / 100;
  saveFx();
  $('#fxMarkup').value = fmtPct(fx.markup);
  updateFxText();
  toast(`Recargo ProCredit: ${fmtPct(fx.markup)} %`);
});

/* ---------------- Ajuste: límite semanal ---------------- */

$('#weekLimit').value = fmt(state.limit);
$('#weekLimit').addEventListener('change', () => {
  const c = parseAmount($('#weekLimit').value);
  if (!(c > 0)) { toast('Escribe un límite válido', true); $('#weekLimit').value = fmt(state.limit); return; }
  state.limit = c;
  persist();
  $('#weekLimit').value = fmt(c);
  renderAll();
  toast(`Límite semanal: ${fmt(c)} USD`);
});

/* ---------------- Pestañas, avisos ---------------- */

const TITLES = { add: 'Mis gastos', sum: 'Mis gastos de súper y droguería', list: 'Movimientos' };

function showTab(name) {
  document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('is-active', s.id === 'tab-' + name));
  document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === name));
  $('#title').textContent = TITLES[name];
  window.scrollTo(0, 0);
}
document.querySelector('.tabbar').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-tab]');
  if (b) showTab(b.dataset.tab);
});

let toastTimer;
function toast(msg, warn) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('warn', !!warn);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/** Al abrir: las tarjetas suben, las barras se llenan y los montos cuentan. */
function introAnim() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.body.classList.add('intro');
  setTimeout(() => document.body.classList.remove('intro'), 1600);
  const els = [...document.querySelectorAll('#tab-add .cnt')];
  const t0 = performance.now(), dur = 900;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  (function step(now) {
    const k = ease(Math.min(1, (now - t0) / dur));
    els.forEach((el) => { if (el.isConnected) el.textContent = fmt(Math.round(Number(el.dataset.c) * k)); });
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}

function renderAll() {
  const d = weeksData();
  $('#eyebrow').textContent = `${CIUDAD} · Semana del ${weekLabel(d.cur)}`;
  renderWeekCard(d);
  renderPapaCard();
  renderSummary(d);
  renderList();
  renderSyncCard();
}

renderAll();
introAnim();
renderSyncCard();
syncAll();

// Al volver a la app: revisar la nube y los SMS nuevos y, si cambió el día, refrescar.
let lastDay = todayISO();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (todayISO() !== lastDay) {
    lastDay = todayISO();
    if (!$('#amount').value) $('#date').value = lastDay;
    renderAll();
    updateFxInfo();
  }
  syncAll();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
