/**
 * Estado de la aplicación y su persistencia en localStorage.
 *
 * Forma del estado:
 *   order:     ids de módulos en el orden en que aparecen ("contact" siempre primero)
 *   data:      datos de cada módulo
 *   open:      módulos desplegados en el editor
 *   job:       texto de la oferta para comparar palabras clave
 *   highlight: resaltar palabras clave en la vista previa
 */

import { MODULE_IDS, blankData } from '../config/modules.js';
import { EXAMPLES } from '../data/examples.js';

const STORAGE_KEY = 'cv-modular-v1';

let current = null;

export const getState = () => current;
export const setState = (state) => {
  current = state;
};

/** Lee el estado guardado. Devuelve null si no hay nada o está dañado. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.order) || !saved.data) return null;

    const order = saved.order.filter((id) => MODULE_IDS.includes(id) && id !== 'contact');
    return {
      order: ['contact', ...order],
      data: { ...blankData(), ...saved.data },
      open: saved.open ?? {},
      job: saved.job ?? '',
      highlight: Boolean(saved.highlight),
    };
  } catch {
    return null;
  }
}

/** Guarda el estado actual. Si el navegador no permite almacenamiento, no hace nada. */
export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* almacenamiento bloqueado o lleno: la app sigue funcionando sin guardar */
  }
}

/** Crea un estado nuevo a partir de un ejemplo, conservando la oferta y el resaltado previos. */
export function createFromExample(id, previous = null) {
  const resume = EXAMPLES[id].build();
  return {
    ...resume,
    job: previous?.job ?? '',
    highlight: previous?.highlight ?? false,
    open: { contact: true, experience: true },
  };
}
