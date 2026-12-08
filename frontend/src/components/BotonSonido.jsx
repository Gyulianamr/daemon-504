import { useSyncExternalStore } from 'react';
import Boton from './Boton.jsx';
import { reproducirSonido } from '../js/combate/sonidoCombate.js';
import { ajustar, leerAudio, suscribir } from '../js/audio/contextoAudio.js';

// Activa o silencia los efectos de sonido del combate (la música tiene su propio control en ControlAudio).
// Comparte el estado con ControlAudio, por eso los dos botones siempre coinciden.
export default function BotonSonido() {
  const { efectosActivos } = useSyncExternalStore(suscribir, leerAudio);

  function alternar() {
    ajustar({ efectosActivos: !efectosActivos });
    if (!efectosActivos) reproducirSonido('prueba');
  }

  return (
    <Boton
      className="combate__sonido"
      variante="secundario"
      pequeno
      aria-pressed={efectosActivos}
      aria-label={efectosActivos ? 'Silenciar los efectos de sonido' : 'Activar los efectos de sonido'}
      onClick={alternar}
    >
      {efectosActivos ? 'Efectos: sí' : 'Efectos: no'}
    </Boton>
  );
}
