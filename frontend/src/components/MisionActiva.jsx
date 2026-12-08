import { buscarCriatura, buscarZona } from '../js/datos.js';
import IconoPixel from './IconoPixel.jsx';
import '../css/destinos-ruta.css';

// Misión activa: el «siguiente objetivo» real (GET /api/progreso → siguiente) como diario de misiones.
// siguiente = { zona: { nombre }, accion, selloFaltante } o null cuando ya se tienen todos los sellos.
export default function MisionActiva({ siguiente, catalogo, combatePendiente }) {
  if (!siguiente) {
    return (
      <section className="ventana mision mision--cumplida" aria-label="Misión activa">
        <h2 className="mision__titulo">Misión cumplida</h2>
        <div className="mision__sello">
          <IconoPixel nombre="sello" tamano={32} />
          <p className="mision__texto">Has conseguido todos los sellos</p>
        </div>
      </section>
    );
  }

  const { guardian, selloFaltante, zona } = siguiente;
  const esDesafioFinal = siguiente.tipo === 'final';
  const criaturaId = catalogo && guardian?.zonaId
    ? buscarZona(catalogo, guardian.zonaId)?.guardian?.criaturaId
    : undefined;
  const nombreGuardian = guardian?.nombre ?? (criaturaId ? buscarCriatura(catalogo, criaturaId)?.nombre : null);
  const destino = guardian?.zonaNombre ?? (esDesafioFinal ? zona.nombre : null);

  return (
    <section className="ventana mision" aria-label="Misión activa">
      <h2 className="mision__titulo">Misión activa</h2>
      <div className="mision__sello">
        <IconoPixel nombre={esDesafioFinal ? 'espada' : (guardian?.id ?? 'sello-vacio')} tamano={32} />
        <div>
          <span className="mision__etiqueta">Objetivo</span>
          <strong className="mision__nombre-sello">{esDesafioFinal ? selloFaltante : 'Recuperar el ' + selloFaltante}</strong>
        </div>
      </div>
      {destino && <p className="mision__texto"><strong>Destino:</strong> {destino}</p>}
      {guardian && (
        <p className="mision__texto">
          <strong>Guardián:</strong> {nombreGuardian ? nombreGuardian + ' · ' : ''}Nivel {guardian.nivel}
        </p>
      )}
      {!esDesafioFinal && <p className="mision__texto"><strong>Desbloquea:</strong> {zona.nombre}</p>}
      {combatePendiente && <p className="mision__texto">Termina tu combate.</p>}
    </section>
  );
}
