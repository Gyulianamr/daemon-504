import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import IconoPixel from './IconoPixel.jsx';
import '../css/hud-menu.css';

const ENLACES = [
  { ruta: '/exploracion', texto: 'Explorar', icono: 'explorar' },
  { ruta: '/equipo', texto: 'Equipo', icono: 'escudo' },
  { ruta: '/inventario', texto: 'Inventario', icono: 'pocion' },
  { ruta: '/tienda', texto: 'Tienda', icono: 'tienda' },
  { ruta: '/historial', texto: 'Historial', icono: 'pergamino' },
  { ruta: '/progreso', texto: 'Diario', icono: 'sello' },
  { ruta: '/cronicas', texto: 'Crónicas', icono: 'pergamino', etiqueta: 'Crónicas del Umbral' },
];

// El mapa del mundo cuelga de Explorar: ahí «Explorar» aparece activo. En /combate no hay pestaña activa.
const RUTAS_DE = { '/mapa': '/exploracion' };

export default function Menu() {
  const { pathname, search, hash } = useLocation();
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
                state={enlace.ruta === '/cronicas' ? { origen: { pathname, search, hash } } : undefined}
                className={activo ? 'menu__enlace menu__enlace--activo' : 'menu__enlace'}
                aria-label={enlace.etiqueta}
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

export function MenuDesplegable({ claseBoton }) {
  const raiz = useRef(null);

  useEffect(() => {
    function cerrarFuera(evento) {
      if (raiz.current?.open && !raiz.current.contains(evento.target)) raiz.current.open = false;
    }

    document.addEventListener('pointerdown', cerrarFuera);
    return () => document.removeEventListener('pointerdown', cerrarFuera);
  }, []);

  return (
    <details ref={raiz} className="menu-desplegable"
      onKeyDown={(evento) => {
        if (evento.key === 'Escape' && evento.currentTarget.open) {
          evento.preventDefault();
          evento.currentTarget.open = false;
          evento.currentTarget.querySelector('summary').focus();
        }
      }}
      onClick={(evento) => {
        if (evento.target.closest('a')) evento.currentTarget.open = false;
      }}>
      <summary className={claseBoton}>Menú</summary>
      <Menu />
    </details>
  );
}
