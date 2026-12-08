import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';

const habilitada = process.env.JWT_PRUEBAS_AISLADAS === '1';

test('JWT, propiedad y persistencia por HTTP', { skip: !habilitada }, async (t) => {
  const db = new URL(process.env.DATABASE_URL);
  assert.equal(db.hostname, '127.0.0.1');
  assert.equal(db.port, '55463');
  assert.equal(db.username, 'daemon_test');
  assert.equal(db.pathname, '/custodio_nuevo');
  assert.equal(process.env.DB_SSL, 'false');

  const { default: app } = await import('../src/app.js');
  const { config } = await import('../src/config/config.js');
  const { pool } = await import('../src/db/pool.js');
  const { sequelize } = await import('../src/db/sequelize.js');
  const servidor = process.env.JWT_KONG_URL
    ? app.listen(config.puerto, '0.0.0.0')
    : app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => servidor.close((err) => err ? reject(err) : resolve()));
    await Promise.all([pool.end(), sequelize.close()]);
  });
  const base = `http://127.0.0.1:${servidor.address().port}/api`;
  async function pedir(ruta, { token, cuerpo, metodo, url = base, headers = {} } = {}) {
    const respuesta = await fetch(url + ruta, {
      method: metodo || (cuerpo === undefined ? 'GET' : 'POST'),
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: JSON.stringify(cuerpo),
    });
    const texto = await respuesta.text();
    return { estado: respuesta.status, datos: texto ? JSON.parse(texto) : null, headers: respuesta.headers };
  }

  const registro = { correo: `jwt-${randomUUID()}@daemon504.test`, contrasena: randomBytes(20).toString('hex') };
  const alta = await pedir('/acceso/registro', { cuerpo: registro });
  assert.equal(alta.estado, 201);
  const { usuario, token } = alta.datos;
  const datos = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  assert.equal(datos.sub, usuario.id);
  assert.match(datos.jti, /^[a-f0-9]{64}$/);
  assert.deepEqual(Object.keys(datos).sort(), ['exp', 'iat', 'jti', 'sub']);
  const { rows: [sesion] } = await pool.query('SELECT usuario_id, expira_en FROM sesiones WHERE token = $1', [datos.jti]);
  assert.equal(sesion.usuario_id, usuario.id);
  assert.equal(Math.floor(sesion.expira_en.getTime() / 1000), datos.exp);
  assert.equal((await pedir('/acceso/sesion', { token })).estado, 200);
  assert.equal((await pedir('/acceso/sesion')).estado, 401);

  const [cabecera, carga, firma] = token.split('.');
  const alterado = `${cabecera}.${carga}.${firma[0] === 'A' ? 'B' : 'A'}${firma.slice(1)}`;
  const rechazos = {
    'firma manipulada': alterado,
    'JWT expirado': jwt.sign({ ...datos, exp: datos.iat - 1 }, config.jwtSecret),
    'clave diferente': jwt.sign(datos, randomBytes(32)),
    'algoritmo excluido': jwt.sign(datos, config.jwtSecret, { algorithm: 'HS384' }),
    'sub no coincide con la sesión': jwt.sign({ ...datos, sub: randomUUID() }, config.jwtSecret),
    'token opaco anterior': datos.jti,
  };
  for (const [nombre, invalido] of Object.entries(rechazos)) {
    await t.test(nombre, async () => {
      assert.equal((await pedir('/acceso/sesion', { token: invalido })).estado, 401);
    });
  }

  const personaje = { nombre: 'Guardiana JWT', criaturaInicialId: 1 };
  assert.equal((await pedir('/personaje', { token, cuerpo: personaje })).estado, 201);
  const equipo = await pedir('/equipo', { token });
  assert.equal(equipo.estado, 200);
  const ajena = equipo.datos.activo[0].id;
  const otra = await pedir('/acceso/registro', { cuerpo: { ...registro, correo: `otra-${registro.correo}` } });
  assert.equal(otra.estado, 201);
  const alterno = otra.datos.token;
  assert.equal((await pedir('/personaje', { token: alterno, cuerpo: { ...personaje, nombre: 'Otro guardián' } })).estado, 201);
  assert.equal((await pedir(`/equipo/${ajena}/apodo`, { token: alterno, metodo: 'PATCH', cuerpo: { apodo: 'Ajena' } })).estado, 404);
  const movido = await pedir('/mundo/mover', { token, cuerpo: { destino: 'pradera' } });
  assert.equal(movido.estado, 200);
  const antes = await pedir('/personaje', { token });
  assert.equal(antes.estado, 200);

  assert.equal((await pedir('/acceso/cerrar-sesion', { token, metodo: 'POST' })).estado, 204);
  assert.equal((await pedir('/personaje', { token })).estado, 401);
  assert.equal((await pool.query('SELECT 1 FROM sesiones WHERE token = $1', [datos.jti])).rowCount, 0);
  const login = await pedir('/acceso/iniciar-sesion', { cuerpo: registro });
  assert.equal(login.estado, 200);
  assert.equal(login.datos.usuario.id, usuario.id);
  const despues = await pedir('/personaje', { token: login.datos.token });
  assert.equal(despues.estado, 200);
  assert.deepEqual(despues.datos, antes.datos);

  await t.test('Kong conserva Authorization y aplica la clave de consumidor y CORS', {
    skip: !process.env.JWT_KONG_URL,
  }, async () => {
    const url = process.env.JWT_KONG_URL;
    assert.equal(new URL(url).hostname, '127.0.0.1');
    const headers = { apikey: process.env.JWT_KONG_API_KEY };
    assert.ok(headers.apikey);
    assert.equal((await pedir('/salud', { url })).estado, 401);
    const salud = await pedir('/salud', { url, headers });
    assert.equal(salud.estado, 200);
    assert.ok(salud.headers.has('x-ratelimit-limit-minute'));
    assert.equal((await pedir('/acceso/sesion', { url, headers })).estado, 401);
    assert.equal((await pedir('/acceso/sesion', { url, headers, token: login.datos.token })).estado, 200);
    const preflight = await pedir('/acceso/sesion', { url, metodo: 'OPTIONS', headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization,apikey',
    } });
    assert.equal(preflight.estado, 200);
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.match(preflight.headers.get('access-control-allow-headers'), /authorization/i);
  });
});
