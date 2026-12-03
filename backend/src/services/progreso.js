/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A4-12 · Rama: feature/a4-progreso · Fecha límite: miércoles 25 de noviembre
 * Commit: "feat(progreso): servicio del progreso entre zonas"
 * ═══════════════════════════════════════════════════════════════════ */
// Progreso entre zonas: sellos, estado de cada zona y siguiente objetivo.
// Usa solo reglas que ya existen: zona.requiere y el sello de cada guardián.
import { pool } from '../db/pool.js';
import { obtenerCatalogo, buscarZona, buscarCriatura, guardianes } from '../models/catalogo.js';
import * as personajes from '../models/personajes.js';
import * as especies from '../models/especies.js';
import { buscarPorPersonaje as buscarEncuentro } from '../models/encuentros.js';
import { estaBloqueada } from './mundo.js';
import { DESAFIO_FINAL } from './desafio-final.js';

// Guardián que entrega un sello y la zona donde está.
function datosGuardian(catalogo, guardianId) {
  const zona = catalogo.zonas.find((z) => z.guardian && z.guardian.id === guardianId);
  return { guardian: zona.guardian, zona };
}

function vistaGuardian(catalogo, { guardian, zona }) {
  return {
    id: guardian.id,
    nombre: buscarCriatura(catalogo, guardian.criaturaId).nombre,
    nivel: guardian.nivel,
    zonaId: zona.id,
    zonaNombre: zona.nombre,
  };
}

function vistaZona(catalogo, zona, personaje, sellos) {
  let estado = 'desbloqueada';
  if (zona.id === personaje.zonaActual) estado = 'actual';
  else if (estaBloqueada(zona, sellos)) estado = 'bloqueada';

  const vista = {
    id: zona.id,
    nombre: zona.nombre,
    tipo: zona.tipo,
    estado,
    bloqueada: estado === 'bloqueada',
    requisito: null,
    guardian: null,
  };
  if (vista.bloqueada) {
    const datos = datosGuardian(catalogo, zona.requiere);
    vista.requisito = datos.guardian.sello;
    vista.guardian = vistaGuardian(catalogo, datos);
  }
  return vista;
}

// La primera zona bloqueada (por orden) define el siguiente objetivo.
export function calcularSiguiente(catalogo, personaje, sellos, combatePendiente, aventuraCompletada = false) {
  if (aventuraCompletada) return null;
  const zona = catalogo.zonas.find((z) => estaBloqueada(z, sellos));
  if (!zona) {
    const cueva = buscarZona(catalogo, DESAFIO_FINAL.zonaId);
    const criaturaFinal = buscarCriatura(catalogo, DESAFIO_FINAL.criaturaId);
    if (!cueva || !criaturaFinal) throw new Error('No se pudo preparar el desafío final.');

    const nombreFinal = criaturaFinal.nombre;
    const enLaCueva = personaje.zonaActual === cueva.id;
    let accion = `Ve a ${cueva.nombre} y enfrenta el desafío final contra ${nombreFinal}.`;
    if (enLaCueva) accion = `Desafía a ${nombreFinal} para completar la aventura.`;
    if (combatePendiente) accion = 'Termina tu combate.';

    return {
      tipo: 'final',
      zona: { id: cueva.id, nombre: cueva.nombre },
      selloFaltante: 'Derrotar al guardián final',
      guardian: {
        id: 'final',
        criaturaId: criaturaFinal.id,
        tipo: criaturaFinal.tipo,
        nivel: DESAFIO_FINAL.nivel,
        zonaId: cueva.id,
        zonaNombre: cueva.nombre,
        nombre: nombreFinal,
      },
      estasEnLaZonaDelGuardian: enLaCueva,
      accion,
    };
  }

  const { guardian, zona: zonaGuardian } = datosGuardian(catalogo, zona.requiere);
  const estasEnLaZonaDelGuardian = personaje.zonaActual === zonaGuardian.id;
  const meta = `al guardián de nivel ${guardian.nivel} para conseguir el ${guardian.sello}.`;

  let accion = `Ve a ${zonaGuardian.nombre} y desafía ${meta}`;
  if (estasEnLaZonaDelGuardian) accion = `Desafía ${meta}`;
  if (combatePendiente) accion = 'Termina tu combate.';

  return {
    zona: { id: zona.id, nombre: zona.nombre },
    selloFaltante: guardian.sello,
    guardian: {
      id: guardian.id,
      nivel: guardian.nivel,
      zonaId: zonaGuardian.id,
      zonaNombre: zonaGuardian.nombre,
    },
    estasEnLaZonaDelGuardian,
    accion,
  };
}

// GET /api/progreso
export async function obtenerProgreso(personajeId) {
  const catalogo = await obtenerCatalogo();
  const personaje = await personajes.buscarPorId(pool, personajeId);
  const sellos = await personajes.listarSellos(pool, personajeId);
  const combatePendiente = (await buscarEncuentro(pool, personajeId)) !== null;
  const aventuraCompletada = Boolean(personaje.aventuraCompletadaEn);
  const zonaActual = buscarZona(catalogo, personaje.zonaActual);

  return {
    sellos: { obtenidos: sellos.length, total: catalogo.zonas.filter((z) => z.guardian).length },
    zonaActual: { id: zonaActual.id, nombre: zonaActual.nombre },
    zonas: catalogo.zonas.map((z) => vistaZona(catalogo, z, personaje, sellos)),
    siguiente: calcularSiguiente(catalogo, personaje, sellos, combatePendiente, aventuraCompletada),
    aventuraCompletada,
    combatePendiente,
  };
}

// GET /api/progreso/especies
// De una especie que el jugador aún no ha visto no se revela el nombre ni el tipo.
export async function listarEspecies(personajeId) {
  const catalogo = await obtenerCatalogo();
  const registro = await especies.listar(pool, personajeId);
  const lista = catalogo.criaturas.map((c) => {
    if (!(c.id in registro)) return { id: c.id, estado: 'desconocida', nombre: '???', tipo: null };
    return { id: c.id, estado: registro[c.id] ? 'capturada' : 'vista', nombre: c.nombre, tipo: c.tipo };
  });
  return {
    especies: lista,
    vistas: lista.filter((e) => e.estado !== 'desconocida').length,
    capturadas: lista.filter((e) => e.estado === 'capturada').length,
    total: lista.length,
  };
}

// GET /api/progreso/objetivos
export async function listarObjetivos(personajeId) {
  const catalogo = await obtenerCatalogo();
  const personaje = await personajes.buscarPorId(pool, personajeId);
  const sellos = (await personajes.listarSellos(pool, personajeId)).length;
  const { vistas, capturadas } = await listarEspecies(personajeId);
  const totalSellos = guardianes(catalogo).length;
  const aventuraCompletada = Boolean(personaje.aventuraCompletadaEn);

  const objetivo = (id, texto, progreso, meta) => ({ id, texto, progreso: Math.min(progreso, meta), meta, cumplido: progreso >= meta });
  return [
    objetivo('combates', 'Gana 3 combates', personaje.victorias, 3),
    objetivo('capturas', 'Captura 5 especies distintas', capturadas, 5),
    objetivo('especies', 'Encuentra 10 especies distintas', vistas, 10),
    objetivo('sello', 'Consigue tu primer sello', sellos, 1),
    objetivo('umbral', 'Consigue todos los sellos', sellos, totalSellos),
    objetivo('final', 'Completa la Cueva de Terror', Number(aventuraCompletada), 1),
  ];
}
