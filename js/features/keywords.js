/**
 * Palabras clave de una oferta de trabajo.
 *
 * Extrae las palabras más repetidas de la oferta (sin palabras vacías), las compara con
 * el texto del currículum y permite resaltarlas en la vista previa.
 */

import { esc, normalize, stem, wordPattern } from '../utils.js';
import { resumeToText } from './resume-text.js';

const MAX_KEYWORDS = 24;
const MIN_JOB_LENGTH = 30;

/** Palabras vacías en español e inglés, y términos típicos de ofertas que no aportan. Sin tildes. */
const STOP_WORDS = new Set(
  (
    'a al algo ante con contra cual cuando de del desde donde el ella ellos en entre era es esta este esto estos fue ha han hasta ' +
    'la las le les lo los mas me mi mis muy ni no nos nuestra nuestro o os para pero por que se si sin sobre su sus tambien te tu tus ' +
    'un una uno unos y ya the and for with you your our are this that from will have has can not but all any more their they them ' +
    'who what when where which into over such than then also per etc buscamos busca empresa trabajo trabajaras equipo ofrecemos ' +
    'requisitos requeridos requerido funciones responsabilidades perfil puesto oferta candidato candidata persona personas anos ano ' +
    'experiencia minima minimo valorara valorable valorables deseable conocimientos conocimiento capacidad ser tener contar formar ' +
    'parte importante nuevo nueva nuevos area areas diferentes diversos diversas mediante dentro segun ademas asi como cada todo ' +
    'todos toda todas sera seran sido estar estan hacer realizar apoyar unirse haras'
  ).split(/\s+/),
);

const emptyResult = () => ({ terms: new Set(), found: [], missing: [], active: false });

let current = emptyResult();

/** Último resultado calculado por `computeKeywords`. */
export const getKeywords = () => current;

/** Recalcula las palabras clave de la oferta del estado frente al currículum actual. */
export function computeKeywords(state) {
  current = emptyResult();

  const job = (state.job || '').trim();
  if (job.length < MIN_JOB_LENGTH) return current;

  const frequency = new Map();
  let position = 0;
  for (const [word] of job.matchAll(wordPattern())) {
    const base = normalize(word);
    if (base.length < 2 || STOP_WORDS.has(base) || /^\d+$/.test(base)) continue;

    const key = stem(base);
    const entry = frequency.get(key);
    if (entry) entry.count += 1;
    else frequency.set(key, { count: 1, position: position++, display: word.toLowerCase() });
  }

  const top = [...frequency.entries()]
    .sort((a, b) => b[1].count - a[1].count || a[1].position - b[1].position)
    .slice(0, MAX_KEYWORDS);

  const resumeTerms = new Set(
    Array.from(resumeToText(state).matchAll(wordPattern()), ([word]) => stem(normalize(word))),
  );

  current.active = true;
  for (const [key, info] of top) {
    current.terms.add(key);
    (resumeTerms.has(key) ? current.found : current.missing).push(info.display);
  }
  return current;
}

/** Escapa el texto y envuelve en <mark> las palabras clave. Si no está activo, solo escapa. */
export function highlight(text, enabled) {
  const value = String(text ?? '');
  if (!enabled || !current.terms.size) return esc(value);

  let html = '';
  let last = 0;
  for (const match of value.matchAll(wordPattern())) {
    html += esc(value.slice(last, match.index));
    html += current.terms.has(stem(normalize(match[0]))) ? `<mark>${esc(match[0])}</mark>` : esc(match[0]);
    last = match.index + match[0].length;
  }
  return html + esc(value.slice(last));
}
