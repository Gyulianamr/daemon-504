import MarcadorTerritorio from './MarcadorTerritorio.jsx';
import { ANCHO, ALTO, IMAGEN_MUNDO, trazoCamino } from '../js/mapaMundoLayout.js';

// Mapa del mundo: la ilustración va de fondo y todo lo demás (rutas y marcadores) es SVG
// encima, con el mismo viewBox que la imagen, así que se alinean a cualquier tamaño.
export default function MapaInteractivo({ territorios, caminos, seleccionadoId, alSeleccionar }) {
  return (
    <svg
      className="mapa-vista__svg"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      role="group"
      aria-label="Mapa del mundo con sus ocho territorios"
    >
      <defs>
        <radialGradient id="mapa-resplandor">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#ffe9a8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <image
        className="mapa-vista__imagen"
        href={IMAGEN_MUNDO}
        x={0}
        y={0}
        width={ANCHO}
        height={ALTO}
        preserveAspectRatio="xMidYMid meet"
      />
      <rect className="mapa-vista__velo" x={0} y={0} width={ANCHO} height={ALTO} />

      <g className="mapa-vista__caminos" aria-hidden="true">
        {caminos.map((camino) => (
          <path
            key={camino.id}
            className={`camino-mapa camino-mapa--${camino.estado}`}
            d={trazoCamino(camino.a, camino.b)}
          />
        ))}
      </g>

      <g className="mapa-vista__marcadores">
        {territorios.map((territorio) => (
          <MarcadorTerritorio
            key={territorio.id}
            territorio={territorio}
            seleccionado={territorio.id === seleccionadoId}
            alSeleccionar={alSeleccionar}
          />
        ))}
      </g>
    </svg>
  );
}
