import { buildIcs, lastExportText, parseImport, serializeExport, toDateKey } from '../core.js';
import { categoryBadge, download, h } from '../ui.js';

const LEGEND = [
  ['suerte', 'No dependía de ti. Lo apuntas para verlo, pero ni suma ni resta.'],
  ['buena-suerte', 'Dependía de ti y abre una puerta nueva.'],
  ['por-ver', 'Dependía de ti, pero aún no sabes si abre algo. Lo resolverás más adelante.'],
  ['buena-intencion', 'Lo intentaste y no abrió nada. Haber actuado también cuenta.'],
  ['espera', 'Dependía de ti y lo dejaste como estaba: lo pospusiste o seguiste como siempre.'],
];

function ideaSections() {
  return [
    h('section', { class: 'section' },
      h('h1', { class: 'hero-title', tabindex: '-1' }, 'La suerte sopla para todos. La Buena Suerte se siembra.'),
      h('p', { class: 'lede' },
        'Tina Seelig, profesora en Stanford, compara la suerte con el viento: sopla para todo el mundo, pero cada cual decide el tamaño de su vela. ',
        'La vela crece cuando asumes pequeños riesgos, das las gracias y le das la vuelta a lo que sale mal.'),
      h('p', { class: 'lede' },
        'Álex Rovira y Fernando Trías de Bes lo cuentan en ', h('cite', {}, 'La Buena Suerte'),
        ': la suerte no depende de ti, y por eso dura poco. La Buena Suerte consiste en crear circunstancias, y por eso dura.'),
    ),
    h('section', { class: 'section' },
      h('h2', {}, 'Dos preguntas cada noche'),
      h('p', {}, 'Al final del día apuntas lo que ha pasado. Para cada hecho respondes: ',
        h('strong', {}, '¿Dependía de ti?'), ' y, si es así, ', h('strong', {}, '¿Abre una puerta nueva?'),
        ' Con eso queda en una de estas cajas:'),
      h('dl', { class: 'legend-list' },
        LEGEND.map(([category, text]) => h('div', {}, h('dt', {}, categoryBadge(category)), h('dd', {}, text)))),
      h('p', {}, 'Si algo depende solo en parte de ti, pártelo en dos:'),
      h('p', { class: 'example' }, '«Me llamaron de la startup» es Suerte. «Les había mandado el CV» es Buena Suerte.'),
    ),
    h('section', { class: 'section' },
      h('h2', {}, 'Tus apuntes se quedan aquí'),
      h('p', {}, 'Esta página no envía tus datos a ningún sitio. Todo se guarda en este navegador y solo en él: ',
        'si borras los datos del navegador, o pasas mucho tiempo sin abrir la página, podrías perderlos. ',
        'Exporta una copia de vez en cuando.'),
    ),
  ];
}

function reminderSection(ctx) {
  const time = h('input', { type: 'time', id: 'reminder-time', value: ctx.data.settings.reminderTime, required: true });
  const error = h('p', { class: 'error', role: 'alert' });
  const add = () => {
    error.textContent = '';
    let ics;
    try {
      ics = buildIcs({ time: time.value, url: ctx.appUrl, now: ctx.now() });
    } catch (e) {
      error.textContent = 'Elige una hora válida.';
      return;
    }
    ctx.update((d) => ({ ...d, settings: { ...d.settings, reminderTime: time.value } }), { render: false });
    download('buena-suerte.ics', 'text/calendar', ics);
  };
  return h('section', { class: 'section' },
    h('h2', {}, 'Recordatorio'),
    h('p', {}, 'Descarga un evento que se repite cada día a la hora que elijas. Ábrelo con tu app de calendario y te avisará para hacer el repaso.'),
    h('div', { class: 'field' }, h('label', { for: 'reminder-time' }, 'Hora del repaso'), time),
    error,
    h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', onclick: add }, 'Añadir a mi calendario')),
  );
}

function backupSection(ctx) {
  const status = h('p', { role: 'status' });
  const error = h('p', { class: 'error', role: 'alert' });
  const fileInput = h('input', { type: 'file', id: 'import-file', accept: 'application/json,.json', class: 'visually-hidden', tabindex: '-1', 'aria-hidden': 'true' });

  const exportCopy = () => {
    const now = ctx.now();
    download(`buena-suerte-${toDateKey(now)}.json`, 'application/json', serializeExport(ctx.data, now));
    ctx.update((d) => ({ ...d, settings: { ...d.settings, lastExportAt: now.toISOString() } }), { focus: '#export-copy' });
  };

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    error.textContent = '';
    status.textContent = '';
    if (!file) return;
    const result = parseImport(await file.text());
    if (!result.ok) {
      error.textContent = result.error;
      return;
    }
    const current = ctx.data.entries.length;
    const incoming = result.data.entries.length;
    const question = `Se reemplazarán tus ${current} ${current === 1 ? 'hecho' : 'hechos'} actuales por los ${incoming} de la copia. ¿Seguir?`;
    if (!window.confirm(question)) return;
    ctx.update(() => ({ ...result.data, settings: { ...result.data.settings, introSeen: true } }), {
      focus: '#export-copy',
      notice: `Copia importada: ${incoming} ${incoming === 1 ? 'hecho' : 'hechos'}.`,
    });
  });

  return h('section', { class: 'section' },
    h('h2', {}, 'Tu copia'),
    h('p', {}, lastExportText(ctx.data.settings.lastExportAt, ctx.now()), '.'),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'btn', id: 'export-copy', onclick: exportCopy }, 'Exportar copia'),
      h('button', { type: 'button', class: 'btn', onclick: () => fileInput.click() }, 'Importar copia'),
      fileInput),
    h('p', { class: 'small muted' }, 'Importar sustituye lo que tengas en este navegador por lo que traiga la copia.'),
    error,
    status,
  );
}

function credits() {
  return h('section', { class: 'section credits' },
    h('h2', {}, 'De dónde viene'),
    h('p', {}, 'Tina Seelig, en su charla ', h('cite', {}, 'The little risks you can take to increase your luck'),
      ' (TED, 2018) y en su conversación en ', h('cite', {}, 'The Diary of a CEO'), '.'),
    h('p', {}, 'Álex Rovira y Fernando Trías de Bes, ', h('cite', {}, 'La Buena Suerte'), ' (2004).'),
    h('p', {}, 'Las ideas están contadas con palabras propias; este diario no está vinculado a sus autores.'),
  );
}

export function renderAbout(root, ctx, { intro }) {
  if (intro) {
    const start = () => ctx.update((d) => ({ ...d, settings: { ...d.settings, introSeen: true } }), { go: '#hoy' });
    root.append(
      ...ideaSections(),
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn btn--primary', onclick: start }, 'Empezar el repaso de hoy')),
    );
    return;
  }
  root.append(...ideaSections(), reminderSection(ctx), backupSection(ctx), credits());
}
