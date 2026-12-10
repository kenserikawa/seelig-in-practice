// Ayudas de interfaz. El texto siempre entra como nodo de texto: nada de lo
// que escribe la persona pasa por innerHTML.
import { CATEGORY_LABELS } from './core.js';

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

// Iconos de categoría: dibujos fijos (no contienen texto del usuario).
const ICONS = {
  // Trébol: lo que siembras.
  'buena-suerte': '<g fill="currentColor"><circle cx="12" cy="7.6" r="4.1"/><circle cx="16.4" cy="12" r="4.1"/><circle cx="12" cy="16.4" r="4.1"/><circle cx="7.6" cy="12" r="4.1"/></g><path d="M13.2,16.6c1,2.4,2.6,4.3,4.6,5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  // Corazón: lo intentaste.
  'buena-intencion': '<path d="M12,20.5s-7.5,-4.6,-7.5,-10.3A4.2,4.2,0,0,1,12,7.6a4.2,4.2,0,0,1,7.5,2.6c0,5.7,-7.5,10.3,-7.5,10.3z" fill="currentColor"/>',
  // Brote: semilla que aún no sabes si abre algo.
  'por-ver': '<path d="M12,21v-8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12,12.5C12,8.6,9.3,6,5,6c0,3.9,2.7,6.5,7,6.5zM12,14.5 C12,11.2,14.4,9,18.5,9 C18.5,12.3,16.1,14.5,12,14.5z" fill="currentColor"/>',
  // Viento: el azar que sopla para todos (Seelig).
  suerte: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3,9h10.5a3,3,0,1,0,-3,-3"/><path d="M3,13h15a3,3,0,1,1,-3,3"/><path d="M3,17h6"/></g>',
  // Reloj de arena: lo que dejaste para otro día.
  espera: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5,3h11M6.5,21h11"/><path d="M8,3c0,4.5,8,5,8,9s-8,4.5,-8,9M16,3c0,4.5,-8,5,-8,9s8,4.5,8,9"/></g>',
};

export function icon(category) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = ICONS[category];
  return svg;
}

export function categoryBadge(category) {
  return h('span', { class: `badge cat-${category}` }, icon(category), h('span', {}, CATEGORY_LABELS[category]));
}

export function download(filename, mime, text) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const link = h('a', { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
