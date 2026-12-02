import { ETIQUETA_ESTADO } from '../js/mapaMundoLayout.js';

// Parte el nombre en dos líneas para que no se salga del mapa.
function lineasNombre(nombre) {
  if (nombre.length <= 10 || !nombre.includes(' ')) return [nombre];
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

// Marcador de un territorio: elemento SVG independiente de la imagen de fondo.
// Se puede usar con mouse, con el dedo y con el teclado (Tab para llegar, Enter o Espacio para elegir).
export default function MarcadorTerritorio({ territorio, seleccionado, alSeleccionar }) {
  const { id, nombre, estado, x, y, guardian } = territorio;
  const selloObtenido = Boolean(guardian && guardian.derrotado);
  // En celular solo se rotula el territorio elegido; los de abajo del mapa lo rotulan hacia arriba.
  const etiquetaArriba = y > 370;
  // Arriba a la derecha el rótulo se corre a la izquierda para no tapar al territorio vecino.
  const etiquetaIzquierda = x > 700 && y < 150;

  function alTeclado(evento) {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      alSeleccionar(id);
    }
  }

  return (
    <g
      className={`marcador marcador--${estado}${seleccionado ? ' marcador--seleccionado' : ''}${
        etiquetaArriba ? ' marcador--etiqueta-arriba' : ''
      }${etiquetaIzquierda ? ' marcador--etiqueta-izq' : ''}`}
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-pressed={seleccionado}
      aria-label={`${nombre}. ${ETIQUETA_ESTADO[estado]}${selloObtenido ? '. Sello obtenido' : ''}`}
      onClick={() => alSeleccionar(id)}
      onKeyDown={alTeclado}
    >
      {/* Área de toque grande e invisible (≥ 44 px incluso con el mapa reducido en celular) */}
      <circle className="marcador__area" r={72} />

      <g className="marcador__cuerpo">
        <circle className="marcador__resplandor" r={60} />
        {estado === 'actual' && <circle className="marcador__pulso" r={26} />}
        <circle className="marcador__halo" r={32} />
        <circle className="marcador__base" r={22} />

        {estado === 'actual' && (
          <text className="marcador__simbolo" textAnchor="middle" dominantBaseline="central">
            ★
          </text>
        )}
        {estado === 'completada' && (
          <path className="marcador__check" d="M -9 1 L -3 8 L 10 -8" />
        )}
        {estado === 'desbloqueada' && <circle className="marcador__punto" r={6} />}
        {estado === 'bloqueada' && (
          <g className="marcador__candado">
            <path d="M -5 -2 V -6 a5 5 0 0 1 10 0 V -2" />
            <rect x={-8} y={-2} width={16} height={12} />
          </g>
        )}

        {selloObtenido && (
          <g className="marcador__sello" transform="translate(21 -21)">
            <circle r={10} />
            <path d="M0 -6 L1.8 -1.9 L6 -1.6 L2.8 1.2 L3.8 5.6 L0 3.3 L-3.8 5.6 L-2.8 1.2 L-6 -1.6 L-1.8 -1.9 Z" />
          </g>
        )}
      </g>

      <g className="marcador__etiqueta">
        <text className="marcador__nombre" textAnchor="middle">
          {lineasNombre(nombre).map((linea, i) => (
            <tspan key={linea} x={0} y={46 + i * 19}>
              {linea}
            </tspan>
          ))}
        </text>
      </g>
    </g>
  );
}
