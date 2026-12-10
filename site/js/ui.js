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

const ICON_SPRITE = 'img/icons.svg';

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

function spriteSvg(symbolId, className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `${ICON_SPRITE}#${symbolId}`);
  svg.append(use);
  return svg;
}

export function categoryClass(category) {
  return `cat-${CATEGORY_CLASS[category]}`;
}

export function icon(category) {
  return spriteSvg(CATEGORY_CLASS[category], `cat-icon ${categoryClass(category)}`);
}

export function glyph(name) {
  return spriteSvg(name, 'glyph');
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
  const isOnBackdrop = (event) => {
    if (event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };
  let pressedOnBackdrop = false;
  closeButton.addEventListener('click', () => close());
  dialog.addEventListener('pointerdown', (event) => {
    pressedOnBackdrop = isOnBackdrop(event);
  });
  dialog.addEventListener('click', (event) => {
    if (pressedOnBackdrop && isOnBackdrop(event)) close();
    pressedOnBackdrop = false;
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

export function showToast({ message, actionLabel, onAction, fallbackFocus, persistent = false }) {
  const region = document.getElementById('toast-region');
  clearTimeout(toastTimer);
  const toast = h('div', { class: 'toast' }, h('span', { id: 'toast-message', class: 'toast__message' }, message));
  const dismiss = () => {
    clearTimeout(toastTimer);
    if (!toast.isConnected) return;
    const hadFocus = toast.contains(document.activeElement);
    toast.remove();
    if (hadFocus) fallbackFocus?.()?.focus({ preventScroll: true });
  };
  const schedule = () => {
    clearTimeout(toastTimer);
    if (!persistent) toastTimer = setTimeout(dismiss, TOAST_MS);
  };
  let action = null;
  if (actionLabel) {
    action = h('button', { type: 'button', class: 'toast__action', 'aria-describedby': 'toast-message' }, actionLabel);
    action.addEventListener('click', () => {
      dismiss();
      onAction?.();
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
