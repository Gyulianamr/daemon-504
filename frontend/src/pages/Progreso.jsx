/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(progreso): pantalla Progreso con perfil, siguiente objetivo, camino y especies"
 * ═══════════════════════════════════════════════════════════════════ */
import { obtenerProgreso, listarEspecies, listarObjetivos } from '../js/servicios/progreso.js';
import { obtenerPersonaje } from '../js/servicios/personaje.js';
import { cargarDatos } from '../js/datos.js';
import { caminos } from '../js/mapaLayout.js';
import { estadosVisuales } from '../js/mapaMundoLayout.js';
import { useCargar } from '../js/utils/useCargar.js';

import Tarjeta from '../components/Tarjeta.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Cargando from '../components/Cargando.jsx';
import SiguienteObjetivo from '../components/SiguienteObjetivo.jsx';
import PanelCamino from '../components/PanelCamino.jsx';
import MapaMundo from '../components/MapaMundo.jsx';
import MapaProgresoMovil from '../components/MapaProgresoMovil.jsx';
import ImagenCriatura from '../components/ImagenCriatura.jsx';

import '../css/progreso.css';


const cargarTodo = async () => {
  const [personaje, progreso, especies, objetivos, catalogo] = await Promise.all([
    obtenerPersonaje(),
    obtenerProgreso(),
    listarEspecies(),
    listarObjetivos(),
    cargarDatos(),
  ]);
  return { personaje, progreso, especies, objetivos, catalogo };
};

const ESTADO_ESPECIE = { capturada: 'Capturada', vista: 'Vista', desconocida: 'Sin descubrir' };


export default function Progreso() {
  const { datos, cargando, error } = useCargar(cargarTodo);

  if (cargando && !datos) return <Cargando />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  const { personaje, progreso, especies, objetivos, catalogo } = datos;
  const cumplidos = objetivos.filter((o) => o.cumplido).length;
  // Solo el mapa usa el estado visual compartido con /mapa (incluye «completada»); el resto de la pantalla no cambia.
  const estados = estadosVisuales(catalogo.zonas, progreso.zonas);
  const zonasMapa = progreso.zonas.map((z) => ({ ...z, estado: estados[z.id] || z.estado }));

  return (
    <div className="pila">
      <h1>Progreso</h1>

      <Tarjeta titulo="Perfil">
        <dl className="progreso__perfil">
          <div>
            <dt>Jugador</dt>
            <dd>{personaje.nombre}</dd>
          </div>
          <div>
            <dt>Sellos</dt>
            <dd>
              {progreso.sellos.obtenidos}/{progreso.sellos.total}
            </dd>
          </div>
        </dl>
      </Tarjeta>

      <SiguienteObjetivo siguiente={progreso.siguiente} />

      
      <div className="progreso__mapa">
        <Tarjeta titulo="Mapa de zonas" subtitulo={`Estás en ${progreso.zonaActual.nombre}`}>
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
              <div className="objetivos__barra">
                <span style={{ width: `${Math.min(100, (objetivo.progreso / objetivo.meta) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Tarjeta>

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
    </div>
  );
}