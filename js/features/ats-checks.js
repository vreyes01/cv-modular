/**
 * Reglas de revisión ATS. Función pura: recibe el estado y las palabras clave,
 * devuelve la lista de comprobaciones y un puntaje de 0 a 100.
 *
 * Cada comprobación: { level: 'ok' | 'warn' | 'bad' | 'info', title, detail }.
 */

import { hasContent, lines } from '../utils.js';
import { describePdfIssues, findPdfIssues } from './pdf-text.js';
import { resumeToText } from './resume-text.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SYMBOL_PATTERN = /[←-⇿■-➿⬀-⯿]|[\u{1F300}-\u{1FAFF}]/u;

const LEVEL_POINTS = { ok: 1, warn: 0.5, bad: 0 };

export function analyzeResume(state, keywords) {
  const { data, order } = state;
  const included = (id) => order.includes(id);
  const checks = [];
  const add = (level, title, detail = '') => checks.push({ level, title, detail });

  /* Contacto */
  const contact = data.contact;
  const required = [];
  if (!contact.nombre.trim()) required.push('nombre');
  if (!EMAIL_PATTERN.test(contact.email.trim())) required.push('correo válido');
  const optional = [];
  if (!contact.telefono.trim()) optional.push('teléfono');
  if (!contact.ciudad.trim()) optional.push('ciudad');

  if (required.length) {
    add('bad', 'Contacto incompleto',
      `Falta: ${[...required, ...optional].join(', ')}. Sin esto el ATS no puede crear tu ficha.`);
  } else if (optional.length) {
    add('warn', 'Contacto casi completo', `Añade: ${optional.join(', ')}.`);
  } else {
    add('ok', 'Contacto completo', 'Nombre, correo, teléfono y ciudad en texto simple.');
  }

  /* Secciones clave */
  const experience = included('experience') ? data.experience.filter(hasContent) : [];
  const education = included('education') ? data.education.filter(hasContent) : [];
  const skills = included('skills') ? data.skills.filter(hasContent) : [];
  const missing = [];
  if (!experience.length) missing.push('experiencia');
  if (!education.length) missing.push('educación');
  if (!skills.length) missing.push('habilidades');

  if (missing.length >= 2) {
    add('bad', 'Faltan secciones clave', `Completa: ${missing.join(', ')}.`);
  } else if (missing.length === 1) {
    add('warn', 'Falta una sección clave',
      `Completa: ${missing[0]}. Si no tienes experiencia laboral, usa Proyectos.`);
  } else {
    add('ok', 'Secciones clave presentes', 'Experiencia, educación y habilidades con encabezados estándar.');
  }

  /* Resumen */
  const summary = included('summary') ? (data.summary.texto || '').trim() : '';
  if (!summary) {
    add('warn', 'Sin resumen profesional',
      'Un resumen de 2 a 4 líneas ayuda a que el ATS y quien lee te ubiquen rápido.');
  } else if (summary.length < 120) {
    add('warn', 'Resumen muy corto', `Tiene ${summary.length} caracteres. Apunta a unos 200 a 450.`);
  } else if (summary.length > 600) {
    add('warn', 'Resumen muy largo', `Tiene ${summary.length} caracteres. Recórtalo a 4 líneas como máximo.`);
  } else {
    add('ok', 'Resumen con buena extensión', `${summary.length} caracteres.`);
  }

  /* Experiencia: fechas y logros */
  if (experience.length) {
    const withoutStart = experience.filter((it) => !it.inicio.trim()).length;
    if (withoutStart) {
      add('warn', 'Experiencias sin fecha de inicio',
        'Añade al menos mes y año. El ATS usa las fechas para calcular tu trayectoria.');
    } else {
      add('ok', 'Fechas en todas las experiencias');
    }

    const achievements = experience.flatMap((it) => lines(it.logros));
    if (!achievements.length) {
      add('bad', 'Sin logros en tu experiencia',
        'Describe qué hiciste y qué resultado tuvo, en líneas separadas.');
    } else {
      const withNumbers = achievements.filter((line) => /\d/.test(line)).length;
      const enough = withNumbers / achievements.length >= 0.5;
      add(enough ? 'ok' : 'warn',
        `Logros con cifras: ${withNumbers} de ${achievements.length}`,
        enough ? 'Los números hacen creíbles tus logros.'
               : 'Añade porcentajes, cantidades o plazos a más logros.');

      const tooLong = achievements.filter((line) => line.length > 220).length;
      if (tooLong) {
        add('warn', `${tooLong} logro(s) demasiado largos`, 'Divide los que pasan de 220 caracteres.');
      }
    }
  }

  /* Texto simple y extensión */
  const text = resumeToText(state);
  if (SYMBOL_PATTERN.test(text)) {
    add('warn', 'Símbolos o emojis detectados',
      'Reemplázalos por texto normal. Pueden convertirse en caracteres ilegibles.');
  } else {
    add('ok', 'Solo texto simple', 'Sin emojis ni símbolos especiales.');
  }

  const pdfIssues = findPdfIssues(text);
  if (pdfIssues.replaced.length || pdfIssues.lost.length) {
    add('warn', 'Caracteres que el PDF cambiará', describePdfIssues(pdfIssues));
  }

  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < 200) {
    add('warn', 'Contenido corto', `Tienes ${words} palabras. Una página suele tener entre 300 y 700.`);
  } else if (words > 800) {
    add('warn', 'Contenido extenso', `Tienes ${words} palabras. Busca no pasar de dos páginas.`);
  } else {
    add('ok', 'Extensión adecuada', `${words} palabras.`);
  }

  /* Coincidencia con la oferta */
  if (keywords.active) {
    const total = keywords.found.length + keywords.missing.length;
    const coverage = total ? keywords.found.length / total : 0;
    add(coverage >= 0.6 ? 'ok' : coverage >= 0.35 ? 'warn' : 'bad',
      `Coincidencia con la oferta: ${Math.round(coverage * 100)} %`,
      `${keywords.found.length} de ${total} palabras clave aparecen en tu currículum.`);
  } else {
    add('info', 'Sin oferta para comparar',
      'Pega una oferta abajo para medir la coincidencia de palabras clave.');
  }

  /* Puntaje: las comprobaciones informativas no cuentan */
  const scored = checks.filter((check) => check.level !== 'info');
  const points = scored.reduce((sum, check) => sum + LEVEL_POINTS[check.level], 0);
  const score = Math.round((points / scored.length) * 100);

  return { checks, score };
}
