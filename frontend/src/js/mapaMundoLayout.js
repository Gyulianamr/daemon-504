// Mapa interactivo del mundo (vista /mapa).
// Es independiente de js/mapaLayout.js (el mapa pequeño de Progreso): aquí el lienzo tiene la
// misma proporción 16:9 que la ilustración /img/mapa/mundo.webp, y las posiciones se miden
// sobre esa imagen para que cada marcador caiga sobre su territorio.
export const ANCHO = 1000;
export const ALTO = 563;
export const IMAGEN_MUNDO = '/img/mapa/mundo.webp';

const POSICIONES = {
  valle: { x: 137, y: 257 },
  pradera: { x: 257, y: 114 },
  lago: { x: 287, y: 383 },
  bosque: { x: 478, y: 72 },
  umbral: { x: 556, y: 317 },
  montana: { x: 765, y: 78 },
  oscura: { x: 867, y: 227 },
  cueva: { x: 825, y: 443 },
};

export const posicionTerritorio = (id) => POSICIONES[id];

export const ETIQUETA_ESTADO = {
  actual: 'Estás aquí',
  completada: 'Completada',
  desbloqueada: 'Desbloqueada',
  bloqueada: 'Bloqueada',
};

// Estado visual de cada zona, compartido por /mapa y por el mapa de Progreso.
// ★ actual · ● desbloqueada · ✓ completada · 🔒 bloqueada.
// "Completada" = la zona tiene guardián y la zona que ese guardián abre ya no está bloqueada
// (es decir, el sello se obtuvo). Las zonas sin guardián no pasan de "desbloqueada".
export function estadosVisuales(zonasCatalogo, zonasProgreso) {
  const porId = Object.fromEntries(zonasProgreso.map((z) => [z.id, z]));
  const estados = {};
  zonasCatalogo.forEach((zona) => {
    const vista = porId[zona.id];
    if (!vista) return;
    const guardian = zona.guardian;
    const zonaQueAbre = guardian ? porId[guardian.abre] : null;
    const selloObtenido = Boolean(guardian && zonaQueAbre && !zonaQueAbre.bloqueada);
    estados[zona.id] = vista.estado === 'desbloqueada' && selloObtenido ? 'completada' : vista.estado;
  });
  return estados;
}

// Une el catálogo (datos fijos) con el progreso real del jugador (GET /api/progreso).
// No recalcula reglas: usa el estado que ya entrega el servidor.
export function construirTerritorios(catalogo, progreso) {
  const porId = Object.fromEntries(progreso.zonas.map((z) => [z.id, z]));
  const zonaActual = catalogo.zonas.find((z) => z.id === progreso.zonaActual.id);
  const vecinas = new Set(zonaActual ? zonaActual.conexiones : []);
  const estados = estadosVisuales(catalogo.zonas, progreso.zonas);

  return catalogo.zonas
    .filter((z) => POSICIONES[z.id] && porId[z.id])
    .map((zona) => {
      const vista = porId[zona.id];
      const guardian = zona.guardian;
      const zonaQueAbre = guardian ? porId[guardian.abre] : null;
      const selloObtenido = Boolean(guardian && zonaQueAbre && !zonaQueAbre.bloqueada);
      const estado = estados[zona.id];

      const criaturaGuardian = guardian
        ? catalogo.criaturas.find((c) => c.id === guardian.criaturaId)
        : null;

      return {
        id: zona.id,
        nombre: zona.nombre,
        descripcion: zona.descripcion,
        nivelMin: zona.nivelMin,
        nivelMax: zona.nivelMax,
        estado,
        esActual: vista.estado === 'actual',
        bloqueada: vista.bloqueada,
        vecina: vecinas.has(zona.id),
        requisito: vista.requisito,
        guardianRequisito: vista.guardian,
        guardian: guardian
          ? {
              nombre: criaturaGuardian ? criaturaGuardian.nombre : 'Guardián',
              nivel: guardian.nivel,
              sello: guardian.sello,
              derrotado: selloObtenido,
            }
          : null,
        ...POSICIONES[zona.id],
      };
    });
}

// Conexiones reales del catálogo (sin repetir) con su estado visual.
export function construirCaminos(catalogo, territorios) {
  const porId = Object.fromEntries(territorios.map((t) => [t.id, t]));
  const vistos = new Set();
  const lista = [];
  for (const zona of catalogo.zonas) {
    for (const otra of zona.conexiones) {
      const clave = [zona.id, otra].sort().join('|');
      if (vistos.has(clave) || !porId[zona.id] || !porId[otra]) continue;
      vistos.add(clave);
      const a = porId[zona.id];
      const b = porId[otra];
      let estado = 'disponible';
      if (a.bloqueada || b.bloqueada) estado = 'bloqueado';
      else if (a.estado === 'completada' || b.estado === 'completada') estado = 'completado';
      lista.push({ id: clave, estado, a, b });
    }
  }
  return lista;
}

// Curva suave entre dos territorios para que la ruta no parezca una regla sobre el mapa.
export function trazoCamino(a, b) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const cx = mx - dy * 0.12;
  const cy = my + dx * 0.12;
  return `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
}
