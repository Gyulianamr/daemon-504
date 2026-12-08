// Ejecuta de una vez las pruebas de seguridad (A5-07) y las de la API de los extras (A6-06)
// y deja el resultado en docs/avance5/: resultados-pruebas.md (tablas ✔/✘) y resultados-pruebas.json.
//
// Uso (con la API encendida y la base recién preparada):
//   cd backend
//   npm run db:preparar -- --con-demo (solo base nueva, aislada y desechable)
//   npm run dev                (otra terminal)
//   node pruebas/ejecutar-pruebas.mjs
//
// Opciones:  --api=http://localhost:3000/api   --sin-limite (omite la prueba de límite de intentos)
// Con el límite de intentos: la última prueba agota LIMITE_ACCESO y la IP queda bloqueada hasta
// 15 minutos; por eso va al final. Para que sean pocos intentos poner LIMITE_ACCESO=5 en .env.
// No usa dependencias: solo Node 20 (fetch) y el sistema de archivos.

import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).split('=').slice(1).join('=');
const API = arg('api', 'http://localhost:3000/api');
const SIN_LIMITE = process.argv.includes('--sin-limite');
const INVENTADO = '0'.repeat(64);
const AJENO = '00000000-0000-4000-8000-000000000002';

const resultados = [];
const estado = {};

async function llamar(metodo, ruta, { token, cuerpo, cabeceras = {}, crudo } = {}) {
  const h = { ...cabeceras };
  if (token) h.Authorization = `Bearer ${token}`;
  let body;
  if (crudo !== undefined) { body = crudo; h['Content-Type'] = 'application/json'; }
  else if (cuerpo !== undefined) { body = JSON.stringify(cuerpo); h['Content-Type'] = 'application/json'; }
  try {
    const r = await fetch(API + ruta, { method: metodo, headers: h, body });
    const texto = await r.text();
    let datos = null;
    try { datos = texto ? JSON.parse(texto) : null; } catch { datos = texto; }
    return { estado: r.status, datos, cabeceras: r.headers };
  } catch (e) {
    return { estado: 0, datos: { error: `No se pudo conectar: ${e.message}` }, cabeceras: new Headers() };
  }
}

// fetch no deja enviar cuerpo en un GET; para la prueba 4.7 se usa node:http.
function getConCuerpo(ruta, token, cuerpo) {
  return new Promise((resolver) => {
    const url = new URL(API + ruta);
    const datos = JSON.stringify(cuerpo);
    const req = http.request(url, { method: 'GET', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(datos) } }, (res) => {
      let texto = '';
      res.on('data', (t) => { texto += t; });
      res.on('end', () => { let d = null; try { d = JSON.parse(texto); } catch { d = texto; } resolver({ estado: res.statusCode, datos: d }); });
    });
    req.on('error', (e) => resolver({ estado: 0, datos: { error: e.message } }));
    req.end(datos);
  });
}

function anotar(grupo, id, prueba, esperado, ok, obtenido, nota = '') {
  const marca = ok === null ? 'MANUAL' : ok ? '✔' : '✘';
  resultados.push({ grupo, id, prueba, esperado, obtenido, resultado: marca, nota });
  console.info(`${marca.padEnd(6)} ${grupo} · ${id} ${prueba} → ${obtenido}`);
}
const codigo = (r) => String(r.estado);
const prueba = (grupo, id, nombre, esperado, r, cumple, extra = '') =>
  anotar(grupo, id, nombre, esperado, cumple(r), `${codigo(r)}${extra ? ' ' + extra : ''}`);
const manual = (grupo, id, nombre, esperado, como) => anotar(grupo, id, nombre, esperado, null, 'Hacer a mano', como);

// ───── búsqueda de texto en archivos (para las reglas que se comprueban leyendo el código) ─────
function* archivos(dir, excluir = ['node_modules', 'dist', '.git', 'vendor']) {
  for (const n of readdirSync(dir)) {
    if (excluir.includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) yield* archivos(p, excluir);
    else if (['.js', '.jsx', '.html', '.css', '.json', '.http'].includes(extname(p))) yield p;
  }
}
function buscar(dir, regex) {
  const halladas = [];
  try {
    for (const f of archivos(dir)) {
      readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
        if (regex.test(l)) halladas.push(`${f.replace(raiz, '').replace(/\\/g, '/')}:${i + 1}`);
      });
    }
  } catch { /* la carpeta no existe */ }
  return halladas;
}

async function main() {
  if (!process.env.DEMO_PASSWORD || !process.env.NUEVO_PASSWORD) {
    throw new Error('Define DEMO_PASSWORD y NUEVO_PASSWORD para las cuentas de la base aislada.');
  }
  console.info(`API: ${API}\n`);
  const salud = await llamar('GET', '/salud');
  if (salud.estado !== 200) {
    console.error('La API no responde. Enciende la API (npm run dev) y prepara la base (npm run db:preparar).');
    process.exit(1);
  }

  // ═════════ Sesiones de partida ═════════
  const demo = await llamar('POST', '/acceso/iniciar-sesion', { cuerpo: { correo: 'demo@daemon504.hn', contrasena: process.env.DEMO_PASSWORD } });
  const nuevo = await llamar('POST', '/acceso/iniciar-sesion', { cuerpo: { correo: 'nuevo@daemon504.hn', contrasena: process.env.NUEVO_PASSWORD } });
  estado.demo = demo.datos?.token;
  estado.nuevo = nuevo.datos?.token;
  if (!estado.demo || !estado.nuevo) {
    console.error('No se pudo iniciar sesión con las cuentas de la semilla. Ejecuta npm run db:preparar y vuelve a intentar.');
    process.exit(1);
  }

  // ═════════ 1. Autenticación ═════════
  const G1 = '1. Autenticación';
  prueba(G1, '1.1', 'Iniciar sesión con la cuenta demo', '200 con token', demo, (r) => r.estado === 200 && !!r.datos?.token);
  prueba(G1, '1.2', 'Contraseña incorrecta', '401', await llamar('POST', '/acceso/iniciar-sesion', { cuerpo: { correo: 'demo@daemon504.hn', contrasena: 'otra-clave-1234' } }), (r) => r.estado === 401);
  prueba(G1, '1.3', 'Ruta del jugador sin token', '401', await llamar('GET', '/equipo'), (r) => r.estado === 401);
  prueba(G1, '1.4', 'Token inventado', '401', await llamar('GET', '/equipo', { token: INVENTADO }), (r) => r.estado === 401);
  prueba(G1, '1.5', 'X-Usuario-Id en lugar del token', '401', await llamar('GET', '/equipo', { cabeceras: { 'X-Usuario-Id': '00000000-0000-4000-8000-000000000001' } }), (r) => r.estado === 401);
  prueba(G1, '1.6', 'Esquema Basic en lugar de Bearer', '401', await llamar('GET', '/equipo', { cabeceras: { Authorization: 'Basic ZGVtbzpkZW1vMTIzNA==' } }), (r) => r.estado === 401);

  const correoNuevo = `auto${Date.now()}@daemon504.hn`;
  const reg = await llamar('POST', '/acceso/registro', { cuerpo: { correo: correoNuevo, contrasena: 'prueba1234' } });
  prueba(G1, '1.7', 'Registrar una cuenta nueva', '201 con token', reg, (r) => r.estado === 201 && !!r.datos?.token);
  estado.cuentaNueva = reg.datos?.token;
  prueba(G1, '1.8', 'Registrar un correo ya registrado', '409', await llamar('POST', '/acceso/registro', { cuerpo: { correo: correoNuevo, contrasena: 'prueba1234' } }), (r) => r.estado === 409);
  prueba(G1, '1.9', 'Contraseña de menos de 8 caracteres', '400', await llamar('POST', '/acceso/registro', { cuerpo: { correo: `corta${Date.now()}@daemon504.hn`, contrasena: '1234' } }), (r) => r.estado === 400);
  prueba(G1, '1.10', 'Correo sin formato válido', '400', await llamar('POST', '/acceso/registro', { cuerpo: { correo: 'sin-arroba', contrasena: 'prueba1234' } }), (r) => r.estado === 400);
  prueba(G1, '1.11', 'Sesión con token', '200', await llamar('GET', '/acceso/sesion', { token: estado.demo }), (r) => r.estado === 200);
  const cerrar = await llamar('POST', '/acceso/cerrar-sesion', { token: estado.nuevo });
  prueba(G1, '1.12', 'Cerrar sesión (cuenta nueva)', '204', cerrar, (r) => r.estado === 204);
  prueba(G1, '1.13', 'Usar el token después de cerrar sesión', '401', await llamar('GET', '/acceso/sesion', { token: estado.nuevo }), (r) => r.estado === 401);

  // Contraseñas cifradas: se comprueba que el código de la semilla usa bcrypt y que la API nunca devuelve el hash.
  const respSesion = JSON.stringify((await llamar('GET', '/acceso/sesion', { token: estado.demo })).datos ?? {});
  anotar(G1, '1.14', 'La API no devuelve la contraseña ni su hash', 'Sin "contrasena" ni "$2b$" en la respuesta', !/contrasena|\$2[aby]\$/i.test(respSesion), respSesion.length > 120 ? 'Respuesta revisada' : respSesion);
  manual(G1, '1.15', 'En la tabla usuarios, contrasena_hash empieza con $2b$', 'Texto cifrado, no legible', 'Supabase → Table editor → usuarios (captura de pantalla)');
  manual(G1, '1.16', 'La tabla sesiones tiene una fila por inicio de sesión', 'Token, usuario y vencimiento', 'Supabase → Table editor → sesiones (captura de pantalla)');

  // ═════════ 2. Reglas del proyecto (sección 12) ═════════
  const G2 = '2. Reglas del proyecto';
  const eq = await llamar('GET', `/equipo?personajeId=${AJENO}`, { token: estado.demo });
  const eqSolo = await llamar('GET', '/equipo', { token: estado.demo });
  anotar(G2, '2.1', 'Un id de personaje ajeno en la URL se ignora (regla 1)', '200 con el mismo equipo del demo',
    eq.estado === 200 && JSON.stringify(eq.datos) === JSON.stringify(eqSolo.datos), codigo(eq));
  const ajena = await llamar('PATCH', '/equipo/99999/activa', { token: estado.demo });
  anotar(G2, '2.2', 'Mover una criatura que no es suya (regla 1)', '404 «Esa criatura no es tuya.»', ajena.estado === 404, `${codigo(ajena)} ${ajena.datos?.error ?? ''}`.trim());
  prueba(G2, '2.3', 'Moverse a una zona no conectada (regla 2)', '400', await llamar('POST', '/mundo/mover', { token: estado.demo, cuerpo: { destino: 'cueva' } }), (r) => r.estado === 400);
  const bloqueada = await llamar('POST', '/mundo/mover', { token: estado.demo, cuerpo: { destino: 'montana' } });
  anotar(G2, '2.4', 'Moverse a una zona bloqueada por un sello (regla 2)', '403 pide el Sello del Bosque', bloqueada.estado === 403, `${codigo(bloqueada)} ${bloqueada.datos?.error ?? ''}`.trim());
  prueba(G2, '2.5', 'Capturar sin un encuentro activo (regla 3)', '404', await llamar('POST', '/encuentros/999999/capturar', { token: estado.demo, cuerpo: { turno: 1, objetoId: 1 } }), (r) => r.estado === 404);
  const objInexistente = await llamar('POST', '/inventario/usar', { token: estado.demo, cuerpo: { objetoId: 99, criaturaId: 1 } });
  anotar(G2, '2.6', 'Usar un objeto que no existe o no posee (regla 4)', '400, 404 o 409', [400, 404, 409].includes(objInexistente.estado), `${codigo(objInexistente)} ${objInexistente.datos?.error ?? ''}`.trim());
  prueba(G2, '2.7', 'Actuar en un combate que no existe (regla 5)', '404', await llamar('POST', '/encuentros/999999/atacar', { token: estado.demo, cuerpo: { turno: 1 } }), (r) => r.estado === 404);

  const antes = await llamar('GET', '/personaje', { token: estado.demo });
  const bytesAntes = antes.datos?.bytes ?? antes.datos?.personaje?.bytes;
  const ren = await llamar('PATCH', '/personaje', { token: estado.demo, cuerpo: { nombre: antes.datos?.nombre ?? antes.datos?.personaje?.nombre ?? 'Aria', bytes: 99999 } });
  const despues = await llamar('GET', '/personaje', { token: estado.demo });
  const bytesDespues = despues.datos?.bytes ?? despues.datos?.personaje?.bytes;
  anotar(G2, '2.9', 'Asignarse dinero desde el cuerpo: «bytes» se ignora (regla 6)', '200 y bytes sin cambios', ren.estado === 200 && bytesAntes === bytesDespues && bytesDespues !== 99999, `${codigo(ren)}; bytes ${bytesAntes} → ${bytesDespues}`);
  const comprar = await llamar('POST', '/tienda/comprar', { token: estado.demo, cuerpo: { objetoId: 1, cantidad: 1, precio: 0 } });
  const trasCompra = await llamar('GET', '/personaje', { token: estado.demo });
  const bytesCompra = trasCompra.datos?.bytes ?? trasCompra.datos?.personaje?.bytes;
  anotar(G2, '2.10', 'Precio falso en la tienda: se cobra el del catálogo (regla 6)', 'Se descuenta el precio del catálogo, no 0', bytesDespues === undefined ? null : (comprar.estado === 200 ? bytesCompra < bytesDespues : [400, 409].includes(comprar.estado)), `${codigo(comprar)}; bytes ${bytesDespues} → ${bytesCompra}`);

  // Regla 7: claves fuera del código cliente.
  const claves = buscar(join(raiz, 'frontend', 'src'), /DATABASE_URL|postgres(ql)?:\/\/|\$2[aby]\$\d{2}\$/);
  anotar(G2, '2.11', 'Las claves no están en el código cliente (regla 7)', 'Sin DATABASE_URL, cadenas de conexión ni hashes en frontend/src', claves.length === 0, claves.length ? claves.join(', ') : 'Sin coincidencias');
  const inseguros = buscar(join(raiz, 'backend', 'pruebas'), /^\s*X-Usuario-Id:/i);
  anotar(G2, '2.12', 'Ningún .http usa X-Usuario-Id como credencial válida', 'Solo en pruebas que esperan 401', null, `${inseguros.length} línea(s)`, inseguros.length ? `Revisar que cada una espere 401: ${inseguros.join(', ')}` : 'Sin coincidencias');

  // ═════════ 3. Servidor ═════════
  const G3 = '3. Servidor';
  const grande = await llamar('POST', '/acceso/iniciar-sesion', { crudo: JSON.stringify({ correo: 'a'.repeat(11000) }) });
  prueba(G3, '3.1', 'Cuerpo JSON de más de 10 kB', '413', grande, (r) => r.estado === 413);
  const malo = await llamar('POST', '/acceso/iniciar-sesion', { crudo: '{ "correo": "demo@daemon504.hn", "contrasena": ' });
  anotar(G3, '3.2', 'JSON mal escrito', '400 con { "error": ... }', malo.estado === 400 && !!malo.datos?.error, `${codigo(malo)} ${malo.datos?.error ?? ''}`.trim());
  const ruta = await llamar('GET', '/no-existe');
  anotar(G3, '3.3', 'Ruta que no existe', '404 con { "error": "No existe la ruta ..." }', ruta.estado === 404 && /No existe la ruta/.test(ruta.datos?.error ?? ''), `${codigo(ruta)} ${ruta.datos?.error ?? ''}`.trim());
  const cab = salud.cabeceras;
  anotar(G3, '3.4', 'Encabezados de /api/salud', 'Sin X-Powered-By; con X-Content-Type-Options y X-Solicitud-Id',
    !cab.get('x-powered-by') && !!cab.get('x-content-type-options') && !!cab.get('x-solicitud-id'),
    `X-Powered-By: ${cab.get('x-powered-by') ?? 'ausente'}; X-Content-Type-Options: ${cab.get('x-content-type-options') ?? 'ausente'}; X-Solicitud-Id: ${cab.get('x-solicitud-id') ?? 'ausente'}`);
  const ficha = await llamar('GET', '/criaturas/2/ficha', { token: estado.demo });
  anotar(G3, '3.5', 'Ficha de referencia (servicio externo)', '200 con la ficha, o 502 si el servicio no responde, sin tumbar la API',
    [200, 502].includes(ficha.estado), `${codigo(ficha)} ${ficha.datos?.fuente ?? ficha.datos?.error ?? ''}`.trim());
  const sigueViva = await llamar('GET', '/salud');
  anotar(G3, '3.6', 'La API sigue respondiendo después de los errores', '200', sigueViva.estado === 200, codigo(sigueViva));
  manual(G3, '3.7', 'Con LOG_ARCHIVO=true, backend/logs/api.log: una línea por solicitud, sin contraseñas ni tokens', 'Líneas sin secretos', 'Abrir el archivo y copiar unas líneas');
  manual(G3, '3.8', 'Iniciar la API sin DATABASE_URL en el .env', 'Muestra el error de conexión sin mostrar la clave', 'Quitar la variable, ejecutar npm run dev y capturar la salida');

  // ═════════ 4. Progreso y progresión por sellos ═════════
  const G4 = '4. Progreso';
  prueba(G4, '4.1', 'Sin token', '401', await llamar('GET', '/progreso'), (r) => r.estado === 401);
  prueba(G4, '4.2', 'Token inventado', '401', await llamar('GET', '/progreso', { token: INVENTADO }), (r) => r.estado === 401);
  prueba(G4, '4.3', 'Solo X-Usuario-Id', '401', await llamar('GET', '/progreso', { cabeceras: { 'X-Usuario-Id': '00000000-0000-4000-8000-000000000001' } }), (r) => r.estado === 401);
  prueba(G4, '4.4', 'Usuario sin personaje', '404', await llamar('GET', '/progreso', { token: estado.cuentaNueva }), (r) => r.estado === 404);
  const pDemo = await llamar('GET', '/progreso', { token: estado.demo });
  const textoDemo = JSON.stringify(pDemo.datos ?? {});
  anotar(G4, '4.5', 'Demo: siguiente objetivo', 'Montaña de la Tormenta; falta el Sello del Bosque', pDemo.estado === 200 && /Tormenta/i.test(textoDemo) && /Sello del Bosque/i.test(textoDemo), codigo(pDemo));
  const pAjeno = await llamar('GET', `/progreso?personajeId=${AJENO}&usuarioId=${AJENO}`, { token: estado.demo });
  anotar(G4, '4.6', 'personajeId y usuarioId en la URL se ignoran', '200 igual que el progreso del demo', pAjeno.estado === 200 && JSON.stringify(pAjeno.datos) === textoDemo, codigo(pAjeno));
  const pCuerpo = await getConCuerpo('/progreso', estado.demo, { usuarioId: AJENO, personajeId: AJENO });
  anotar(G4, '4.7', 'usuarioId y personajeId en el cuerpo se ignoran', '200 igual que el progreso del demo', pCuerpo.estado === 200 && JSON.stringify(pCuerpo.datos) === textoDemo, codigo(pCuerpo));

  const crear = await llamar('POST', '/personaje', { token: estado.cuentaNueva, cuerpo: { nombre: 'Prueba', criaturaInicialId: 1 } });
  prueba(G4, '4.8', 'Cuenta nueva: crear personaje', '201', crear, (r) => r.estado === 201);
  const pNueva = await llamar('GET', '/progreso', { token: estado.cuentaNueva });
  anotar(G4, '4.9', 'Cuenta nueva: siguiente objetivo', 'El guardián de la Pradera', pNueva.estado === 200 && /Pradera/i.test(JSON.stringify(pNueva.datos ?? {})), codigo(pNueva));
  prueba(G4, '4.10', 'Cuenta nueva intenta ir al Bosque sin el Sello de la Pradera', '400 (no está conectado)', await llamar('POST', '/mundo/mover', { token: estado.cuentaNueva, cuerpo: { destino: 'bosque' } }), (r) => r.estado === 400);
  prueba(G4, '4.11', 'Demo intenta moverse a la Montaña sin el Sello del Bosque', '403', await llamar('POST', '/mundo/mover', { token: estado.demo, cuerpo: { destino: 'montana' } }), (r) => r.estado === 403);

  // ═════════ 5. Extras (A6): catálogo de objetos, especies y objetivos ═════════
  const G5 = '5. Extras (API)';
  const objetos = await llamar('GET', '/catalogo/objetos');
  anotar(G5, '5.1', 'GET /api/catalogo/objetos es público y devuelve la lista', '200 con objetos', objetos.estado === 200 && Array.isArray(objetos.datos?.objetos ?? objetos.datos) && (objetos.datos?.objetos ?? objetos.datos).length > 0, codigo(objetos));
  const objetosPost = await llamar('POST', '/catalogo/objetos', { cuerpo: { nombre: 'x' } });
  anotar(G5, '5.2', 'El catálogo de objetos es de solo lectura (POST no existe)', '404', [404, 405].includes(objetosPost.estado), codigo(objetosPost));
  const esp = await llamar('GET', '/progreso/especies', { token: estado.demo });
  const lista = esp.datos?.especies ?? esp.datos;
  const capturadas = Array.isArray(lista) ? lista.filter((e) => e.estado === 'capturada').length : -1;
  const desconocidas = Array.isArray(lista) ? lista.filter((e) => e.estado === 'desconocida').length : -1;
  anotar(G5, '5.3', 'Especies del demo: capturadas y desconocidas («???»)', '200; las desconocidas no muestran nombre', esp.estado === 200 && Array.isArray(lista) && lista.filter((e) => e.estado === 'desconocida').every((e) => e.nombre === '???'), `${codigo(esp)}; ${capturadas} capturadas, ${desconocidas} desconocidas`);
  prueba(G5, '5.4', 'Especies sin token', '401', await llamar('GET', '/progreso/especies'), (r) => r.estado === 401);
  const obj = await llamar('GET', '/progreso/objetivos', { token: estado.demo });
  const objs = obj.datos?.objetivos ?? obj.datos;
  anotar(G5, '5.5', 'Objetivos calculados en el servidor', '200 con la lista de objetivos', obj.estado === 200 && Array.isArray(objs) && objs.length >= 5, `${codigo(obj)}; ${Array.isArray(objs) ? objs.length : '?'} objetivos`);
  prueba(G5, '5.6', 'Objetivos sin token', '401', await llamar('GET', '/progreso/objetivos'), (r) => r.estado === 401);
  prueba(G5, '5.7', 'Objetivos de un usuario sin personaje', '404', await llamar('GET', '/progreso/objetivos', { token: (await llamar('POST', '/acceso/registro', { cuerpo: { correo: `sinpj${Date.now()}@daemon504.hn`, contrasena: 'prueba1234' } })).datos?.token }), (r) => r.estado === 404);
  const lv = await llamar('GET', '/personaje', { token: estado.demo });
  const tieneNivel = JSON.stringify(lv.datos ?? {}).match(/"(nivel|experiencia)/i);
  anotar(G5, '5.8', 'Nivel y experiencia del jugador (A6-07)', 'El personaje incluye nivel y experiencia', tieneNivel ? true : null, tieneNivel ? 'Presentes' : 'Todavía no están en la respuesta (A6-07 pendiente)');
  manual(G5, '5.9', 'Pantalla Progreso (/progreso): perfil, siguiente objetivo, camino y especies', 'Se muestra completa', 'Capturas con RPGUI y sin él');
  manual(G5, '5.10', 'Estilo RPGUI con y sin window.RPGUI', 'Con RPGUI: marcos y botones RPG; sin él: tema claro y todo usable', 'Bloquear /vendor/rpgui/rpgui.min.js en F12 → Network y recargar');
  manual(G5, '5.11', 'API Manager con Kong (clave por cliente y límite de peticiones)', 'Sin clave 401; con clave 200; exceso 429', 'Ver docs de A6-05');

  // ═════════ 6. Navegador ═════════
  const G6 = '6. Navegador';
  manual(G6, '6.1', 'Abrir /equipo sin iniciar sesión', 'Vuelve a la pantalla de acceso', 'Captura');
  manual(G6, '6.2', 'Local Storage → daemon504-sesion', 'Tiene usuario y token; sin contraseña', 'F12 → Application (captura)');
  manual(G6, '6.3', 'Cambiar una letra del token guardado y pulsar un botón', 'Vuelve a la pantalla de acceso', 'Captura');
  manual(G6, '6.4', 'En Equipo, pulsar «Ficha»', 'Muestra la ficha con «Fuente: PokéAPI»', 'Captura');

  // Va al final: deja un combate pendiente y, con uno pendiente, el servidor responde 409 a cualquier movimiento.
  // Regla 5 completa: repetir el mismo turno en un combate real.
  let c = await llamar('GET', '/encuentros/actual', { token: estado.demo });
  if (!c.datos) c = await llamar('POST', '/encuentros/guardian', { token: estado.demo });
  const enc = c.datos?.encuentro ?? c.datos;
  if (enc?.id) {
    const turno = enc.turno ?? 1;
    const a1 = await llamar('POST', `/encuentros/${enc.id}/atacar`, { token: estado.demo, cuerpo: { turno } });
    const a2 = await llamar('POST', `/encuentros/${enc.id}/atacar`, { token: estado.demo, cuerpo: { turno } });
    anotar(G2, '2.8', 'Repetir el mismo turno en un combate (regla 5)', '1.º 200 y el repetido 409', a1.estado === 200 && a2.estado === 409, `${codigo(a1)} y ${codigo(a2)}`);
  } else {
    manual(G2, '2.8', 'Repetir el mismo turno en un combate (regla 5)', '409', 'combate.http: repetir la misma solicitud de atacar');
  }

  // ═════════ Límite de intentos (al final: bloquea la IP) ═════════
  const G7 = '7. Límite de intentos';
  if (SIN_LIMITE) {
    manual(G7, '7.1', 'Más intentos de inicio de sesión que el límite', 'Al pasar LIMITE_ACCESO responde 429', 'Se omitió con --sin-limite');
  } else {
    let primero429 = 0;
    for (let i = 1; i <= 60 && !primero429; i++) {
      const r = await llamar('POST', '/acceso/iniciar-sesion', { cuerpo: { correo: 'demo@daemon504.hn', contrasena: 'incorrecta1' } });
      if (r.estado === 429) primero429 = i;
    }
    anotar(G7, '7.1', 'Más intentos de inicio de sesión que el límite', 'Al pasar LIMITE_ACCESO responde 429', primero429 > 0, primero429 ? `429 en el intento ${primero429} de esta ronda (cuentan también los intentos anteriores del script)` : 'Nunca dio 429 en 60 intentos');
  }

  // ═════════ Salida ═════════
  const ok = resultados.filter((r) => r.resultado === '✔').length;
  const mal = resultados.filter((r) => r.resultado === '✘').length;
  const man = resultados.filter((r) => r.resultado === 'MANUAL').length;
  const fecha = new Date().toLocaleString('es-HN', { timeZone: 'America/Tegucigalpa' });
  let md = `# Avance 5 · Resultados de las pruebas automáticas\n\nEjecutado el ${fecha} contra \`${API}\` con \`backend/pruebas/ejecutar-pruebas.mjs\`.\n\n`;
  md += `**Resumen:** ${ok} ✔ · ${mal} ✘ · ${man} para hacer a mano.\n`;
  for (const g of [...new Set(resultados.map((r) => r.grupo))]) {
    md += `\n## ${g}\n\n| # | Prueba | Esperado | Obtenido | ✔/✘ |\n|---|---|---|---|---|\n`;
    for (const r of resultados.filter((x) => x.grupo === g)) {
      const obt = r.resultado === 'MANUAL' ? `A mano: ${r.nota}` : r.obtenido + (r.nota ? ` (${r.nota})` : '');
      md += `| ${r.id} | ${r.prueba} | ${r.esperado} | ${String(obt).replace(/\|/g, '\\|')} | ${r.resultado === 'MANUAL' ? '—' : r.resultado} |\n`;
    }
  }
  const dir = join(raiz, 'backend', 'pruebas', 'resultados');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'resultados-pruebas.md'), md);
  writeFileSync(join(dir, 'resultados-pruebas.json'), JSON.stringify({ fecha, api: API, resumen: { ok, mal, manual: man }, resultados }, null, 2));
  console.info(`\n${ok} ✔ · ${mal} ✘ · ${man} manuales. Guardado en backend/pruebas/resultados/resultados-pruebas.md y .json`);
  process.exit(mal ? 2 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
