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

const OLDEST_REVIEW = '2000-01-01';

// La fecha que se está repasando: la elegida si es real y razonable (ni
// futura ni un año a medio teclear); si no, la de por defecto.
export function reviewDateFor(selected, now) {
  if (isDateKey(selected) && selected >= OLDEST_REVIEW && selected <= toDateKey(now)) return selected;
  return defaultReviewDate(now);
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

const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long' });

// «Semana del 7 al 13 de diciembre»; el año solo aparece si no es el actual.
export function formatWeekTitle(start, end, now) {
  const a = fromDateKey(start);
  const b = fromDateKey(end);
  const year = (d) => (d.getFullYear() !== now.getFullYear() || a.getFullYear() !== b.getFullYear() ? ` de ${d.getFullYear()}` : '');
  const endText = `${b.getDate()} de ${monthName.format(b)}${year(b)}`;
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `Semana del ${a.getDate()} al ${endText}`;
  }
  const startYear = a.getFullYear() !== b.getFullYear() ? ` de ${a.getFullYear()}` : '';
  return `Semana del ${a.getDate()} de ${monthName.format(a)}${startYear} al ${endText}`;
}

// ---------------------------------------------------------------------------
// Copia de seguridad, importación y recordatorio
// ---------------------------------------------------------------------------

export function emptyData() {
  return { version: 1, entries: [], settings: { introSeen: false, reminderTime: '22:00', lastExportAt: null } };
}

export function serializeExport(data, now) {
  return JSON.stringify(
    { app: 'buena-suerte', version: 1, exportedAt: now.toISOString(), entries: data.entries, settings: data.settings },
    null,
    2,
  );
}

const IMPORT_ERRORS = {
  invalid: 'No es un fichero de copia válido.',
  newer: 'Esta copia es de una versión más nueva de la app.',
  damaged: 'La copia tiene hechos dañados; no se ha importado nada.',
};

export function parseImport(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: IMPORT_ERRORS.invalid };
  }
  if (!raw || typeof raw !== 'object' || raw.app !== 'buena-suerte' || !Number.isInteger(raw.version)) {
    return { ok: false, error: IMPORT_ERRORS.invalid };
  }
  if (raw.version > 1) return { ok: false, error: IMPORT_ERRORS.newer };
  if (!Array.isArray(raw.entries)) return { ok: false, error: IMPORT_ERRORS.invalid };
  if (!raw.entries.every(isValidEntry)) return { ok: false, error: IMPORT_ERRORS.damaged };
  const base = emptyData();
  const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  return {
    ok: true,
    data: {
      version: 1,
      entries: raw.entries,
      settings: {
        introSeen: typeof settings.introSeen === 'boolean' ? settings.introSeen : base.settings.introSeen,
        reminderTime: TIME_RE.test(settings.reminderTime) ? settings.reminderTime : base.settings.reminderTime,
        lastExportAt: isIsoString(settings.lastExportAt) ? settings.lastExportAt : base.settings.lastExportAt,
      },
    },
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function lastExportText(iso, now) {
  if (!iso) return 'Aún no has hecho ninguna copia';
  const then = fromDateKey(toDateKey(new Date(iso)));
  const today = fromDateKey(toDateKey(now));
  const days = Math.round((today - then) / DAY_MS); // redondeo: los días de cambio de hora no duran 24 h
  if (days <= 0) return 'Última copia: hoy';
  return `Última copia: hace ${days} ${days === 1 ? 'día' : 'días'}`;
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

const icsText = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

// RFC 5545: líneas de 75 octetos como mucho; la continuación empieza por un espacio.
function foldIcsLine(line) {
  const encoder = new TextEncoder();
  const parts = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

const utcStamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function buildIcs({ time, url, now }) {
  const m = TIME_RE.exec(time);
  if (!m) throw new Error('La hora no es válida.');
  const day = toDateKey(now).replace(/-/g, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//seelig-in-practice//Diario de la Buena Suerte//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:repaso-${now.getTime()}@seelig-in-practice`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${day}T${m[1]}${m[2]}00`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${icsText('Repaso de la Buena Suerte')}`,
    `DESCRIPTION:${icsText(`Cinco minutos para separar el azar de lo que has sembrado hoy. ${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText('Repaso de la Buena Suerte')}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}
