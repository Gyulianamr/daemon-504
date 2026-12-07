import Boton from './Boton.jsx';
import IconoPixel from './IconoPixel.jsx';
import { useEffect, useRef, useState } from 'react';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import '../css/hud-menu.css';

// HUD del juego: jugador, Bytes, región actual y sellos (ranuras). Los datos son los mismos de siempre
// (personaje de la sesión); solo cambia cómo se presentan.
export default function BarraSuperior({ children }) {
  const { personaje, cerrarSesion } = useSesion();
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const dialogoSalida = useRef(null);

  useEffect(() => {
    const dialogo = dialogoSalida.current;
    if (!dialogo) return;
    if (confirmarSalida && !dialogo.open) dialogo.showModal();
    if (!confirmarSalida && dialogo.open) dialogo.close();
  }, [confirmarSalida]);

  if (!personaje) return null;

  const total = personaje.totalSellos;
  // Los desafíos desbloquean los sellos g1 a g4 en orden.
  const ranuras = Array.from({ length: total }, (_, i) => ({
    id: `g${i + 1}`,
    obtenido: i < personaje.sellos,
  }));

  return (
    <header className="barra-superior hud" aria-label="Estado del jugador">
      <div className="hud__contenido">
        <p className="hud__titulo">DAEMON 504</p>

        <dl className="hud__placas">
          <div className="hud__placa hud__placa--jugador">
            <dt className="hud__etiqueta">Jugador</dt>
            <dd className="hud__valor">
              <IconoPixel nombre="jugador" tamano={20} />
              <span className="hud__texto">{personaje.nombre}</span>
            </dd>
          </div>

          <div className="hud__placa hud__placa--bytes">
            <dt className="hud__etiqueta">Bytes</dt>
            <dd className="hud__valor">
              <IconoPixel nombre="tienda" tamano={20} />
              <span className="hud__texto">{personaje.bytes}</span>
            </dd>
          </div>

          <div className="hud__placa hud__placa--region">
            <dt className="hud__etiqueta">Región</dt>
            <dd className="hud__valor" title={personaje.zona}>
              <IconoPixel nombre="region" tamano={20} />
              <span className="hud__texto">{personaje.zona}</span>
            </dd>
          </div>

          <div className="hud__placa hud__placa--sellos">
            <dt className="hud__etiqueta">Sellos</dt>
            <dd className="hud__valor">
              <span className="hud__ranuras" role="img" aria-label={`${personaje.sellos} de ${total} sellos`}>
                {ranuras.map(({ id, obtenido }) => (
                  <IconoPixel key={id} nombre={obtenido ? id : 'sello-vacio'} tamano={22} />
                ))}
              </span>
              <span className="hud__texto hud__numero" aria-hidden="true">
                {personaje.sellos}/{total}
              </span>
            </dd>
          </div>
        </dl>

        {children}

        <Boton variante="secundario" pequeno className="hud__salir" onClick={() => setConfirmarSalida(true)}>
          Salir
        </Boton>
      </div>
      <dialog
        ref={dialogoSalida}
        className="confirmacion-salida"
        aria-labelledby="confirmacion-salida-titulo"
        onCancel={() => setConfirmarSalida(false)}
        onClose={() => setConfirmarSalida(false)}
      >
        <div className="confirmacion-salida__marco">
          <h2 id="confirmacion-salida-titulo">¿Seguro que deseas cerrar sesión?</h2>
          <div className="confirmacion-salida__acciones">
            <Boton variante="secundario" ancho onClick={() => setConfirmarSalida(false)}>
              Continuar jugando
            </Boton>
            <Boton variante="peligro" ancho onClick={cerrarSesion}>
              Cerrar sesión
            </Boton>
          </div>
        </div>
      </dialog>
    </header>
  );
}
