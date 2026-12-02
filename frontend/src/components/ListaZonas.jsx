import Tarjeta from './Tarjeta.jsx';

const ETIQUETA = { actual: 'Estás aquí', desbloqueada: 'Desbloqueada', bloqueada: 'Bloqueada' };

// Lista compacta de las zonas con su estado real (viene de GET /api/progreso).
// El detalle de requisitos se consulta en el mapa del mundo.
export default function ListaZonas({ progreso }) {
  const { sellos, zonas } = progreso;
  const desbloqueadas = zonas.filter((zona) => !zona.bloqueada).length;

  return (
    <Tarjeta
      titulo="Zonas"
      subtitulo={`${desbloqueadas} de ${zonas.length} desbloqueadas · ${sellos.obtenidos} de ${sellos.total} sellos`}
    >
      <ul className="lista-zonas">
        {zonas.map((zona) => (
          <li key={zona.id} className={`lista-zonas__item lista-zonas__item--${zona.estado}`}>
            <span className="lista-zonas__marca" aria-hidden="true" />
            <span className="lista-zonas__nombre">{zona.nombre}</span>
            <span className="lista-zonas__estado">{ETIQUETA[zona.estado]}</span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  );
}
