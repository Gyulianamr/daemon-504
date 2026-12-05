import { estiloFondoZona } from '../js/utils/zonas.js';
import IconoPixel from './IconoPixel.jsx';
import '../css/escena.css';

// Escena de la región actual: la ilustración es el escenario y la interfaz (placa, evento,
// ventana de diálogo y comandos) va encima en escritorio y debajo en celular.
export default function EscenaZona({ zona, combatePendiente = false, mision, children }) {
  return (
    <section className="escena" aria-label={`Escena de ${zona.nombre}`}>
      <div
        className="escena__fondo"
        style={estiloFondoZona(zona.id)}
        role="img"
        aria-label={`Paisaje de ${zona.nombre}`}
      />

      <div className="escena__interfaz">
        <header className="escena__placa">
          <span className="escena__etiqueta">Región actual</span>
          <h2 className="escena__nombre">{zona.nombre}</h2>
          <span className="escena__nivel">
            Niveles {zona.nivelMin}–{zona.nivelMax}
          </span>
        </header>

        <div className="escena__estado">
          {mision}
          {combatePendiente && (
            <div className="escena__evento" role="status">
              <IconoPixel nombre="alerta" tamano={36} />
              <div className="escena__evento-texto">
                <strong>¡Combate pendiente!</strong>
                <span>Termínalo antes de explorar o viajar.</span>
              </div>
            </div>
          )}
        </div>

        {children}
      </div>
    </section>
  );
}
