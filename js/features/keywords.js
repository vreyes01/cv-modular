/**
 * Palabras clave de una oferta de trabajo.
 *
 * Extrae los términos más relevantes de la oferta, los compara con el texto del
 * currículum y permite resaltarlos en la vista previa.
 *
 * Un término es "técnico" si parece una herramienta o tecnología y no una palabra común:
 * lleva punto, barra, símbolo o número (Node.js, CI/CD, C++, S3), es una sigla (AWS, SQL)
 * o va en mayúscula a mitad de frase (React, Docker). Los términos técnicos van primero.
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

/** ¿El texto antes de `index` termina una oración (o es el inicio)? */
function startsSentence(text, index) {
  let i = index - 1;
  while (i >= 0 && (text[i] === ' ' || text[i] === '\t')) i -= 1;
  return i < 0 || /[.!?\n\r•\-–—]/.test(text[i]);
}

/** ¿Parece una herramienta o tecnología? */
function looksTechnical(word, atSentenceStart) {
  if (/[./+#\d]/.test(word)) return true;
  if (/^\p{Lu}{2,}/u.test(word)) return true; // AWS, SQL, APIs
  return !atSentenceStart && /^\p{Lu}/u.test(word);
}

/**
 * Extrae los términos más relevantes del texto de una oferta.
 * @returns {Array<{key: string, display: string, technical: boolean}>}
 */
export function extractKeywords(job, limit = MAX_KEYWORDS) {
  const frequency = new Map();
  let position = 0;

  for (const match of job.matchAll(wordPattern())) {
    const word = match[0];
    const base = normalize(word);
    if (base.length < 2 || STOP_WORDS.has(base) || /^\d+$/.test(base)) continue;

    const technical = looksTechnical(word, startsSentence(job, match.index));
    const key = stem(base);
    const entry = frequency.get(key);

    if (entry) {
      entry.count += 1;
      entry.technical ||= technical;
    } else {
      frequency.set(key, { key, count: 1, position: position++, technical, original: word });
    }
  }

  return [...frequency.values()]
    .sort(
      (a, b) =>
        Number(b.technical) - Number(a.technical) || b.count - a.count || a.position - b.position,
    )
    .slice(0, limit)
    .map((entry) => ({
      key: entry.key,
      technical: entry.technical,
      display: entry.technical ? entry.original : entry.original.toLowerCase(),
    }));
}

let current = emptyResult();

/** Último resultado calculado por `computeKeywords`. */
export const getKeywords = () => current;

/** Recalcula las palabras clave de la oferta del estado frente al currículum actual. */
export function computeKeywords(state) {
  current = emptyResult();

  const job = (state.job || '').trim();
  if (job.length < MIN_JOB_LENGTH) return current;

  const resumeTerms = new Set(
    Array.from(resumeToText(state).matchAll(wordPattern()), ([word]) => stem(normalize(word))),
  );

  current.active = true;
  for (const { key, display } of extractKeywords(job)) {
    current.terms.add(key);
    (resumeTerms.has(key) ? current.found : current.missing).push(display);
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
