import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { BACKUP_KEY, STORAGE_KEY, createFromExample, loadState, sanitizeState } from '../js/core/state.js';
import { renderPreview } from '../js/features/preview.js';
import { resumeToText } from '../js/features/resume-text.js';
import { installDom, installStorage } from './helpers.js';

describe('sanitizeState', () => {
  it('rechaza lo que no tiene forma de currículum', () => {
    for (const value of [null, undefined, 'texto', 42, [], {}, { order: [], data: 'x' }, { order: 'x', data: {} }]) {
      assert.equal(sanitizeState(value), null);
    }
  });

  it('completa los campos que faltan en un elemento', () => {
    const state = sanitizeState({ order: ['contact', 'education'], data: { education: [{ titulo: 'Ingeniería' }] } });
    assert.deepEqual(state.data.education[0], {
      titulo: 'Ingeniería', institucion: '', lugar: '', inicio: '', fin: '', detalle: '',
    });
  });

  it('usa lista vacía si el módulo no es una lista', () => {
    const state = sanitizeState({ order: ['contact', 'skills'], data: { skills: 'texto' } });
    assert.deepEqual(state.data.skills, []);
  });

  it('convierte números a texto y descarta objetos en un campo de texto', () => {
    const state = sanitizeState({
      order: ['contact'],
      data: { contact: { nombre: 2024, titular: { x: 1 }, email: null } },
    });
    assert.equal(state.data.contact.nombre, '2024');
    assert.equal(state.data.contact.titular, '');
    assert.equal(state.data.contact.email, '');
  });

  it('descarta elementos que no son objetos y limita el largo de las listas', () => {
    const items = [null, 'x', 5, ...Array.from({ length: 80 }, () => ({ puesto: 'a' }))];
    const state = sanitizeState({ order: ['contact', 'experience'], data: { experience: items } });
    assert.equal(state.data.experience.length, 50);
  });

  it('ignora módulos desconocidos y repetidos, y deja contacto primero', () => {
    const state = sanitizeState({ order: ['skills', 'nope', 'contact', 'skills', 'summary'], data: {} });
    assert.deepEqual(state.order, ['contact', 'skills', 'summary']);
  });

  it('no deja pasar datos de módulos fuera del orden como si estuvieran incluidos', () => {
    const state = sanitizeState({ order: ['contact'], data: { summary: { texto: 'hola' } } });
    assert.deepEqual(state.order, ['contact']);
    assert.equal(state.data.summary.texto, 'hola'); // se conserva por si la persona vuelve a añadir el módulo
  });

  it('un estado reparado se puede convertir en texto y dibujar sin errores', () => {
    installDom();
    const state = sanitizeState({
      order: ['contact', 'education', 'skills', 'languages'],
      data: { education: [{ titulo: 'Ingeniería' }], skills: 'texto', languages: [null, { idioma: 'Inglés' }] },
    });
    assert.doesNotThrow(() => {
      resumeToText(state);
      renderPreview(state);
    });
  });
});

describe('loadState', () => {
  beforeEach(() => installDom());

  it('devuelve "empty" si no hay nada guardado', () => {
    installStorage();
    assert.deepEqual(loadState(), { state: null, status: 'empty' });
  });

  it('lee un estado guardado válido', () => {
    const saved = createFromExample('dev');
    installStorage({ [STORAGE_KEY]: JSON.stringify(saved) });
    const { state, status } = loadState();
    assert.equal(status, 'ok');
    assert.equal(state.data.contact.nombre, 'Francisca Soto Muñoz');
  });

  it('repara un estado incompleto en vez de fallar', () => {
    installStorage({ [STORAGE_KEY]: JSON.stringify({ order: ['contact', 'education'], data: { education: [{ titulo: 'X' }] } }) });
    const { state, status } = loadState();
    assert.equal(status, 'ok');
    assert.equal(state.data.education[0].detalle, '');
  });

  it('con JSON ilegible guarda una copia y avisa', () => {
    const store = installStorage({ [STORAGE_KEY]: '{esto no es json' });
    const { state, status } = loadState();
    assert.equal(state, null);
    assert.equal(status, 'corrupt');
    assert.equal(store.get(BACKUP_KEY), '{esto no es json');
  });

  it('con datos que no son un currículum también guarda copia', () => {
    const store = installStorage({ [STORAGE_KEY]: '[1,2,3]' });
    assert.equal(loadState().status, 'corrupt');
    assert.equal(store.get(BACKUP_KEY), '[1,2,3]');
  });

  it('si el almacenamiento está bloqueado, sigue funcionando', () => {
    globalThis.localStorage = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
    assert.deepEqual(loadState(), { state: null, status: 'empty' });
  });
});

describe('estado inicial', () => {
  it('la plantilla en blanco no trae ningún dato', () => {
    const state = createFromExample('blank');
    assert.equal(resumeToText(state), '');
    assert.equal(state.job, '');
  });
});
