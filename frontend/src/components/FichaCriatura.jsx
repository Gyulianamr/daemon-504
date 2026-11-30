/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A5-06 · Rama: feature/a5-ficha · Fecha límite: domingo 29 de noviembre
 * Commit: "feat(ficha): componente de la ficha de referencia"
 * ═══════════════════════════════════════════════════════════════════ */
import { obtenerFicha } from '../js/servicios/ficha.js';
import { useCargar } from '../js/utils/useCargar.js';
import Cargando from './Cargando.jsx';
import Mensaje from './Mensaje.jsx';
import '../css/ficha-criatura.css';

const ESTADISTICAS = {
  hp: 'PS',
  ataque: 'Ataque',
  defensa: 'Defensa',
  ataqueEspecial: 'Ataque esp.',
  defensaEspecial: 'Defensa esp.',
  velocidad: 'Velocidad',
};


export default function FichaCriatura({ criaturaId }) {
  const { datos, cargando, error } = useCargar(() => obtenerFicha(criaturaId));

  if (cargando && !datos) return <Cargando texto="Consultando la ficha…" />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  return (
    <div className="ficha">
      <p className="ficha__titulo">
        Especie de referencia: <span className="ficha__especie">{datos.especieReferencia}</span>
      </p>
      <p className="texto-suave">
        {datos.tipos.join(' / ')} · Altura {datos.altura} m · Peso {datos.peso} kg
      </p>
      <ul className="ficha__estadisticas">
        {Object.entries(datos.estadisticasBase).map(([clave, valor]) => (
          <li key={clave}>
            <span>{ESTADISTICAS[clave] ?? clave}</span> <strong>{valor}</strong>
          </li>
        ))}
      </ul>
      <p className="texto-suave">Habilidades: {datos.habilidades.join(', ')}</p>
      <p className="texto-suave">Fuente: {datos.fuente}</p>
    </div>
  );
}