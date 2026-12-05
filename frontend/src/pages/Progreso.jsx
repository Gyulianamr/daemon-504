/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): pantalla Progreso con perfil, siguiente objetivo, camino y especies"
 * ═══════════════════════════════════════════════════════════════════ */
import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { obtenerProgreso, listarEspecies, listarObjetivos } from '../js/servicios/progreso.js';
import { cargarDatos } from '../js/datos.js';
import { caminos } from '../js/mapaLayout.js';
import { estadosVisuales } from '../js/mapaMundoLayout.js';
import { useCargar } from '../js/utils/useCargar.js';

import Epilogo from '../components/Epilogo.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Cargando from '../components/Cargando.jsx';
import MisionActiva from '../components/MisionActiva.jsx';
import PanelCamino from '../components/PanelCamino.jsx';
import MapaMundo from '../components/MapaMundo.jsx';
import MapaProgresoMovil from '../components/MapaProgresoMovil.jsx';
import ImagenCriatura from '../components/ImagenCriatura.jsx';
import useRpguiProgress from '../hooks/useRpguiProgress.js';

import '../css/progreso.css';


const cargarTodo = async () => {
  const [progreso, especies, objetivos, catalogo] = await Promise.all([
    obtenerProgreso(),
    listarEspecies(),
    listarObjetivos(),
    cargarDatos(),
  ]);
  return { progreso, especies, objetivos, catalogo };
};

const VISTAS = { aventura: 'Aventura', logros: 'Logros', coleccion: 'Colección' };
const ESTADO_ESPECIE = { capturada: 'Capturada', vista: 'Vista', desconocida: 'Sin descubrir' };

function BarraObjetivo({ progreso, meta, cumplido, etiqueta }) {
  const barra = useRef(null);
  const maximo = Number.isFinite(meta) && meta > 0 ? meta : 1;
  const valor = Math.min(maximo, Math.max(0, progreso));
  const porcentaje = valor / maximo;
  useRpguiProgress(barra, porcentaje, cumplido ? 'green' : null);

  return (
    <div
      className={`objetivos__barra${cumplido ? ' objetivos__barra--cumplido' : ''}`}
      role="progressbar"
      aria-label={etiqueta}
      aria-valuenow={valor}
      aria-valuemin={0}
      aria-valuemax={maximo}
    >
      <span className="objetivos__relleno" style={{ width: `${porcentaje * 100}%` }} />
      <div ref={barra} className="rpgui-progress objetivos__barra-rpgui" />
    </div>
  );
}


export default function Progreso() {
  const { datos, cargando, error } = useCargar(cargarTodo);
  const [consulta, setConsulta] = useSearchParams();
  const solicitada = consulta.get('vista');
  const vista = Object.hasOwn(VISTAS, solicitada) ? solicitada : 'aventura';

  function abrirVista(id) {
    const parametros = new URLSearchParams(consulta);
    if (id === 'aventura') parametros.delete('vista');
    else parametros.set('vista', id);
    setConsulta(parametros);
  }

  if (cargando && !datos) return <Cargando />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  const { progreso, especies, objetivos, catalogo } = datos;
  const cumplidos = objetivos.filter((o) => o.cumplido).length;
  // Solo el mapa usa el estado visual compartido con /mapa (incluye «completada»); el resto de la pantalla no cambia.
  const estados = estadosVisuales(catalogo.zonas, progreso.zonas);
  const zonasMapa = progreso.zonas.map((z) => ({ ...z, estado: estados[z.id] || z.estado }));

  return (
    <div className="pila cronica">
      <header className="cronica__cabecera">
        <h1>Diario del guardián</h1>
        <nav className="pestanas" aria-label="Vistas del diario">
          {Object.entries(VISTAS).map(([id, nombre]) => (
            <button key={id} type="button" className="cronica__pestana" aria-pressed={vista === id}
              onClick={() => abrirVista(id)}>
              {nombre}
            </button>
          ))}
        </nav>
      </header>

      {vista === 'aventura' && (
        <div className="cronica__aventura">
          <div className="cronica__mapas">
            <div className="progreso__mapa">
              <Tarjeta titulo="Mapa de zonas" subtitulo={progreso.zonaActual.nombre}>
                <MapaMundo zonas={zonasMapa} caminos={caminos(catalogo.zonas)} />
              </Tarjeta>
            </div>
            <div className="progreso__lista">
              <MapaProgresoMovil catalogo={catalogo} progreso={progreso} />
              <details className="progreso__zonas-plegable">
                <summary>Ver lista de zonas</summary>
                <PanelCamino progreso={progreso} />
              </details>
            </div>
          </div>

          <div className="cronica__estado">
            {progreso.aventuraCompletada ? (
              <Tarjeta titulo="Aventura completada" destacada>
                <details className="cronica__epilogo">
                  <summary>Leer epílogo</summary>
                  <Epilogo />
                </details>
              </Tarjeta>
            ) : (
              <>
                <MisionActiva siguiente={progreso.siguiente} catalogo={catalogo} combatePendiente={progreso.combatePendiente} />
                {progreso.siguiente?.tipo === 'final' && (
                  <Link className="cronica__enlace" to={progreso.combatePendiente ? '/combate' : '/exploracion'}>
                    {progreso.combatePendiente ? 'Continuar combate' : 'Ir a Exploración'}
                  </Link>
                )}
              </>
            )}
            <Tarjeta titulo="Resumen">
              <dl className="cronica__resumen">
                <div><dt>Sellos recuperados</dt><dd>{progreso.sellos.obtenidos}/{progreso.sellos.total}</dd></div>
                <div><dt>Logros cumplidos</dt><dd>{cumplidos}/{objetivos.length}</dd></div>
              </dl>
              <button className="cronica__enlace" type="button" onClick={() => abrirVista('logros')}>Ver logros</button>
            </Tarjeta>
          </div>
        </div>
      )}

      {vista === 'logros' && (
        <Tarjeta titulo="Objetivos" subtitulo={`${cumplidos} de ${objetivos.length} cumplidos`}>
          <ul className="objetivos">
            {objetivos.map((objetivo) => (
              <li key={objetivo.id} className={objetivo.cumplido ? 'objetivos__item objetivos__item--cumplido' : 'objetivos__item'}>
                <div className="objetivos__fila">
                  <span>
                    {objetivo.cumplido ? '✔ ' : ''}
                    {objetivo.texto}
                  </span>
                  <span className="texto-suave">
                    {objetivo.progreso}/{objetivo.meta}
                  </span>
                </div>
                <BarraObjetivo
                  progreso={objetivo.progreso}
                  meta={objetivo.meta}
                  cumplido={objetivo.cumplido}
                  etiqueta={objetivo.texto}
                />
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}

      {vista === 'coleccion' && (
        <Tarjeta
          titulo="Especies"
          subtitulo={`Vistas ${especies.vistas} · Capturadas ${especies.capturadas} de ${especies.total}`}
        >
          <ul className="especies">
            {especies.especies.map((especie) => (
              <li key={especie.id} className={`especies__item especies__item--${especie.estado}`}>
                {especie.estado !== 'desconocida' && <ImagenCriatura id={especie.id} nombre={especie.nombre} />}
                <span className="especies__numero">#{especie.id}</span>
                <span className="especies__nombre">{especie.nombre}</span>
                <span className="texto-suave">{especie.tipo ?? '—'}</span>
                <span className="especies__estado">{ESTADO_ESPECIE[especie.estado]}</span>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
    </div>
  );
}