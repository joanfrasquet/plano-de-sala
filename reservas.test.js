import test from 'node:test';
import assert from 'node:assert/strict';
import { cabe, duracion, elegirMesa, enMesa, estaLibre, personasA, siguiente, verHora } from './reservas.js';
import { EJEMPLO, MESAS } from './sala.js';

const mesas = [{ id: 1, plazas: 8 }, { id: 2, plazas: 2 }, { id: 3, plazas: 4 }];
const reservas = [{ mesa: 2, nombre: 'A', personas: 2, inicio: 840, fin: 930 }];

test('elige la mesa más pequeña en la que caben', () => {
  assert.equal(elegirMesa(mesas, [], { personas: 2, inicio: 840, fin: 930 }).id, 2);
  assert.equal(elegirMesa(mesas, [], { personas: 3, inicio: 840, fin: 930 }).id, 3);
});

test('si la pequeña está ocupada pasa a la siguiente', () => {
  assert.equal(elegirMesa(mesas, reservas, { personas: 2, inicio: 900, fin: 990 }).id, 3);
});

test('si no cabe nadie más, no elige ninguna', () => {
  assert.equal(elegirMesa(mesas, [], { personas: 9, inicio: 840, fin: 930 }), undefined);
});

test('una reserva puede empezar justo cuando acaba otra, pero no un minuto antes', () => {
  assert.equal(estaLibre(mesas[1], reservas, 930, 1020), true);
  assert.equal(estaLibre(mesas[1], reservas, 750, 840), true);
  assert.equal(estaLibre(mesas[1], reservas, 929, 1019), false);
});

test('sabe quién está y quién viene después', () => {
  assert.equal(enMesa(mesas[1], reservas, 840).nombre, 'A');
  assert.equal(enMesa(mesas[1], reservas, 930), undefined);
  assert.equal(siguiente(mesas[1], reservas, 800).nombre, 'A');
  assert.equal(personasA(reservas, 900), 2);
});

test('las horas se escriben bien, también a medianoche', () => {
  assert.equal(verHora(785), '13:05');
  assert.equal(verHora(1440), '00:00');
  assert.equal(duracion(4), 90);
  assert.equal(duracion(5), 120);
});

test('el día de ejemplo no tiene dos reservas en la misma mesa a la vez', () => {
  for (const r of EJEMPLO) {
    const resto = EJEMPLO.filter((x) => x !== r);
    assert.ok(cabe(MESAS.find((m) => m.id === r.mesa), resto, r), r.nombre);
  }
});
