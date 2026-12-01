/** Convierte el currículum a texto plano, tal como lo leería un ATS. */

import { MODULES } from '../config/modules.js';
import { formatDates, hasContent, lines } from '../utils.js';

const bullet = (line) => `- ${line}`;
const joinParts = (parts, separator) =>
  parts.filter((part) => part && String(part).trim()).join(separator);

const ENTRY_FORMATTERS = {
  experience: (it) =>
    [
      joinParts([it.puesto, formatDates(it.inicio, it.fin)], ' | '),
      joinParts([it.empresa, it.lugar], ' | '),
      ...lines(it.logros).map(bullet),
    ]
      .filter(Boolean)
      .join('\n'),

  education: (it) =>
    [
      joinParts([it.titulo, formatDates(it.inicio, it.fin)], ' | '),
      joinParts([it.institucion, it.lugar], ' | '),
      it.detalle,
    ]
      .filter((part) => part && part.trim())
      .join('\n'),

  skills: (it) => (it.categoria ? `${it.categoria}: ` : '') + it.lista,

  projects: (it) =>
    [joinParts([it.nombre, it.enlace], ' | '), ...lines(it.descripcion).map(bullet)]
      .filter(Boolean)
      .join('\n'),

  certs: (it) => it.nombre + (it.emisor ? `, ${it.emisor}` : '') + (it.anio ? ` (${it.anio})` : ''),

  languages: (it) => it.idioma + (it.nivel ? `: ${it.nivel}` : ''),
};

/** Módulos cuyas entradas son bloques de varias líneas y van separados por una línea en blanco. */
const BLOCK_MODULES = new Set(['experience', 'education', 'projects']);

function contactText(contact) {
  const header = joinParts([contact.nombre, contact.titular], '\n');
  const details = joinParts(
    [contact.ciudad, contact.telefono, contact.email, contact.linkedin, contact.web],
    ' | ',
  );
  return joinParts([header, details], '\n');
}

function sectionText(id, value) {
  if (id === 'summary') return value.texto.trim();
  if (id === 'achievements') return lines(value.texto).map(bullet).join('\n');

  const items = value.filter(hasContent);
  if (!items.length) return '';
  const separator = BLOCK_MODULES.has(id) ? '\n\n' : '\n';
  return items.map((item) => ENTRY_FORMATTERS[id](item)).join(separator);
}

/** Texto plano completo del currículum, con secciones en el orden elegido. */
export function resumeToText(state) {
  const blocks = [];

  for (const id of state.order) {
    const value = state.data[id];
    if (id === 'contact') {
      const text = contactText(value);
      if (text) blocks.push(text);
      continue;
    }
    const body = sectionText(id, value);
    if (body) blocks.push(`${MODULES[id].heading.toUpperCase()}\n${body}`);
  }

  return blocks.join('\n\n').trim();
}
