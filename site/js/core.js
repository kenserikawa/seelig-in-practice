// Lógica pura del Diario de la Buena Suerte. Sin DOM ni almacenamiento:
// todo lo que hay aquí se prueba con `node --test`.

// ---------------------------------------------------------------------------
// Hechos y categorías
// ---------------------------------------------------------------------------

export const CATEGORIES = ['buena-suerte', 'buena-intencion', 'por-ver', 'suerte', 'espera'];

export const CATEGORY_LABELS = {
  'buena-suerte': 'Buena Suerte',
  'buena-intencion': 'Buena intención',
  'por-ver': 'Por ver',
  suerte: 'Suerte',
  espera: 'Espera',
};

export const MAX_TEXT = 280;

const OPENS_DOOR = ['yes', 'maybe', 'no'];
const OUTCOMES = ['opened', 'not-opened'];
const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isDateKey(value) {
  if (typeof value !== 'string') return false;
  const m = DATE_KEY_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;
}

function isIsoString(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

// Valida y normaliza las respuestas de un hecho. Lanza Error con un mensaje
// pensado para enseñarse junto al campo.
function normalizeAnswers({ date, text, dependedOnMe, opensDoor }) {
  if (!isDateKey(date)) throw new Error('La fecha no es válida.');
  const clean = typeof text === 'string' ? text.trim() : '';
  if (!clean) throw new Error('Escribe qué pasó.');
  if (clean.length > MAX_TEXT) throw new Error(`Como mucho ${MAX_TEXT} caracteres.`);
  if (typeof dependedOnMe !== 'boolean') throw new Error('Responde si dependía de ti.');
  if (!dependedOnMe) return { date, text: clean, dependedOnMe, opensDoor: null };
  if (!OPENS_DOOR.includes(opensDoor)) throw new Error('Responde si abre una puerta nueva.');
  return { date, text: clean, dependedOnMe, opensDoor };
}

export function createEntry(input, { now = new Date(), id = globalThis.crypto.randomUUID() } = {}) {
  return {
    id,
    ...normalizeAnswers(input),
    outcome: null,
    createdAt: now.toISOString(),
    resolvedAt: null,
  };
}

export function updateEntry(entry, changes) {
  const answers = normalizeAnswers({ ...entry, ...changes });
  const keepsOutcome = answers.opensDoor === 'maybe';
  return {
    ...entry,
    ...answers,
    outcome: keepsOutcome ? entry.outcome : null,
    resolvedAt: keepsOutcome ? entry.resolvedAt : null,
  };
}

export function resolveEntry(entry, outcome, now) {
  if (!entry.dependedOnMe || entry.opensDoor !== 'maybe') {
    throw new Error('Solo se puede resolver un hecho «Por ver».');
  }
  if (!OUTCOMES.includes(outcome)) throw new Error('Desenlace no válido.');
  return { ...entry, outcome, resolvedAt: now.toISOString() };
}

export function categorize(entry) {
  if (!entry.dependedOnMe) return 'suerte';
  if (entry.opensDoor === 'yes') return 'buena-suerte';
  if (entry.opensDoor === 'no') return 'espera';
  if (entry.outcome === 'opened') return 'buena-suerte';
  if (entry.outcome === 'not-opened') return 'buena-intencion';
  return 'por-ver';
}

export function isValidEntry(value) {
  if (!value || typeof value !== 'object') return false;
  const { id, date, text, dependedOnMe, opensDoor, outcome, createdAt, resolvedAt } = value;
  if (typeof id !== 'string' || !id) return false;
  if (!isDateKey(date)) return false;
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) return false;
  if (typeof dependedOnMe !== 'boolean') return false;
  if (!isIsoString(createdAt)) return false;
  if (!dependedOnMe) return opensDoor === null && outcome === null && resolvedAt === null;
  if (!OPENS_DOOR.includes(opensDoor)) return false;
  if (opensDoor !== 'maybe') return outcome === null && resolvedAt === null;
  if (outcome === null) return resolvedAt === null;
  return OUTCOMES.includes(outcome) && isIsoString(resolvedAt);
}

// ---------------------------------------------------------------------------
// Fechas (siempre en hora local; nunca `new Date('YYYY-MM-DD')`, que es UTC)
// ---------------------------------------------------------------------------

const pad = (n) => String(n).padStart(2, '0');

export function toDateKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(key, n) {
  const d = fromDateKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
}

// El repaso nocturno a veces pasa de medianoche: antes de las 04:00 cuenta
// como el día anterior.
export function defaultReviewDate(now) {
  const key = toDateKey(now);
  return now.getHours() < 4 ? addDays(key, -1) : key;
}

export function weekRange(key) {
  const offset = (fromDateKey(key).getDay() + 6) % 7; // lunes = 0
  const start = addDays(key, -offset);
  return { start, end: addDays(start, 6) };
}

export function shiftWeek(key, delta) {
  return addDays(key, 7 * delta);
}

export function summarizeWeek(entries, key) {
  const { start, end } = weekRange(key);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  const days = Array.from({ length: 7 }, (_, i) => ({ date: addDays(start, i), entries: [] }));
  const byDate = new Map(days.map((day) => [day.date, day]));
  for (const entry of entries) {
    const day = byDate.get(entry.date);
    if (!day) continue;
    day.entries.push(entry);
    counts[categorize(entry)] += 1;
  }
  return { start, end, counts, days };
}

export function pendingSeeds(entries) {
  return entries
    .filter((e) => categorize(e) === 'por-ver')
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
}

const dayTitleFormat = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export function formatDayTitle(key) {
  return dayTitleFormat.format(fromDateKey(key));
}
