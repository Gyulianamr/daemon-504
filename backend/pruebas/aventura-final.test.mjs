import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { esCombateDeGuardian } from '../src/services/combate.js';
import { marcarAventuraCompletada } from '../src/models/personajes.js';
import { calcularSiguiente } from '../src/services/progreso.js';
import { estadisticas } from '../src/services/reglas.js';

const zonas = JSON.parse(readFileSync(new URL('../../frontend/public/data/zonas.json', import.meta.url), 'utf8'));
const criaturas = JSON.parse(readFileSync(new URL('../../frontend/public/data/criaturas.json', import.meta.url), 'utf8'));
const catalogo = { zonas, criaturas };

test('después del cuarto sello el objetivo es el jefe final, no aventura completada', () => {
  const siguiente = calcularSiguiente(
    catalogo,
    { zonaActual: 'cueva' },
    ['g1', 'g2', 'g3', 'g4'],
    false,
  );

  assert.equal(siguiente.tipo, 'final');
  assert.equal(siguiente.zona.id, 'cueva');
  assert.deepEqual(siguiente.guardian, {
    id: 'final', criaturaId: 21, tipo: 'Roca', nivel: 15,
    zonaId: 'cueva', zonaNombre: 'Cueva de Terror', nombre: 'Custodio de la Grieta',
  });
  const custodio = criaturas.find(({ id }) => id === 21);
  assert.deepEqual(estadisticas(custodio, 15), { vidaMax: 135, ataque: 28, defensa: 34 });
  assert.equal(custodio.facilidadCaptura, 0);
  assert.equal(zonas.some((zona) => zona.apariciones.some(({ criaturaId }) => criaturaId === 21)), false);
  assert.equal(zonas.filter((zona) => zona.guardian).length, 4);
  assert.equal(zonas.find(({ id }) => id === 'oscura').guardian.criaturaId, 20);
  assert.match(siguiente.accion, /Desafía/);
});

test('una aventura completada no propone otro objetivo y un combate pendiente se prioriza', () => {
  const personaje = { zonaActual: 'cueva' };
  const sellos = ['g1', 'g2', 'g3', 'g4'];

  assert.equal(calcularSiguiente(catalogo, personaje, sellos, false, true), null);
  assert.equal(calcularSiguiente(catalogo, personaje, [], false, true), null);
  assert.equal(calcularSiguiente(catalogo, personaje, sellos, true).accion, 'Termina tu combate.');
});

test('un combate final aplica las restricciones de guardián incluso sin guardianId', () => {
  assert.equal(esCombateDeGuardian({ esFinal: true, guardianId: null }), true);
  assert.equal(esCombateDeGuardian({ esFinal: false, guardianId: 'g4' }), true);
  assert.equal(esCombateDeGuardian({ esFinal: false, guardianId: null }), false);
});

test('el marcador de finalización reclama una sola victoria por personaje', async () => {
  const completados = new Set();
  const db = {
    async query(sql, [id]) {
      assert.match(sql, /WHERE id = \$1 AND aventura_completada_en IS NULL/);
      if (completados.has(id)) return { rowCount: 0 };
      completados.add(id);
      return { rowCount: 1 };
    },
  };

  assert.equal(await marcarAventuraCompletada(db, 1), true);
  assert.equal(await marcarAventuraCompletada(db, 1), false);
  assert.equal(await marcarAventuraCompletada(db, 2), true);
});
