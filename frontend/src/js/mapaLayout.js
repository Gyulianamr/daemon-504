/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): mapa de zonas adaptado de A"
 * ═══════════════════════════════════════════════════════════════════ */
export const ANCHO = 700;
export const ALTO = 270;

const POSICIONES = {
  valle: { x: 60, y: 135 },
  pradera: { x: 175, y: 55 },
  lago: { x: 175, y: 195 },
  bosque: { x: 290, y: 55 },
  umbral: { x: 290, y: 195 },
  montana: { x: 405, y: 135 },
  oscura: { x: 520, y: 135 },
  cueva: { x: 635, y: 135 },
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