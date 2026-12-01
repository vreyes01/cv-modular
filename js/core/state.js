/**
 * Estado de la aplicación y su persistencia en localStorage.
 *
 * Forma del estado:
 *   order:     ids de módulos en el orden en que aparecen ("contact" siempre primero)
 *   data:      datos de cada módulo
 *   open:      módulos desplegados en el editor
 *   job:       texto de la oferta para comparar palabras clave
 *   highlight: resaltar palabras clave en la vista previa
 *
 * Todo lo que se lee del almacenamiento pasa por `sanitizeState`: aunque el dato esté
 * incompleto, sea de una versión anterior o lo hayan editado a mano, el resultado
 * siempre tiene la forma que el resto de la aplicación espera.
 */

import { MODULES, MODULE_IDS, blankData, blankItem } from '../config/modules.js';
import { EXAMPLES } from '../data/examples.js';

export const STORAGE_KEY = 'cv-modular-v1';
export const BACKUP_KEY = 'cv-modular-v1-backup';

const MAX_ITEMS_PER_LIST = 50;
const MAX_TEXT_LENGTH = 20000;

let current = null;

export const getState = () => current;
export const setState = (state) => {
  current = state;
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function cleanText(value) {
  if (typeof value === 'string') return value.slice(0, MAX_TEXT_LENGTH);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

/** Un registro con exactamente los campos del módulo, todos en texto. */
function cleanRecord(moduleId, raw) {
  const source = isObject(raw) ? raw : {};
  const record = blankItem(moduleId);
  for (const key of Object.keys(record)) record[key] = cleanText(source[key]);
  return record;
}

function cleanModuleData(moduleId, raw) {
  if (MODULES[moduleId].kind === 'single') return cleanRecord(moduleId, raw);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isObject)
    .slice(0, MAX_ITEMS_PER_LIST)
    .map((item) => cleanRecord(moduleId, item));
}

/**
 * Convierte cualquier valor en un estado válido.
 * Devuelve null si no hay nada aprovechable (no es un objeto con módulos).
 */
export function sanitizeState(raw) {
  if (!isObject(raw) || !Array.isArray(raw.order) || !isObject(raw.data)) return null;

  const order = ['contact'];
  for (const id of raw.order) {
    if (typeof id === 'string' && MODULE_IDS.includes(id) && !order.includes(id)) order.push(id);
  }

  const data = blankData();
  for (const id of MODULE_IDS) data[id] = cleanModuleData(id, raw.data[id]);

  const open = {};
  if (isObject(raw.open)) {
    for (const id of MODULE_IDS) if (raw.open[id] === true) open[id] = true;
  }

  return {
    order,
    data,
    open,
    job: cleanText(raw.job),
    highlight: raw.highlight === true,
  };
}

/**
 * Lee el estado guardado.
 * Devuelve { state, status } donde status es:
 *   "empty"   no había nada guardado
 *   "ok"      se leyó correctamente (aunque se hayan completado campos que faltaban)
 *   "corrupt" había datos pero no se pudieron usar; se guardó una copia en BACKUP_KEY
 */
export function loadState() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: null, status: 'empty' };
  }
  if (!raw) return { state: null, status: 'empty' };

  let state = null;
  try {
    state = sanitizeState(JSON.parse(raw));
  } catch {
    state = null;
  }
  if (state) return { state, status: 'ok' };

  backupRaw(raw);
  return { state: null, status: 'corrupt' };
}

/** Guarda una copia del dato ilegible para que no se pierda al empezar de cero. */
export function backupRaw(raw) {
  try {
    localStorage.setItem(BACKUP_KEY, raw ?? localStorage.getItem(STORAGE_KEY) ?? '');
  } catch {
    /* sin espacio o bloqueado: no hay nada más que hacer */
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
