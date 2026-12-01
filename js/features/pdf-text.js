/**
 * Texto compatible con el PDF.
 *
 * El PDF usa Helvetica, una fuente estándar que solo incluye los caracteres de Latin-1 y
 * unos pocos más de Windows-1252 (€, –, —, comillas, viñeta…). Cualquier otro carácter
 * (≥, ★, Ł, ệ, cirílico…) saldría como un símbolo distinto. Este módulo lo evita:
 * reemplaza lo que tiene equivalente, escribe "?" en lo que no, y devuelve un informe
 * para avisar a la persona en lugar de cambiar su texto en silencio.
 */

const WIN_ANSI_EXTRA = new Set([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ']);

/** Equivalentes en texto simple para símbolos frecuentes. */
const REPLACEMENTS = new Map([
  ['≥', '>='], ['≤', '<='], ['≠', '!='], ['≈', '~'],
  ['→', '->'], ['←', '<-'], ['⇒', '=>'], ['↔', '<->'],
  ['★', '*'], ['☆', '*'], ['✓', '+'], ['✔', '+'], ['✗', 'x'], ['✘', 'x'],
  ['●', '•'], ['■', '•'], ['▪', '•'], ['◦', '-'], ['‣', '•'], ['⁃', '-'],
  ['‐', '-'], ['‑', '-'], ['‒', '-'], ['−', '-'],
  [' ', ' '], [' ', ' '], [' ', ' '], [' ', ' '], ['\t', ' '],
]);

/** Caracteres invisibles que se eliminan sin avisar. */
const INVISIBLE = new Set(['​', '‌', '‍', '⁠', '﻿', '­']);

/** Letras latinas que no se descomponen con NFD pero tienen una base evidente. */
const BASE_LETTERS = new Map([
  ['Ł', 'L'], ['ł', 'l'], ['Đ', 'D'], ['đ', 'd'], ['ı', 'i'], ['Ħ', 'H'], ['ħ', 'h'],
  ['Ŧ', 'T'], ['ŧ', 't'], ['Ŀ', 'L'], ['ŀ', 'l'],
]);

/** ¿Puede la fuente Helvetica del PDF escribir este carácter? */
export function isPdfSafe(char) {
  const code = char.codePointAt(0);
  return code === 10 || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRA.has(char);
}

/**
 * Convierte un texto a uno que el PDF pueda escribir.
 * @returns {{text: string, replaced: Map<string,string>, lost: Set<string>}}
 *   replaced: carácter original -> equivalente; lost: caracteres sin equivalente (salen como "?")
 */
export function toPdfSafe(input) {
  const replaced = new Map();
  const lost = new Set();
  let text = '';

  // NFC une letras con acento escritas en dos partes (común al pegar desde otros programas).
  for (const char of String(input ?? '').normalize('NFC')) {
    if (INVISIBLE.has(char)) continue;
    if (isPdfSafe(char)) {
      text += char;
      continue;
    }

    const direct = REPLACEMENTS.get(char) ?? BASE_LETTERS.get(char);
    const decomposed = char.normalize('NFD')[0];
    const base = direct ?? (decomposed !== char && isPdfSafe(decomposed) ? decomposed : null);

    if (base !== null) {
      text += base;
      if (char !== '\t') replaced.set(char, base);
    } else {
      text += '?';
      lost.add(char);
    }
  }
  return { text, replaced, lost };
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Copia el estado con todos los textos listos para el PDF.
 * @returns {{state: object, replaced: Array<[string,string]>, lost: string[]}}
 */
export function prepareForPdf(state) {
  const replaced = new Map();
  const lost = new Set();

  const convert = (value) => {
    if (typeof value === 'string') {
      const result = toPdfSafe(value);
      result.replaced.forEach((to, from) => replaced.set(from, to));
      result.lost.forEach((char) => lost.add(char));
      return result.text;
    }
    if (Array.isArray(value)) return value.map(convert);
    if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, convert(v)]));
    return value;
  };

  return {
    state: { ...state, data: convert(state.data) },
    replaced: [...replaced],
    lost: [...lost],
  };
}

/** Informe de cambios de un texto (sin generar el PDF). */
export function findPdfIssues(text) {
  const { replaced, lost } = toPdfSafe(text);
  return { replaced: [...replaced], lost: [...lost] };
}

/** Frase para mostrar a la persona, o '' si no hubo cambios. */
export function describePdfIssues({ replaced, lost }, maxItems = 6) {
  const parts = [];

  if (replaced.length) {
    const shown = replaced.slice(0, maxItems).map(([from, to]) => `${from} → ${to}`);
    const extra = replaced.length - shown.length;
    parts.push(`Se reemplazaron: ${shown.join(', ')}${extra > 0 ? ` y ${extra} más` : ''}.`);
  }
  if (lost.length) {
    const shown = lost.slice(0, maxItems);
    const extra = lost.length - shown.length;
    parts.push(`No se pudieron escribir y salen como "?": ${shown.join(' ')}${extra > 0 ? ` y ${extra} más` : ''}.`);
  }
  return parts.join(' ');
}
