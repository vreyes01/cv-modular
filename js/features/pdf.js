/**
 * Exportación a PDF con jsPDF (cargado como script clásico en index.html).
 *
 * El PDF usa texto real en Helvetica y una sola columna, sin imágenes,
 * para que un ATS pueda leerlo. Los caracteres que Helvetica no puede escribir
 * se reemplazan (ver pdf-text.js) y se informa de ello.
 */

import { MODULES } from '../config/modules.js';
import { formatDates, hasContent, lines, normalize } from '../utils.js';
import { prepareForPdf, toPdfSafe } from './pdf-text.js';
import { resumeToText } from './resume-text.js';

export const PDF_LIBRARY_MISSING = 'PDF_LIBRARY_MISSING';
export const EMPTY_RESUME = 'EMPTY_RESUME';

const FONT = 'helvetica';
const BODY_SIZE = 10.5;
const MARGIN = 48;

/** Alto aproximado (pt) que debe caber junto al título de una entrada para no dejarlo solo al final de una página. */
const ENTRY_KEEP = 56;

function createWriter() {
  const JsPdf = globalThis.jspdf?.jsPDF;
  if (!JsPdf) throw new Error(PDF_LIBRARY_MISSING);

  const doc = new JsPdf({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 2 * MARGIN;
  let y = MARGIN;

  const style = (bold, size, muted = false) => {
    doc.setFont(FONT, bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(muted ? 70 : 17);
  };

  const ensureSpace = (height) => {
    if (y + height > pageHeight - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  /** Párrafo que se ajusta al ancho de la página. */
  const paragraph = (text, size = BODY_SIZE, { bold = false, muted = false } = {}) => {
    style(bold, size, muted);
    for (const line of doc.splitTextToSize(String(text), contentWidth)) {
      ensureSpace(size * 1.35);
      doc.text(line, MARGIN, y + size * 0.9);
      y += size * 1.35;
    }
  };

  /** Título a la izquierda (negrita) y, opcional, un dato a la derecha (fechas, enlace). */
  const row = (left, right) => {
    let rightWidth = 0;
    if (right) {
      style(false, BODY_SIZE);
      rightWidth = doc.getTextWidth(right) + 12;
    }
    style(true, BODY_SIZE);
    const parts = doc.splitTextToSize(left || '', contentWidth - rightWidth);

    parts.forEach((part, i) => {
      ensureSpace(14);
      style(true, BODY_SIZE);
      doc.text(part, MARGIN, y + 9.5);
      if (i === 0 && right) {
        style(false, BODY_SIZE);
        doc.text(right, pageWidth - MARGIN, y + 9.5, { align: 'right' });
      }
      y += 14;
    });
  };

  const bullet = (text) => {
    style(false, BODY_SIZE);
    doc.splitTextToSize(text, contentWidth - 14).forEach((part, i) => {
      ensureSpace(14);
      if (i === 0) doc.text('•', MARGIN + 3, y + 9.5);
      doc.text(part, MARGIN + 14, y + 9.5);
      y += 13.6;
    });
  };

  const heading = (title) => {
    ensureSpace(60);
    y += 10;
    style(true, BODY_SIZE);
    doc.text(title.toUpperCase(), MARGIN, y + 10);
    y += 15;
    doc.setLineWidth(0.8);
    doc.setDrawColor(17);
    doc.line(MARGIN, y, pageWidth - MARGIN, y);
    y += 7;
  };

  const gap = (points) => {
    y += points;
  };

  /** Pasa a una página nueva si no queda espacio para `height`, así un título no queda separado de su contenido. */
  const keep = (height) => ensureSpace(height);

  return { doc, paragraph, row, bullet, heading, gap, keep };
}

const joinParts = (parts, separator) => parts.filter(Boolean).join(separator);

const ENTRY_WRITERS = {
  experience: (w, it) => {
    w.keep(ENTRY_KEEP);
    w.row(it.puesto, formatDates(it.inicio, it.fin));
    const company = joinParts([it.empresa, it.lugar], ' | ');
    if (company) w.paragraph(company, BODY_SIZE, { muted: true });
    lines(it.logros).forEach(w.bullet);
    w.gap(6);
  },
  education: (w, it) => {
    w.keep(ENTRY_KEEP - 14);
    w.row(it.titulo, formatDates(it.inicio, it.fin));
    const school = joinParts([it.institucion, it.lugar], ' | ');
    if (school) w.paragraph(school, BODY_SIZE, { muted: true });
    if (it.detalle.trim()) w.paragraph(it.detalle);
    w.gap(6);
  },
  skills: (w, it) => w.paragraph((it.categoria ? `${it.categoria}: ` : '') + it.lista),
  projects: (w, it) => {
    w.keep(ENTRY_KEEP - 14);
    w.row(it.nombre, it.enlace);
    lines(it.descripcion).forEach(w.bullet);
    w.gap(6);
  },
  certs: (w, it) =>
    w.paragraph(it.nombre + (it.emisor ? `, ${it.emisor}` : '') + (it.anio ? ` (${it.anio})` : '')),
  languages: (w, it) => w.paragraph(it.idioma + (it.nivel ? `: ${it.nivel}` : '')),
};

/**
 * Construye el documento PDF. Espera un estado ya preparado con `prepareForPdf`.
 * Lanza PDF_LIBRARY_MISSING si jsPDF no cargó.
 */
export function buildPdf(state) {
  const writer = createWriter();
  const { doc, paragraph, bullet, heading, gap } = writer;

  for (const id of state.order) {
    const value = state.data[id];

    if (id === 'contact') {
      if (value.nombre.trim()) paragraph(value.nombre, 20, { bold: true });
      if (value.titular.trim()) paragraph(value.titular, 12);
      const details = [value.ciudad, value.telefono, value.email, value.linkedin, value.web]
        .filter((part) => part && part.trim())
        .join(' | ');
      if (details) {
        gap(2);
        paragraph(details, 10, { muted: true });
      }
      continue;
    }

    if (id === 'summary') {
      if (value.texto.trim()) {
        heading(MODULES[id].heading);
        paragraph(value.texto);
      }
      continue;
    }

    if (id === 'achievements') {
      const items = lines(value.texto);
      if (items.length) {
        heading(MODULES[id].heading);
        items.forEach(bullet);
      }
      continue;
    }

    const items = value.filter(hasContent);
    if (!items.length) continue;
    heading(MODULES[id].heading);
    items.forEach((item) => ENTRY_WRITERS[id](writer, item));
  }

  doc.setProperties({ title: `Currículum ${state.data.contact.nombre || ''}`.trim() });
  return doc;
}

/** Nombre de archivo: "CV-francisca-soto-munoz.pdf". Las letras como Ł o ệ pasan a su base (l, e). */
export function pdfFileName(state) {
  const slug = normalize(toPdfSafe(state.data.contact.nombre || '').text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `CV-${slug || 'curriculum'}.pdf`;
}

/**
 * Genera el PDF y lo descarga.
 * Lanza EMPTY_RESUME si no hay nada escrito.
 * @returns {{replaced: Array<[string,string]>, lost: string[]}} caracteres que hubo que cambiar
 */
export function downloadPdf(state) {
  if (!resumeToText(state)) throw new Error(EMPTY_RESUME);

  const prepared = prepareForPdf(state);
  buildPdf(prepared.state).save(pdfFileName(state));
  return { replaced: prepared.replaced, lost: prepared.lost };
}
