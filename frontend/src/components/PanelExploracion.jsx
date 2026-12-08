// Ventana de diálogo (descripción, resultado actual y resultados anteriores) y menú de comandos
// (Explorar, Desafiar guardián, Tienda y Continuar combate). Va dentro de EscenaZona.
// El sorteo de la exploración lo hace el servidor; aquí solo se presenta.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { explorar } from '../js/servicios/exploracion.js';
import { listarEquipo } from '../js/servicios/equipo.js';
import IconoPixel from './IconoPixel.jsx';
import ImagenCriatura from './ImagenCriatura.jsx';
import '../css/panel-exploracion.css';

const MAXIMO_HISTORIAL = 3;

const RECOMENDACIONES_GUARDIAN = {
  g1: {
    nivel: '5–6',
    texto: 'Revisa las ventajas y precauciones indicadas antes de elegir a tus participantes.',
  },
  g2: {
    nivel: '7–8',
    texto: 'Entrena tus contras de tipo y selecciona hasta tres participantes si dispones de ellos.',
  },
  g3: {
    nivel: '9–10',
    texto: 'Procura llevar criaturas resistentes y selecciona hasta tres participantes si puedes.',
  },
  g4: {
    nivel: '12 o superior',
    texto: 'Evita depender de criaturas Eléctricas y lleva un equipo resistente de hasta tres participantes.',
  },
  final: {
    nivel: '12–14 para criaturas con ventaja',
    texto: 'Lleva criaturas con ventaja y considera una tercera resistente. No podrás huir ni capturar al guardián.',
  },
};

function obtenerFichaGuardian(catalogo, guardian) {
  if (!catalogo?.criaturas || !catalogo?.tipos?.fuerteContra) return null;

  const criatura = guardian && catalogo.criaturas.find((elemento) => elemento.id === guardian.criaturaId);
  if (!guardian || !criatura) return null;

  const efectividades = catalogo.tipos.fuerteContra;
  const ventajas = Object.entries(efectividades)
    .filter(([, defensores]) => defensores.includes(criatura.tipo))
    .map(([tipo]) => tipo);
  const iniciales = catalogo.criaturas.filter((elemento) => elemento.rol === 'inicial');
  const precauciones = efectividades[criatura.tipo] || [];

  return {
    guardian,
    criatura,
    ventajas,
    precauciones,
    inicialesFavorables: iniciales.filter((elemento) => ventajas.includes(elemento.tipo)),
    inicialesEnPrecaucion: iniciales.filter((elemento) => precauciones.includes(elemento.tipo)),
    inicialesNeutrales: iniciales.filter(
      (elemento) => !ventajas.includes(elemento.tipo) && !precauciones.includes(elemento.tipo),
    ),
    recomendacion: RECOMENDACIONES_GUARDIAN[guardian.id] || null,
  };
}

export default function PanelExploracion({
  zona,
  catalogo,
  errorCatalogo,
  deshabilitado,
  combatePendiente = false,
  encuentroNuevo = false,
  alExplorar,
  alError,
  alDesafiar,
  guardianFinal = null,
  alDesafiarFinal,
}) {
  const navegar = useNavigate();
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [tipoDesafio, setTipoDesafio] = useState(null);
  const [equipoGuardian, setEquipoGuardian] = useState([]);
  const [idsSeleccionados, setIdsSeleccionados] = useState([]);
  const guardian = zona.guardian;
  const guardianEnCatalogo = catalogo?.zonas.find((elemento) => elemento.id === zona.id)?.guardian;
  const rivalPreparacion = tipoDesafio === 'final' ? guardianFinal : guardianEnCatalogo;
  const fichaGuardian = tipoDesafio && obtenerFichaGuardian(catalogo, rivalPreparacion);
  const botonContinuar = useRef(null);
  const estabaPendiente = useRef(combatePendiente);
  const dialogoGuardian = useRef(null);

  // Si la exploración termina en un combate, el foco pasa a su comando: con teclado
  // el botón Explorar queda deshabilitado y el foco se perdería.
  useEffect(() => {
    if (combatePendiente && !estabaPendiente.current) botonContinuar.current?.focus();
    estabaPendiente.current = combatePendiente;
  }, [combatePendiente]);

  useEffect(() => {
    if (tipoDesafio) dialogoGuardian.current?.showModal();
  }, [tipoDesafio]);

  async function alPulsarExplorar() {
    if (cargando) return;
    setCargando(true);
    try {
      const nuevo = await explorar();
      // El resultado anterior pasa a "Últimos resultados"; el actual se muestra en el diálogo.
      if (resultado) setHistorial([resultado.texto, ...historial].slice(0, MAXIMO_HISTORIAL));
      setResultado(nuevo);
      alExplorar(nuevo);
    } catch (err) {
      alError(err);
    } finally {
      setCargando(false);
    }
  }

  async function prepararDesafio(tipo) {
    if (cargando || deshabilitado) return;
    setCargando(true);
    try {
      const { activo } = await listarEquipo();
      setEquipoGuardian(activo);
      setIdsSeleccionados(activo.filter((criatura) => criatura.vida > 0).slice(0, 3).map(({ id }) => id));
      setTipoDesafio(tipo);
    } catch (err) {
      alError(err);
    } finally {
      setCargando(false);
    }
  }

  function cambiarSeleccion(id, seleccionado) {
    setIdsSeleccionados((actuales) => {
      const siguiente = seleccionado
        ? [...actuales, id]
        : actuales.filter((seleccionadoId) => seleccionadoId !== id);
      return equipoGuardian
        .filter((criatura) => siguiente.includes(criatura.id))
        .map(({ id: criaturaId }) => criaturaId);
    });
  }

  async function iniciarDesafio() {
    const criaturasIds = equipoGuardian
      .filter((criatura) => idsSeleccionados.includes(criatura.id))
      .map(({ id }) => id);
    if (
      criaturasIds.length < 1
      || criaturasIds.length > 3
      || cargando
      || !fichaGuardian
    ) return;

    setCargando(true);
    try {
      if (tipoDesafio === 'final') await alDesafiarFinal(criaturasIds);
      else await alDesafiar(criaturasIds);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <section className="ventana ventana--dialogo rpgui-container framed-grey" aria-label="Diálogo" aria-live="polite">
        <div className="dialogo__lectura">
          <p className="dialogo__texto">{zona.descripcion}</p>
          {resultado && (
            <div className={`dialogo__resultado dialogo__resultado--${resultado.tipo}`}>
              <p className="dialogo__mensaje">{resultado.texto}</p>
            </div>
          )}
        </div>

        {historial.length > 0 && (
          <details className="dialogo__memoria">
            <summary>Últimos resultados</summary>
            <ul className="dialogo__historial" tabIndex={0} aria-label="Últimos tres resultados">
              {historial.map((texto, indice) => (
                <li key={indice} className="dialogo__item">{texto}</li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {tipoDesafio && (
        <dialog className="seleccion-equipo" ref={dialogoGuardian} aria-labelledby="seleccion-equipo-titulo"
          onClose={() => setTipoDesafio(null)} onCancel={(evento) => { if (cargando) evento.preventDefault(); }}>
          <section className="seleccion-equipo__panel rpgui-container framed-golden">
          <h3 id="seleccion-equipo-titulo" className="ventana__titulo">
            {tipoDesafio === 'final' ? 'Preparar el desafío final' : 'Preparar combate contra el guardián'}
          </h3>
          <p>Elige de una a tres criaturas. La rotación seguirá el orden actual de tu equipo.</p>
          {(
            fichaGuardian ? (
              <aside className="preparacion-guardian" aria-label="Información para preparar el combate">
                <div className="preparacion-guardian__encabezado">
                  <ImagenCriatura id={fichaGuardian.criatura.id} nombre={fichaGuardian.criatura.nombre} />
                  <h4 className="preparacion-guardian__titulo">{fichaGuardian.criatura.nombre}</h4>
                </div>
                <dl className="preparacion-guardian__datos">
                  <div>
                    <dt>Tipo</dt>
                    <dd>{fichaGuardian.criatura.tipo}</dd>
                  </div>
                  <div>
                    <dt>Nivel</dt>
                    <dd>{fichaGuardian.guardian.nivel}</dd>
                  </div>
                  <div>
                    <dt>Encuentros salvajes en {zona.nombre}</dt>
                    <dd>{zona.nivelMin}–{zona.nivelMax}</dd>
                  </div>
                  {fichaGuardian.recomendacion && (
                    <div>
                      <dt>Nivel recomendado</dt>
                      <dd>{fichaGuardian.recomendacion.nivel}</dd>
                    </div>
                  )}
                </dl>
                <p className="preparacion-guardian__peligro">{fichaGuardian.criatura.descripcion}</p>
                <p>
                  <strong>Ventaja contra este guardián:</strong>{' '}
                  {fichaGuardian.ventajas.length > 0
                    ? fichaGuardian.ventajas.join(', ')
                    : 'No hay una ventaja de tipo registrada.'}
                </p>
                <p>
                  <strong>Tipos que deben tener precaución:</strong>{' '}
                  {fichaGuardian.precauciones.length > 0
                    ? fichaGuardian.precauciones.join(', ')
                    : 'Ninguno registrado.'}
                </p>
                {fichaGuardian.guardian.id === 'g1' && (
                  <p className="preparacion-guardian__iniciales">
                    <strong>Iniciales:</strong>{' '}
                    {fichaGuardian.inicialesFavorables.length > 0
                      && `favorables: ${fichaGuardian.inicialesFavorables.map(({ nombre }) => nombre).join(', ')}. `}
                    {fichaGuardian.inicialesEnPrecaucion.length > 0
                      && `Precaución: ${fichaGuardian.inicialesEnPrecaucion.map(({ nombre }) => nombre).join(', ')}. `}
                    {fichaGuardian.inicialesNeutrales.length > 0
                      && `Sin ventaja ni desventaja registrada: ${fichaGuardian.inicialesNeutrales.map(({ nombre }) => nombre).join(', ')}.`}
                  </p>
                )}
                {fichaGuardian.recomendacion && (
                  <p className="preparacion-guardian__consejo">{fichaGuardian.recomendacion.texto}</p>
                )}
              </aside>
            ) : (
              <p role="status">
                {errorCatalogo
                  ? 'No se pudo cargar la información del guardián.'
                  : catalogo
                    ? 'No se encontró la ficha del guardián en el catálogo.'
                    : 'Cargando la información del guardián…'}
              </p>
            )
          )}
          <fieldset className="seleccion-equipo__lista" disabled={cargando}>
            <legend>Equipo activo · {idsSeleccionados.length}/3 seleccionadas</legend>
            {equipoGuardian.map((criatura) => {
              const seleccionada = idsSeleccionados.includes(criatura.id);
              return (
                <label key={criatura.id} className="seleccion-equipo__criatura">
                  <input
                    type="checkbox"
                    checked={seleccionada}
                    disabled={criatura.vida <= 0 || (!seleccionada && idsSeleccionados.length >= 3)}
                    onChange={(evento) => cambiarSeleccion(criatura.id, evento.target.checked)}
                  />
                  <ImagenCriatura id={criatura.criaturaId} nombre={criatura.especie ?? criatura.nombre} />
                  <span><strong>{criatura.nombre}</strong><span>Nv {criatura.nivel} · HP {criatura.vida}/{criatura.vidaMax}</span>
                    {criatura.vida <= 0 && <span>Fuera de combate</span>}
                  </span>
                </label>
              );
            })}
          </fieldset>
          {equipoGuardian.every((criatura) => criatura.vida <= 0) && (
            <p role="status">No tienes criaturas activas disponibles para combatir.</p>
          )}
          <div className="seleccion-equipo__acciones">
            <button type="button" className="dialogo__accion" disabled={cargando} onClick={() => dialogoGuardian.current.close()}>
              Cancelar
            </button>
            <button
              type="button"
              className="dialogo__accion"
              disabled={
                cargando
                || idsSeleccionados.length < 1
                || idsSeleccionados.length > 3
                || !fichaGuardian
              }
              onClick={iniciarDesafio}
            >
              {cargando ? 'Iniciando…' : 'Iniciar combate'}
            </button>
          </div>
          </section>
        </dialog>
      )}

      <nav className="ventana ventana--comandos rpgui-container framed-grey" aria-label="Comandos">
        <h3 className="ventana__titulo">Comandos</h3>
        <ul className="comandos">
          {combatePendiente && (
            <li>
              <button
                ref={botonContinuar}
                type="button"
                className="comando comando--urgente rpgui-button"
                onClick={() => navegar('/combate')}
              >
                <IconoPixel nombre={encuentroNuevo ? 'espada' : 'alerta'} />
                <span className="comando__texto">{encuentroNuevo ? 'Iniciar combate' : 'Continuar combate'}</span>
              </button>
            </li>
          )}

          <li>
            <button
              type="button"
              className="comando comando--principal rpgui-button"
              disabled={deshabilitado}
              aria-disabled={cargando || undefined}
              aria-busy={cargando}
              onClick={alPulsarExplorar}
            >
              <IconoPixel nombre="explorar" />
              <span className="comando__texto">{cargando ? 'Procesando…' : 'Explorar'}</span>
            </button>
          </li>

          {guardian && (
            <li>
              <button
                type="button"
                className="comando rpgui-button"
                disabled={deshabilitado || cargando || guardian.derrotado}
                onClick={() => prepararDesafio('guardian')}
              >
                <IconoPixel nombre="espada" />
                <span className="comando__texto">
                  {guardian.derrotado ? 'Guardián vencido' : 'Desafiar guardián'}
                  <small className="comando__detalle">
                    {guardian.nombre} · nivel {guardian.nivel} · Sello: {guardian.sello}
                  </small>
                </span>
              </button>
            </li>
          )}

          {guardianFinal && (
            <li>
              <button
                type="button"
                className="comando rpgui-button"
                disabled={deshabilitado || cargando}
                onClick={() => prepararDesafio('final')}
              >
                <IconoPixel nombre="espada" />
                <span className="comando__texto">
                  Desafío final
                  <small className="comando__detalle">Enfrenta al guardián y completa la aventura</small>
                </span>
              </button>
            </li>
          )}

          {zona.tieneTienda && (
            <li>
              <button type="button" className="comando comando--tienda rpgui-button" onClick={() => navegar('/tienda')}>
                <IconoPixel nombre="tienda" />
                <span className="comando__texto">Ir a la tienda</span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
