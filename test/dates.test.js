import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createEntry, resolveEntry, toDateKey, fromDateKey, defaultReviewDate,
  weekRange, shiftWeek, summarizeWeek, pendingSeeds, formatDayTitle, formatWeekTitle, reviewDateFor, reviewTitle,
} from '../site/js/core.js';

test('claves de fecha locales', () => {
  assert.equal(toDateKey(new Date(2026, 11, 10, 23, 59)), '2026-12-10');
  const d = fromDateKey('2026-12-10');
  assert.equal(d.getDate(), 10);
  assert.equal(d.getHours(), 0);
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
  assert.equal(weekRange('2026-11-08').start, '2026-11-02');
  assert.equal(shiftWeek('2026-12-10', -1), '2026-12-03');
  assert.equal(shiftWeek('2026-10-22', 1), '2026-10-29');
});

test('summarizeWeek cuenta por la fecha del hecho, no por la de resolución', () => {
  const seed = createEntry({ date: '2026-12-08', text: 'Comenté mi idea', dependedOnMe: true, opensDoor: 'maybe' }, { id: 's' });
  const late = resolveEntry(seed, 'not-opened', new Date(2026, 11, 20));
  const luck = createEntry({ date: '2026-12-13', text: 'Me crucé con Ana', dependedOnMe: false }, { id: 'l' });
  const other = createEntry({ date: '2026-12-14', text: 'Otra semana', dependedOnMe: false }, { id: 'o' });
  const w = summarizeWeek([late, luck, other], '2026-12-10');
  assert.deepEqual(w.counts, { 'buena-suerte': 0, 'buena-intencion': 1, 'por-ver': 0, suerte: 1, espera: 0 });
  assert.equal(w.start, '2026-12-07');
  assert.equal(w.end, '2026-12-13');
  assert.equal(w.days.length, 7);
  assert.equal(w.days[0].date, '2026-12-07');
  assert.deepEqual(w.days[1].entries.map((e) => e.id), ['s']);
});

test('pendingSeeds', () => {
  const a = createEntry({ date: '2026-12-09', text: 'a', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'a' });
  const b = createEntry({ date: '2026-11-02', text: 'b', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'b' });
  const c = resolveEntry(createEntry({ date: '2026-12-01', text: 'c', dependedOnMe: true, opensDoor: 'maybe' }, { id: 'c' }), 'opened', new Date());
  assert.deepEqual(pendingSeeds([a, b, c]).map((e) => e.id), ['b', 'a']);
});

test('título del día', () => {
  assert.equal(formatDayTitle('2026-12-10'), 'jueves, 10 de diciembre');
});

test('título de la semana', () => {
  const now = new Date(2026, 11, 10);
  assert.equal(formatWeekTitle('2026-12-07', '2026-12-13', now), 'Semana del 7 al 13 de diciembre');
  assert.equal(formatWeekTitle('2026-11-30', '2026-12-06', now), 'Semana del 30 de noviembre al 6 de diciembre');
  assert.equal(formatWeekTitle('2025-12-29', '2026-01-04', now), 'Semana del 29 de diciembre de 2025 al 4 de enero de 2026');
  assert.equal(formatWeekTitle('2025-11-03', '2025-11-09', now), 'Semana del 3 al 9 de noviembre de 2025');
});

test('fecha del repaso: la elegida si es razonable, si no la de por defecto', () => {
  const now = new Date(2026, 11, 11, 1, 0);
  assert.equal(reviewDateFor(null, now), '2026-12-10');
  assert.equal(reviewDateFor('', now), '2026-12-10');
  assert.equal(reviewDateFor('2026-12-01', now), '2026-12-01');
  assert.equal(reviewDateFor('2026-12-11', now), '2026-12-11');
  assert.equal(reviewDateFor('2026-12-12', now), '2026-12-10');
  assert.equal(reviewDateFor('0002-12-10', now), '2026-12-10');
  assert.equal(reviewDateFor('2026-02-30', now), '2026-12-10');
});

test('reviewTitle dice Hoy, Ayer o el día', () => {
  const evening = new Date(2026, 11, 10, 22, 0);
  assert.equal(reviewTitle('2026-12-10', evening), 'Hoy');
  assert.equal(reviewTitle('2026-12-09', evening), 'Ayer');
  assert.equal(reviewTitle('2026-12-03', evening), 'jueves, 3 de diciembre');
  const pastMidnight = new Date(2026, 11, 11, 1, 30);
  assert.equal(reviewTitle('2026-12-10', pastMidnight), 'Hoy');
  assert.equal(reviewTitle('2026-12-09', pastMidnight), 'Ayer');
  assert.equal(reviewTitle('2026-12-11', pastMidnight), 'viernes, 11 de diciembre');
});
