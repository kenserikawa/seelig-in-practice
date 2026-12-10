# Diario de la Buena Suerte — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página web estática en español para repasar cada noche los hechos del día y separar el azar (Suerte) de lo sembrado (Buena Suerte), publicada en `https://kenserikawa.github.io/seelig-in-practice/`.

**Architecture:** HTML + CSS + JavaScript con módulos nativos, sin framework ni compilación. La lógica vive en `site/js/core.js` (funciones puras, testeadas con `node --test`); `site/js/store.js` envuelve `localStorage`; la UI son tres vistas en `site/js/views/` montadas por `site/js/app.js` con enrutado por hash. Se publica la carpeta `site/` con dirploy en el user site.

**Tech Stack:** HTML/CSS/JS (ES modules), Node 22 `node:test`, dirploy 0.2.x (solo desarrollo).

**Spec:** `docs/superpowers/specs/2026-12-10-seelig-in-practice-design.md`

## Global Constraints

- Ninguna petición a terceros: sin CDNs, sin Google Fonts, sin analítica. Todo recurso es local.
- Todas las URLs relativas (la app se sirve bajo `/seelig-in-practice/`).
- Interfaz solo en español.
- Nada de rachas, puntos, medallas ni rankings. La Suerte nunca resta; no existe ninguna puntuación negativa.
- El texto del usuario se pinta **siempre** con `textContent`, nunca con `innerHTML` (la app comparte origen con la portada del user site).
- Accesibilidad: contraste ≥ 4.5:1, objetivos táctiles ≥ 44 px, foco visible, `prefers-reduced-motion`, etiquetas visibles, iconos SVG en línea (no emojis).
- Movimiento: transiciones de 150–250 ms, sin librerías de animación.
- Tipografías del sistema: títulos `ui-serif, Georgia, serif`; cuerpo `system-ui, sans-serif`.
- Paleta base (skill ui-ux-pro-max, «Diary & Journal App»): primario `#92400E`, fondo `#FFFBEB`, más un verde trébol para Buena Suerte; modo oscuro cálido vía `prefers-color-scheme`.
- Almacenamiento: clave `buenasuerte.v1`; datos con `version: 1`.
- Sin dependencias de ejecución. Única devDependency: `dirploy`.
- dirploy: `source: "site"`, `path: "seelig-in-practice"`, `branch: "master"`, `index: false`, `nojekyll: false`, `localRepo: "../KenSerikawa.github.io"`. Nunca `--force`. Siempre `--dry-run` antes del primer despliegue real.
- Textos fijados por la spec: pestañas «Hoy», «Semana», «Sobre la idea»; preguntas «¿Dependía de ti?» y «¿Abre una puerta nueva?»; respuestas «Sí» / «Quizá» / «No»; categorías «Suerte», «Buena Suerte», «Buena intención», «Por ver», «Espera»; botones de resolución «Abrió algo» / «No abrió»; pistas «¿Qué te pasó que no esperabas?», «¿Qué pequeño riesgo asumiste?», «¿A quién diste las gracias?», «¿Qué dejaste para otro día?»; promesa «Esta página no envía tus datos a ningún sitio».
- Commits con la identidad personal ya configurada en el repo, terminando en `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Hacer `git commit` en una llamada aparte de las órdenes que cambian ficheros (lo exige un hook local).
- Servidor local: antes de usar el puerto, `ccres comprobar puerto:8080` y `ccres reservar puerto:8080 --hasta 2h --motivo "preview buena suerte"`; al terminar, `ccres liberar puerto:8080`.

## Review Focus

1. **Fechas en otra zona horaria o cerca de un cambio de hora:** parsear `'YYYY-MM-DD'` con `new Date(str)` lo interpreta en UTC y desplaza el día al oeste de Greenwich. Esperado: el día es siempre el local. → Task 2 fija las semanas de cambio de hora y `npm test` corre también con `TZ=America/Los_Angeles`.
2. **Almacenamiento corrupto o no disponible** (JSON roto, modo privado, cuota llena). Esperado: no se borra nada en silencio y la UI avisa de que no se pudo guardar. → Task 4.
3. **Importar un fichero equivocado** (otro JSON, versión futura, hechos mal formados). Esperado: se rechaza con un mensaje y los datos actuales quedan intactos. → Task 3.
4. **Editar un Por ver ya resuelto** cambiando sus respuestas. Esperado: no queda un desenlace huérfano que lo clasifique mal. → Task 1.
5. **Texto raro:** vacío, solo espacios, muy largo o con HTML (`<img onerror>`). Esperado: vacío rechazado, límite de 280 caracteres, HTML mostrado literal. → Task 1 (validación) y Task 6 (pintado).

---

### Task 1: Andamiaje y clasificación

**Files:**
- Create: `package.json`, `.gitignore`, `site/js/core.js`
- Test: `test/core.test.js`

**Interfaces:**
- Produces (`site/js/core.js`):
  - `CATEGORIES: string[]` = `['buena-suerte', 'buena-intencion', 'por-ver', 'suerte', 'espera']` (orden de presentación)
  - `CATEGORY_LABELS: Record<string,string>` → `'Buena Suerte'`, `'Buena intención'`, `'Por ver'`, `'Suerte'`, `'Espera'`
  - `MAX_TEXT = 280`
  - `Entry = { id, date: 'YYYY-MM-DD', text, dependedOnMe: boolean, opensDoor: 'yes'|'maybe'|'no'|null, outcome: 'opened'|'not-opened'|null, createdAt: ISO, resolvedAt: ISO|null }`
  - `createEntry(input: {date, text, dependedOnMe, opensDoor?}, opts?: {now?: Date, id?: string}) -> Entry` (lanza `Error` con mensaje en español si no es válido; `id` por defecto `crypto.randomUUID()`)
  - `updateEntry(entry: Entry, changes: Partial<{date,text,dependedOnMe,opensDoor}>) -> Entry`
  - `resolveEntry(entry: Entry, outcome: 'opened'|'not-opened', now: Date) -> Entry`
  - `categorize(entry: Entry) -> string`
  - `isValidEntry(value: unknown) -> boolean`

- [ ] **Step 1: Crear `package.json` y `.gitignore`**

`package.json`: `"name": "seelig-in-practice"`, `"private": true`, `"type": "module"`, scripts `"test": "node --test && TZ=America/Los_Angeles node --test"`, `"serve": "python3 -m http.server 8080 -d site"`. `.gitignore`: `node_modules/`.

- [ ] **Step 2: Escribir los tests que fallan en `test/core.test.js`**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categorize, createEntry, updateEntry, resolveEntry, isValidEntry, CATEGORIES } from '../site/js/core.js';

const NOW = new Date(2026, 11, 10, 22, 30);
const make = (over) => createEntry({ date: '2026-12-10', text: '  Le escribí a Ana ', ...over }, { now: NOW, id: 'e1' });

test('categorize cubre las seis filas de la tabla', () => {
  assert.equal(categorize(make({ dependedOnMe: false })), 'suerte');
  assert.equal(categorize(make({ dependedOnMe: true, opensDoor: 'yes' })), 'buena-suerte');
  assert.equal(categorize(make({ dependedOnMe: true, opensDoor: 'no' })), 'espera');
  const seed = make({ dependedOnMe: true, opensDoor: 'maybe' });
  assert.equal(categorize(seed), 'por-ver');
  assert.equal(categorize(resolveEntry(seed, 'opened', NOW)), 'buena-suerte');
  assert.equal(categorize(resolveEntry(seed, 'not-opened', NOW)), 'buena-intencion');
});

test('createEntry normaliza', () => {
  const e = make({ dependedOnMe: false, opensDoor: 'yes' });
  assert.deepEqual(e, { id: 'e1', date: '2026-12-10', text: 'Le escribí a Ana', dependedOnMe: false,
    opensDoor: null, outcome: null, createdAt: NOW.toISOString(), resolvedAt: null });
  assert.equal(isValidEntry(e), true);
});

test('createEntry rechaza lo inválido', () => {
  assert.throws(() => make({ text: '   ', dependedOnMe: false }));
  assert.throws(() => make({ text: 'x'.repeat(281), dependedOnMe: false }));
  assert.throws(() => make({ dependedOnMe: true }));
  assert.throws(() => make({ dependedOnMe: true, opensDoor: 'quizas' }));
  assert.throws(() => make({ date: '2026-13-01', dependedOnMe: false }));
});

test('resolveEntry conserva la respuesta original y no muta', () => {
  const seed = make({ dependedOnMe: true, opensDoor: 'maybe' });
  const r = resolveEntry(seed, 'opened', NOW);
  assert.equal(r.opensDoor, 'maybe');
  assert.equal(r.outcome, 'opened');
  assert.equal(r.resolvedAt, NOW.toISOString());
  assert.equal(seed.outcome, null);
  assert.throws(() => resolveEntry(make({ dependedOnMe: true, opensDoor: 'yes' }), 'opened', NOW));
});

test('updateEntry no deja desenlaces huérfanos', () => {
  const resolved = resolveEntry(make({ dependedOnMe: true, opensDoor: 'maybe' }), 'not-opened', NOW);
  const u = updateEntry(resolved, { opensDoor: 'yes' });
  assert.equal(u.outcome, null);
  assert.equal(u.resolvedAt, null);
  assert.equal(categorize(u), 'buena-suerte');
  assert.equal(updateEntry(resolved, { dependedOnMe: false }).opensDoor, null);
  assert.equal(u.id, 'e1');
  assert.equal(u.createdAt, NOW.toISOString());
});

test('orden de categorías', () => {
  assert.deepEqual(CATEGORIES, ['buena-suerte', 'buena-intencion', 'por-ver', 'suerte', 'espera']);
});
```

- [ ] **Step 3: Ejecutar y ver que falla**

Run: `npm test`
Expected: FAIL (no se encuentra `site/js/core.js`)

- [ ] **Step 4: Implementar las interfaces de arriba en `site/js/core.js`**

`createEntry`/`updateEntry` comparten una única validación: fecha `YYYY-MM-DD` real, texto recortado de 1 a `MAX_TEXT`, `opensDoor` obligatorio si `dependedOnMe` y forzado a `null` si no. `updateEntry` limpia `outcome`/`resolvedAt` cuando `opensDoor !== 'maybe'`. Todas devuelven objetos nuevos.

- [ ] **Step 5: Ejecutar y ver que pasa**

Run: `npm test` → Expected: PASS (las dos pasadas)

- [ ] **Step 6: Commit** — `feat: modelo de hechos y clasificación`

---

### Task 2: Fechas y resumen semanal

**Files:**
- Modify: `site/js/core.js`
- Test: `test/dates.test.js`

**Interfaces:**
- Consumes: `categorize`, `CATEGORIES`, `Entry` (Task 1)
- Produces:
  - `toDateKey(d: Date) -> 'YYYY-MM-DD'` (componentes locales)
  - `fromDateKey(key: string) -> Date` (medianoche local; nunca `new Date(key)`)
  - `defaultReviewDate(now: Date) -> 'YYYY-MM-DD'` (antes de las 04:00 → día anterior)
  - `weekRange(key: string) -> { start, end }` (lunes a domingo)
  - `shiftWeek(key: string, delta: number) -> string` (misma posición, ±7·delta días)
  - `summarizeWeek(entries: Entry[], key: string) -> { start, end, counts: Record<category, number>, days: { date, entries: Entry[] }[] }` (siempre 7 días, todas las categorías presentes aunque sea a 0)
  - `pendingSeeds(entries: Entry[]) -> Entry[]` (Por ver sin resolver de cualquier semana, por fecha ascendente)
  - `formatDayTitle(key: string) -> string` (`Intl` `es-ES`)

- [ ] **Step 1: Escribir los tests que fallan en `test/dates.test.js`**

```js
test('claves de fecha locales', () => {
  assert.equal(toDateKey(new Date(2026, 11, 10, 23, 59)), '2026-12-10');
  const d = fromDateKey('2026-12-10');
  assert.equal(d.getDate(), 10); assert.equal(d.getHours(), 0);
});

test('el repaso de madrugada es del día anterior', () => {
  assert.equal(defaultReviewDate(new Date(2026, 11, 11, 3, 59)), '2026-12-10');
  assert.equal(defaultReviewDate(new Date(2026, 11, 11, 4, 0)), '2026-12-11');
  assert.equal(defaultReviewDate(new Date(2027, 0, 1, 0, 30)), '2026-12-31');
});

test('semanas de lunes a domingo, también con cambio de hora', () => {
  assert.deepEqual(weekRange('2026-12-10'), { start: '2026-12-07', end: '2026-12-13' });
  assert.deepEqual(weekRange('2026-12-13'), { start: '2026-12-07', end: '2026-12-13' });
  assert.equal(weekRange('2026-12-14').start, '2026-12-14');
  assert.deepEqual(weekRange('2026-10-25'), { start: '2026-10-19', end: '2026-10-25' });
  assert.equal(weekRange('2026-03-29').start, '2026-03-23');
  assert.equal(weekRange('2026-11-08').start, '2026-11-02'); // cambio de hora en EE. UU. (1 nov)
  assert.equal(shiftWeek('2026-12-10', -1), '2026-12-03');
});

test('summarizeWeek cuenta por la fecha del hecho, no por la de resolución', () => {
  const seed = createEntry({ date: '2026-12-08', text: 'Comenté mi idea', dependedOnMe: true, opensDoor: 'maybe' }, { id: 's' });
  const late = resolveEntry(seed, 'not-opened', new Date(2026, 11, 20));
  const luck = createEntry({ date: '2026-12-13', text: 'Me crucé con Ana', dependedOnMe: false }, { id: 'l' });
  const other = createEntry({ date: '2026-12-14', text: 'Otra semana', dependedOnMe: false }, { id: 'o' });
  const w = summarizeWeek([late, luck, other], '2026-12-10');
  assert.deepEqual(w.counts, { 'buena-suerte': 0, 'buena-intencion': 1, 'por-ver': 0, suerte: 1, espera: 0 });
  assert.equal(w.days.length, 7);
  assert.equal(w.days[0].date, '2026-12-07');
  assert.deepEqual(w.days[1].entries.map(e => e.id), ['s']);
});

test('pendingSeeds', () => {
  const a = createEntry({ date: '2026-12-09', text: 'a', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'a' });
  const b = createEntry({ date: '2026-11-02', text: 'b', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'b' });
  const c = resolveEntry(createEntry({ date: '2026-12-01', text: 'c', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'c' }), 'opened', new Date());
  assert.deepEqual(pendingSeeds([a, b, c]).map(e => e.id), ['b', 'a']);
});

test('título del día', () => {
  assert.equal(formatDayTitle('2026-12-10'), 'jueves, 10 de diciembre');
});
```

- [ ] **Step 2: Ejecutar y ver que falla** — Run: `npm test` → Expected: FAIL (exportaciones inexistentes)
- [ ] **Step 3: Implementar las funciones en `site/js/core.js`** — Sumar días con `setDate(getDate() + n)` sobre fechas locales, nunca sumando milisegundos.
- [ ] **Step 4: Ejecutar y ver que pasa** — Run: `npm test` → Expected: PASS en ambas zonas horarias
- [ ] **Step 5: Commit** — `feat: fechas locales y resumen semanal`

---

### Task 3: Copia, importación, recordatorio

**Files:**
- Modify: `site/js/core.js`
- Test: `test/portability.test.js`

**Interfaces:**
- Consumes: `isValidEntry` (Task 1), `toDateKey` (Task 2)
- Produces:
  - `emptyData() -> Data` con `Data = { version: 1, entries: Entry[], settings: { introSeen: false, reminderTime: '22:00', lastExportAt: null } }`
  - `serializeExport(data: Data, now: Date) -> string` (JSON con `app: 'buena-suerte'`, `version: 1`, `exportedAt`, `entries`, `settings`)
  - `parseImport(text: string) -> { ok: true, data: Data } | { ok: false, error: string }` (completa `settings` que falten con los de `emptyData()`)
  - `lastExportText(iso: string|null, now: Date) -> string`
  - `buildIcs({ time: 'HH:MM', url: string, now: Date }) -> string` (líneas CRLF; `DTSTART` en hora flotante del día de `now`; `RRULE:FREQ=DAILY`; `SUMMARY:Repaso de la Buena Suerte`; `URL`; `VALARM` `TRIGGER:PT0M`; escapar `,` `;` `\` en textos; lanza si `time` no es `HH:MM` válido)

- [ ] **Step 1: Escribir los tests que fallan en `test/portability.test.js`**

```js
const NOW = new Date(2026, 11, 10, 22, 30);

test('exportar e importar ida y vuelta', () => {
  const data = { ...emptyData(), entries: [createEntry({ date: '2026-12-10', text: 'a', dependedOnMe: false }, { id: 'a', now: NOW })] };
  const r = parseImport(serializeExport(data, NOW));
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.entries, data.entries);
  assert.deepEqual(r.data.settings, emptyData().settings);
});

test('importar rechaza ficheros equivocados', () => {
  assert.deepEqual(parseImport('no es json'), { ok: false, error: 'No es un fichero de copia válido.' });
  assert.deepEqual(parseImport('{"foo":1}'), { ok: false, error: 'No es un fichero de copia válido.' });
  assert.deepEqual(parseImport('{"app":"buena-suerte","version":2,"entries":[]}'), { ok: false, error: 'Esta copia es de una versión más nueva de la app.' });
  const bad = JSON.stringify({ app: 'buena-suerte', version: 1, entries: [{ id: 'x', text: '' }] });
  assert.deepEqual(parseImport(bad), { ok: false, error: 'La copia tiene hechos dañados; no se ha importado nada.' });
});

test('texto de la última copia', () => {
  assert.equal(lastExportText(null, NOW), 'Aún no has hecho ninguna copia');
  assert.equal(lastExportText(new Date(2026, 11, 10, 8).toISOString(), NOW), 'Última copia: hoy');
  assert.equal(lastExportText(new Date(2026, 11, 9, 23).toISOString(), NOW), 'Última copia: hace 1 día');
  assert.equal(lastExportText(new Date(2026, 10, 28).toISOString(), NOW), 'Última copia: hace 12 días');
});

test('evento de calendario diario', () => {
  const ics = buildIcs({ time: '22:00', url: 'https://kenserikawa.github.io/seelig-in-practice/', now: NOW });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(ics.includes('\r\nDTSTART:20261210T220000\r\n'));
  assert.ok(ics.includes('\r\nRRULE:FREQ=DAILY\r\n'));
  assert.ok(ics.includes('\r\nURL:https://kenserikawa.github.io/seelig-in-practice/\r\n'));
  assert.throws(() => buildIcs({ time: '25:00', url: 'x', now: NOW }));
});
```

- [ ] **Step 2: Ejecutar y ver que falla** — Run: `npm test` → Expected: FAIL
- [ ] **Step 3: Implementar en `site/js/core.js`** — Los días de `lastExportText` se cuentan entre claves de fecha locales, no por horas transcurridas.
- [ ] **Step 4: Ejecutar y ver que pasa** — Run: `npm test` → Expected: PASS
- [ ] **Step 5: Commit** — `feat: copia, importación y recordatorio .ics`

---

### Task 4: Almacenamiento

**Files:**
- Create: `site/js/store.js`
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: `emptyData`, `isValidEntry` (Tasks 1 y 3)
- Produces:
  - `STORAGE_KEY = 'buenasuerte.v1'`
  - `createStore(storage: Storage|null) -> { load(): { data: Data, warning: string|null }, save(data: Data): boolean }`
  - `requestPersistence(nav?: Navigator) -> Promise<boolean>`

- [ ] **Step 1: Escribir los tests que fallan en `test/store.test.js`**

```js
const fake = (init = {}) => { const m = new Map(Object.entries(init));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m }; };

test('vacío devuelve datos iniciales', () => {
  assert.deepEqual(createStore(fake()).load(), { data: emptyData(), warning: null });
});

test('guardar y cargar', () => {
  const s = createStore(fake());
  const data = { ...emptyData(), settings: { ...emptyData().settings, introSeen: true } };
  assert.equal(s.save(data), true);
  assert.deepEqual(s.load().data, data);
});

test('JSON corrupto: se aparta una copia y no se pisa nada', () => {
  const f = fake({ 'buenasuerte.v1': '{roto' });
  const r = createStore(f).load();
  assert.deepEqual(r.data, emptyData());
  assert.match(r.warning, /no se pudieron leer/i);
  assert.equal(f._m.get('buenasuerte.v1'), '{roto');
  assert.ok([...f._m.keys()].some(k => k.startsWith('buenasuerte.v1.corrupto.')));
});

test('cuota llena o almacenamiento no disponible', () => {
  const full = { ...fake(), setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(createStore(full).save(emptyData()), false);
  const none = createStore(null);
  assert.match(none.load().warning, /no puede guardar/i);
  assert.equal(none.save(emptyData()), false);
});

test('persistencia', async () => {
  assert.equal(await requestPersistence({ storage: { persist: async () => true } }), true);
  assert.equal(await requestPersistence({}), false);
  assert.equal(await requestPersistence(undefined), false);
});
```

- [ ] **Step 2: Ejecutar y ver que falla** — Run: `npm test` → Expected: FAIL
- [ ] **Step 3: Implementar `site/js/store.js`** — `load` acepta solo `version: 1` con hechos válidos; cualquier otra cosa se trata como corrupta. Cada acceso a `storage` va en `try/catch`. Texto del aviso de corrupción: «Tus datos anteriores no se pudieron leer; se ha guardado una copia aparte.» Aviso sin almacenamiento: «Este navegador no puede guardar tus apuntes (¿modo privado?).»
- [ ] **Step 4: Ejecutar y ver que pasa** — Run: `npm test` → Expected: PASS
- [ ] **Step 5: Commit** — `feat: almacenamiento local resistente`

---

### Task 5: Esqueleto, estilos y «Sobre la idea»

Antes de escribir estilos: cargar la skill `frontend-design:frontend-design` y leer `references/quick-reference.md` §1–§3 de la skill ui-ux-pro-max (clon en `/tmp/claude-1000/s/434099885424/scratchpad/uiux-skill/repo/.claude/skills/ui-ux-pro-max/`).

**Files:**
- Create: `site/index.html`, `site/css/styles.css`, `site/js/ui.js`, `site/js/app.js`, `site/js/views/about.js`, `site/img/favicon.svg`

**Interfaces:**
- Consumes: `createStore`, `requestPersistence` (Task 4); `emptyData`, `serializeExport`, `parseImport`, `lastExportText`, `buildIcs` (Task 3)
- Produces:
  - `site/js/ui.js`: `h(tag: string, attrs?: object, ...children: (Node|string)[]) -> HTMLElement` (las cadenas se añaden como nodos de texto); `categoryBadge(category: string) -> HTMLElement` (icono SVG + etiqueta); `download(filename: string, mime: string, text: string) -> void`
  - `site/js/app.js`: `Ctx = { data: Data, update(mutator: (d: Data) => Data): boolean, go(hash: '#hoy'|'#semana'|'#idea'): void, now(): Date, appUrl: string }`. Enrutado por `hashchange` (por defecto `#hoy`). Si `!data.settings.introSeen`, muestra `renderAbout` en modo intro hasta pulsar «Empezar». `update` guarda con el store y, si `save` devuelve `false`, muestra un aviso visible. `appUrl = new URL('.', location.href).href`.
  - `site/js/views/about.js`: `renderAbout(root: HTMLElement, ctx: Ctx, opts: { intro: boolean }) -> void`
  - `styles.css`: variables `--color-*` claro/oscuro y una por categoría (`--cat-buena-suerte`, etc.), usadas por `categoryBadge`.

- [ ] **Step 1: `index.html`** — `lang="es"`, viewport sin bloquear el zoom, `<link>` relativos, `<script type="module" src="js/app.js">`, `<noscript>` explicando que hace falta JavaScript. Cabecera con el título y `<nav>` con las tres pestañas como enlaces `#hoy`, `#semana`, `#idea` (`aria-current="page"` en la activa).
- [ ] **Step 2: `styles.css`, `ui.js` y `favicon.svg`** — Tokens de la paleta y el modo oscuro según las Global Constraints. Iconos de categoría: trébol (Buena Suerte), corazón (Buena intención), brote (Por ver), dado (Suerte), reloj de arena (Espera).
- [ ] **Step 3: `about.js`** — Contenido: el viento y la vela (Seelig); crear circunstancias (Rovira y Trías de Bes); las dos preguntas con la tabla de categorías; el ejemplo del CV partido en dos («me llamaron de la startup» = Suerte, «les había mandado el CV» = Buena Suerte); que los datos viven solo en este navegador y pueden perderse si no se usa o se borra; la promesa de privacidad. Secciones «Recordatorio» (`<input type="time">` con `settings.reminderTime` → descarga `buena-suerte.ics`), «Tu copia» (Exportar → `buena-suerte-AAAA-MM-DD.json` y marca `lastExportAt`; `lastExportText`; Importar con `<input type="file" accept="application/json">` → `parseImport` → si es válido, `confirm('Se reemplazarán tus N hechos actuales por los M de la copia. ¿Seguir?')`). Créditos con enlaces a Tina Seelig y a *La Buena Suerte*. En modo intro: botón «Empezar» que pone `introSeen: true` y va a `#hoy`.
- [ ] **Step 4: `app.js`** — Enrutado, intro, `requestPersistence()` tras el primer guardado correcto, aviso de `store.load().warning`.
- [ ] **Step 5: Verificar en el navegador** — `ccres` para el puerto 8080; `npm run serve`; con chrome-devtools en `http://localhost:8080/`: la primera visita muestra la intro; «Empezar» lleva a Hoy; recargar no la vuelve a mostrar; atrás y adelante del navegador cambian de pestaña; exportar descarga un JSON; importar `package.json` muestra «No es un fichero de copia válido.» sin tocar datos; la consola no muestra errores; la pestaña de red no muestra peticiones fuera de `localhost`.
- [ ] **Step 6: Commit** — `feat: esqueleto, estilos y Sobre la idea`

---

### Task 6: Vista «Hoy»

**Files:**
- Create: `site/js/views/today.js`
- Modify: `site/js/app.js` (montar la vista en `#hoy`)

**Interfaces:**
- Consumes: `Ctx`, `h`, `categoryBadge` (Task 5); `createEntry`, `updateEntry`, `categorize`, `MAX_TEXT` (Task 1); `defaultReviewDate`, `formatDayTitle` (Task 2)
- Produces: `renderToday(root: HTMLElement, ctx: Ctx) -> void`

- [ ] **Step 1: Implementar `renderToday`** — Título «Repaso del {formatDayTitle}» con `<input type="date">` (por defecto `defaultReviewDate(ctx.now())`). Pistas fijadas por la spec como lista. Formulario: `<textarea maxlength="280">` con `<label>` visible; las dos preguntas como `<fieldset>` + `<legend>` con radios; la segunda se oculta y se limpia cuando «¿Dependía de ti?» es No; «Guardar» deshabilitado hasta que el hecho sea válido. Lista de los hechos del día con `categoryBadge`, «Editar» (rellena el formulario y usa `updateEntry`) y «Borrar» (pide confirmación). Los errores de `createEntry` aparecen junto al campo.
- [ ] **Step 2: Verificar en el navegador** — Crear un hecho de cada una de las cuatro categorías iniciales y ver su etiqueta. Con No, la segunda pregunta desaparece. El texto `<img src=x onerror=alert(1)>` se ve literal y no salta ninguna alerta. Editar un hecho de Quizá a Sí cambia su etiqueta. Borrar pide confirmación. Cambiar la fecha muestra los hechos de ese día. Todo funciona solo con teclado (Tab, Espacio, Enter).
- [ ] **Step 3: Commit** — `feat: vista Hoy`

---

### Task 7: Vista «Semana»

**Files:**
- Create: `site/js/views/week.js`
- Modify: `site/js/app.js` (montar la vista en `#semana`)

**Interfaces:**
- Consumes: `Ctx`, `h`, `categoryBadge` (Task 5); `summarizeWeek`, `shiftWeek`, `pendingSeeds`, `formatDayTitle`, `defaultReviewDate` (Task 2); `resolveEntry`, `CATEGORIES`, `CATEGORY_LABELS` (Task 1)
- Produces: `renderWeek(root: HTMLElement, ctx: Ctx) -> void`

- [ ] **Step 1: Implementar `renderWeek`** — Cabecera «Semana del {start} al {end}» con «Semana anterior» / «Semana siguiente» (la siguiente deshabilitada si es futura). El poso: una fila por categoría en el orden de `CATEGORIES`, con su recuento; si se dibuja algo visual, solo con datos de la propia semana y sin comparar con otras. Hechos agrupados por día, omitiendo los días vacíos. Sección «Por ver» con `pendingSeeds` de todas las semanas, cada uno con su fecha y los botones «Abrió algo» / «No abrió» (`resolveEntry`). Si la semana está vacía, un texto amable que invita a hacer el repaso de hoy, sin reproches.
- [ ] **Step 2: Verificar en el navegador** — Resolver un Por ver como «No abrió» lo pasa a Buena intención y el recuento de su semana cambia. Navegar a la semana anterior y volver. No aparece ningún número negativo ni comparación entre semanas.
- [ ] **Step 3: Commit** — `feat: vista Semana`

---

### Task 8: Repaso de calidad y README

**Files:**
- Modify: los de `site/` que haga falta
- Create: `README.md`

- [ ] **Step 1: Lista de comprobación** — Leer `references/pro-rules.md` de ui-ux-pro-max y pasar su checklist previo a la entrega por las tres vistas. Comprobarlas a 375 px y a 1280 px, en claro y en oscuro (`emulate` de chrome-devtools) y con `prefers-reduced-motion: reduce`.
- [ ] **Step 2: Auditoría** — `lighthouse_audit` de chrome-devtools en `http://localhost:8080/`. Expected: Accessibility ≥ 95 y Best Practices ≥ 95; corregir lo que salga.
- [ ] **Step 3: `README.md`** — Qué es y de dónde viene la idea (Seelig y Rovira/Trías de Bes), la privacidad (datos solo en el navegador; exportar para no perderlos), cómo verla en local (`npm run serve`), cómo pasar los tests (`npm test`) y cómo publicar (`npm run deploy`).
- [ ] **Step 4: Verificación final** — Run: `npm test` → PASS. Liberar el puerto: `ccres liberar puerto:8080`.
- [ ] **Step 5: Commit** — `chore: repaso de accesibilidad y README`

---

### Task 9: Publicación

**Files:**
- Create: `dirploy.config.json`
- Modify: `package.json` (devDependency y script `deploy`)

- [ ] **Step 1: Instalar y configurar** — `npm install --save-dev dirploy`. Añadir el script `"deploy": "dirploy"`. Crear `dirploy.config.json` con los valores de las Global Constraints.
- [ ] **Step 2: Commit** — `chore: configuración de despliegue con dirploy`
- [ ] **Step 3: Repositorio en GitHub (pedir confirmación al usuario antes)** — `gh repo create kenserikawa/seelig-in-practice --public --source . --push`. Expected: el repo existe y `main` está subida.
- [ ] **Step 4: Ensayo** — Run: `npx dirploy --dry-run`. Expected: destino `kenserikawa/KenSerikawa.github.io`, rama `master`, solo cambios dentro de `seelig-in-practice/`, la portada intacta.
- [ ] **Step 5: Despliegue real (pedir confirmación al usuario antes)** — Run: `npm run deploy`. Expected: imprime la URL `https://kenserikawa.github.io/seelig-in-practice/`.
- [ ] **Step 6: Comprobar en vivo** — Abrir la URL con chrome-devtools cuando Pages termine (1–2 min): carga sin errores en consola, sin 404 de recursos y sin peticiones a otros dominios; la portada `https://kenserikawa.github.io/` sigue igual.
