import {
  CATEGORY_LABELS, MAX_TEXT, categorize, createEntry, formatDayTitle, hintAt, reviewDateFor, reviewTitle,
  toDateKey, updateEntry, withEntry, withoutEntry,
} from '../core.js';
import { glyph, h, icon, openSheet, segmented, showToast } from '../ui.js';

const COUNTER_FROM = 240;
const DEPENDED_OPTIONS = [['yes', 'Sí'], ['no', 'No']];
const DOOR_OPTIONS = [['yes', 'Sí'], ['maybe', 'Quizá'], ['no', 'No']];
const RELATIVE_TITLES = ['Hoy', 'Ayer'];

let selectedDate = null;
let datePickerOpen = false;
let lastSavedId = null;
const emptyDraft = () => ({ text: '', depended: '', door: '' });
let draft = emptyDraft();

const byCreation = (a, b) => a.createdAt.localeCompare(b.createdAt);
const rowId = (entry) => `entry-${entry.id}`;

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

function entryForm({ values, outcome = null, idPrefix, submitLabel, hint = null, stickySubmit = false, secondaryAction = null, onChange, onSubmit }) {
  const textId = `${idPrefix}text`;
  const counterId = `${idPrefix}count`;
  const text = h('textarea', {
    id: textId, name: 'text', class: 'text-input', rows: '3', maxlength: String(MAX_TEXT),
    placeholder: hint, 'aria-describedby': counterId,
  }, values.text);
  const counter = h('p', { id: counterId, class: 'counter' });
  const door = segmented({ name: 'door', legend: '¿Abre una puerta nueva?', options: DOOR_OPTIONS, value: values.door, id: `${idPrefix}door` });
  const preview = h('p', { class: 'preview', 'aria-live': 'polite' });
  const error = h('p', { class: 'error', role: 'alert' });
  const submit = h('button', {
    type: 'submit',
    class: `button button--primary button--block${stickySubmit ? ' entry-form__submit' : ''}`,
  }, submitLabel);

  const form = h('form', { class: 'entry-form', novalidate: true },
    h('div', { class: 'field' }, h('label', { for: textId, class: 'field__label' }, '¿Qué ha pasado?'), text, counter),
    segmented({ name: 'depended', legend: '¿Dependía de ti?', options: DEPENDED_OPTIONS, value: values.depended }),
    door,
    preview,
    error,
    submit,
    secondaryAction);

  let ready = false;
  let shownCategory = null;
  const sync = ({ reveal }) => {
    const current = readForm(form);
    onChange?.(current);
    const answers = toAnswers(current);
    counter.textContent = `${answers.text.length} / ${MAX_TEXT}`;
    counter.hidden = answers.text.length < COUNTER_FROM;
    const showDoor = answers.dependedOnMe === true;
    if (showDoor && door.hidden && reveal) door.classList.add('is-revealed');
    door.hidden = !showDoor;
    if (!showDoor) for (const radio of form.elements.door) radio.checked = false;
    ready = Boolean(answers.text.trim()) && answers.dependedOnMe !== null && (answers.dependedOnMe === false || Boolean(answers.opensDoor));
    submit.disabled = !ready;
    const category = ready ? categorize({ ...answers, outcome: answers.opensDoor === 'maybe' ? outcome : null }) : null;
    if (category === shownCategory) return;
    shownCategory = category;
    preview.replaceChildren(...(category ? ['Quedará como ', icon(category), h('strong', {}, CATEGORY_LABELS[category])] : []));
  };

  form.addEventListener('input', () => sync({ reveal: true }));
  form.addEventListener('change', () => sync({ reveal: true }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!ready) return;
    error.textContent = '';
    try {
      onSubmit(toAnswers(readForm(form)));
    } catch (e) {
      error.textContent = e.message;
    }
  });

  sync({ reveal: false });
  return form;
}

function openEditor(ctx, entry) {
  let sheet = null;
  const remove = h('button', { type: 'button', class: 'button button--danger' }, 'Borrar');
  remove.addEventListener('click', () => {
    const saved = ctx.update((d) => ({ ...d, entries: withoutEntry(d.entries, entry.id) }));
    sheet.close();
    if (!saved) return;
    const toast = showToast({
      message: `Borrado: ${entry.text}`,
      actionLabel: 'Deshacer',
      onAction: () => {
        ctx.update((d) => ({ ...d, entries: withEntry(d.entries, entry) }));
        document.getElementById(rowId(entry))?.focus();
      },
      fallbackFocus: () => document.getElementById('day-title'),
    });
    toast.action.focus();
  });

  const form = entryForm({
    values: fromEntry(entry),
    outcome: entry.outcome,
    idPrefix: 'edit-',
    submitLabel: 'Guardar cambios',
    secondaryAction: remove,
    onSubmit: (answers) => {
      const updated = updateEntry(entry, answers);
      ctx.update((d) => ({ ...d, entries: withEntry(d.entries, updated) }));
      sheet.close(document.getElementById(rowId(entry)));
    },
  });

  sheet = openSheet({ title: 'Editar', content: form, returnFocus: () => document.getElementById(rowId(entry)) });
}

function entryRow(ctx, entry) {
  const category = categorize(entry);
  return h('button', {
    type: 'button',
    id: rowId(entry),
    class: `row row--action${entry.id === lastSavedId ? ' is-new' : ''}`,
    'aria-haspopup': 'dialog',
    onclick: () => openEditor(ctx, entry),
  },
  icon(category),
  h('span', { class: 'row__text' }, h('span', { class: 'visually-hidden' }, 'Editar: '), entry.text),
  h('span', { class: 'row__meta' }, CATEGORY_LABELS[category]),
  glyph('chevron-right'));
}

function dayContent(ctx, date) {
  const entries = ctx.data.entries.filter((e) => e.date === date).sort(byCreation);
  const form = entryForm({
    values: draft,
    idPrefix: 'entry-',
    submitLabel: 'Guardar',
    hint: hintAt(entries.length),
    stickySubmit: true,
    onChange: (values) => {
      draft = values;
    },
    onSubmit: (answers) => {
      const entry = createEntry({ date: reviewDateFor(selectedDate, ctx.now()), ...answers }, { now: ctx.now() });
      draft = emptyDraft();
      lastSavedId = entry.id;
      ctx.update((d) => ({ ...d, entries: withEntry(d.entries, entry) }), { focus: '#entry-text' });
    },
  });
  const list = entries.length
    ? h('ul', { class: 'rows' }, entries.map((entry) => h('li', {}, entryRow(ctx, entry))))
    : h('p', { class: 'muted' }, 'Aún no hay nada apuntado este día.');
  lastSavedId = null;
  return [
    form,
    h('section', { class: 'section', 'aria-labelledby': 'day-title' }, h('h2', { id: 'day-title', tabindex: '-1' }, 'Lo que has apuntado'), list),
  ];
}

export function renderToday(root, ctx) {
  const now = ctx.now();
  let date = reviewDateFor(selectedDate, now);
  const title = h('h1', { tabindex: '-1' });
  const toggleLabel = h('span', {});
  const toggle = h('button', {
    type: 'button', id: 'date-toggle', class: 'date-toggle',
    'aria-expanded': String(datePickerOpen), 'aria-controls': 'date-field',
  }, toggleLabel, glyph('chevron-down'));
  const dateInput = h('input', { type: 'date', id: 'review-date', value: date, max: toDateKey(now) });
  const dateField = h('div', { class: 'date-field', id: 'date-field', hidden: !datePickerOpen },
    h('label', { for: 'review-date' }, 'Día del repaso'), dateInput);
  const body = h('div', { class: 'view-body' });

  const paint = () => {
    title.textContent = reviewTitle(date, ctx.now());
    toggleLabel.textContent = RELATIVE_TITLES.includes(title.textContent) ? formatDayTitle(date) : 'Cambiar día';
    body.replaceChildren(...dayContent(ctx, date));
  };

  toggle.addEventListener('click', () => {
    datePickerOpen = !datePickerOpen;
    toggle.setAttribute('aria-expanded', String(datePickerOpen));
    dateField.hidden = !datePickerOpen;
    if (!datePickerOpen) return;
    dateInput.focus();
    try {
      dateInput.showPicker();
    } catch {
      dateInput.focus();
    }
  });

  dateInput.addEventListener('change', () => {
    if (dateInput.value === '') selectedDate = null;
    else if (reviewDateFor(dateInput.value, ctx.now()) === dateInput.value) selectedDate = dateInput.value;
    else return;
    const next = reviewDateFor(selectedDate, ctx.now());
    if (next === date) return;
    date = next;
    paint();
  });

  paint();
  root.append(h('div', { class: 'view' }, h('header', { class: 'view-header' }, title, toggle, dateField), body));
}
