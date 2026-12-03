// Ventana de diálogo (descripción, resultado actual y resultados anteriores) y menú de comandos
// (Explorar, Desafiar guardián, Tienda y Continuar combate). Va dentro de EscenaZona.
// El sorteo de la exploración lo hace el servidor; aquí solo se presenta.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { explorar } from '../js/servicios/exploracion.js';
import IconoPixel from './IconoPixel.jsx';
import '../css/panel-exploracion.css';

const MAXIMO_HISTORIAL = 10;

export default function PanelExploracion({
  zona,
  deshabilitado,
  combatePendiente = false,
  alExplorar,
  alError,
  alDesafiar,
}) {
  const navegar = useNavigate();
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(false);
  const guardian = zona.guardian;
  const botonContinuar = useRef(null);
  const estabaPendiente = useRef(combatePendiente);

  // Si la exploración termina en un combate, el foco pasa a «Continuar combate»: con teclado
  // el botón Explorar queda deshabilitado y el foco se perdería.
  useEffect(() => {
    if (combatePendiente && !estabaPendiente.current) botonContinuar.current?.focus();
    estabaPendiente.current = combatePendiente;
  }, [combatePendiente]);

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

  return (
    <>
      <section className="ventana ventana--dialogo rpgui-container framed-grey" aria-label="Diálogo" aria-live="polite">
        <p className="dialogo__texto">{zona.descripcion}</p>

        {resultado && (
          <div className={`dialogo__resultado dialogo__resultado--${resultado.tipo}`}>
            <p className="dialogo__mensaje">{resultado.texto}</p>
            {resultado.tipo === 'criatura' && (
              <button type="button" className="dialogo__accion rpgui-button" onClick={() => navegar('/combate')}>
                Ir al combate
              </button>
            )}
          </div>
        )}

        {historial.length > 0 && (
          <>
            <h3 className="dialogo__titulo">Últimos resultados</h3>
            <ul className="dialogo__historial">
              {historial.map((texto, indice) => (
                <li key={indice} className="dialogo__item">{texto}</li>
              ))}
            </ul>
          </>
        )}
      </section>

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
                <IconoPixel nombre="alerta" />
                <span className="comando__texto">Continuar combate</span>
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
                disabled={deshabilitado || guardian.derrotado}
                onClick={alDesafiar}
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

          {zona.tieneTienda && (
            <li>
              <button type="button" className="comando rpgui-button" onClick={() => navegar('/tienda')}>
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
