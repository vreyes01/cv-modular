/** Vista previa: dibuja la hoja del currículum en HTML a partir del estado. */

import { MODULES } from '../config/modules.js';
import { $, esc, formatDates, hasContent, lines } from '../utils.js';
import { highlight } from './keywords.js';

const bulletList = (text, rich) => {
  const items = lines(text);
  return items.length ? `<ul>${items.map((item) => `<li>${rich(item)}</li>`).join('')}</ul>` : '';
};

const subline = (values, rich) => {
  const parts = values.filter(Boolean);
  return parts.length ? `<div class="sub">${parts.map(rich).join(' | ')}</div>` : '';
};

const entryRow = (title, aside, rich) =>
  `<div class="row"><strong>${rich(title)}</strong><span class="date">${esc(aside)}</span></div>`;

const ENTRY_RENDERERS = {
  experience: (it, rich) =>
    `<div class="entry">${entryRow(it.puesto, formatDates(it.inicio, it.fin), rich)}` +
    `${subline([it.empresa, it.lugar], rich)}${bulletList(it.logros, rich)}</div>`,

  education: (it, rich) =>
    `<div class="entry">${entryRow(it.titulo, formatDates(it.inicio, it.fin), rich)}` +
    `${subline([it.institucion, it.lugar], rich)}${it.detalle.trim() ? `<p>${rich(it.detalle)}</p>` : ''}</div>`,

  skills: (it, rich) =>
    `<p>${it.categoria ? `<strong>${rich(it.categoria)}:</strong> ` : ''}${rich(it.lista)}</p>`,

  projects: (it, rich) =>
    `<div class="entry">${entryRow(it.nombre, it.enlace, rich)}${bulletList(it.descripcion, rich)}</div>`,

  certs: (it, rich) =>
    `<p><strong>${rich(it.nombre)}</strong>${it.emisor ? `, ${rich(it.emisor)}` : ''}` +
    `${it.anio ? ` (${esc(it.anio)})` : ''}</p>`,

  languages: (it, rich) => `<p>${rich(it.idioma)}${it.nivel ? `: ${rich(it.nivel)}` : ''}</p>`,
};

function renderHeader(contact) {
  const details = [contact.ciudad, contact.telefono, contact.email, contact.linkedin, contact.web]
    .filter((value) => value && value.trim())
    .map(esc)
    .join(' | ');

  const title = contact.titular.trim()
    ? `<p class="p-title">${esc(contact.titular)}</p>`
    : '<p class="p-title ph">Ej: Desarrolladora full stack</p>';
  const info = details
    ? `<p class="p-contact">${details}</p>`
    : '<p class="p-contact ph">Ej: Bogotá, Colombia | +57 300 000 0000 | nombre@correo.com | linkedin.com/in/tu-perfil</p>';

  return (
    '<header>' +
    `<h1>${contact.nombre.trim() ? esc(contact.nombre) : '<span class="ph">Tu nombre completo</span>'}</h1>` +
    title +
    info +
    '</header>'
  );
}

function renderSection(id, value, rich) {
  let body = '';

  if (id === 'summary') {
    if (value.texto.trim()) body = `<p>${rich(value.texto)}</p>`;
  } else if (id === 'achievements') {
    body = bulletList(value.texto, rich);
  } else {
    body = value
      .filter(hasContent)
      .map((item) => ENTRY_RENDERERS[id](item, rich))
      .join('');
  }

  if (body) return `<section><h2>${MODULES[id].heading}</h2>${body}</section>`;

  // Sección vacía: se muestra un ejemplo en gris de lo que va ahí. No se imprime.
  return `<section class="ghost"><h2>${MODULES[id].heading}</h2><p>Ej: ${esc(MODULES[id].good)}</p></section>`;
}

export function renderPreview(state) {
  const rich = (text) => highlight(text, state.highlight);

  const html = state.order
    .map((id) =>
      id === 'contact' ? renderHeader(state.data.contact) : renderSection(id, state.data[id], rich),
    )
    .join('');

  $('#paper').innerHTML = html;
}
