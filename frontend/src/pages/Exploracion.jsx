import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerZonaActual, moverA } from '../js/servicios/mundo.js';
import { obtenerProgreso } from '../js/servicios/progreso.js';
import { desafiarGuardian } from '../js/servicios/combate.js';
import { useCargar } from '../js/utils/useCargar.js';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import Boton from '../components/Boton.jsx';
import Cargando from '../components/Cargando.jsx';
import Destinos from '../components/Destinos.jsx';
import EscenaZona from '../components/EscenaZona.jsx';
import Mensaje from '../components/Mensaje.jsx';
import ListaZonas from '../components/ListaZonas.jsx';
import PanelExploracion from '../components/PanelExploracion.jsx';
import SiguienteObjetivo from '../components/SiguienteObjetivo.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import '../css/exploracion.css';

export default function Exploracion() {
  const navegar = useNavigate();
  const { refrescar } = useSesion();
  const { datos, cargando, error, recargar } = useCargar(obtenerZonaActual);
  const { datos: progreso, error: errorProgreso, recargar: recargarProgreso } = useCargar(obtenerProgreso);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  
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

  const desafiar = () =>
    ejecutar(async () => {
      await desafiarGuardian();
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

      <Mensaje tipo="error">{aviso || (error && error.message) || (errorProgreso && errorProgreso.message)}</Mensaje>

      <EscenaZona zona={zona} combatePendiente={combatePendiente}>
        <PanelExploracion
          zona={zona}
          deshabilitado={bloqueado}
          combatePendiente={combatePendiente}
          alExplorar={alExplorar}
          alError={(err) => setAviso(err.message)}
          alDesafiar={desafiar}
        />
      </EscenaZona>

      <div className="exploracion">
        <Tarjeta titulo="Destinos">
          <Destinos destinos={destinos} zonas={progreso?.zonas} alMover={viajar} ocupado={bloqueado} />
        </Tarjeta>

        {progreso && <SiguienteObjetivo siguiente={progreso.siguiente} />}

        {progreso && (
          <div className="exploracion__zonas">
            <ListaZonas progreso={progreso} />
          </div>
        )}
      </div>
    </div>
  );
}
