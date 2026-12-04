// Comprueba que el campo `eventos` de las respuestas de combate coincide con los resultados reales del servidor
// (mensajes, vida del encuentro, final) y que `mensajes`, `final` y `encuentro` se conservan.
// Uso (API encendida y base preparada):  node pruebas/eventos-combate.mjs [--api=http://localhost:3000/api]
// No escribe archivos ni usa dependencias. Termina con código 2 si algo no coincide.
const API = (process.argv.find((a) => a.startsWith('--api=')) ?? '--api=http://localhost:3000/api').slice(6);
let token;
const fallos = [];
const cubiertos = new Set();
let comprobaciones = 0;

async function llamar(metodo, ruta, cuerpo) {
  const r = await fetch(API + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const t = await r.text();
  return { estado: r.status, datos: t ? JSON.parse(t) : null };
}
function verificar(cond, texto) {
  comprobaciones += 1;
  if (!cond) fallos.push(texto);
}

function validar(accion, antes, r, tipos, despues) {
  const { mensajes, eventos, final } = r.datos;
  verificar(Array.isArray(mensajes) && 'final' in r.datos && 'encuentro' in r.datos, `${accion}: faltan mensajes/final/encuentro`);
  verificar(Array.isArray(eventos), `${accion}: falta eventos[]`);
  if (!Array.isArray(eventos)) return;
  eventos.forEach((e) => cubiertos.add(e.tipo + (e.origen ? `:${e.origen}` : '') + (e.exito !== undefined ? `:${e.exito}` : '')));
  const hay = (txt) => mensajes.includes(txt);
  let vidaActiva = antes.activa.vida;
  let vidaRival = antes.rival.vida;
  let ultimaActivaVista = antes.activa;
  for (const e of eventos.filter((x) => x.tipo === 'curacion')) {
    verificar(hay(`${e.nombre} recuperó ${e.cantidad} puntos de vida.`), `${accion}: curación sin mensaje igual`);
    verificar(e.vidaRestante === Math.min(e.vidaMax, antes.activa.vida + e.cantidad), `${accion}: curación no cuadra`);
    vidaActiva = e.vidaRestante;
  }
  const ataques = eventos.filter((e) => e.tipo === 'ataque');
  verificar(ataques.length === mensajes.filter((m) => m.includes(' causó ')).length, `${accion}: nº de ataques ≠ mensajes «causó»`);
  for (const e of ataques) {
    verificar(hay(`${e.atacante} causó ${e.dano} de daño a ${e.objetivo}.`), `${accion}: ataque sin mensaje igual (${e.atacante}→${e.objetivo} ${e.dano})`);
    const [tipoAtq, tipoObj] = e.origen === 'jugador' ? [antes.activa.tipo, antes.rival.tipo] : [antes.rival.tipo, ultimaActivaVista.tipo];
    const esperada = (tipos.fuerteContra[tipoAtq] || []).includes(tipoObj) ? 1.5 : 1;
    verificar(e.efectividad === esperada, `${accion}: efectividad ${e.efectividad} ≠ tabla de tipos ${esperada}`);
    if (e.origen === 'jugador') {
      verificar(e.vidaRestante === Math.max(0, vidaRival - e.dano), `${accion}: vida rival tras ataque no cuadra`);
      vidaRival = e.vidaRestante;
    } else {
      verificar(e.vidaRestante === Math.max(0, vidaActiva - e.dano), `${accion}: vida propia tras ataque rival no cuadra`);
      vidaActiva = e.vidaRestante;
    }
  }
  const cuenta = (t) => eventos.filter((e) => e.tipo === t).length;
  verificar(cuenta('criatura_derrotada') === mensajes.filter((m) => m.endsWith('fue derrotado.')).length + (eventos.some((e) => e.tipo === 'criatura_derrotada' && e.lado === 'jugador') ? eventos.filter((e) => e.tipo === 'criatura_derrotada' && e.lado === 'jugador').length : 0), `${accion}: criaturas derrotadas ≠ mensajes`);
  verificar(cuenta('entrada') === mensajes.filter((m) => m.endsWith('entra al combate.')).length, `${accion}: entradas ≠ mensajes`);
  verificar(cuenta('nivel') === mensajes.filter((m) => m.includes('subió al nivel')).length, `${accion}: niveles ≠ mensajes`);
  for (const e of eventos.filter((x) => x.tipo === 'experiencia')) verificar(hay(`Ganaste ${e.cantidad} puntos de experiencia.`), `${accion}: experiencia sin mensaje`);
  for (const e of eventos.filter((x) => x.tipo === 'bytes')) verificar(hay(`Ganaste ${e.cantidad} bytes.`), `${accion}: bytes sin mensaje`);
  for (const e of eventos.filter((x) => x.tipo === 'huida')) verificar(hay(e.exito ? 'Lograste huir del combate.' : 'No lograste huir del combate.'), `${accion}: huida sin mensaje igual`);
  for (const e of eventos.filter((x) => x.tipo === 'captura')) {
    verificar(hay(`Lanzaste ${e.esfera}.`), `${accion}: captura sin «Lanzaste»`);
    verificar(hay(e.exito ? `¡Capturaste a ${e.criatura}!` : `${e.criatura} escapó de ${e.esfera}.`), `${accion}: captura distinta del mensaje`);
    verificar(e.exito === (final === 'captura'), `${accion}: captura.exito ≠ final`);
  }
  verificar((final === 'huida') === eventos.some((e) => e.tipo === 'huida' && e.exito), `${accion}: final huida ≠ evento`);
  verificar((final === 'derrota') === (cuenta('derrota_equipo') === 1), `${accion}: final derrota ≠ evento derrota_equipo`);
  verificar((final === 'victoria') === eventos.some((e) => e.tipo === 'criatura_derrotada' && e.lado === 'rival'), `${accion}: final victoria ≠ rival derrotado`);
  if (!final && despues) {
    const enc = despues;
    verificar(enc.rival.vida === vidaRival, `${accion}: vida del rival en encuentro (${enc.rival.vida}) ≠ eventos (${vidaRival})`);
    if (!eventos.some((e) => e.tipo === 'entrada')) verificar(enc.activa.vida === vidaActiva, `${accion}: vida propia en encuentro (${enc.activa.vida}) ≠ eventos (${vidaActiva})`);
  }
}

if (!process.env.DEMO_PASSWORD) throw new Error('Define DEMO_PASSWORD para la cuenta local.');
const login = await llamar('POST', '/acceso/iniciar-sesion', { correo: 'demo@daemon504.hn', contrasena: process.env.DEMO_PASSWORD });
token = login.datos.token;
const tipos = (await llamar('GET', '/catalogo')).datos.tipos;

let combates = 0;
for (let i = 0; i < 60 && combates < 25; i += 1) {
  let enc = (await llamar('GET', '/encuentros/actual')).datos;
  if (!enc) {
    await llamar('POST', '/exploracion');
    enc = (await llamar('GET', '/encuentros/actual')).datos;
  }
  enc = enc?.encuentro ?? enc;
  if (!enc?.id) continue;
  combates += 1;
  for (let paso = 0; paso < 60 && enc; paso += 1) {
    const sorteo = Math.random();
    const esfera = enc.esferas.find((x) => x.cantidad > 0);
    let ruta = 'atacar';
    let cuerpo = { turno: enc.turno };
    if (!enc.esGuardian && sorteo > 0.85) ruta = 'huir';
    else if (!enc.esGuardian && esfera && sorteo > 0.65) { ruta = 'capturar'; cuerpo = { turno: enc.turno, objetoId: esfera.id }; }
    else if (enc.curaballs > 0 && enc.activa.vida < enc.activa.vidaMax && sorteo > 0.5) ruta = 'curar';
    const r = await llamar('POST', `/encuentros/${enc.id}/${ruta}`, cuerpo);
    verificar(r.estado === 200, `${ruta}: estado ${r.estado}`);
    if (r.estado !== 200) break;
    const despues = r.datos.final ? null : (await llamar('GET', '/encuentros/actual')).datos;
    validar(ruta, enc, r, tipos, despues);
    enc = despues;
  }
}

console.info(`Combates: ${combates} · comprobaciones: ${comprobaciones}`);
console.info(`Eventos vistos: ${[...cubiertos].sort().join(', ')}`);
const obligatorios = ['ataque:jugador', 'ataque:rival', 'huida:true', 'huida:false', 'captura:true', 'captura:false', 'curacion', 'experiencia', 'bytes', 'criatura_derrotada'];
const faltan = obligatorios.filter((o) => ![...cubiertos].some((c) => c.startsWith(o)));
if (faltan.length) console.info(`Sin cubrir en esta corrida (azar): ${faltan.join(', ')}`);
if (fallos.length) {
  console.error(`✘ ${fallos.length} fallos:\n${[...new Set(fallos)].slice(0, 15).join('\n')}`);
  process.exit(2);
}
console.info('✔ Los eventos coinciden con los resultados reales.');
