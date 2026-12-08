import Boton from './Boton.jsx';
import Tarjeta from './Tarjeta.jsx';
import { ETIQUETA_ESTADO } from '../js/mapaMundoLayout.js';

// Información del territorio elegido y el botón de viaje.
// Las reglas de viaje las valida el servidor; aquí solo se explica por qué no se puede.
// Con soloLectura (pantalla Progreso) solo informa: no muestra el viaje ni sus avisos.
export default function PanelTerritorio({ territorio, combatePendiente, ocupado, alViajar, soloLectura = false }) {
  const t = territorio;
  const puedeViajar = !t.bloqueada && !t.esActual && t.vecina;

  return (
    <Tarjeta titulo={t.nombre} subtitulo={`Niveles recomendados ${t.nivelMin}–${t.nivelMax}`} destacada={t.esActual}>
      <div className="pila" aria-live="polite">
        <p>{t.descripcion}</p>

        <dl className="panel-territorio__datos">
          <div>
            <dt>Estado</dt>
            <dd>{ETIQUETA_ESTADO[t.estado]}</dd>
          </div>
          {t.guardian && (
            <div>
              <dt>Guardián</dt>
              <dd>
                {t.guardian.nombre} (nivel {t.guardian.nivel}){t.guardian.derrotado ? ' · Vencido' : ''}
              </dd>
            </div>
          )}
          {t.guardian && (
            <div>
              <dt>Sello</dt>
              <dd>
                {t.guardian.sello}
                {t.guardian.derrotado ? ' · Obtenido' : ''}
              </dd>
            </div>
          )}
        </dl>

        {t.bloqueada && (
          <p className="panel-territorio__requisito">
            Necesitas el {t.requisito}
            {t.guardianRequisito &&
              `: lo entrega ${t.guardianRequisito.nombre} (nivel ${t.guardianRequisito.nivel}) en ${t.guardianRequisito.zonaNombre}`}
            .
          </p>
        )}

        {!soloLectura && !t.bloqueada && !t.esActual && !t.vecina && (
          <p className="panel-territorio__requisito">Aún no está conectada con tu ubicación.</p>
        )}

        {!soloLectura && puedeViajar && combatePendiente && (
          <p className="panel-territorio__requisito">Termina el combate antes de moverte.</p>
        )}

        {!soloLectura && t.esActual && (
          <Boton variante="secundario" ancho disabled>
            Estás aquí
          </Boton>
        )}
        {!soloLectura && puedeViajar && (
          <Boton variante="principal" ancho disabled={ocupado || combatePendiente} onClick={() => alViajar(t.id)}>
            Viajar a esta región
          </Boton>
        )}
      </div>
    </Tarjeta>
  );
}
