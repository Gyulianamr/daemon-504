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

const nuevo = (cuadros) => cuadros.map(([x, y, color]) => ({ x, y, color }));
const marcar = (puntos, color) => puntos.map(([x, y]) => [x, y, color]);

// Candado violeta (región bloqueada)
ICONOS.candado = celdas((x, y) => {
  if (y >= 7 && y <= 7 && (x === 5 || x === 6)) return '#161229';
  if (y === 8 && (x === 5 || x === 6)) return '#161229';
  if (y >= 6 && y <= 10 && x >= 2 && x <= 9) return '#b9a6ff';
  if (y === 1 && x >= 4 && x <= 7) return '#b9a6ff';
  if (y >= 2 && y <= 5 && (x === 3 || x === 8)) return '#b9a6ff';
  if (y === 2 && (x === 4 || x === 7)) return '#b9a6ff';
  return null;
});

// Marca de verificación verde (región completada)
ICONOS.check = nuevo(marcar([
  [1, 6], [2, 7], [3, 8], [4, 9], [5, 8], [6, 7], [7, 6], [8, 5], [9, 4], [10, 3],
  [1, 5], [2, 6], [3, 7], [4, 8], [5, 7], [6, 6], [7, 5], [8, 4], [9, 3], [10, 2],
], '#6fe0a6'));

// Sello: disco dorado con anillo oscuro; «sello-vacio» es el hueco del sello que falta
ICONOS.sello = celdas((x, y, d) => {
  if (d > 5.7) return null;
  if (d > 4.4) return '#8a6a1e';
  if (d < 1.8) return '#8a6a1e';
  return '#f0c75e';
});
ICONOS['sello-vacio'] = celdas((x, y, d) => {
  if (d > 5.7) return null;
  if (d > 4.4) return '#7a6fa8';
  return '#2a2440';
});

// Jugador: cabeza y hombros (placa del HUD)
ICONOS.jugador = celdas((x, y) => {
  if (y >= 1 && y <= 5 && x >= 3 && x <= 8) return y === 1 || x === 3 || x === 8 ? '#c9962e' : '#f6ecd0';
  if (y === 3 && (x === 4 || x === 7)) return '#2a2440';
  if (y >= 7 && y <= 10 && x >= 1 && x <= 10) return y === 7 && (x === 1 || x === 10) ? null : '#8a76d6';
  return null;
});

// Región: marcador de mapa
ICONOS.region = celdas((x, y) => {
  if (y <= 7 && Math.hypot(x - 5.5, y - 4) <= 4.2) return Math.hypot(x - 5.5, y - 4) < 1.6 ? '#2a2440' : '#d65a5a';
  if (y >= 8 && y <= 10 && Math.abs(x - 5.5) <= 3.4 - (y - 8) * 1.3) return '#d65a5a';
  return null;
});

// Pergamino (Historial)
ICONOS.pergamino = celdas((x, y) => {
  if (x >= 2 && x <= 9 && y >= 1 && y <= 10) {
    if (y === 1 || y === 10 || x === 2 || x === 9) return '#8a6a1e';
    if ((y === 3 || y === 5 || y === 7) && x >= 4 && x <= 7) return '#8a6a1e';
    return '#f6ecd0';
  }
  return null;
});

// Sobre de correo (pantalla de acceso)
ICONOS.sobre = celdas((x, y) => {
  if (y < 2 || y > 9 || x < 1 || x > 10) return null;
  if (y === 2 || y === 9 || x === 1 || x === 10) return '#f0c75e';
  if ((y === 3 && (x === 2 || x === 9)) || (y === 4 && (x === 3 || x === 8)) || (y === 5 && (x === 4 || x === 7)) || (y === 6 && (x === 5 || x === 6))) return '#f0c75e';
  return '#2a2440';
});

const IMAGENES = {
  espada: '/vendor/rpgui/img/icons/sword.png',
  alerta: '/vendor/rpgui/img/icons/exclamation.png',
  escudo: '/vendor/rpgui/img/icons/shield.png',
  pocion: '/vendor/rpgui/img/icons/potion-red.png',
  g1: '/img/sellos/g1.webp',
  g2: '/img/sellos/g2.webp',
  g3: '/img/sellos/g3.webp',
  g4: '/img/sellos/g4.webp',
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
