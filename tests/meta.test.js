import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const meta = (name) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];

describe('vista previa al compartir el enlace', () => {
  it('define título, descripción, tipo y URL', () => {
    for (const name of ['og:title', 'og:description', 'og:type', 'og:url', 'twitter:card']) {
      assert.ok(meta(name), `falta ${name}`);
    }
    assert.equal(meta('twitter:card'), 'summary_large_image');
  });

  it('la imagen tiene URL absoluta (las redes no resuelven rutas relativas)', () => {
    for (const name of ['og:image', 'twitter:image']) {
      assert.match(meta(name), /^https:\/\/.+\/assets\/og-image\.png$/, name);
    }
  });

  it('la imagen existe, es un PNG de 1200×630 y pesa menos de 300 KB', () => {
    const path = new URL('../assets/og-image.png', import.meta.url);
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    assert.equal(bytes.readUInt32BE(16), 1200);
    assert.equal(bytes.readUInt32BE(20), 630);
    assert.ok(statSync(path).size < 300 * 1024, 'WhatsApp descarta imágenes muy pesadas');
    assert.equal(meta('og:image:width'), '1200');
    assert.equal(meta('og:image:height'), '630');
  });

  it('tiene texto alternativo', () => {
    assert.ok(meta('og:image:alt'));
    assert.ok(meta('twitter:image:alt'));
  });
});
