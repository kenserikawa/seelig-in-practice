import {
  CATEGORIES, CATEGORY_LABELS, categorize, defaultReviewDate, formatDayTitle, formatWeekTitle,
  pendingSeeds, resolveEntry, shiftWeek, summarizeWeek, toDateKey, weekRange,
} from '../core.js';
import { categoryBadge, h, icon } from '../ui.js';

let weekKey = null; // un día cualquiera de la semana que se está viendo

const MAX_STAGGER = 10; // a partir de aquí los granos caen todos juntos

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

// El poso: un frasco que se llena desde abajo, un grano por hecho, en orden de día.
function posoJar(summary, animate) {
  const entries = summary.days.flatMap((day) => day.entries);
  const description = CATEGORIES
    .filter((c) => summary.counts[c] > 0)
    .map((c) => `${summary.counts[c]} ${CATEGORY_LABELS[c]}`)
    .join(', ');
  const jar = h('div', {
    class: animate ? 'jar is-animated' : 'jar',
    role: 'img',
    'aria-label': entries.length ? `El poso de esta semana: ${description}.` : 'El poso de esta semana está vacío.',
  });
  entries.forEach((entry, i) => {
    const grain = h('span', { class: `grain cat-${categorize(entry)}` }, icon(categorize(entry)));
    grain.style.setProperty('--i', String(Math.min(i, MAX_STAGGER)));
    jar.append(grain);
  });
  return jar;
}

function countsList(summary) {
  return h('ul', { class: 'counts' },
    CATEGORIES.map((c) => h('li', {}, categoryBadge(c), h('span', { class: 'counts__n' }, String(summary.counts[c])))));
}

function seedItem(ctx, entry) {
  const resolve = (outcome) => {
    ctx.update((d) => ({
      ...d,
      entries: d.entries.map((e) => (e.id === entry.id ? resolveEntry(e, outcome, ctx.now()) : e)),
    }), { focus: '#seeds-title' });
  };
  return h('li', { class: 'seed' },
    h('p', { class: 'seed__date small muted' }, formatDayTitle(entry.date)),
    h('p', { class: 'seed__text' }, entry.text),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'btn', onclick: () => resolve('opened'), 'aria-label': `Abrió algo: «${entry.text}»` }, 'Abrió algo'),
      h('button', { type: 'button', class: 'btn', onclick: () => resolve('not-opened'), 'aria-label': `No abrió: «${entry.text}»` }, 'No abrió')));
}

function dayBlock(day) {
  return h('section', { class: 'day', 'aria-label': formatDayTitle(day.date) },
    h('h3', {}, formatDayTitle(day.date)),
    h('ul', { class: 'entries' },
      day.entries.map((entry) => h('li', { class: 'entry entry--compact' },
        categoryBadge(categorize(entry)),
        h('p', { class: 'entry__text' }, entry.text)))));
}

export function renderWeek(root, ctx, { animate = false } = {}) {
  const now = ctx.now();
  const today = toDateKey(now);
  const current = defaultReviewDate(now);
  if (!weekKey || weekKey > today) weekKey = current;
  const summary = summarizeWeek(ctx.data.entries, weekKey);
  const isCurrentWeek = summary.start === weekRange(current).start;
  const seeds = pendingSeeds(ctx.data.entries);
  const days = summary.days.filter((day) => day.entries.length);
  const total = days.reduce((n, day) => n + day.entries.length, 0);

  const go = (delta, focus) => {
    weekKey = shiftWeek(weekKey, delta);
    ctx.refresh({ focus });
  };

  root.append(
    h('section', { class: 'section' },
      h('h1', { class: 'hero-title', id: 'week-title', tabindex: '-1' }, formatWeekTitle(summary.start, summary.end, now)),
      h('nav', { class: 'actions week-nav', 'aria-label': 'Cambiar de semana' },
        h('button', { type: 'button', class: 'btn', id: 'prev-week', onclick: () => go(-1, '#prev-week') }, 'Semana anterior'),
        h('button', { type: 'button', class: 'btn', id: 'next-week', disabled: isCurrentWeek, onclick: () => go(1, '#next-week') }, 'Semana siguiente'))),
    h('section', { class: 'section', 'aria-labelledby': 'poso-title' },
      h('h2', { id: 'poso-title' }, 'El poso'),
      h('p', { class: 'muted' }, total
        ? `${plural(total, 'hecho apuntado', 'hechos apuntados')} esta semana. Cada grano es uno, y caen en el orden en que pasaron.`
        : 'Aún no hay nada en el poso de esta semana.'),
      h('div', { class: 'poso' }, posoJar(summary, animate), countsList(summary)),
      total || !isCurrentWeek ? null : h('p', {}, h('a', { href: '#hoy' }, 'Haz el repaso de hoy'))),
    seeds.length
      ? h('section', { class: 'section', 'aria-labelledby': 'seeds-title' },
        h('h2', { id: 'seeds-title', tabindex: '-1' }, 'Por ver'),
        h('p', { class: 'muted' }, 'Semillas de cualquier semana. Cuando sepas si han abierto algo, márcalo.'),
        h('ul', { class: 'seeds' }, seeds.map((entry) => seedItem(ctx, entry))))
      : h('h2', { id: 'seeds-title', tabindex: '-1', class: 'visually-hidden' }, 'No queda nada por ver'),
    days.length
      ? h('section', { class: 'section', 'aria-labelledby': 'days-title' },
        h('h2', { id: 'days-title' }, 'Día a día'),
        days.map(dayBlock))
      : null,
  );
}
