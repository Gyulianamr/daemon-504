import relatos from '../data/cronicas.json';
import '../css/cronicas.css';

export default function Epilogo() {
  return (
    <section className="epilogo" aria-label="Aventura completada">
      <p className="epilogo__marca">DAEMON 504 · Aventura completada</p>
      <h2>{relatos.epilogo.titulo}</h2>
      {relatos.epilogo.parrafos.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}
    </section>
  );
}
