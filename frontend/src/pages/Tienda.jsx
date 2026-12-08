import { useState } from 'react';
import { obtenerTienda, comprar, curarEquipo } from '../js/servicios/tienda.js';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import { useCargar } from '../js/utils/useCargar.js';
import Tarjeta from '../components/Tarjeta.jsx';
import Boton from '../components/Boton.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Cargando from '../components/Cargando.jsx';
import ImagenObjeto from '../components/ImagenObjeto.jsx';
import '../css/tienda.css';

const CANTIDADES = [1, 2, 3, 5, 10];

// Tienda y santuario. Solo funcionan en localidades; en zonas salvajes se indica que hay que volver a una.
export default function Tienda() {
  const { refrescar, actualizarBytes } = useSesion();
  const { datos, cargando, error, recargar, setDatos } = useCargar(obtenerTienda);
  const [cantidades, setCantidades] = useState({});
  const [aviso, setAviso] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [curando, setCurando] = useState(false);

  // Ejecuta comprar o curar, muestra el resultado y actualiza la pantalla y la barra superior.
  async function ejecutar(accion, objetoId) {
    if (ocupado) return;
    const curar = objetoId === undefined;
    setOcupado(true);
    if (curar) setCurando(true);
    setAviso(null);
    try {
      const resultado = await accion();
      setAviso({ tipo: 'exito', santuario: curar, texto: curar ? resultado : resultado.mensaje });
      if (!curar && Number.isInteger(resultado.existencias) && Number.isInteger(resultado.bytes)) {
        actualizarBytes(resultado.bytes);
        setDatos((actual) => ({
          ...actual,
          bytes: resultado.bytes,
          productos: actual.productos.map((p) => p.id === objetoId ? { ...p, tienes: resultado.existencias } : p),
        }));
      } else {
        await Promise.allSettled([recargar(), refrescar()]);
      }
    } catch (err) {
      setAviso({ tipo: 'error', santuario: curar, texto: err.message });
    } finally {
      setOcupado(false);
      setCurando(false);
    }
  }

  const cambiarCantidad = (objetoId, valor) => setCantidades({ ...cantidades, [objetoId]: Number(valor) });

  if (cargando && !datos) return <Cargando />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  if (!datos.esLocalidad) {
    return (
      <div className="pila puesto"><Tarjeta titulo="Tienda y santuario">
        <p>
          Estás en {datos.zona}. La tienda y el santuario solo están en las localidades (Valle del Encanto, Lago
          Sombrío y Ciudad Umbral).
        </p>
      </Tarjeta></div>
    );
  }

  const avisoSantuario = aviso?.santuario ? aviso : null;

  return (
    <div className="pila puesto">
      <div className="encabezado-pagina">
        <div><h1>Tienda</h1><p className="texto-suave">{datos.zona}</p></div>
        <strong className="tienda__bytes">{datos.bytes} bytes</strong>
      </div>
      <Mensaje tipo={aviso?.tipo} alCerrar={() => setAviso(null)}>
        {!avisoSantuario && aviso?.texto}
      </Mensaje>
      <div className="tienda">
        <Tarjeta titulo="Productos">
          <ul className="tienda__lista">
            {datos.productos.map((p) => {
              const cantidad = cantidades[p.id] || 1;
              const alcanza = datos.bytes >= p.precio * cantidad;
              return (
                <li key={p.id} className="tienda__objeto">
                  <div className="objeto-fila">
                    <ImagenObjeto id={p.id} />
                    <div>
                    <strong className="tienda__nombre">{p.nombre}</strong>
                    <p className="texto-suave">
                      {p.descripcion} · Tienes {p.tienes}
                    </p>
                    </div>
                  </div>
                  <span className="tienda__precio">{p.precio} bytes</span>
                  <select
                    className="tienda__cantidad"
                    aria-label={`Cantidad de ${p.nombre}`}
                    value={cantidad}
                    onChange={(e) => cambiarCantidad(p.id, e.target.value)}
                  >
                    {CANTIDADES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <Boton pequeno disabled={ocupado || !alcanza} onClick={() => ejecutar(() => comprar(p.id, cantidad), p.id)}>
                    Comprar
                  </Boton>
                </li>
              );
            })}
          </ul>
        </Tarjeta>
        <div className="santuario" data-estado={curando ? 'curando' : avisoSantuario?.tipo}>
          <Tarjeta titulo="Santuario" subtitulo="Curación gratuita">
            <div className="santuario__altar" aria-hidden="true">
              <span className="santuario__cristal" />
            </div>
            <p>Recupera toda la vida de tus criaturas, incluso las debilitadas.</p>
            <Mensaje tipo={avisoSantuario?.tipo} alCerrar={() => setAviso(null)}>
              {avisoSantuario?.texto}
            </Mensaje>
            <Boton onClick={() => ejecutar(curarEquipo)} cargando={curando} disabled={ocupado}>
              Curar equipo
            </Boton>
          </Tarjeta>
        </div>
      </div>
    </div>
  );
}
