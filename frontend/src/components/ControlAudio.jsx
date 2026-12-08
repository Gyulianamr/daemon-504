import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { ajustar, leerAudio, suscribir } from '../js/audio/contextoAudio.js';
import '../css/control-audio.css';

// Control de audio disponible en todas las pantallas: música y efectos se activan y se ajustan por separado.
// Las preferencias se guardan en este navegador (ver contextoAudio.js).
export default function ControlAudio() {
  const audio = useSyncExternalStore(suscribir, leerAudio);
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef(null);
  const boton = useRef(null);
  const idPanel = useId();

  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarFuera = (evento) => {
      if (raiz.current && !raiz.current.contains(evento.target)) setAbierto(false);
    };
    const cerrarConEscape = (evento) => {
      if (evento.key === 'Escape') {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarConEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarConEscape);
    };
  }, [abierto]);

  const filas = [
    { id: 'musica', texto: 'Música', activo: audio.musicaActiva, volumen: audio.volumenMusica, clave: 'musicaActiva', claveVolumen: 'volumenMusica' },
    { id: 'efectos', texto: 'Efectos', activo: audio.efectosActivos, volumen: audio.volumenEfectos, clave: 'efectosActivos', claveVolumen: 'volumenEfectos' },
  ];

  return (
    <div className="control-audio" ref={raiz}>
      <button
        type="button"
        ref={boton}
        className="control-audio__boton"
        aria-expanded={abierto}
        aria-controls={idPanel}
        aria-label="Audio: música y efectos"
        onClick={() => setAbierto((valor) => !valor)}
      >
        <span aria-hidden="true">♪</span>
      </button>

      {abierto && (
        <div className="control-audio__panel" id={idPanel} role="group" aria-label="Opciones de audio">
          {filas.map((fila) => (
            <div className="control-audio__fila" key={fila.id}>
              <label className="control-audio__interruptor">
                <input
                  type="checkbox"
                  role="switch"
                  checked={fila.activo}
                  onChange={(evento) => ajustar({ [fila.clave]: evento.target.checked })}
                />
                <span>{fila.texto}</span>
              </label>
              <input
                type="range"
                className="control-audio__volumen"
                min="0"
                max="100"
                step="5"
                value={Math.round(fila.volumen * 100)}
                disabled={!fila.activo}
                aria-label={`Volumen de ${fila.id === 'musica' ? 'la música' : 'los efectos'}`}
                aria-valuetext={`${Math.round(fila.volumen * 100)} %`}
                onChange={(evento) => ajustar({ [fila.claveVolumen]: Number(evento.target.value) / 100 })}
              />
              <output className="control-audio__valor">{Math.round(fila.volumen * 100)}%</output>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
