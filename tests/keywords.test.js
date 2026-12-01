import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFromExample } from '../js/core/state.js';
import { SAMPLE_JOB } from '../js/data/examples.js';
import { computeKeywords, extractKeywords, highlight } from '../js/features/keywords.js';
import { wordPattern } from '../js/utils.js';

const words = (text) => text.match(wordPattern()) ?? [];

describe('wordPattern', () => {
  it('mantiene términos técnicos como una sola palabra', () => {
    assert.deepEqual(words('Node.js y Next.js'), ['Node.js', 'y', 'Next.js']);
    assert.deepEqual(words('CI/CD, C++ y C#'), ['CI/CD', 'C++', 'y', 'C#']);
    assert.deepEqual(words('SAP S/4HANA'), ['SAP', 'S/4HANA']);
  });

  it('no pega dos oraciones sin espacio ni se lleva el punto final', () => {
    assert.deepEqual(words('equipo.Buscamos gente'), ['equipo', 'Buscamos', 'gente']);
    assert.deepEqual(words('Usamos React.'), ['Usamos', 'React']);
  });

  it('conserva letras con tilde y la ñ', () => {
    assert.deepEqual(words('diseño y gestión'), ['diseño', 'y', 'gestión']);
  });
});

describe('extractKeywords', () => {
  const found = extractKeywords(SAMPLE_JOB);
  const displays = found.map((k) => k.display);

  it('reconoce las herramientas de la oferta de muestra', () => {
    for (const term of ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'CI/CD', 'Next.js', 'GraphQL', 'Kubernetes', 'Scrum']) {
      assert.ok(displays.includes(term), `falta ${term}`);
    }
  });

  it('no parte Node.js en "node" y "js"', () => {
    assert.ok(!displays.includes('node'));
    assert.ok(!displays.includes('js'));
  });

  it('pone primero los términos técnicos', () => {
    const firstNonTechnical = found.findIndex((k) => !k.technical);
    const lastTechnical = found.map((k) => k.technical).lastIndexOf(true);
    assert.ok(firstNonTechnical === -1 || lastTechnical < firstNonTechnical);
    assert.ok(found.slice(0, 12).every((k) => k.technical));
  });

  it('no incluye palabras de relleno de las ofertas', () => {
    for (const filler of ['requisitos', 'buscamos', 'experiencia', 'equipo']) {
      assert.ok(!displays.includes(filler), `sobra ${filler}`);
    }
  });

  it('respeta el límite', () => {
    assert.ok(extractKeywords(SAMPLE_JOB, 5).length <= 5);
  });
});

describe('computeKeywords', () => {
  it('separa lo que el currículum ya tiene de lo que falta', () => {
    const state = createFromExample('dev');
    state.job = SAMPLE_JOB;
    const result = computeKeywords(state);
    assert.ok(result.active);
    assert.ok(result.found.includes('Node.js'));
    assert.ok(result.found.includes('React'));
    assert.ok(result.missing.includes('Kubernetes'));
    assert.ok(result.missing.includes('GraphQL'));
  });

  it('no se activa con una oferta demasiado corta', () => {
    const state = createFromExample('dev');
    state.job = 'React';
    assert.equal(computeKeywords(state).active, false);
  });
});

describe('highlight', () => {
  it('marca el término técnico completo y escapa el HTML', () => {
    const state = createFromExample('dev');
    state.job = SAMPLE_JOB;
    computeKeywords(state);
    const html = highlight('Uso <b>React</b> y Node.js & "SQL"', true);
    assert.ok(html.includes('<mark>Node.js</mark>'));
    assert.ok(html.includes('&lt;b&gt;<mark>React</mark>&lt;/b&gt;'));
    assert.ok(!html.includes('<b>'));
  });

  it('sin resaltado solo escapa', () => {
    assert.equal(highlight('<i>x</i>', false), '&lt;i&gt;x&lt;/i&gt;');
  });
});
