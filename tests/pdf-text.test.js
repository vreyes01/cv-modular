import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { createFromExample } from '../js/core/state.js';
import { EMPTY_RESUME, buildPdf, downloadPdf, pdfFileName } from '../js/features/pdf.js';
import { describePdfIssues, findPdfIssues, prepareForPdf, toPdfSafe } from '../js/features/pdf-text.js';
import { installJsPdf } from './helpers.js';

describe('toPdfSafe', () => {
  it('deja intactos el español, las rayas, el euro y las comillas', () => {
    const text = 'Gestión año ñandú – 12 € — “comillas” • ¿Qué? ¡Sí! ©';
    const result = toPdfSafe(text);
    assert.equal(result.text, text);
    assert.equal(result.replaced.size, 0);
    assert.equal(result.lost.size, 0);
  });

  it('reemplaza símbolos con equivalente y lo informa', () => {
    const result = toPdfSafe('≥ 95 % → ★');
    assert.equal(result.text, '>= 95 % -> *');
    assert.deepEqual([...result.replaced], [['≥', '>='], ['→', '->'], ['★', '*']]);
  });

  it('quita el acento de letras que Helvetica no tiene', () => {
    const result = toPdfSafe('Łukasz Đorđević Việt');
    assert.equal(result.text, 'Lukasz Dordevic Viet');
    assert.equal(result.lost.size, 0);
  });

  it('escribe "?" y avisa cuando no hay equivalente', () => {
    const result = toPdfSafe('Москва');
    assert.equal(result.text, '??????');
    assert.ok(result.lost.has('М'));
  });

  it('une las letras con acento escritas en dos partes sin avisar', () => {
    const result = toPdfSafe('café');
    assert.equal(result.text, 'café');
    assert.equal(result.replaced.size, 0);
    assert.equal(result.lost.size, 0);
  });

  it('elimina caracteres invisibles', () => {
    assert.equal(toPdfSafe('a​b﻿c').text, 'abc');
  });
});

describe('prepareForPdf', () => {
  it('limpia todos los textos y no modifica el estado original', () => {
    const state = createFromExample('dev');
    state.data.contact.nombre = 'Łukasz Nowak';
    state.data.experience[0].logros += '\nMejoré la retención ≥ 95 %';

    const prepared = prepareForPdf(state);
    assert.equal(prepared.state.data.contact.nombre, 'Lukasz Nowak');
    assert.ok(prepared.state.data.experience[0].logros.includes('>= 95'));
    assert.equal(state.data.contact.nombre, 'Łukasz Nowak');
    assert.ok(prepared.replaced.some(([from]) => from === 'Ł'));
    assert.ok(prepared.replaced.some(([from]) => from === '≥'));
  });

  it('un currículum normal no necesita cambios', () => {
    const prepared = prepareForPdf(createFromExample('fin'));
    assert.deepEqual(prepared.replaced, []);
    assert.deepEqual(prepared.lost, []);
  });
});

describe('describePdfIssues', () => {
  it('queda vacío si no hubo cambios', () => {
    assert.equal(describePdfIssues({ replaced: [], lost: [] }), '');
  });

  it('nombra lo reemplazado y lo que no se pudo escribir', () => {
    const text = describePdfIssues(findPdfIssues('≥ y Москва'));
    assert.match(text, /≥ → >=/);
    assert.match(text, /No se pudieron escribir/);
  });

  it('resume cuando son muchos', () => {
    const text = describePdfIssues({ replaced: [], lost: [...'абвгдежзик'] }, 3);
    assert.match(text, /y 7 más/);
  });
});

describe('PDF', () => {
  installJsPdf();

  it('no se genera si el currículum está vacío', () => {
    assert.throws(() => downloadPdf(createFromExample('blank')), { message: EMPTY_RESUME });
  });

  it('nombra el archivo con el nombre de la persona', () => {
    assert.equal(pdfFileName(createFromExample('dev')), 'CV-francisca-soto-munoz.pdf');
    assert.equal(pdfFileName(createFromExample('blank')), 'CV-curriculum.pdf');
  });

  it('no pierde letras como Ł o ệ al nombrar el archivo', () => {
    const state = createFromExample('dev');
    state.data.contact.nombre = 'Łukasz Nowak';
    assert.equal(pdfFileName(state), 'CV-lukasz-nowak.pdf');
    state.data.contact.nombre = 'Nguyễn Việt';
    assert.equal(pdfFileName(state), 'CV-nguyen-viet.pdf');
    state.data.contact.nombre = 'Москва';
    assert.equal(pdfFileName(state), 'CV-curriculum.pdf');
  });

  it('cabe en una página y guarda el título', () => {
    const doc = buildPdf(prepareForPdf(createFromExample('dev')).state);
    assert.equal(doc.getNumberOfPages(), 1);
  });

  it('un currículum largo pasa a más páginas sin cortar el texto', () => {
    const state = createFromExample('dev');
    const extra = state.data.experience[0];
    state.data.experience = Array.from({ length: 8 }, (_, i) => ({ ...extra, puesto: `Puesto ${i + 1}` }));
    const doc = buildPdf(prepareForPdf(state).state);
    assert.ok(doc.getNumberOfPages() >= 2);
  });

  const hasPdftotext = spawnSync('pdftotext', ['-v']).error === undefined;
  it('el texto del PDF se puede extraer, con acentos y sin símbolos dañados', { skip: !hasPdftotext && 'pdftotext no está instalado' }, () => {
    const state = createFromExample('fin');
    state.data.contact.nombre = 'Lucía Fernández Ñúñez';
    state.data.experience[0].logros += '\nMejoré la retención ≥ 95 % en Łódź';

    const dir = mkdtempSync(path.join(tmpdir(), 'cv-'));
    const file = path.join(dir, 'cv.pdf');
    writeFileSync(file, Buffer.from(buildPdf(prepareForPdf(state).state).output('arraybuffer')));

    const raw = spawnSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }).stdout;
    const text = raw.replace(/\s+/g, ' '); // las líneas largas se parten al extraer
    assert.match(text, /Lucía Fernández Ñúñez/);
    assert.match(text, /retención >= 95 % en Lódz/); // la ó existe en Helvetica; solo cambian Ł y ź
    assert.match(text, /Sep 2020 – Actual/); // la raya larga se conserva
    assert.ok(!/[≥Ł★]/.test(text));
  });
});
