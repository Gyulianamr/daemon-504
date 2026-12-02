import { ETIQUETA_ESTADO } from '../js/mapaMundoLayout.js';
import { HORIZONTAL, VERTICAL, partirNombre } from '../js/rutaMundoLayout.js';
import Tarjeta from './Tarjeta.jsx';
import '../css/destinos-ruta.css';

const LEYENDA = [
  ['actual', 'Tu ubicación'],
  ['completada', 'Completada'],
  ['desbloqueada', 'Desbloqueada'],
  ['bloqueada', 'Bloqueada'],
];

// Símbolo de cada estado dentro del nodo (misma idea que los marcadores del mapa del mundo)
function Simbolo({ estado }) {
  if (estado === 'actual') {
    return <text className="ruta__estrella" textAnchor="middle" dominantBaseline="central">★</text>;
  }
  if (estado === 'completada') return <path className="ruta__check" d="M -6 1 L -2 5 L 7 -5" />;
  if (estado === 'bloqueada') {
    return (
      <g className="ruta__candado">
        <path d="M -3.5 -1 V -4 a3.5 3.5 0 0 1 7 0 V -1" />
        <rect x={-5.5} y={-1} width={11} height={8} />
      </g>
    );
  }
  return <circle className="ruta__punto" r={4} />;
}

// Un esquema SVG de la ruta: nodos = regiones, líneas = conexiones reales del catálogo.
function Esquema({ plano, territorios, caminos, clase }) {
  const { ancho, alto, radio, posiciones, etiquetas } = plano;
  return (
    <svg className={`ruta__svg ${clase}`} viewBox={`0 0 ${ancho} ${alto}`} aria-hidden="true" focusable="false">
      <g>
        {caminos.map((camino) => {
          const a = posiciones[camino.a.id];
          const b = posiciones[camino.b.id];
          if (!a || !b) return null;
          return (
            <line
              key={camino.id}
              className={`ruta__camino ruta__camino--${camino.estado}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
            />
          );
        })}
      </g>
      <g>
        {territorios.map((t) => {
          const p = posiciones[t.id];
          if (!p) return null;
          const lineas = partirNombre(t.nombre, etiquetas === 'derecha' ? 15 : 14);
          const abajo = etiquetas === 'arriba-abajo' && p.y > 100;
          const arriba = etiquetas === 'arriba-abajo' && !abajo;
          return (
            <g key={t.id} transform={`translate(${p.x} ${p.y})`} className={`ruta__nodo ruta__nodo--${t.estado}`}>
              <circle className="ruta__base" r={radio} />
              <Simbolo estado={t.estado} />
              <text
                className="ruta__nombre"
                textAnchor={etiquetas === 'derecha' ? 'start' : 'middle'}
                x={etiquetas === 'derecha' ? radio + 8 : 0}
              >
                {lineas.map((linea, i) => {
                  let y;
                  if (etiquetas === 'derecha') y = -((lineas.length - 1) * 8) + i * 16 + 4;
                  else if (arriba) y = -radio - 8 - (lineas.length - 1 - i) * 15;
                  else y = radio + 20 + i * 15;
                  return (
                    <tspan key={linea} x={etiquetas === 'derecha' ? radio + 8 : 0} y={y}>
                      {linea}
                    </tspan>
                  );
                })}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// Ruta del mundo: progresión de las regiones. Reutiliza los estados y conexiones que ya calcula
// mapaMundoLayout.js (construirTerritorios / construirCaminos) con el catálogo y el progreso reales.
export default function RutaMundo({ territorios, caminos, sellos }) {
  const desbloqueadas = territorios.filter((t) => !t.bloqueada).length;

  return (
    <Tarjeta
      titulo="Ruta del mundo"
      subtitulo={`${desbloqueadas} de ${territorios.length} desbloqueadas · ${sellos.obtenidos} de ${sellos.total} sellos`}
    >
      <div className="ruta">
        <Esquema plano={HORIZONTAL} territorios={territorios} caminos={caminos} clase="ruta__svg--ancho" />
        <Esquema plano={VERTICAL} territorios={territorios} caminos={caminos} clase="ruta__svg--alto" />

        <ul className="ruta__leyenda" aria-label="Leyenda de la ruta">
          {LEYENDA.map(([estado, texto]) => (
            <li key={estado} className="ruta__leyenda-item">
              <span className={`ruta__marca ruta__marca--${estado}`} aria-hidden="true" />
              {texto}
            </li>
          ))}
        </ul>

        {/* Lectores de pantalla: el esquema es visual; esta lista dice lo mismo */}
        <ul className="ruta__lectores">
          {territorios.map((t) => (
            <li key={t.id}>
              {t.nombre}: {ETIQUETA_ESTADO[t.estado]}
            </li>
          ))}
        </ul>
      </div>
    </Tarjeta>
  );
}
