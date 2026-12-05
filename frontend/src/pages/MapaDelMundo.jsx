import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cargarDatos } from '../js/datos.js';
import { construirCaminos, construirTerritorios } from '../js/mapaMundoLayout.js';
import { moverA } from '../js/servicios/mundo.js';
import { obtenerProgreso } from '../js/servicios/progreso.js';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import { useCargar } from '../js/utils/useCargar.js';
import Boton from '../components/Boton.jsx';
import Cargando from '../components/Cargando.jsx';
import LeyendaMapa from '../components/LeyendaMapa.jsx';
import MapaInteractivo from '../components/MapaInteractivo.jsx';
import Mensaje from '../components/Mensaje.jsx';
import PanelTerritorio from '../components/PanelTerritorio.jsx';
import '../css/mapa-mundo-vista.css';

// Los datos reales: catálogo (zonas y guardianes) + progreso del jugador (estado de cada zona).
const cargarTodo = async () => {
  const [catalogo, progreso] = await Promise.all([cargarDatos(), obtenerProgreso()]);
  return { catalogo, progreso };
};

export default function MapaDelMundo() {
  const navegar = useNavigate();
  const { refrescar } = useSesion();
  const { datos, cargando, error, recargar } = useCargar(cargarTodo);
  const [seleccionId, setSeleccionId] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  const territorios = useMemo(
    () => (datos ? construirTerritorios(datos.catalogo, datos.progreso) : []),
    [datos],
  );
  const caminos = useMemo(
    () => (datos ? construirCaminos(datos.catalogo, territorios) : []),
    [datos, territorios],
  );

  if (cargando && !datos) return <Cargando />;
  if (error && !datos) return <Mensaje tipo="error">{error.message}</Mensaje>;

  const { progreso } = datos;
  const idElegido = seleccionId ?? progreso.zonaActual.id;
  const elegido = territorios.find((t) => t.id === idElegido) ?? territorios[0];
  const desbloqueados = territorios.filter((t) => !t.bloqueada).length;

  async function viajar(destinoId) {
    setOcupado(true);
    setAviso('');
    try {
      await moverA(destinoId);
      await recargar();
      await refrescar();
      setSeleccionId(destinoId);
    } catch (err) {
      setAviso(err.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="pila atlas">
      <div className="encabezado-pagina">
        <div>
          <h1>Mapa del mundo</h1>
          <p className="texto-suave">
            Estás en {progreso.zonaActual.nombre} · {desbloqueados} de {territorios.length} territorios desbloqueados ·{' '}
            {progreso.sellos.obtenidos} de {progreso.sellos.total} sellos
          </p>
        </div>
        <Boton variante="secundario" onClick={() => navegar('/exploracion')}>
          Volver a explorar
        </Boton>
      </div>

      <Mensaje tipo="error">{aviso || (error && error.message)}</Mensaje>

      <div className="mapa-vista">
        <div className="mapa-vista__lienzo">
          <div className="mapa-vista__marco">
            <MapaInteractivo
              territorios={territorios}
              caminos={caminos}
              seleccionadoId={elegido.id}
              alSeleccionar={setSeleccionId}
            />
          </div>
          <LeyendaMapa />
        </div>

        <div className="mapa-vista__panel">
          <PanelTerritorio
            territorio={elegido}
            combatePendiente={progreso.combatePendiente}
            ocupado={ocupado}
            alViajar={viajar}
          />
        </div>
      </div>
    </div>
  );
}
