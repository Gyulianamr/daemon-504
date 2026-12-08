/* ══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A5-05 · Rama: feature/a5-ficha-api · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(ficha): consultar y adaptar la ficha desde la PokéAPI"
 * ═══════════════════════════════════════════════════════════════════ */

import { config } from '../config/config.js';
import { obtenerCatalogo, buscarCriatura } from '../models/catalogo.js';
import { fallar } from '../middleware/ErrorApi.js';

const MENSAJE_EXTERNO = 'No se pudo consultar el servicio externo de criaturas. Intenta de nuevo más tarde.';


const TIPOS = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
};
const ESTADISTICAS = {
  hp: 'hp',
  attack: 'ataque',
  defense: 'defensa',
  'special-attack': 'ataqueEspecial',
  'special-defense': 'defensaEspecial',
  speed: 'velocidad',
};


const fichas = new Map();
const aTexto = (slug) => slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll('-', ' ');


export function adaptar(criatura, externo) {
  return {
    criaturaId: criatura.id,
    nombre: criatura.nombre,
    fuente: 'PokéAPI',
    especieReferencia: externo.name,
    altura: externo.height / 10, 
    peso: externo.weight / 10, 
    tipos: externo.types.map((t) => TIPOS[t.type.name] ?? aTexto(t.type.name)),
    estadisticasBase: Object.fromEntries(
      externo.stats.filter((e) => ESTADISTICAS[e.stat.name]).map((e) => [ESTADISTICAS[e.stat.name], e.base_stat]),
    ),
    habilidades: externo.abilities.map((h) => aTexto(h.ability.name)),
  };
}


async function consultarExterno(referencia) {
  try {
    const url = `${config.apiExterna.url}/pokemon/${encodeURIComponent(referencia)}`;
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(config.apiExterna.tiempoMaximo) });
    if (!respuesta.ok) throw new Error(`El servicio externo respondió ${respuesta.status}`);
    return await respuesta.json();
  } catch {
    return fallar(502, MENSAJE_EXTERNO);
  }
}


export async function obtenerFicha(criaturaId) {
  const criatura = buscarCriatura(await obtenerCatalogo(), criaturaId);
  if (!criatura) fallar(404, 'No existe una criatura con ese id.');
  if (!criatura.referencia) fallar(404, 'Esta criatura no tiene especie de referencia.');

  if (!fichas.has(criatura.id)) {
    const externo = await consultarExterno(criatura.referencia);
    try {
      fichas.set(criatura.id, adaptar(criatura, externo));
    } catch {
      fallar(502, MENSAJE_EXTERNO); 
    }
  }
  return fichas.get(criatura.id);
}