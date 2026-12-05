import Boton from './Boton.jsx';
import Mensaje from './Mensaje.jsx';
import ImagenObjeto from './ImagenObjeto.jsx';

export default function AccionesCaptura({
  esferas = [],
  alCapturar,
  deshabilitado = false,
}) {
  const hayEsferas = esferas.some((esfera) => esfera.cantidad > 0);

  return (
    <>
      {!hayEsferas && <Mensaje tipo="info">No tienes esferas de captura disponibles.</Mensaje>}
      {esferas.length > 0 && (
        <div className="acciones-captura" data-agotadas={!hayEsferas}>
          {esferas.map((esfera) => (
            <Boton
              key={esfera.id}
              variante="principal"
              disabled={deshabilitado || esfera.cantidad <= 0}
              aria-label={`Capturar con ${esfera.nombre}, ${esfera.cantidad} disponibles`}
              onClick={() => alCapturar(esfera.id)}
            >
              <span className="acciones-captura__contenido">
                <ImagenObjeto id={esfera.id} tamano="md" />
                <span className="acciones-captura__etiqueta">Capturar con {esfera.nombre} ({esfera.cantidad})</span>
                <span className="acciones-captura__abreviada">{esfera.nombre} ×{esfera.cantidad}</span>
              </span>
            </Boton>
          ))}
        </div>
      )}
    </>
  );
}
