import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { blankItem } from '../js/config/modules.js';
import { createFromExample } from '../js/core/state.js';
import { resumeToText } from '../js/features/resume-text.js';

describe('resumeToText', () => {
  it('una plantilla en blanco da texto vacío', () => {
    assert.equal(resumeToText(createFromExample('blank')), '');
  });

  it('arranca con nombre, titular y datos de contacto', () => {
    const lines = resumeToText(createFromExample('dev')).split('\n');
    assert.equal(lines[0], 'Francisca Soto Muñoz');
    assert.equal(lines[1], 'Desarrolladora full stack');
    assert.match(lines[2], /Santiago, Chile \| \+56 9 0000 0000 \| francisca\.soto@ejemplo\.cl/);
  });

  it('escribe los encabezados en mayúsculas y los logros con guion', () => {
    const text = resumeToText(createFromExample('dev'));
    assert.match(text, /^EXPERIENCIA PROFESIONAL$/m);
    assert.match(text, /^- Reduje un 40 %/m);
  });

  it('respeta el orden de los módulos', () => {
    const state = createFromExample('dev');
    const text = resumeToText(state);
    assert.ok(text.indexOf('EXPERIENCIA PROFESIONAL') < text.indexOf('HABILIDADES'));

    state.order = ['contact', 'skills', 'experience'];
    const reordered = resumeToText(state);
    assert.ok(reordered.indexOf('HABILIDADES') < reordered.indexOf('EXPERIENCIA PROFESIONAL'));
    assert.ok(!reordered.includes('EDUCACIÓN'));
  });

  it('omite los módulos y elementos vacíos', () => {
    const state = createFromExample('blank');
    state.data.contact.nombre = 'Ana';
    state.data.experience = [blankItem('experience'), { ...blankItem('experience'), puesto: 'Analista' }];
    const text = resumeToText(state);
    assert.match(text, /EXPERIENCIA PROFESIONAL\nAnalista/);
    assert.ok(!text.includes('EDUCACIÓN'));
  });
});
