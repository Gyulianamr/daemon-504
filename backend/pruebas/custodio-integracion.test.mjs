import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { test } from 'node:test';
import pg from 'pg';

const habilitada = process.env.CUSTODIO_PRUEBAS_AISLADAS === '1';
const cierre = 'El Umbral vuelve a estar en calma. Has completado tu aventura.';
const fechaCierre = '2026-01-10T12:00:00.000Z';
const sellos = ['g1', 'g2', 'g3', 'g4'];

async function prepararPartida(db, usuarioId, nombre, zona, sellosObtenidos = []) {
  const { rows: [jugador] } = await db.query(
    `INSERT INTO personajes (usuario_id, nombre, bytes, zona_actual, ultima_localidad)
     VALUES ($1, $2, 300, $3, 'umbral') RETURNING id`,
    [usuarioId, nombre, zona],
  );
  const { rows: equipo } = await db.query(
    `INSERT INTO criaturas_jugador (personaje_id, criatura_id, nivel, vida, posicion)
     VALUES ($1, 11, 15, 101, 1), ($1, 2, 13, 85, 2), ($1, 3, 12, 84, 3)
     RETURNING id, posicion`,
    [jugador.id],
  );
  await db.query(
    'INSERT INTO sellos (personaje_id, guardian_id) SELECT $1, unnest($2::text[])',
    [jugador.id, sellosObtenidos],
  );
  await db.query('INSERT INTO inventario (personaje_id, objeto_id, cantidad) VALUES ($1, 1, 3)', [jugador.id]);
  return { id: jugador.id, equipo: equipo.sort((a, b) => a.posicion - b.posicion).map(({ id }) => id) };
}

async function verificarMigracion(nueva, anterior, nombreBase) {
  const { rows: [estado] } = await anterior.query(
    "SELECT current_database() AS nombre, to_regclass('public.criaturas') AS catalogo",
  );
  assert.deepEqual(estado, { nombre: nombreBase, catalogo: null });
  const esquemaAnterior = execFileSync('git', ['show', 'e76c5ca:backend/src/db/esquema.sql'], {
    cwd: new URL('../../', import.meta.url),
    encoding: 'utf8',
  });
  // Este ensayo solo crea el esquema en una base vacía.
  await anterior.query(esquemaAnterior.slice(esquemaAnterior.indexOf('CREATE TABLE tipos')));
  await anterior.query(await readFile(new URL('../src/db/migraciones/001_seleccion_criaturas_guardian.sql', import.meta.url), 'utf8'));

  for (const tabla of ['tipos', 'criaturas', 'zonas', 'guardianes', 'objetos']) {
    const filtro = tabla === 'criaturas' ? ' WHERE id < 21' : '';
    const fila = tabla === 'zonas' ? "to_jsonb(t) - 'requiere'" : 'to_jsonb(t)';
    const { rows: [{ datos }] } = await nueva.query(`SELECT jsonb_agg(${fila}) AS datos FROM ${tabla} t${filtro}`);
    await anterior.query(
      `INSERT INTO ${tabla} SELECT * FROM jsonb_populate_recordset(NULL::${tabla}, $1::jsonb)`,
      [JSON.stringify(datos)],
    );
  }
  const { rows: zonas } = await nueva.query('SELECT id, requiere FROM zonas WHERE requiere IS NOT NULL');
  for (const zona of zonas) await anterior.query('UPDATE zonas SET requiere = $1 WHERE id = $2', [zona.requiere, zona.id]);

  const jugadores = [];
  for (let indice = 0; indice < 4; indice += 1) {
    const id = randomUUID();
    await anterior.query('INSERT INTO usuarios (id, correo, contrasena_hash) VALUES ($1, $2, $3)',
      [id, `migracion-${indice}@daemon504.test`, 'fixture']);
    jugadores.push(await prepararPartida(anterior, id, `Migracion ${indice}`, indice ? 'cueva' : 'valle', indice ? sellos : []));
  }
  await anterior.query(
    "INSERT INTO historial (personaje_id, tipo, texto, fecha) VALUES ($1, 'DESBLOQUEO', $2, $3)",
    [jugadores[2].id, cierre, fechaCierre],
  );
  const [, segundo] = jugadores[3].equipo;
  await anterior.query(
    `INSERT INTO encuentros (personaje_id, rival_criatura_id, rival_nivel, rival_vida,
       guardian_id, activa_id, turno, criaturas_participantes)
     VALUES ($1, 20, 15, 42, 'g4', $2, 7, $3)`,
    [jugadores[3].id, segundo, jugadores[3].equipo.slice(1)],
  );
  const tablas = ['personajes', 'encuentros', 'sellos', 'historial', 'criaturas_jugador'];
  const instantanea = async () => {
    const resultado = [];
    for (const tabla of tablas) {
      const { rows } = await anterior.query(
        `SELECT to_jsonb(t) - 'es_final' - 'aventura_completada_en' AS datos FROM ${tabla} t ORDER BY 1`,
      );
      resultado.push(rows);
    }
    return resultado;
  };
  const antes = await instantanea();
  const { rows: [identidad] } = await anterior.query(
    "SELECT pg_get_serial_sequence('criaturas', 'id') AS secuencia, EXISTS (SELECT 1 FROM criaturas WHERE id = 21) AS ocupado",
  );
  assert.deepEqual(identidad, { secuencia: null, ocupado: false });
  await anterior.query(await readFile(new URL('../src/db/migraciones/002_custodio_grieta.sql', import.meta.url), 'utf8'));
  assert.deepEqual(await instantanea(), antes);
  const { rows: marcas } = await anterior.query(
    'SELECT aventura_completada_en FROM personajes ORDER BY id',
  );
  assert.deepEqual(marcas.map(({ aventura_completada_en }) => aventura_completada_en?.toISOString() ?? null),
    [null, null, fechaCierre, null]);
  const { rows: [encuentro] } = await anterior.query('SELECT es_final FROM encuentros');
  assert.equal(encuentro.es_final, true);
  const { rows: [migrado] } = await anterior.query('SELECT * FROM criaturas WHERE id = 21');
  const { rows: [instalado] } = await nueva.query('SELECT * FROM criaturas WHERE id = 21');
  assert.deepEqual(migrado, instalado);
}

test('Custodio en PostgreSQL aislado y API HTTP', { skip: !habilitada }, async (t) => {
  const url = new URL(process.env.DATABASE_URL);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.port, '55463');
  assert.equal(url.username, 'daemon_test');
  assert.equal(url.pathname, '/custodio_nuevo');
  assert.equal(process.env.DB_SSL, 'false');
  const { default: app } = await import('../src/app.js');
  const { pool } = await import('../src/db/pool.js');
  const { sequelize } = await import('../src/db/sequelize.js');
  const { rows: [destino] } = await pool.query('SELECT current_database() AS nombre');
  assert.equal(destino.nombre, 'custodio_nuevo');
  const antigua = new URL(url);
  const nombreBase = process.env.CUSTODIO_BASE_ANTERIOR || 'custodio_anterior';
  assert.match(nombreBase, /^custodio_anterior(?:_\d+)?$/);
  antigua.pathname = `/${nombreBase}`;
  const anterior = new pg.Client({ connectionString: antigua.href });
  await anterior.connect();
  const servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => servidor.close((err) => err ? reject(err) : resolve()));
    await Promise.all([pool.end(), anterior.end(), sequelize.close()]);
  });
  const base = `http://127.0.0.1:${servidor.address().port}/api`;
  async function pedir(ruta, cuerpo, token) {
    const respuesta = await fetch(base + ruta, {
      method: cuerpo === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    return { estado: respuesta.status, datos: await respuesta.json() };
  }
  await t.test('migración con partidas nuevas, cuatro sellos, victoria y final pendiente', async () => {
    await verificarMigracion(pool, anterior, nombreBase);
  });
  await t.test('estado final, restricciones, rotación y victoria concurrente', async () => {
    const registro = await pedir('/acceso/registro', {
      correo: `custodio-${randomUUID()}@daemon504.test`, contrasena: 'Solo-fixture-aislado-2026',
    });
    assert.equal(registro.estado, 201);
    const { usuario, token } = registro.datos;
    const jugador = await prepararPartida(pool, usuario.id, 'Prueba Custodio', 'valle');
    const [primera, segunda, excluida] = jugador.equipo;
    const elegir = (criaturasIds) => pedir('/encuentros/final', { criaturasIds }, token);
    assert.equal((await elegir([primera])).estado, 403);
    await pool.query("UPDATE personajes SET zona_actual = 'cueva' WHERE id = $1", [jugador.id]);
    assert.equal((await elegir([primera])).estado, 403);
    await pool.query('INSERT INTO sellos SELECT $1, unnest($2::text[]), now()', [jugador.id, sellos]);
    for (const ids of [[], [primera, primera], [999999], [primera, segunda, excluida, 999999]]) {
      assert.equal((await elegir(ids)).estado, 400);
    }

    const inicio = await elegir([primera, segunda]);
    assert.equal(inicio.estado, 201);
    const { id, turno, rival } = inicio.datos;
    const ruta = `/encuentros/${id}`;
    assert.deepEqual([rival.criaturaId, rival.nivel, rival.vida, rival.ataque, rival.defensa], [21, 15, 135, 28, 34]);
    assert.equal(inicio.datos.esFinal && inicio.datos.esGuardian, true);
    assert.deepEqual(inicio.datos.criaturasParticipantes, [primera, segunda]);
    assert.deepEqual((await pedir('/encuentros/actual', undefined, token)).datos, inicio.datos);
    assert.equal((await elegir([primera])).estado, 409);
    assert.equal((await pedir(ruta + '/huir', { turno }, token)).estado, 409);
    assert.equal((await pedir(ruta + '/capturar', { turno, objetoId: 1 }, token)).estado, 409);
    const { rows: [stock] } = await pool.query('SELECT cantidad FROM inventario WHERE personaje_id = $1', [jugador.id]);
    assert.equal(stock.cantidad, 3);

    await pool.query('UPDATE criaturas_jugador SET vida = 1 WHERE id = ANY($1::int[])', [[primera, segunda]]);
    const rota = await pedir(ruta + '/atacar', { turno }, token);
    assert.equal(rota.datos.encuentro.activaId, segunda);
    const derrota = await pedir(ruta + '/atacar', { turno: rota.datos.encuentro.turno }, token);
    assert.equal(derrota.datos.final, 'derrota');
    const { rows: [trasDerrota] } = await pool.query(
      'SELECT aventura_completada_en, zona_actual FROM personajes WHERE id = $1', [jugador.id],
    );
    assert.deepEqual(trasDerrota, { aventura_completada_en: null, zona_actual: 'umbral' });

    await pool.query("UPDATE personajes SET zona_actual = 'cueva' WHERE id = $1", [jugador.id]);
    const revancha = await elegir([primera, segunda, excluida]);
    assert.equal(revancha.estado, 201);
    // Solo el fixture controla el HP para que las dos peticiones disputen el golpe definitivo.
    await pool.query('UPDATE encuentros SET rival_vida = 1 WHERE id = $1', [revancha.datos.id]);
    const golpe = () => pedir(`/encuentros/${revancha.datos.id}/atacar`, { turno: revancha.datos.turno }, token);
    const concurrentes = await Promise.all([golpe(), golpe()]);
    assert.deepEqual(concurrentes.map(({ estado }) => estado).sort(), [200, 404]);
    assert.equal(concurrentes.find(({ estado }) => estado === 200).datos.final, 'victoria');
    assert.equal((await golpe()).estado, 404);
    assert.equal((await elegir([primera])).estado, 409);
    const { rows: [resultado] } = await pool.query(
      `SELECT p.bytes, p.victorias, p.aventura_completada_en, cj.nivel, cj.experiencia,
         (SELECT count(*)::int FROM historial WHERE personaje_id = p.id AND tipo = 'DESBLOQUEO' AND texto = $3) cierres,
         (SELECT count(*)::int FROM sellos WHERE personaje_id = p.id) sellos
       FROM personajes p JOIN criaturas_jugador cj ON cj.personaje_id = p.id
       WHERE p.id = $1 AND cj.id = $2`,
      [jugador.id, primera, cierre],
    );
    assert.ok(resultado.aventura_completada_en);
    assert.deepEqual([resultado.bytes, resultado.victorias, resultado.nivel, resultado.experiencia, resultado.cierres, resultado.sellos],
      [375, 1, 16, 50, 1, 4]);
    const progreso = (await pedir('/progreso', undefined, token)).datos;
    assert.equal(progreso.aventuraCompletada, true);
    assert.equal(progreso.siguiente, null);
  });
  await t.test('Umbráculo sigue siendo el cuarto guardián y la captura salvaje funciona', async () => {
    const registro = await pedir('/acceso/registro', {
      correo: `regresion-${randomUUID()}@daemon504.test`, contrasena: 'Solo-fixture-aislado-2026',
    });
    assert.equal(registro.estado, 201);
    const { usuario, token } = registro.datos;
    const jugador = await prepararPartida(pool, usuario.id, 'Regresion Custodio', 'oscura', sellos.slice(0, 3));
    const [primera] = jugador.equipo;
    const guardian = await pedir('/encuentros/guardian', { criaturasIds: [primera] }, token);
    assert.equal(guardian.estado, 201);
    assert.deepEqual([guardian.datos.rival.criaturaId, guardian.datos.rival.nivel, guardian.datos.esFinal], [20, 14, false]);
    assert.deepEqual(guardian.datos.criaturasParticipantes, [primera]);

    const registroSalvaje = await pedir('/acceso/registro', {
      correo: `salvaje-${randomUUID()}@daemon504.test`, contrasena: 'Solo-fixture-aislado-2026',
    });
    assert.equal(registroSalvaje.estado, 201);
    const personaje = await prepararPartida(pool, registroSalvaje.datos.usuario.id, 'Prueba Salvaje', 'valle');
    const { iniciarEncuentro } = await import('../src/services/exploracion.js');
    const { obtenerCatalogo } = await import('../src/models/catalogo.js');
    const encuentro = await iniciarEncuentro(pool, await obtenerCatalogo(pool), personaje.id, 8, 2);
    const actual = await pedir('/encuentros/actual', undefined, registroSalvaje.datos.token);
    assert.equal(actual.datos.esGuardian, false);
    assert.equal(actual.datos.esFinal, false);
    assert.equal(actual.datos.criaturasParticipantes, null);
    const captura = await pedir(`/encuentros/${encuentro.id}/capturar`, { turno: encuentro.turno, objetoId: 1 }, registroSalvaje.datos.token);
    assert.equal(captura.estado, 200);
    assert.equal(captura.datos.eventos[0].tipo, 'captura');
    const { rows: [stock] } = await pool.query('SELECT cantidad FROM inventario WHERE personaje_id = $1', [personaje.id]);
    assert.equal(stock.cantidad, 2);
  });
});
