import IconoPixel from './IconoPixel.jsx';
import '../css/destinos-ruta.css';

// Misión activa: el «siguiente objetivo» real (GET /api/progreso → siguiente) como diario de misiones.
// siguiente = { zona: { nombre }, accion, selloFaltante } o null cuando ya se tienen todos los sellos.
export default function MisionActiva({ siguiente }) {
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

  const esDesafioFinal = siguiente.tipo === 'final';

  return (
    <section className="ventana mision" aria-label="Misión activa">
      <h2 className="mision__titulo">Misión activa</h2>
      <p className="mision__zona">{siguiente.zona.nombre}</p>
      <p className="mision__texto">{siguiente.accion}</p>
      <div className="mision__sello">
        <IconoPixel nombre={esDesafioFinal ? 'espada' : 'sello-vacio'} tamano={32} />
        <div>
          <span className="mision__etiqueta">{esDesafioFinal ? 'Objetivo final' : 'Sello que falta'}</span>
          <strong className="mision__nombre-sello">{siguiente.selloFaltante}</strong>
        </div>
      </div>
    </section>
  );
}
