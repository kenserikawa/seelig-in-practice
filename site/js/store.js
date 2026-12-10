// Guardado en el navegador. Nunca borra en silencio: si lo guardado no se
// puede leer, se aparta una copia antes de empezar de cero.
import { emptyData, isValidEntry } from './core.js';

export const STORAGE_KEY = 'buenasuerte.v1';

const WARNINGS = {
  corrupt: 'Tus datos anteriores no se pudieron leer; se ha guardado una copia aparte.',
  noStorage: 'Este navegador no puede guardar tus apuntes (¿modo privado?).',
};

function readData(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.entries) || !parsed.entries.every(isValidEntry)) {
    return null;
  }
  const settings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
  return { version: 1, entries: parsed.entries, settings: { ...emptyData().settings, ...settings } };
}

export function createStore(storage) {
  return {
    load() {
      if (!storage) return { data: emptyData(), warning: WARNINGS.noStorage };
      let raw;
      try {
        raw = storage.getItem(STORAGE_KEY);
      } catch {
        return { data: emptyData(), warning: WARNINGS.noStorage };
      }
      if (raw === null) return { data: emptyData(), warning: null };
      const data = readData(raw);
      if (data) return { data, warning: null };
      try {
        storage.setItem(`${STORAGE_KEY}.corrupto.${Date.now()}`, raw);
      } catch {
        // Sin espacio para la copia: el original sigue intacto hasta el próximo guardado.
      }
      return { data: emptyData(), warning: WARNINGS.corrupt };
    },

    save(data) {
      if (!storage) return false;
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    },

    // Aplica un cambio sobre lo último guardado (otra pestaña puede haber
    // escrito entre medias), no sobre lo que esta pestaña cargó al abrirse.
    // Si no se puede leer lo guardado, parte de la copia en memoria.
    update(mutator, current) {
      const fresh = this.load();
      const base = fresh.warning ? current : fresh.data;
      const data = mutator(structuredClone(base));
      return { data, saved: this.save(data) };
    },
  };
}

// Pide al navegador que no vacíe estos datos cuando le falte espacio.
export async function requestPersistence(nav = globalThis.navigator) {
  try {
    return (await nav?.storage?.persist?.()) === true;
  } catch {
    return false;
  }
}
