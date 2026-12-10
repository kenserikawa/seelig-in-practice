import { CATEGORY_LABELS } from './core.js';

const TOAST_MS = 6000;
const SVG_NS = 'http://www.w3.org/2000/svg';

const CATEGORY_CLASS = {
  'buena-suerte': 'good-luck',
  'buena-intencion': 'good-intent',
  'por-ver': 'pending',
  suerte: 'luck',
  espera: 'waiting',
};

const CATEGORY_SHAPES = {
  'buena-suerte': '<g fill="currentColor"><circle cx="12" cy="7.6" r="4.1"/><circle cx="16.4" cy="12" r="4.1"/><circle cx="12" cy="16.4" r="4.1"/><circle cx="7.6" cy="12" r="4.1"/></g><path d="M13.2,16.6c1,2.4,2.6,4.3,4.6,5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  'buena-intencion': '<path d="M12,20.5s-7.5,-4.6,-7.5,-10.3A4.2,4.2,0,0,1,12,7.6a4.2,4.2,0,0,1,7.5,2.6c0,5.7,-7.5,10.3,-7.5,10.3z" fill="currentColor"/>',
  'por-ver': '<path d="M12,21v-8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12,12.5C12,8.6,9.3,6,5,6c0,3.9,2.7,6.5,7,6.5zM12,14.5 C12,11.2,14.4,9,18.5,9 C18.5,12.3,16.1,14.5,12,14.5z" fill="currentColor"/>',
  suerte: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3,9h10.5a3,3,0,1,0,-3,-3"/><path d="M3,13h15a3,3,0,1,1,-3,3"/><path d="M3,17h6"/></g>',
  espera: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5,3h11M6.5,21h11"/><path d="M8,3c0,4.5,8,5,8,9s-8,4.5,-8,9M16,3c0,4.5,-8,5,-8,9s8,4.5,8,9"/></g>',
};

const GLYPH_SHAPES = {
  close: '<path d="M6,6l12,12M18,6l-12,12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  'chevron-left': '<path d="M15,5l-7,7l7,7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  'chevron-right': '<path d="M9,5l7,7l-7,7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  'chevron-down': '<path d="M6,9l6,6l6,-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

function staticSvg(shapes, className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = shapes;
  return svg;
}

export function categoryClass(category) {
  return `cat-${CATEGORY_CLASS[category]}`;
}

export function icon(category) {
  return staticSvg(CATEGORY_SHAPES[category], `cat-icon ${categoryClass(category)}`);
}

export function glyph(name) {
  return staticSvg(GLYPH_SHAPES[name], 'glyph');
}

export function categoryLabel(category) {
  return h('span', { class: 'category' }, icon(category), h('span', {}, CATEGORY_LABELS[category]));
}

export function segmented({ name, legend, options, value, id }) {
  return h('fieldset', { class: 'question', id },
    h('legend', {}, legend),
    h('div', { class: 'segmented' },
      options.map(([optionValue, label]) => h('label', {},
        h('input', { type: 'radio', name, value: optionValue, checked: optionValue === value }),
        h('span', {}, label)))));
}

let sheetCount = 0;

export function openSheet({ title, content, returnFocus }) {
  const opener = document.activeElement;
  const titleId = `sheet-title-${++sheetCount}`;
  const closeButton = h('button', { type: 'button', class: 'icon-button', 'aria-label': 'Cerrar' }, glyph('close'));
  const dialog = h('dialog', { class: 'sheet', 'aria-labelledby': titleId },
    h('header', { class: 'sheet__header' }, h('h2', { id: titleId }, title), closeButton),
    h('div', { class: 'sheet__body' }, content));
  let focusAfterClose = null;
  const close = (target = null) => {
    focusAfterClose = target;
    if (dialog.open) dialog.close();
  };
  closeButton.addEventListener('click', () => close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    const target = focusAfterClose ?? returnFocus?.() ?? (opener?.isConnected ? opener : null);
    target?.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
  return { close };
}

let toastTimer = null;

export function showToast({ message, actionLabel, onAction, fallbackFocus }) {
  const region = document.getElementById('toast-region');
  clearTimeout(toastTimer);
  const toast = h('div', { class: 'toast' }, h('span', { class: 'toast__message' }, message));
  const dismiss = () => {
    clearTimeout(toastTimer);
    if (!toast.isConnected) return;
    const hadFocus = toast.contains(document.activeElement);
    toast.remove();
    if (hadFocus) fallbackFocus?.()?.focus();
  };
  const schedule = () => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(dismiss, TOAST_MS);
  };
  let action = null;
  if (actionLabel) {
    action = h('button', { type: 'button', class: 'toast__action' }, actionLabel);
    action.addEventListener('click', () => {
      dismiss();
      onAction();
    });
    toast.append(action);
  }
  toast.addEventListener('mouseenter', () => clearTimeout(toastTimer));
  toast.addEventListener('mouseleave', schedule);
  toast.addEventListener('focusin', () => {
    if (toast.querySelector(':focus-visible')) clearTimeout(toastTimer);
  });
  toast.addEventListener('focusout', schedule);
  region.replaceChildren(toast);
  schedule();
  return { action, dismiss };
}

export function download(filename, mime, text) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const link = h('a', { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
