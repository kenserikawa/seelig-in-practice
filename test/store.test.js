import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, createEntry } from '../site/js/core.js';
import { createStore, requestPersistence, STORAGE_KEY } from '../site/js/store.js';

const fake = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
};

test('clave de almacenamiento', () => {
  assert.equal(STORAGE_KEY, 'buenasuerte.v1');
});

test('vacío devuelve datos iniciales', () => {
  assert.deepEqual(createStore(fake()).load(), { data: emptyData(), warning: null });
});

test('guardar y cargar', () => {
  const s = createStore(fake());
  const entry = createEntry({ date: '2026-12-10', text: 'Le escribí a Ana', dependedOnMe: true, opensDoor: 'yes' }, { id: 'a' });
  const data = { ...emptyData(), entries: [entry], settings: { ...emptyData().settings, introSeen: true } };
  assert.equal(s.save(data), true);
  assert.deepEqual(s.load(), { data, warning: null });
});

test('JSON corrupto: se aparta una copia y no se pisa nada', () => {
  const f = fake({ 'buenasuerte.v1': '{roto' });
  const r = createStore(f).load();
  assert.deepEqual(r.data, emptyData());
  assert.match(r.warning, /no se pudieron leer/i);
  assert.equal(f._m.get('buenasuerte.v1'), '{roto');
  const backups = [...f._m.keys()].filter((k) => k.startsWith('buenasuerte.v1.corrupto.'));
  assert.equal(backups.length, 1);
  assert.equal(f._m.get(backups[0]), '{roto');
});

test('datos con hechos dañados se tratan como corruptos', () => {
  const f = fake({ 'buenasuerte.v1': JSON.stringify({ version: 1, entries: [{ id: 'x' }], settings: {} }) });
  const r = createStore(f).load();
  assert.deepEqual(r.data, emptyData());
  assert.match(r.warning, /no se pudieron leer/i);
});

test('cuota llena o almacenamiento no disponible', () => {
  const full = { ...fake(), setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(createStore(full).save(emptyData()), false);
  const none = createStore(null);
  assert.match(none.load().warning, /no puede guardar/i);
  assert.equal(none.save(emptyData()), false);
  const throwing = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); } };
  assert.match(createStore(throwing).load().warning, /no puede guardar/i);
});

test('persistencia', async () => {
  assert.equal(await requestPersistence({ storage: { persist: async () => true } }), true);
  assert.equal(await requestPersistence({ storage: { persist: async () => { throw new Error('x'); } } }), false);
  assert.equal(await requestPersistence({}), false);
  assert.equal(await requestPersistence(undefined), false);
});

test('update parte de lo guardado: dos pestañas no se pisan', () => {
  const shared = fake();
  const tabA = createStore(shared);
  const tabB = createStore(shared);
  const memA = tabA.load().data;
  const memB = tabB.load().data; // las dos pestañas se abrieron con el diario vacío
  const e1 = createEntry({ date: '2026-12-10', text: 'pestaña vieja', dependedOnMe: false }, { id: 'a' });
  const e2 = createEntry({ date: '2026-12-10', text: 'pestaña nueva', dependedOnMe: false }, { id: 'b' });
  assert.equal(tabB.update((d) => ({ ...d, entries: [...d.entries, e2] }), memB).saved, true);
  const r = tabA.update((d) => ({ ...d, entries: [...d.entries, e1] }), memA);
  assert.deepEqual(r.data.entries.map((e) => e.id), ['b', 'a']);
  assert.deepEqual(tabB.load().data.entries.map((e) => e.id), ['b', 'a']);
});

test('update sin almacenamiento trabaja sobre la copia en memoria', () => {
  const e1 = createEntry({ date: '2026-12-10', text: 'a', dependedOnMe: false }, { id: 'a' });
  const r = createStore(null).update((d) => ({ ...d, entries: [...d.entries, e1] }), emptyData());
  assert.equal(r.saved, false);
  assert.deepEqual(r.data.entries.map((e) => e.id), ['a']);
});
