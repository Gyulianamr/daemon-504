import { useEffect, useRef, useState } from 'react';
import { ETIQUETA_ESTADO } from '../js/mapaMundoLayout.js';
import { estiloFondoZona } from '../js/utils/zonas.js';
import Boton from './Boton.jsx';
import IconoPixel from './IconoPixel.jsx';
import Tarjeta from './Tarjeta.jsx';
import '../css/destinos-ruta.css';

// Destinos como teselas ilustradas. Tocar una tesela SOLO la selecciona; el viaje ocurre únicamente
// al pulsar «Viajar» en el panel de confirmación. Los estados, requisitos y guardianes vienen de
// construirTerritorios (mapaMundoLayout.js); el servidor vuelve a validar cada viaje.
//   destinos: lista de GET /api/mundo/actual (a dónde se puede ir desde aquí)
//   territorios: construirTerritorios(catalogo, progreso)
export default function DestinosVisual({ destinos, territorios, combatePendiente, ocupado, alViajar }) {
  const [seleccionId, setSeleccionId] = useState(null);
  const contenedor = useRef(null);
  const porId = Object.fromEntries(territorios.map((t) => [t.id, t]));
  const destino = destinos.find((d) => d.id === seleccionId);
  const territorio = destino ? porId[destino.id] : null;

  // Al elegir una región el foco pasa al panel de confirmación (con teclado y lector de pantalla).
  useEffect(() => {
    if (!seleccionId) return;
    contenedor.current?.querySelector('[data-confirmar]:not(:disabled), [data-cancelar]')?.focus();
  }, [seleccionId]);

  function cancelar() {
    const id = seleccionId;
    setSeleccionId(null);
    document.getElementById(`destino-${id}`)?.focus();
  }

  function alTeclado(evento) {
    if (evento.key === 'Escape' && seleccionId) {
      evento.preventDefault();
      cancelar();
    }
  }

  function confirmar() {
    if (ocupado || !territorio || territorio.bloqueada || combatePendiente) return;
    alViajar(territorio.id);
  }

  return (
    <Tarjeta titulo="Destinos" subtitulo="Elige una región. Solo viajarás cuando lo confirmes.">
      <div className="destinos-visual" ref={contenedor} onKeyDown={alTeclado}>
        <ul className="destinos-visual__lista">
          {destinos.map((d) => {
            const t = porId[d.id];
            if (!t) return null;
            const elegido = d.id === seleccionId;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  id={`destino-${d.id}`}
                  className={`destino-tesela destino-tesela--${t.estado}${elegido ? ' destino-tesela--elegida' : ''}`}
                  aria-pressed={elegido}
                  aria-label={`${d.nombre}, niveles ${d.nivelMin} a ${d.nivelMax}. ${ETIQUETA_ESTADO[t.estado]}`}
                  onClick={() => setSeleccionId(d.id)}
                >
                  <span className="destino-tesela__imagen" style={estiloFondoZona(d.id)} aria-hidden="true" />
                  {(t.bloqueada || t.estado === 'completada') && (
                    <span className="destino-tesela__marca" aria-hidden="true">
                      <IconoPixel nombre={t.bloqueada ? 'candado' : 'check'} tamano={22} />
                    </span>
                  )}
                  <span className="destino-tesela__texto" aria-hidden="true">
                    <strong>{d.nombre}</strong>
                    <small>
                      Niveles {d.nivelMin}–{d.nivelMax}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="ventana destinos-visual__confirmar" role="region" aria-live="polite" aria-label="Confirmar viaje">
          {!territorio && (
            <p className="texto-suave">Elige una región para ver su detalle antes de viajar.</p>
          )}

          {territorio && (
            <>
              <h3 className="destinos-visual__titulo">
                {territorio.bloqueada ? territorio.nombre : `¿Viajar a ${territorio.nombre}?`}
              </h3>
              <p className="destinos-visual__datos">
                Niveles {territorio.nivelMin}–{territorio.nivelMax} · {ETIQUETA_ESTADO[territorio.estado]}
              </p>
              <p>{territorio.descripcion}</p>

              {territorio.bloqueada && (
                <p className="destinos-visual__aviso">
                  Te falta: {territorio.requisito}
                  {territorio.guardianRequisito &&
                    `. Lo entrega ${territorio.guardianRequisito.nombre} (nivel ${territorio.guardianRequisito.nivel}) en ${territorio.guardianRequisito.zonaNombre}`}
                  .
                </p>
              )}

              {!territorio.bloqueada && combatePendiente && (
                <p className="destinos-visual__aviso">Termina el combate antes de moverte.</p>
              )}

              <div className="fila">
                {!territorio.bloqueada && (
                  <Boton
                    variante="principal"
                    data-confirmar
                    disabled={combatePendiente}
                    aria-disabled={ocupado || undefined}
                    onClick={confirmar}
                  >
                    {ocupado ? 'Viajando…' : `Viajar a ${territorio.nombre}`}
                  </Boton>
                )}
                <Boton variante="secundario" data-cancelar onClick={cancelar}>
                  {territorio.bloqueada ? 'Cerrar' : 'Cancelar'}
                </Boton>
              </div>
            </>
          )}
        </div>
      </div>
    </Tarjeta>
  );
}
