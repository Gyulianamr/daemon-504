import { ANCHO, ALTO } from '../js/mapaLayout.js';

// Fondo del mapa: ilustración pixel art del mundo. Es solo ambiente (sin nombres,
// rutas ni marcadores); los nodos y caminos reales se dibujan encima como SVG.
// Si el archivo no existe, queda el color oscuro del contenedor.
export default function FondoMapa() {
  return (
    <g className="mapa__fondo" aria-hidden="true">
      <image
        href="/img/mapa/mundo.webp"
        x={0}
        y={0}
        width={ANCHO}
        height={ALTO}
        preserveAspectRatio="xMidYMid slice"
      />
      <rect className="mapa__velo" x={0} y={0} width={ANCHO} height={ALTO} />
    </g>
  );
}
