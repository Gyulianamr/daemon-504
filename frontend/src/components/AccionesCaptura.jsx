import Boton from './Boton.jsx';
import Mensaje from './Mensaje.jsx';
import ImagenObjeto from './ImagenObjeto.jsx';

export default function AccionesCaptura({
  esferas = [],
  alCapturar,
  deshabilitado = false,
}) {
  const hayEsferas = esferas.some((esfera) => esfera.cantidad > 0);

  if (!hayEsferas) {
    return (
      <Mensaje tipo="info">
        No tienes esferas de captura disponibles.
      </Mensaje>
    );
  }

  return (
    <div className="acciones-captura">
      {esferas.map((esfera) => (
        <Boton
          key={esfera.id}
          variante="principal"
          disabled={deshabilitado || esfera.cantidad <= 0}
          onClick={() => alCapturar(esfera.id)}
        >
          <span className="acciones-captura__contenido">
            <ImagenObjeto id={esfera.id} tamano="md" />
            <span>Capturar con {esfera.nombre} ({esfera.cantidad})</span>
          </span>
        </Boton>
      ))}
    </div>
  );
}
