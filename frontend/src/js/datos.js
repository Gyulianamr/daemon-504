// Carga los datos fijos del juego (criaturas, zonas, objetos, tipos y eventos) desde la API: GET /api/catalogo.
// Como el catálogo no cambia durante la partida, se pide una sola vez.
import { api } from './api.js';

let datosCargados = null;
let peticionCatalogo = null;

export function cargarDatos() {
  if (datosCargados) return Promise.resolve(datosCargados);

  peticionCatalogo ??= api.get('/catalogo')
    .then((datos) => {
      datosCargados = datos;
      return datos;
    })
    .finally(() => { peticionCatalogo = null; });

  return peticionCatalogo;
}

export const buscarCriatura = (datos, id) => datos.criaturas.find((c) => c.id === id);
export const buscarZona = (datos, id) => datos.zonas.find((z) => z.id === id);
export const buscarObjeto = (datos, id) => datos.objetos.find((o) => o.id === id);
export const guardianes = (datos) => datos.zonas.filter((z) => z.guardian).map((z) => z.guardian);

// Estadísticas de una criatura según su nivel. Regla simple: cada nivel suma 3 de vida, 1 de ataque y 1 de defensa.
export function estadisticas(criatura, nivel) {
  return {
    vidaMax: criatura.base.hp + nivel * 3,
    ataque: criatura.base.ataque + nivel,
    defensa: criatura.base.defensa + nivel,
  };
}
