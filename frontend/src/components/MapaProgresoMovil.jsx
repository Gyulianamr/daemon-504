import { useMemo, useState } from 'react';
import MapaInteractivo from './MapaInteractivo.jsx';
import LeyendaMapa from './LeyendaMapa.jsx';
import PanelTerritorio from './PanelTerritorio.jsx';
import { construirTerritorios, construirCaminos } from '../js/mapaMundoLayout.js';
import '../css/mapa-mundo-vista.css';

// Mapa de zonas de la pantalla Progreso para celulares (menos de 768 px).
// Reutiliza el mapa interactivo de /mapa: ocupa todo el ancho, sin scroll horizontal, con marcadores
// de toque cómodo y el panel de información debajo. Es de solo lectura: aquí no se viaja.
// No pide datos nuevos: usa el catálogo y el progreso que ya carga Progreso.jsx.
export default function MapaProgresoMovil({ catalogo, progreso }) {
  const [seleccionId, setSeleccionId] = useState(null);
  const territorios = useMemo(() => construirTerritorios(catalogo, progreso), [catalogo, progreso]);
  const caminos = useMemo(() => construirCaminos(catalogo, territorios), [catalogo, territorios]);

  const idElegido = seleccionId ?? progreso.zonaActual.id;
  const elegido = territorios.find((t) => t.id === idElegido) ?? territorios[0];
  if (!elegido) return null;

  return (
    <section className="pila" aria-labelledby="progreso-mapa-titulo">
      <div>
        <h2 id="progreso-mapa-titulo">Mapa de zonas</h2>
        <p className="texto-suave">Estás en {progreso.zonaActual.nombre} · toca una zona para ver su información</p>
      </div>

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
          <PanelTerritorio territorio={elegido} soloLectura />
        </div>
      </div>
    </section>
  );
}
