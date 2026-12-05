import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { MenuDesplegable } from '../components/Menu.jsx';
import IconoPixel from '../components/IconoPixel.jsx';
import { imagenZona } from '../js/utils/zonas.js';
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
  const [encuentroNuevo, setEncuentroNuevo] = useState(false);
  const zonaId = datos?.zona.id;
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [zonaId]);
  const [destinosMontados, setDestinosMontados] = useState(false);
  const dialogoDestinos = useRef(null);
  const botonDestinos = useRef(null);

  // Estados, conexiones y requisitos: los mismos que usa el mapa del mundo (catálogo + progreso reales).
  const territorios = useMemo(
    () => (catalogo && progreso ? construirTerritorios(catalogo, progreso) : []),
    [catalogo, progreso],
  );
  const caminos = useMemo(
    () => (catalogo ? construirCaminos(catalogo, territorios) : []),
    [catalogo, territorios],
  );


  if (cargando && !datos) return <div className="umbral umbral--estado"><Cargando /></div>;
  if (error && !datos) return <div className="umbral umbral--estado"><Mensaje tipo="error">{error.message}</Mensaje></div>;

  const { zona, destinos, combatePendiente } = datos;
  const encuentroActivo = combatePendiente || encuentroNuevo;
  const bloqueado = ocupado || encuentroActivo;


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

  function abrirDestinos() {
    setDestinosMontados(true);
    dialogoDestinos.current.showModal();
  }

  const viajar = (destinoId) =>
    ejecutar(async () => {
      await moverA(destinoId);
      dialogoDestinos.current?.close();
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

  const alExplorar = (resultado) => {
    setEncuentroNuevo(resultado.tipo === 'criatura');
    setAviso('');
    actualizar().catch((err) => setAviso(err.message));
  };

  const paisaje = imagenZona(zona.id);

  return (
    <div className="umbral" data-region={zona.id} data-combate-pendiente={encuentroActivo}>
      <div className="umbral__fondo" aria-hidden="true">
        {paisaje && <img className="escena__paisaje" src={paisaje} alt="" width="1600" height="900"
          fetchPriority="high" loading="eager" decoding="async" />}
        <span className="escena__ambiente" />
      </div>
      <EscenaZona zona={zona} combatePendiente={combatePendiente && !encuentroNuevo}
        mision={progreso && <MisionActiva siguiente={progreso.siguiente} catalogo={catalogo} combatePendiente={encuentroActivo} />}>
        <div className="umbral__accesos">
          <Link className="umbral__acceso" to="/equipo"><IconoPixel nombre="escudo" tamano={18} /> Equipo</Link>
          <Link className="umbral__acceso" to="/inventario"><IconoPixel nombre="pocion" tamano={18} /> Inventario</Link>
          <Link className="umbral__acceso" to="/progreso"><IconoPixel nombre="pergamino" tamano={18} /> Diario</Link>
          <MenuDesplegable claseBoton="umbral__acceso" />
        </div>

        <div className="umbral__aviso">
          <Mensaje tipo="error">{aviso || error?.message || errorProgreso?.message || errorCatalogo?.message}</Mensaje>
        </div>

        <PanelExploracion
          zona={zona}
          catalogo={catalogo}
          errorCatalogo={errorCatalogo}
          deshabilitado={bloqueado}
          combatePendiente={encuentroActivo}
          encuentroNuevo={encuentroNuevo}
          guardianFinal={progreso?.siguiente?.tipo === 'final' && progreso.siguiente.estasEnLaZonaDelGuardian
            ? progreso.siguiente.guardian
            : null}
          alExplorar={alExplorar}
          alError={(err) => setAviso(err.message)}
          alDesafiar={desafiar}
          alDesafiarFinal={desafiarFinalActual}
        />

        <div className="umbral__viajes">
          <button ref={botonDestinos} className="umbral__acceso" type="button" aria-haspopup="dialog"
            aria-controls="umbral-panel-destinos" onClick={abrirDestinos}>
            Destinos
          </button>
          <Link className="umbral__acceso" to="/mapa">Mapa mundial</Link>
        </div>
      </EscenaZona>

      <dialog id="umbral-panel-destinos" className="umbral__destinos" ref={dialogoDestinos} aria-labelledby="umbral-titulo-destinos"
        onClose={() => botonDestinos.current?.focus()}>
        <header className="umbral__destinos-cabecera">
          <h2 id="umbral-titulo-destinos">Destinos y conexiones</h2>
          <Boton variante="secundario" pequeno onClick={() => dialogoDestinos.current.close()}>Cerrar</Boton>
        </header>
        {destinosMontados && (territorios.length > 0 ? (
          <>
            <DestinosVisual
              key={zona.id}
              destinos={destinos}
              territorios={territorios}
              combatePendiente={encuentroActivo}
              ocupado={ocupado}
              alViajar={viajar}
            />
            {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
            <details className="umbral__conexiones">
              <summary>Ver diagrama de conexiones</summary>
              <RutaMundo territorios={territorios} caminos={caminos} sellos={progreso.sellos} />
            </details>
          </>
        ) : (
          errorProgreso || errorCatalogo
            ? <Mensaje tipo="error">{(errorProgreso || errorCatalogo).message}</Mensaje>
            : <Cargando texto="Consultando los destinos…" />
        ))}
      </dialog>
    </div>
  );
}
