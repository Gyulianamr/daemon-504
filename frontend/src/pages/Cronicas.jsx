import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Cargando from '../components/Cargando.jsx';
import ImagenCriatura from '../components/ImagenCriatura.jsx';
import Mensaje from '../components/Mensaje.jsx';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import { useCargar } from '../js/utils/useCargar.js';
import { imagenZona } from '../js/utils/zonas.js';
import relatos from '../data/cronicas.json';
import '../css/cronicas.css';

const apartados = ['Historia del Umbral', 'Bestiario', 'Regiones', 'Guardianes y sellos', 'Manual del guardián'];
const clasificacion = { inicial: 'Inicial', salvaje: 'Salvaje', guardián: 'Guardián' };

async function leerCatalogo(nombre) {
  const respuesta = await fetch(`${import.meta.env.BASE_URL}data/${nombre}.json`);
  if (!respuesta.ok) throw new Error('No se pudo abrir el catálogo del códice.');
  return respuesta.json();
}

let catalogo;
function cargarCatalogo() {
  catalogo ??= Promise.all([leerCatalogo('criaturas'), leerCatalogo('zonas')])
    .then(([criaturas, zonas]) => ({ criaturas, zonas }))
    .catch((error) => {
      catalogo = undefined;
      throw error;
    });
  return catalogo;
}

function Historia() {
  const [capitulo, setCapitulo] = useState(0);
  const texto = relatos.capitulos[capitulo];
  return (
    <div className="cronicas__historia">
      <ol className="cronicas__capitulos">
        {relatos.capitulos.map(({ titulo }, indice) => (
          <li key={titulo}>
            <button type="button" aria-pressed={capitulo === indice} onClick={() => setCapitulo(indice)}>{titulo}</button>
          </li>
        ))}
      </ol>
      <article aria-live="polite">
        <h2>{texto.titulo}</h2>
        {texto.parrafos.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}
      </article>
    </div>
  );
}

function Bestiario({ criaturas }) {
  return (
    <ul className="cronicas__rejilla cronicas__bestiario">
      {criaturas.map(({ id, nombre, tipo, rol, base }) => (
        <li key={id}>
          <details>
            <summary>
              <ImagenCriatura id={id} nombre={nombre} />
              <strong>{nombre}</strong>
              <span>{tipo} · {clasificacion[rol]}</span>
            </summary>
            <p>{relatos.criaturas[id]}</p>
            {base && <p className="cronicas__estadisticas">HP {base.hp} · ATQ {base.ataque} · DEF {base.defensa}</p>}
          </details>
        </li>
      ))}
    </ul>
  );
}

function Regiones({ zonas }) {
  return (
    <ul className="cronicas__rejilla cronicas__regiones">
      {zonas.map(({ id, nombre, tipo }) => (
        <li key={id}>
          <img src={imagenZona(id)} alt="" width="1600" height="900" loading="lazy" decoding="async" />
          <h3>{nombre}</h3>
          <span>{tipo === 'localidad' ? 'Localidad' : 'Zona'}</span>
          <p>{relatos.regiones[id]}</p>
        </li>
      ))}
    </ul>
  );
}

function Guardianes({ zonas, criaturas }) {
  const guardianes = zonas.filter((zona) => zona.guardian);
  const final = criaturas.find(({ id }) => id === 21);
  return (
    <>
      <p>Los cuatro sellos abren el camino al desafío final en la Cueva de Terror.</p>
      <ul className="cronicas__rejilla cronicas__guardianes">
        {guardianes.map(({ nombre, guardian }) => {
          const criatura = criaturas.find(({ id }) => id === guardian.criaturaId);
          return (
            <li key={guardian.id}>
              <ImagenCriatura id={criatura.id} nombre={criatura.nombre} />
              <img className="cronicas__sello" src={`/img/sellos/${guardian.id}.webp`} alt="" width="56" height="56" loading="lazy" />
              <h3>{guardian.sello}</h3>
              <p>{criatura.nombre} · {nombre}</p>
            </li>
          );
        })}
        {final && (
          <li className="cronicas__guardian-final">
            <ImagenCriatura id={final.id} nombre={final.nombre} />
            <h3>{final.nombre}</h3>
            <p>Guardián final · Cueva de Terror</p>
          </li>
        )}
      </ul>
    </>
  );
}

function Manual() {
  return (
    <>
      <h2>Manual del guardián</h2>
      <div className="cronicas__manual">
        {relatos.manual.map(({ titulo, parrafos }) => (
          <section key={titulo}>
            <h3>{titulo}</h3>
            {parrafos.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}
          </section>
        ))}
      </div>
    </>
  );
}

function Archivo({ apartado }) {
  const { datos, cargando, error, recargar } = useCargar(cargarCatalogo);
  if (cargando) return <Cargando />;
  if (error) return (
    <>
      <Mensaje tipo="error">{error.message}</Mensaje>
      <button type="button" onClick={recargar}>Reintentar</button>
    </>
  );
  return (
    <>
      <h2>{apartados[apartado]}</h2>
      {apartado === 1 && <Bestiario criaturas={datos.criaturas} />}
      {apartado === 2 && <Regiones zonas={datos.zonas} />}
      {apartado === 3 && <Guardianes zonas={datos.zonas} criaturas={datos.criaturas} />}
    </>
  );
}

const RUTAS_DEL_JUEGO = new Set([
  '/exploracion', '/combate', '/equipo', '/inventario', '/tienda', '/historial', '/progreso', '/mapa',
]);

export default function Cronicas() {
  const [apartado, setApartado] = useState(0);
  const { usuario, personaje } = useSesion();
  const { state } = useLocation();
  const origen = state?.origen;
  let volver = usuario && personaje ? '/exploracion' : usuario ? '/crear-personaje' : '/';

  if (origen?.pathname === '/') volver = '/';
  else if (usuario && personaje && RUTAS_DEL_JUEGO.has(origen?.pathname)) {
    volver = {
      pathname: origen.pathname,
      search: typeof origen.search === 'string' && origen.search.startsWith('?') ? origen.search : '',
      hash: typeof origen.hash === 'string' && origen.hash.startsWith('#') ? origen.hash : '',
    };
  }
  return (
    <main className="cronicas">
      <header className="cronicas__cabecera">
        <div><p>DAEMON 504</p><h1>Crónicas del Umbral</h1></div>
        <Link to={volver} replace>Volver</Link>
      </header>
      <div className="cronicas__libro rpgui-container framed-golden">
        <nav className="cronicas__indice" aria-label="Apartados del códice">
          {apartados.map((titulo, indice) => (
            <button key={titulo} type="button" aria-pressed={apartado === indice} onClick={() => setApartado(indice)}>{titulo}</button>
          ))}
        </nav>
        <div className="cronicas__pagina">
          {apartado === 0 && <Historia />}
          {apartado === 4 && <Manual />}
          {apartado > 0 && apartado < 4 && <Archivo apartado={apartado} />}
        </div>
      </div>
    </main>
  );
}
