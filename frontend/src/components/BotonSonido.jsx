import { useState } from 'react';
import Boton from './Boton.jsx';
import { estaSilenciado, reproducirSonido, silenciar } from '../js/combate/sonidoCombate.js';

// Activa o silencia los sonidos del combate. La preferencia se recuerda en este navegador.
export default function BotonSonido() {
  const [silenciado, setSilenciado] = useState(estaSilenciado());

  function alternar() {
    const nuevo = !silenciado;
    silenciar(nuevo);
    setSilenciado(nuevo);
    if (!nuevo) reproducirSonido('prueba');
  }

  return (
    <Boton
      className="combate__sonido"
      variante="secundario"
      pequeno
      aria-pressed={!silenciado}
      aria-label={silenciado ? 'Activar el sonido del combate' : 'Silenciar el sonido del combate'}
      onClick={alternar}
    >
      {silenciado ? 'Sonido: no' : 'Sonido: sí'}
    </Boton>
  );
}
