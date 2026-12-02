/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): mapa de zonas adaptado de A"
 * ═══════════════════════════════════════════════════════════════════ */
import FondoMapa from './FondoMapa.jsx';
import IconoZona from './IconoZona.jsx';
import { ANCHO, ALTO, posicionDe, partirNombre } from '../js/mapaLayout.js';
import '../css/mapa-mundo.css';


export default function MapaMundo({ zonas, caminos }) {
  const posiciones = Object.fromEntries(zonas.map((z, i) => [z.id, posicionDe(z.id, i)]));
  const bloqueadas = new Set(zonas.filter((z) => z.bloqueada).map((z) => z.id));

  return (
    <svg className="mapa" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label="Mapa de zonas">
      <FondoMapa />
      {caminos
        .filter(([a, b]) => posiciones[a] && posiciones[b])
        .map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            className={bloqueadas.has(a) || bloqueadas.has(b) ? 'mapa__camino mapa__camino--bloqueado' : 'mapa__camino'}
            x1={posiciones[a].x}
            y1={posiciones[a].y}
            x2={posiciones[b].x}
            y2={posiciones[b].y}
          />
        ))}
      {zonas.map((zona) => {
        const { x, y } = posiciones[zona.id];
        return (
          <g key={zona.id} className={`mapa__zona mapa__zona--${zona.estado}`} transform={`translate(${x} ${y}) scale(1.3)`}>
            <title>{zona.bloqueada ? `${zona.nombre} · Bloqueada: necesitas el ${zona.requisito}` : zona.nombre}</title>
            <IconoZona tipo={zona.tipo} estado={zona.estado} />
            <text className="mapa__nombre" textAnchor="middle">
              {partirNombre(zona.nombre).map((linea, i) => (
                <tspan key={linea} x={0} y={36 + i * 14}>
                  {linea}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}