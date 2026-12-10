import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEntry, emptyData, serializeExport, parseImport, lastExportText, buildIcs } from '../site/js/core.js';

const NOW = new Date(2026, 11, 10, 22, 30);

test('exportar e importar ida y vuelta', () => {
  const data = { ...emptyData(), entries: [createEntry({ date: '2026-12-10', text: 'a', dependedOnMe: false }, { id: 'a', now: NOW })] };
  const r = parseImport(serializeExport(data, NOW));
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.entries, data.entries);
  assert.deepEqual(r.data.settings, emptyData().settings);
});

test('emptyData devuelve objetos nuevos cada vez', () => {
  const a = emptyData();
  a.entries.push('x');
  a.settings.introSeen = true;
  assert.deepEqual(emptyData(), { version: 1, entries: [], settings: { introSeen: false, reminderTime: '22:00', lastExportAt: null } });
});

test('importar rechaza ficheros equivocados', () => {
  assert.deepEqual(parseImport('no es json'), { ok: false, error: 'No es un fichero de copia válido.' });
  assert.deepEqual(parseImport('{"foo":1}'), { ok: false, error: 'No es un fichero de copia válido.' });
  assert.deepEqual(parseImport('null'), { ok: false, error: 'No es un fichero de copia válido.' });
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
  assert.ok(ics.includes('\r\nBEGIN:VALARM\r\n'));
  assert.ok(!ics.replace(/\r\n/g, '').includes('\n'), 'sin saltos de línea sueltos');
  assert.throws(() => buildIcs({ time: '25:00', url: 'x', now: NOW }));
  assert.throws(() => buildIcs({ time: '9:00', url: 'x', now: NOW }));
});
