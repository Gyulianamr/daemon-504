import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cargarDatos } from '../js/datos.js';
import { construirCaminos, construirTerritorios } from '../js/mapaMundoLayout.js';
import { obtenerZonaActual, moverA } from '../js/servicios/mundo.js';
import { obtenerProgreso } from '../js/servicios/progreso.js';
import { desafiarFinal, desafiarGuardian } from '../js/servicios/combate.js';
import { useCargar } from '../js/utils/useCargar.js';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import Boton from '../components/Boton.jsx';
import Cargando from '../components/Cargando.jsx';
import DestinosVisual from '../components/DestinosVisual.jsx';
import EscenaZona from '../components/EscenaZona.jsx';
import Mensaje from '../components/Mensaje.jsx';
import PanelExploracion from '../components/PanelExploracion.jsx';
import MisionActiva from '../components/MisionActiva.jsx';
import RutaMundo from '../components/RutaMundo.jsx';
import '../css/exploracion.css';

export default function Exploracion() {
  const navegar = useNavigate();
  const { refrescar } = useSesion();
  const { datos, cargando, error, recargar } = useCargar(obtenerZonaActual);
  const { datos: progreso, error: errorProgreso, recargar: recargarProgreso } = useCargar(obtenerProgreso);
  const { datos: catalogo, error: errorCatalogo } = useCargar(cargarDatos);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  // Estados, conexiones y requisitos: los mismos que usa el mapa del mundo (catálogo + progreso reales).
  const territorios = useMemo(
    () => (catalogo && progreso ? construirTerritorios(catalogo, progreso) : []),
    [catalogo, progreso],
  );
  const caminos = useMemo(
    () => (catalogo ? construirCaminos(catalogo, territorios) : []),
    [catalogo, territorios],
  );


  if (cargando && !datos) return <Cargando />;
  if (error && !datos) return <Mensaje tipo="error">{error.message}</Mensaje>;

  const { zona, destinos, combatePendiente } = datos;
  const bloqueado = ocupado || combatePendiente;


  async function actualizar() {
    await Promise.all([recargar(), recargarProgreso()]);
    await refrescar();
  }

  async function ejecutar(accion) {
    setOcupado(true);
    setAviso('');
    try {
      await accion();
    } catch (err) {
      setAviso(err.message);
    } finally {
      setOcupado(false);
    }
  }

  const viajar = (destinoId) =>
    ejecutar(async () => {
      await moverA(destinoId);
      await actualizar();
    });

  const desafiar = (criaturasIds) =>
    ejecutar(async () => {
      await desafiarGuardian(criaturasIds);
      await refrescar();
      navegar('/combate');
    });

  const desafiarFinalActual = (criaturasIds) =>
    ejecutar(async () => {
      await desafiarFinal(criaturasIds);
      await refrescar();
      navegar('/combate');
    });

  const alExplorar = () => {
    setAviso('');
    actualizar().catch((err) => setAviso(err.message));
  };

  return (
    <div className="pila">
      <div className="encabezado-pagina">
        <h1>Exploración</h1>
        <Boton variante="secundario" onClick={() => navegar('/mapa')}>
          Ver mapa del mundo
        </Boton>
      </div>

      <Mensaje tipo="error">{aviso || (error && error.message) || (errorProgreso && errorProgreso.message) || (errorCatalogo && errorCatalogo.message)}</Mensaje>

      <EscenaZona zona={zona} combatePendiente={combatePendiente}>
        <PanelExploracion
          zona={zona}
          catalogo={catalogo}
          errorCatalogo={errorCatalogo}
          deshabilitado={bloqueado}
          combatePendiente={combatePendiente}
          guardianFinal={progreso?.siguiente?.tipo === 'final' && progreso.siguiente.estasEnLaZonaDelGuardian
            ? progreso.siguiente.guardian
            : null}
          alExplorar={alExplorar}
          alError={(err) => setAviso(err.message)}
          alDesafiar={desafiar}
          alDesafiarFinal={desafiarFinalActual}
        />
      </EscenaZona>

      <div className="exploracion">
        {territorios.length > 0 && (
          <DestinosVisual
            key={zona.id}
            destinos={destinos}
            territorios={territorios}
            combatePendiente={combatePendiente}
            ocupado={ocupado}
            alViajar={viajar}
          />
        )}

        {progreso && <MisionActiva siguiente={progreso.siguiente} />}

        {territorios.length > 0 && (
          <div className="exploracion__zonas">
            <RutaMundo territorios={territorios} caminos={caminos} sellos={progreso.sellos} />
          </div>
        )}
      </div>
    </div>
  );
}
