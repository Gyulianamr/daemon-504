import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as encuentros from '../src/models/encuentros.js';
import {
  equipoDelEncuentro,
  siguienteParticipanteVivo,
  validarSeleccionGuardian,
} from '../src/services/combate.js';

function equipo(cantidad) {
  return Array.from({ length: cantidad }, (_, indice) => ({
    id: indice + 1,
    posicion: indice + 1,
    vida: 20,
  }));
}

test('permite seleccionar de una a tres criaturas de equipos de uno a seis', () => {
  for (const cantidad of [1, 2, 3, 6]) {
    const roster = equipo(cantidad);
    for (let seleccion = 1; seleccion <= Math.min(cantidad, 3); seleccion += 1) {
      const elegidas = roster.slice(0, seleccion).map(({ id }) => id);
      assert.deepEqual(
        validarSeleccionGuardian(roster, elegidas).map(({ id }) => id),
        elegidas,
      );
    }
  }
});

test('valida formato, pertenencia al equipo activo y al menos una criatura viva', () => {
  const roster = equipo(6);
  const casosInvalidos = [
    { ids: undefined, status: 400 },
    { ids: [], status: 400 },
    { ids: [1, 2, 3, 4], status: 400 },
    { ids: [1, 1], status: 400 },
    { ids: ['1'], status: 400 },
    { ids: [7], status: 400 },
    { ids: [1], roster: [{ ...roster[0], vida: 0 }], status: 409 },
  ];

  for (const { ids, roster: equipoPrueba = roster, status } of casosInvalidos) {
    assert.throws(
      () => validarSeleccionGuardian(equipoPrueba, ids),
      (error) => error.status === status,
    );
  }
});

test('la rotación de un guardián solo usa las criaturas seleccionadas', () => {
  const roster = equipo(6);
  const seleccionadas = equipoDelEncuentro(roster, {
    guardianId: 'g1',
    criaturasParticipantes: [2, 4, 6],
  });
  assert.deepEqual(seleccionadas.map(({ id }) => id), [2, 4, 6]);

  seleccionadas[0].vida = 0;
  assert.equal(siguienteParticipanteVivo(seleccionadas, 2).id, 4);
  seleccionadas[1].vida = 0;
  assert.equal(siguienteParticipanteVivo(seleccionadas, 4).id, 6);
  seleccionadas[2].vida = 0;
  assert.equal(siguienteParticipanteVivo(seleccionadas, 6), null);
  assert.throws(
    () => equipoDelEncuentro(roster, { guardianId: 'g1', criaturasParticipantes: [2, 2] }),
    (error) => error.status === 409,
  );
});

test('los combates salvajes conservan el equipo completo', () => {
  const roster = equipo(6);
  assert.equal(
    equipoDelEncuentro(roster, { guardianId: null, criaturasParticipantes: [1] }),
    roster,
  );
});

test('la selección guardada se recupera al recargar el encuentro', async () => {
  const fila = {
    id: 12,
    criaturaId: 90,
    nivel: 8,
    vida: 75,
    guardianId: null,
    esFinal: true,
    activaId: 3,
    criaturasParticipantes: [3, 5],
    turno: 4,
  };
  const db = {
    async query(sql, valores) {
      assert.match(sql, /criaturas_participantes AS "criaturasParticipantes"/);
      assert.deepEqual(valores, [21]);
      return { rows: [fila] };
    },
  };

  const encuentro = await encuentros.buscarPorPersonaje(db, 21);
  assert.equal(encuentro.esFinal, true);
  assert.deepEqual(encuentro.criaturasParticipantes, [3, 5]);
  assert.deepEqual(
    equipoDelEncuentro(equipo(6), encuentro).map(({ id }) => id),
    [3, 5],
  );
});

test('guarda los IDs seleccionados junto con la criatura que inicia', async () => {
  let consulta;
  const db = {
    async query(sql, valores) {
      consulta = { sql, valores };
      return { rowCount: 1 };
    },
  };

  const actualizadas = await encuentros.actualizar(db, 12, {
    activaId: 3,
    criaturasParticipantes: [3, 5],
  });

  assert.equal(actualizadas, 1);
  assert.match(consulta.sql, /activa_id = \$1, criaturas_participantes = \$2/);
  assert.deepEqual(consulta.valores, [3, [3, 5], 12]);
});
