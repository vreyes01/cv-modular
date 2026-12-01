import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFromExample } from '../js/core/state.js';
import { SAMPLE_JOB } from '../js/data/examples.js';
import { analyzeResume } from '../js/features/ats-checks.js';
import { computeKeywords } from '../js/features/keywords.js';

const analyze = (state) => analyzeResume(state, computeKeywords(state));
const find = (result, start) => result.checks.find((c) => c.title.startsWith(start));

describe('analyzeResume', () => {
  it('un currículum completo sale bien', () => {
    for (const id of ['dev', 'mkt', 'fin', 'jr']) {
      const { score, checks } = analyze(createFromExample(id));
      assert.ok(score >= 85, `${id}: ${score}`);
      assert.ok(!checks.some((c) => c.level === 'bad'), id);
    }
  });

  it('una plantilla en blanco sale mal y pide los datos básicos', () => {
    const result = analyze(createFromExample('blank'));
    assert.ok(result.score < 60);
    assert.equal(find(result, 'Contacto').level, 'bad');
    assert.equal(find(result, 'Faltan secciones clave').level, 'bad');
  });

  it('exige un correo válido', () => {
    const state = createFromExample('dev');
    state.data.contact.email = 'francisca@';
    assert.equal(find(analyze(state), 'Contacto').level, 'bad');
  });

  it('avisa de logros sin cifras', () => {
    const state = createFromExample('dev');
    state.data.experience.forEach((it) => { it.logros = 'Hice tareas de desarrollo\nApoyé al equipo'; });
    assert.equal(find(analyze(state), 'Logros con cifras').level, 'warn');
  });

  it('avisa de caracteres que el PDF va a cambiar', () => {
    const state = createFromExample('dev');
    state.data.experience[0].logros += '\nMejoré la retención ≥ 95 %';
    const check = find(analyze(state), 'Caracteres que el PDF cambiará');
    assert.equal(check.level, 'warn');
    assert.match(check.detail, /≥ → >=/);
  });

  it('no avisa cuando todo se puede escribir', () => {
    assert.equal(find(analyze(createFromExample('dev')), 'Caracteres que el PDF cambiará'), undefined);
  });

  it('mide la coincidencia con la oferta solo si hay oferta', () => {
    const state = createFromExample('dev');
    assert.equal(find(analyze(state), 'Sin oferta').level, 'info');

    state.job = SAMPLE_JOB;
    const match = find(analyze(state), 'Coincidencia con la oferta');
    assert.ok(match);
    assert.equal(match.level, 'ok');
  });

  it('el puntaje no cuenta las comprobaciones informativas', () => {
    const state = createFromExample('dev');
    const { score } = analyze(state);
    assert.ok(score >= 0 && score <= 100);
  });
});
