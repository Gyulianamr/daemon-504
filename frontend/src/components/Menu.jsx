import { Link, useLocation } from 'react-router-dom';
import IconoPixel from './IconoPixel.jsx';
import '../css/hud-menu.css';

const ENLACES = [
  { ruta: '/exploracion', texto: 'Explorar', icono: 'explorar' },
  { ruta: '/equipo', texto: 'Equipo', icono: 'escudo' },
  { ruta: '/inventario', texto: 'Inventario', icono: 'pocion' },
  { ruta: '/tienda', texto: 'Tienda', icono: 'tienda' },
  { ruta: '/historial', texto: 'Historial', icono: 'pergamino' },
  { ruta: '/progreso', texto: 'Progreso', icono: 'sello' },
];

// El mapa del mundo cuelga de Explorar: ahí «Explorar» aparece activo. En /combate no hay pestaña activa.
const RUTAS_DE = { '/mapa': '/exploracion' };

export default function Menu() {
  const { pathname } = useLocation();
  const seccion = RUTAS_DE[pathname] ?? pathname;

  return (
    <nav className="menu" aria-label="Navegación principal">
      <ul className="menu__lista">
        {ENLACES.map((enlace) => {
          const activo = seccion === enlace.ruta;
          return (
            <li key={enlace.ruta} className="menu__item">
              <Link
                to={enlace.ruta}
                className={activo ? 'menu__enlace menu__enlace--activo' : 'menu__enlace'}
                aria-current={activo ? 'page' : undefined}
              >
                <IconoPixel nombre={enlace.icono} tamano={24} />
                <span className="menu__texto">{enlace.texto}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
