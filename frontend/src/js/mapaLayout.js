/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): mapa de zonas adaptado de A"
 * ═══════════════════════════════════════════════════════════════════ */
// El lienzo tiene la misma proporción (16:9) que la imagen de fondo del mapa.
export const ANCHO = 1000;
export const ALTO = 563;

// Cada zona se ubica sobre su región en la imagen del mundo.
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
export const posicionDe = (id, indice) => POSICIONES[id] ?? { x: 60 + (indice % 6) * 115, y: ALTO - 50 };

export function caminos(zonasCatalogo) {
  const vistos = new Set();
  const lista = [];
  for (const zona of zonasCatalogo) {
    for (const vecina of zona.conexiones) {
      const clave = [zona.id, vecina].sort().join('|');
      if (!vistos.has(clave)) {
        vistos.add(clave);
        lista.push([zona.id, vecina]);
      }
    }
  }
  return lista;
}


export function partirNombre(nombre) {
  if (nombre.length <= 14) return [nombre];
  const palabras = nombre.split(' ');
  let mejor = 1;
  let diferencia = Infinity;
  for (let i = 1; i < palabras.length; i += 1) {
    const d = Math.abs(palabras.slice(0, i).join(' ').length - palabras.slice(i).join(' ').length);
    if (d < diferencia) {
      diferencia = d;
      mejor = i;
    }
  }
  return [palabras.slice(0, mejor).join(' '), palabras.slice(mejor).join(' ')];
}