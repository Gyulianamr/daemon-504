import { useLayoutEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import BarraSuperior from './BarraSuperior.jsx';
import Menu, { MenuDesplegable } from './Menu.jsx';
import IconoPixel from './IconoPixel.jsx';
import '../css/layout.css';

export default function Layout() {
  const { pathname } = useLocation();
  const exploracion = pathname === '/exploracion';
  const contenido = useRef(null);

  useLayoutEffect(() => { contenido.current?.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="layout">
      <BarraSuperior>
        {!exploracion && (
          <div className="hud__navegacion">
            <MenuDesplegable claseBoton="hud__comando" />
          </div>
        )}
      </BarraSuperior>
      {!exploracion && <Menu />}
      <main className="layout__contenido" ref={contenido}>
        <Outlet />
      </main>
      {!exploracion && (
        <Link className="layout__volver hud__comando" to="/exploracion">
          <IconoPixel nombre="explorar" tamano={16} /> Volver a explorar
        </Link>
      )}
      <footer className="layout__pie">
        <p className="texto-suave">DAEMON 504 · Guardianes del Umbral</p>
      </footer>
    </div>
  );
}
