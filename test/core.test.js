import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categorize, createEntry, updateEntry, resolveEntry, isValidEntry, CATEGORIES, HINTS, hintAt, withEntry, withoutEntry } from '../site/js/core.js';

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

test('isValidEntry rechaza objetos mal formados', () => {
  assert.equal(isValidEntry(null), false);
  assert.equal(isValidEntry({ id: 'x', text: '' }), false);
  const e = make({ dependedOnMe: true, opensDoor: 'yes' });
  assert.equal(isValidEntry({ ...e, outcome: 'opened' }), false);
  assert.equal(isValidEntry({ ...e, dependedOnMe: 'sí' }), false);
});

test('orden de categorías', () => {
  assert.deepEqual(CATEGORIES, ['buena-suerte', 'buena-intencion', 'por-ver', 'suerte', 'espera']);
});

test('hintAt recorre las cuatro pistas en bucle', () => {
  assert.equal(HINTS.length, 4);
  assert.equal(hintAt(0), HINTS[0]);
  assert.equal(hintAt(3), HINTS[3]);
  assert.equal(hintAt(4), HINTS[0]);
  assert.equal(hintAt(-1), HINTS[3]);
});

test('withEntry sustituye por id o añade, sin mutar', () => {
  const a = createEntry({ date: '2026-12-10', text: 'a', dependedOnMe: false }, { id: 'a' });
  const b = createEntry({ date: '2026-12-10', text: 'b', dependedOnMe: false }, { id: 'b' });
  const list = [a];
  const added = withEntry(list, b);
  assert.deepEqual(added.map((e) => e.id), ['a', 'b']);
  assert.equal(list.length, 1);
  const edited = withEntry(added, { ...a, text: 'a2' });
  assert.deepEqual(edited.map((e) => [e.id, e.text]), [['a', 'a2'], ['b', 'b']]);
});

test('withoutEntry quita por id, sin mutar', () => {
  const a = createEntry({ date: '2026-12-10', text: 'a', dependedOnMe: false }, { id: 'a' });
  const list = [a];
  assert.deepEqual(withoutEntry(list, 'a'), []);
  assert.deepEqual(withoutEntry(list, 'x'), [a]);
  assert.equal(list.length, 1);
});
