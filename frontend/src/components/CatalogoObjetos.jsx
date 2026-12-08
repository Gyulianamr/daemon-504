/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jenifer Padilla
 * Tarea A6-02 · Rama: feature/a6-progreso · Fecha límite: lunes 30 de noviembre
 * Commit: "feat(inventario): pestañas Mis objetos y Catálogo"
 * ═══════════════════════════════════════════════════════════════════ */
import { listarObjetosCatalogo } from '../js/servicios/progreso.js';
import { useCargar } from '../js/utils/useCargar.js';
import Tarjeta from './Tarjeta.jsx';
import ImagenObjeto from './ImagenObjeto.jsx';
import Mensaje from './Mensaje.jsx';
import Cargando from './Cargando.jsx';
import '../css/catalogo-objetos.css';

const utilidad = (objeto) =>
  objeto.tipo === 'curacion'
    ? 'Se usa desde la pestaña «Mis objetos» sobre una criatura herida.'
    : 'Se usa en un combate para intentar capturar una criatura.';

export default function CatalogoObjetos({ inventario }) {
  const { datos, cargando, error } = useCargar(listarObjetosCatalogo);

  if (cargando && !datos) return <Cargando />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  return (
    <div className="rejilla rejilla--3 bolsa__catalogo">
      {datos.map((objeto) => {
        const tiene = inventario.find((o) => o.id === objeto.id)?.cantidad ?? 0;
        return (
          <Tarjeta key={objeto.id} titulo={objeto.nombre} subtitulo={`Precio: ${objeto.precio} bytes`}>
            <ImagenObjeto id={objeto.id} tamano="lg" />
            <p>{objeto.descripcion}</p>
            <p className="texto-suave">Utilidad: {utilidad(objeto)}</p>
            <ul className="catalogo__origen">
              {objeto.seEncuentra && <li>Se encuentra al explorar.</li>}
              {objeto.vendidoEn.length > 0 && <li>Se vende en: {objeto.vendidoEn.map((z) => z.zonaNombre).join(', ')}.</li>}
            </ul>
            <p className={tiene > 0 ? 'catalogo__tienes' : 'catalogo__no-tienes'}>
              {tiene > 0 ? `Tienes ${tiene}` : 'Sin existencias'}
            </p>
          </Tarjeta>
        );
      })}
    </div>
  );
}