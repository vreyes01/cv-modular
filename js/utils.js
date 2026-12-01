/** Utilidades puras y de DOM compartidas por todos los módulos. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto para insertarlo de forma segura en HTML. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

/** Minúsculas y sin tildes, para comparar palabras. */
export const normalize = (text) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Raíz aproximada de una palabra (quita plurales simples). */
export const stem = (word) => (word.length > 4 ? word.replace(/(es|s)$/, '') : word);

/** Expresión para recorrer palabras. Se crea nueva cada vez porque es global (tiene estado). */
export const wordPattern = () => /[\p{L}\p{N}][\p{L}\p{N}+#]*/gu;

/** Divide un texto en líneas no vacías. */
export const lines = (text) =>
  String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** Indica si algún campo del registro tiene texto. */
export const hasContent = (record) => Object.values(record).some((v) => String(v).trim());

/** "Ene 2021 – Actual". Si falta una de las dos fechas, devuelve la otra. */
export const formatDates = (start, end) => {
  const a = (start || '').trim();
  const b = (end || '').trim();
  return a && b ? `${a} – ${b}` : a || b;
};

/** Intercambia dos posiciones de un arreglo (modifica el arreglo). */
export const swap = (array, a, b) => {
  [array[a], array[b]] = [array[b], array[a]];
};
