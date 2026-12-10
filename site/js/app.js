import { STORAGE_KEY, createStore, requestPersistence } from './store.js';
import { renderAbout } from './views/about.js';
import { renderToday } from './views/today.js';
import { renderWeek } from './views/week.js';

const ROUTES = {
  '#hoy': renderToday,
  '#semana': renderWeek,
  '#idea': (root, ctx) => renderAbout(root, ctx, { intro: false }),
};
const DEFAULT_ROUTE = '#hoy';

function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // Algunos navegadores lanzan al tocar localStorage si está bloqueado.
  }
}

const store = createStore(browserStorage());
const loaded = store.load();
let data = loaded.data;
let persistenceAsked = false;

const main = document.getElementById('main');
const masthead = document.querySelector('.masthead');
const notice = document.getElementById('notice');

function showNotice(text) {
  notice.textContent = text ?? '';
  notice.hidden = !text;
}

const currentRoute = () => (ROUTES[location.hash] ? location.hash : DEFAULT_ROUTE);

const ctx = {
  get data() {
    return data;
  },
  // Aplica un cambio, lo guarda y vuelve a pintar.
  // opts: { focus: selector a enfocar, notice: texto a mostrar, go: ruta, render: false para no repintar }
  update(mutator, opts = {}) {
    const result = store.update(mutator, data);
    data = result.data;
    const saved = result.saved;
    if (!saved) {
      showNotice('No se ha podido guardar en este navegador. Lo que apuntes ahora se perderá al cerrar la página.');
    } else {
      if (opts.notice) showNotice(opts.notice);
      if (!persistenceAsked) {
        persistenceAsked = true;
        requestPersistence();
      }
    }
    if (opts.go && opts.go !== location.hash) {
      location.hash = opts.go; // el evento hashchange repinta
    } else if (opts.render !== false) {
      render();
      if (opts.focus) main.querySelector(opts.focus)?.focus();
    }
    return saved;
  },
  // Vuelve a pintar sin cambiar datos (p. ej. al cambiar de fecha o entrar en edición).
  refresh({ focus } = {}) {
    render();
    if (focus) main.querySelector(focus)?.focus();
  },
  go(hash) {
    location.hash = hash;
  },
  now: () => new Date(),
  appUrl: new URL('.', location.href).href,
};

// opts.animate: solo al entrar en una vista, no al repintar tras un cambio.
function render({ animate = false } = {}) {
  const focusedId = main.contains(document.activeElement) ? document.activeElement.id : '';
  const intro = !data.settings.introSeen;
  const route = currentRoute();
  masthead.classList.toggle('is-intro', intro);
  for (const link of document.querySelectorAll('#tabs a')) {
    if (link.getAttribute('href') === route && !intro) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  main.replaceChildren();
  if (intro) renderAbout(main, ctx, { intro: true });
  else ROUTES[route](main, ctx, { animate });
  if (focusedId) document.getElementById(focusedId)?.focus();
}

// Vuelve a leer lo guardado: otra pestaña puede haber escrito, o la página
// puede llevar horas abierta (y el «hoy» haber cambiado).
function reloadFromStorage() {
  const fresh = store.load();
  if (!fresh.warning) data = fresh.data;
  render();
}

window.addEventListener('hashchange', () => {
  showNotice('');
  render({ animate: true });
  main.querySelector('h1')?.focus();
  window.scrollTo(0, 0);
});

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) reloadFromStorage();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') reloadFromStorage();
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) reloadFromStorage();
});

showNotice(loaded.warning);
render({ animate: true });
