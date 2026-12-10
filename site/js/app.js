import { STORAGE_KEY, createStore, requestPersistence } from './store.js';
import { showToast } from './ui.js';
import { renderAbout } from './views/about.js';
import { renderToday } from './views/today.js';
import { renderWeek } from './views/week.js';

const ROUTES = {
  '#hoy': renderToday,
  '#semana': renderWeek,
  '#idea': renderAbout,
};
const DEFAULT_ROUTE = '#hoy';
const SAVE_FAILED = 'No se ha podido guardar en este navegador. Exporta una copia antes de cerrar.';

function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const store = createStore(browserStorage());
const loaded = store.load();
let data = loaded.data;
let persistenceAsked = false;

const main = document.getElementById('main');

const currentRoute = () => (ROUTES[location.hash] ? location.hash : DEFAULT_ROUTE);

const focusHeading = () => main.querySelector('h1')?.focus();

const ctx = {
  get data() {
    return data;
  },
  update(mutator, { focus, go, render: shouldRender = true } = {}) {
    const result = store.update(mutator, data);
    data = result.data;
    if (!result.saved) {
      showToast({ message: SAVE_FAILED, actionLabel: 'Entendido', persistent: true });
    } else if (!persistenceAsked) {
      persistenceAsked = true;
      requestPersistence();
    }
    if (go && go !== location.hash) {
      location.hash = go;
    } else if (shouldRender) {
      render();
      if (focus) main.querySelector(focus)?.focus();
    }
    return result.saved;
  },
  refresh({ focus } = {}) {
    render();
    if (focus) main.querySelector(focus)?.focus();
  },
  now: () => new Date(),
  appUrl: new URL('.', location.href).href,
};

function render({ animate = false } = {}) {
  const focusedId = main.contains(document.activeElement) ? document.activeElement.id : '';
  const intro = !data.settings.introSeen;
  const route = currentRoute();
  document.body.classList.toggle('is-intro', intro);
  for (const link of document.querySelectorAll('#tabs a')) {
    if (link.getAttribute('href') === route && !intro) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  main.classList.toggle('is-entering', animate);
  main.replaceChildren();
  if (intro) renderAbout(main, ctx, { intro: true, animate });
  else ROUTES[route](main, ctx, { animate });
  if (focusedId) document.getElementById(focusedId)?.focus();
}

function reloadFromStorage() {
  const fresh = store.load();
  if (!fresh.warning) data = fresh.data;
  render();
}

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  focusHeading();
});

window.addEventListener('hashchange', () => {
  render({ animate: true });
  focusHeading();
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

render({ animate: true });
if (loaded.warning) showToast({ message: loaded.warning, actionLabel: 'Entendido', persistent: true });
