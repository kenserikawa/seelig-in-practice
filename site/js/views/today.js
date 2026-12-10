import { MAX_TEXT, categorize, createEntry, formatDayTitle, reviewDateFor, toDateKey, updateEntry } from '../core.js';
import { categoryBadge, h } from '../ui.js';

const HINTS = [
  '¿Qué te pasó que no esperabas?',
  '¿Qué pequeño riesgo asumiste?',
  '¿A quién diste las gracias?',
  '¿Qué dejaste para otro día?',
];

// Estado de la vista que sobrevive a los repintados.
let selectedDate = null;
let editingId = null;
let lastSavedId = null;
const emptyDraft = () => ({ text: '', depended: '', door: '' });
let draft = emptyDraft(); // lo que se está escribiendo (no se pierde al repintar)

function choice(name, value, label, checked) {
  return h('label', { class: 'choice' },
    h('input', { type: 'radio', name, value, checked }),
    h('span', {}, label));
}

function readForm(form) {
  return {
    text: form.elements.text.value,
    depended: form.elements.depended.value,
    door: form.elements.door.value,
  };
}

function toAnswers({ text, depended, door }) {
  return {
    text,
    dependedOnMe: depended === '' ? null : depended === 'yes',
    opensDoor: depended === 'yes' && door ? door : null,
  };
}

function fromEntry(entry) {
  return {
    text: entry.text,
    depended: entry.dependedOnMe ? 'yes' : 'no',
    door: entry.opensDoor ?? '',
  };
}

function buildForm(ctx, editing) {
  const values = editing ? fromEntry(editing) : draft;
  const text = h('textarea', {
    id: 'entry-text', name: 'text', rows: '3', maxlength: String(MAX_TEXT),
    'aria-describedby': 'entry-count',
  }, values.text);
  const count = h('p', { id: 'entry-count', class: 'counter' });
  const q2 = h('fieldset', { class: 'field', id: 'q-door' },
    h('legend', {}, '¿Abre una puerta nueva?'),
    h('div', { class: 'choices' },
      choice('door', 'yes', 'Sí', values.door === 'yes'),
      choice('door', 'maybe', 'Quizá', values.door === 'maybe'),
      choice('door', 'no', 'No', values.door === 'no')));
  const preview = h('p', { class: 'preview', 'aria-live': 'polite' });
  const error = h('p', { class: 'error', role: 'alert' });
  const submit = h('button', { type: 'submit', class: 'btn btn--primary' }, editing ? 'Guardar cambios' : 'Guardar');
  const cancel = editing
    ? h('button', { type: 'button', class: 'btn btn--link', onclick: () => { editingId = null; ctx.refresh({ focus: '#entry-text' }); } }, 'Cancelar')
    : null;

  const form = h('form', { class: 'entry-form', novalidate: true },
    h('div', { class: 'field' }, h('label', { for: 'entry-text' }, editing ? 'Editar el hecho' : '¿Qué ha pasado?'), text, count),
    h('fieldset', { class: 'field' },
      h('legend', {}, '¿Dependía de ti?'),
      h('div', { class: 'choices' },
        choice('depended', 'yes', 'Sí', values.depended === 'yes'),
        choice('depended', 'no', 'No', values.depended === 'no'))),
    q2,
    preview,
    error,
    h('div', { class: 'actions' }, submit, cancel));

  const sync = () => {
    const current = readForm(form);
    if (!editing) draft = current;
    const answers = toAnswers(current);
    count.textContent = `${answers.text.length} / ${MAX_TEXT}`;
    q2.hidden = answers.dependedOnMe !== true;
    if (q2.hidden) for (const radio of form.elements.door) radio.checked = false;
    const ready = answers.text.trim() && answers.dependedOnMe !== null && (answers.dependedOnMe === false || answers.opensDoor);
    submit.disabled = !ready;
    preview.replaceChildren();
    if (ready) {
      const category = categorize({ ...answers, outcome: null });
      preview.append('Quedará como ', categoryBadge(category));
    }
  };

  form.addEventListener('input', sync);
  form.addEventListener('change', sync);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    error.textContent = '';
    const answers = toAnswers(readForm(form));
    let entry;
    try {
      // La fecha se calcula al guardar: la página puede llevar abierta desde ayer.
      entry = editing
        ? updateEntry(editing, answers)
        : createEntry({ date: reviewDateFor(selectedDate, ctx.now()), ...answers }, { now: ctx.now() });
    } catch (e) {
      error.textContent = e.message;
      return;
    }
    if (editing) editingId = null;
    else draft = emptyDraft();
    lastSavedId = entry.id;
    ctx.update((d) => ({
      ...d,
      entries: editing ? d.entries.map((x) => (x.id === entry.id ? entry : x)) : [...d.entries, entry],
    }), { focus: '#entry-text' });
  });

  sync();
  return form;
}

function entryItem(ctx, entry) {
  const category = categorize(entry);
  const edit = () => {
    editingId = entry.id;
    ctx.refresh({ focus: '#entry-text' });
  };
  const remove = () => {
    if (!window.confirm(`¿Borrar «${entry.text}»?`)) return;
    if (editingId === entry.id) editingId = null;
    ctx.update((d) => ({ ...d, entries: d.entries.filter((x) => x.id !== entry.id) }), { focus: '#entry-text' });
  };
  return h('li', { class: `entry${entry.id === lastSavedId ? ' is-new' : ''}` },
    categoryBadge(category),
    h('p', { class: 'entry__text' }, entry.text),
    h('div', { class: 'entry__actions' },
      h('button', { type: 'button', class: 'btn btn--link', onclick: edit, 'aria-label': `Editar «${entry.text}»` }, 'Editar'),
      h('button', { type: 'button', class: 'btn btn--link', onclick: remove, 'aria-label': `Borrar «${entry.text}»` }, 'Borrar')));
}

function dayContent(ctx, date) {
  const editing = ctx.data.entries.find((e) => e.id === editingId && e.date === date) ?? null;
  if (!editing) editingId = null;
  const entries = ctx.data.entries.filter((e) => e.date === date).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const content = [
    h('section', { class: 'section hints', 'aria-labelledby': 'hints-title' },
      h('h2', { id: 'hints-title', class: 'hints__title' }, 'Pistas para recordar el día'),
      h('ul', {}, HINTS.map((hint) => h('li', {}, hint)))),
    buildForm(ctx, editing),
    h('section', { class: 'section', 'aria-labelledby': 'day-title' },
      h('h2', { id: 'day-title' }, 'Lo que has apuntado'),
      entries.length
        ? h('ul', { class: 'entries' }, entries.map((entry) => entryItem(ctx, entry)))
        : h('p', { class: 'muted' }, 'Aún no hay nada apuntado en este día. Empieza por lo primero que recuerdes.')),
  ];
  lastSavedId = null;
  return content;
}

export function renderToday(root, ctx) {
  const now = ctx.now();
  let date = reviewDateFor(selectedDate, now);
  const title = h('h1', { class: 'hero-title', tabindex: '-1' }, `Repaso del ${formatDayTitle(date)}`);
  const body = h('div', { class: 'page-flow' }, dayContent(ctx, date));
  const dateInput = h('input', { type: 'date', id: 'review-date', value: date, max: toDateKey(now) });

  // Se actualiza sin repintar el selector: así no se pierde el foco al teclear la fecha.
  dateInput.addEventListener('change', () => {
    if (dateInput.value === '') selectedDate = null;
    else if (reviewDateFor(dateInput.value, ctx.now()) === dateInput.value) selectedDate = dateInput.value;
    else return; // año a medio teclear o fecha futura: se espera a que termine
    const next = reviewDateFor(selectedDate, ctx.now());
    if (next === date) return;
    date = next;
    editingId = null;
    title.textContent = `Repaso del ${formatDayTitle(date)}`;
    body.replaceChildren(...dayContent(ctx, date));
  });

  root.append(
    h('section', { class: 'section' },
      title,
      h('div', { class: 'date-picker' }, h('label', { for: 'review-date', class: 'small muted' }, 'Día del repaso'), dateInput)),
    body,
  );
}
