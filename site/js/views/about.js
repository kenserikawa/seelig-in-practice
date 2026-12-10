import { CATEGORY_LABELS, buildIcs, lastExportText, parseImport, serializeExport, toDateKey } from '../core.js';
import { download, glyph, h, icon, openSheet, showToast } from '../ui.js';

const MOTTO = 'La suerte sopla para todos. La Buena Suerte se siembra.';
const PRIVACY = 'Tus apuntes se guardan solo en este navegador: esta página no los envía a ningún sitio. Exporta una copia de vez en cuando.';

const LEGEND = [
  ['suerte', 'No dependía de ti.'],
  ['buena-suerte', 'Dependía de ti y abre una puerta nueva.'],
  ['por-ver', 'Dependía de ti y aún no sabes si abrirá algo.'],
  ['buena-intencion', 'Lo intentaste y no abrió nada: actuar también cuenta.'],
  ['espera', 'Dependía de ti y lo dejaste como estaba.'],
];

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

function ideaSections() {
  return [
    h('section', { class: 'section' },
      h('p', {}, 'Tina Seelig compara la suerte con el viento: sopla para todos, pero cada cual elige el tamaño de su vela.'),
      h('p', {}, 'Álex Rovira y Fernando Trías de Bes lo cuentan en ', h('cite', {}, 'La Buena Suerte'),
        ': la suerte no depende de ti y dura poco; la Buena Suerte la creas tú, y dura.')),
    h('section', { class: 'section', 'aria-labelledby': 'questions-title' },
      h('h2', { id: 'questions-title' }, 'Dos preguntas cada noche'),
      h('p', { class: 'muted' }, '¿Dependía de ti? Y, si es así, ¿abre una puerta nueva?'),
      h('ul', { class: 'legend' },
        LEGEND.map(([category, text]) => h('li', {},
          icon(category),
          h('div', {}, h('strong', {}, CATEGORY_LABELS[category]), h('span', { class: 'muted' }, text))))),
      h('p', { class: 'small muted' },
        'Si algo depende solo en parte de ti, pártelo en dos: «Me llamaron de la startup» es Suerte; «Les había mandado el CV» es Buena Suerte.')),
  ];
}

function settingRow(id, label, value, onclick) {
  return h('button', { type: 'button', id, class: 'row row--action row--setting', 'aria-haspopup': 'dialog', onclick },
    h('span', {}, label),
    h('span', { class: 'row__meta' }, value),
    glyph('chevron-right'));
}

function openReminder(ctx) {
  const time = h('input', { type: 'time', id: 'reminder-time', class: 'time-input', value: ctx.data.settings.reminderTime, required: true });
  const error = h('p', { class: 'error', role: 'alert' });
  let sheet = null;
  const add = () => {
    error.textContent = '';
    let ics;
    try {
      ics = buildIcs({ time: time.value, url: ctx.appUrl, now: ctx.now() });
    } catch {
      error.textContent = 'Elige una hora válida.';
      return;
    }
    const saved = ctx.update((d) => ({ ...d, settings: { ...d.settings, reminderTime: time.value } }));
    download('buena-suerte.ics', 'text/calendar', ics);
    sheet.close(document.getElementById('reminder-row'));
    if (saved) showToast({ message: 'Evento descargado: ábrelo con tu calendario.' });
  };
  sheet = openSheet({
    title: 'Recordatorio diario',
    returnFocus: () => document.getElementById('reminder-row'),
    content: [
      h('p', { class: 'muted' }, 'Descarga un evento que se repite cada día a la hora que elijas.'),
      h('div', { class: 'field' }, h('label', { for: 'reminder-time', class: 'field__label' }, 'Hora del repaso'), time),
      error,
      h('button', { type: 'button', class: 'button button--primary button--block', onclick: add }, 'Añadir a mi calendario'),
    ],
  });
}

function openBackup(ctx) {
  const status = h('p', { class: 'muted' }, `${lastExportText(ctx.data.settings.lastExportAt, ctx.now())}.`);
  const error = h('p', { class: 'error', role: 'alert' });
  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', class: 'visually-hidden', tabindex: '-1', 'aria-hidden': 'true' });
  let sheet = null;

  const exportCopy = () => {
    const now = ctx.now();
    download(`buena-suerte-${toDateKey(now)}.json`, 'application/json', serializeExport(ctx.data, now));
    ctx.update((d) => ({ ...d, settings: { ...d.settings, lastExportAt: now.toISOString() } }));
    status.textContent = `${lastExportText(now.toISOString(), now)}.`;
  };

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    error.textContent = '';
    if (!file) return;
    const result = parseImport(await file.text());
    if (!result.ok) {
      error.textContent = result.error;
      return;
    }
    const current = ctx.data.entries.length;
    const incoming = result.data.entries.length;
    const question = `Se reemplazarán tus ${plural(current, 'hecho', 'hechos')} por los ${incoming} de la copia. ¿Seguir?`;
    if (!window.confirm(question)) return;
    if (!ctx.update(() => ({ ...result.data, settings: { ...result.data.settings, introSeen: true } }))) {
      error.textContent = 'No se ha podido guardar la copia en este navegador.';
      return;
    }
    sheet.close(document.getElementById('backup-row'));
    showToast({ message: `Copia importada: ${plural(incoming, 'hecho', 'hechos')}.` });
  });

  sheet = openSheet({
    title: 'Copia de tus apuntes',
    returnFocus: () => document.getElementById('backup-row'),
    content: [
      status,
      h('button', { type: 'button', class: 'button button--primary button--block', onclick: exportCopy }, 'Exportar copia'),
      h('button', { type: 'button', class: 'button button--block', onclick: () => fileInput.click() }, 'Importar copia'),
      h('p', { class: 'small muted' }, 'Importar sustituye lo que tengas en este navegador por lo que traiga la copia.'),
      error,
      fileInput,
    ],
  });
}

function footnotes() {
  return h('section', { class: 'section' },
    h('p', { class: 'small muted' }, PRIVACY),
    h('p', { class: 'small muted' },
      'Basado en Tina Seelig (', h('cite', {}, 'TED'), ', 2018, y ', h('cite', {}, 'The Diary of a CEO'), ') y en ',
      h('cite', {}, 'La Buena Suerte'), ' (2004), de Álex Rovira y Fernando Trías de Bes. Sin vínculo con sus autores.'));
}

export function renderAbout(root, ctx, { intro = false } = {}) {
  if (intro) {
    const start = () => ctx.update((d) => ({ ...d, settings: { ...d.settings, introSeen: true } }), { go: '#hoy', focus: 'h1' });
    root.append(h('div', { class: 'view' },
      h('header', { class: 'view-header' }, h('h1', { tabindex: '-1' }, MOTTO)),
      ...ideaSections(),
      h('p', { class: 'small muted' }, PRIVACY),
      h('button', { type: 'button', class: 'button button--primary button--block', onclick: start }, 'Empezar el repaso de hoy')));
    return;
  }
  root.append(h('div', { class: 'view' },
    h('header', { class: 'view-header' }, h('h1', { tabindex: '-1' }, 'La idea'), h('p', { class: 'lead' }, MOTTO)),
    ...ideaSections(),
    h('section', { class: 'section', 'aria-labelledby': 'settings-title' },
      h('h2', { id: 'settings-title' }, 'Ajustes'),
      h('ul', { class: 'rows' },
        h('li', {}, settingRow('reminder-row', 'Recordatorio diario', ctx.data.settings.reminderTime, () => openReminder(ctx))),
        h('li', {}, settingRow('backup-row', 'Copia de tus apuntes', lastExportText(ctx.data.settings.lastExportAt, ctx.now()), () => openBackup(ctx))))),
    footnotes()));
}
