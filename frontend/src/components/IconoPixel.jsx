// Iconos pixel art pequeños (cuadrícula de 12×12). Los generados en código no necesitan archivos;
// espada y alerta usan los iconos que ya trae RPGUI en /vendor/rpgui/img/icons.
const N = 12;

function celdas(fn) {
  const lista = [];
  for (let y = 0; y < N; y += 1) {
    for (let x = 0; x < N; x += 1) {
      const color = fn(x, y, Math.hypot(x - 5.5, y - 5.5));
      if (color) lista.push({ x, y, color });
    }
  }
  return lista;
}

const ICONOS = {
  // Brújula: aro dorado, interior oscuro y aguja roja/clara en diagonal
  explorar: celdas((x, y, d) => {
    if (d > 5.7) return null;
    if (d > 4.3) return '#f0c75e';
    if (x + y === 11 && y < 6) return '#d65a5a';
    if (x + y === 11 && y >= 6) return '#f6ecd0';
    return '#2a2440';
  }),
  // Moneda: disco dorado con borde oscuro y brillo
  tienda: celdas((x, y, d) => {
    if (d > 5.7) return null;
    if (d > 4.6) return '#8a6a1e';
    if ((x === 4 && y === 4) || (x === 5 && y === 3) || (x === 4 && y === 5)) return '#fff1b8';
    if (x >= 5 && x <= 6 && y >= 3 && y <= 8) return '#c9962e';
    return '#f0c75e';
  }),
};

const IMAGENES = {
  espada: '/vendor/rpgui/img/icons/sword.png',
  alerta: '/vendor/rpgui/img/icons/exclamation.png',
};

export default function IconoPixel({ nombre, tamano = 24 }) {
  if (IMAGENES[nombre]) {
    return (
      <img className="icono-pixel" src={IMAGENES[nombre]} width={tamano} height={tamano} alt="" aria-hidden="true" />
    );
  }

  return (
    <svg
      className="icono-pixel"
      viewBox={`0 0 ${N} ${N}`}
      width={tamano}
      height={tamano}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {(ICONOS[nombre] || []).map(({ x, y, color }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />
      ))}
    </svg>
  );
}
