import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFromExample } from '../js/core/state.js';
import { renderPreview } from '../js/features/preview.js';
import { installDom } from './helpers.js';

describe('renderPreview', () => {
  it('con la plantilla en blanco muestra ejemplos en gris y ningún dato real', () => {
    const nodes = installDom();
    renderPreview(createFromExample('blank'));
    const html = nodes['#paper'].innerHTML;
    assert.match(html, /class="ph">Tu nombre completo/);
    assert.match(html, /class="ghost"/);
    assert.ok(!html.includes('Francisca'));
  });

  it('con datos muestra la sección real y no el ejemplo', () => {
    const nodes = installDom();
    renderPreview(createFromExample('dev'));
    const html = nodes['#paper'].innerHTML;
    assert.match(html, /<h1>Francisca Soto Muñoz<\/h1>/);
    assert.ok(!html.includes('class="ghost"') || !html.includes('Experiencia profesional</h2><p>Ej:'));
  });

  it('escapa el HTML escrito por la persona', () => {
    const nodes = installDom();
    const state = createFromExample('dev');
    state.data.contact.nombre = '<img src=x onerror=alert(1)>';
    renderPreview(state);
    assert.ok(!nodes['#paper'].innerHTML.includes('<img'));
  });
});
