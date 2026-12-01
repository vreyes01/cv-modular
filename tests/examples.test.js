import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXAMPLES } from '../js/data/examples.js';

const FILLED = Object.keys(EXAMPLES).filter((id) => id !== 'blank');

describe('ejemplos', () => {
  it('son personas ficticias de Chile, con teléfono y correo que no existen', () => {
    for (const id of FILLED) {
      const { contact } = EXAMPLES[id].build().data;
      assert.match(contact.ciudad, /, Chile$/, id);
      assert.match(contact.telefono, /^\+56 9 0000 \d{4}$/, id);
      assert.match(contact.email, /@ejemplo\.cl$/, id);
    }
  });

  it('no quedan datos de otros países', () => {
    const text = JSON.stringify(FILLED.map((id) => EXAMPLES[id].build().data));
    for (const foreign of ['Colombia', 'Bogotá', 'México', 'España', 'Madrid', 'Perú', 'Lima', 'euros', '\\+57', '\\+52', '\\+34', '\\+51']) {
      assert.ok(!new RegExp(foreign).test(text), `aparece ${foreign}`);
    }
  });

  it('cada ejemplo tiene un nombre distinto', () => {
    const names = FILLED.map((id) => EXAMPLES[id].build().data.contact.nombre);
    assert.equal(new Set(names).size, names.length);
  });
});
