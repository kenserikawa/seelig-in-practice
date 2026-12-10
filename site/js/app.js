import { createStore, requestPersistence } from './store.js';
import { h } from './ui.js';
import { renderAbout } from './views/about.js';
import { renderToday } from './views/today.js';

const ROUTES = {
  '#hoy': renderToday,
  '#semana': (root) => root.append(h('h1', { tabindex: '-1' }, 'Semana')),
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
    data = mutator(structuredClone(data));
    const saved = store.save(data);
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

function render() {
  const intro = !data.settings.introSeen;
  const route = currentRoute();
  masthead.classList.toggle('is-intro', intro);
  for (const link of document.querySelectorAll('#tabs a')) {
    if (link.getAttribute('href') === route && !intro) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  main.replaceChildren();
  if (intro) renderAbout(main, ctx, { intro: true });
  else ROUTES[route](main, ctx);
}

window.addEventListener('hashchange', () => {
  showNotice('');
  render();
  main.querySelector('h1')?.focus();
  window.scrollTo(0, 0);
});

showNotice(loaded.warning);
render();
