import { useState } from 'react';

import {
  listarInventario,
  usarObjeto,
} from '../js/servicios/inventario.js';

import { listarEquipo } from '../js/servicios/equipo.js';
import { useCargar } from '../js/utils/useCargar.js';

import Boton from '../components/Boton.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Cargando from '../components/Cargando.jsx';
import CatalogoObjetos from '../components/CatalogoObjetos.jsx';
import ImagenObjeto from '../components/ImagenObjeto.jsx';

import '../css/inventario.css';

// Carga los objetos del inventario y las criaturas activas.
const cargarTodo = async () => ({
  objetos: await listarInventario(),
  equipo: (await listarEquipo()).activo,
});

// Pantalla para consultar y utilizar los objetos disponibles.
export default function Inventario() {
  const { datos, cargando, error, recargar } = useCargar(cargarTodo);

  const [objetoId, setObjetoId] = useState(null);
  const [criaturaId, setCriaturaId] = useState('');
  const [aviso, setAviso] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [pestana, setPestana] = useState('mis'); // «mis» objetos o «catalogo»

  // Muestra el indicador mientras se cargan los datos.
  if (cargando && !datos) return <Cargando />;

  // Muestra los errores al consultar el inventario.
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  // Utiliza un objeto sobre la criatura seleccionada.
  async function usar(objetoId) {
    if (!criaturaId) {
      setAviso({
        tipo: 'aviso',
        texto: 'Elige primero una criatura.',
      });
      return;
    }

    setOcupado(true);
    setAviso(null);

    try {
      const resultado = await usarObjeto(
        objetoId,
        Number(criaturaId),
      );

      setAviso({
        tipo: 'exito',
        texto: resultado,
      });

      // Actualiza las cantidades y la vida de las criaturas.
      await recargar();
    } catch (err) {
      setAviso({
        tipo: 'error',
        texto: err.message,
      });
    } finally {
      setOcupado(false);
    }
  }

  const objeto = datos.objetos.find((item) => item.id === objetoId) ?? datos.objetos[0];

  return (
    <div className="pila bolsa">
      <header className="bolsa__cabecera">
        <h1>Inventario</h1>
        <div className="pestanas" role="group" aria-label="Vista del inventario">
          <Boton pequeno aria-pressed={pestana === 'mis'} variante={pestana === 'mis' ? 'principal' : 'secundario'} onClick={() => setPestana('mis')}>Mis objetos</Boton>
          <Boton pequeno aria-pressed={pestana === 'catalogo'} variante={pestana === 'catalogo' ? 'principal' : 'secundario'} onClick={() => setPestana('catalogo')}>Catálogo</Boton>
        </div>
      </header>

      <Mensaje
        tipo={aviso?.tipo}
        alCerrar={() => setAviso(null)}
      >
        {aviso?.texto}
      </Mensaje>

      {pestana === 'mis' && (
        <div className="bolsa__distribucion rpgui-container framed-grey">
          <section className="bolsa__contenido" aria-labelledby="bolsa-titulo">
            <h2 id="bolsa-titulo">Bolsa</h2>
            <div className="bolsa__ranuras" role="group" aria-label="Objetos disponibles">
              {datos.objetos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="bolsa__ranura"
                  aria-pressed={objeto?.id === item.id}
                  onClick={() => setObjetoId(item.id)}
                >
                  <ImagenObjeto id={item.id} />
                  <strong>{item.nombre}</strong>
                  <span>×{item.cantidad}</span>
                </button>
              ))}
            </div>
            {!objeto && <p className="texto-suave">Tu inventario está vacío.</p>}
          </section>

          {objeto && (
            <section className="bolsa__detalle" aria-labelledby="objeto-titulo">
              <div className="bolsa__vitrina" aria-hidden="true">
                <ImagenObjeto id={objeto.id} tamano="lg" />
              </div>
              <div className="bolsa__ficha">
                <h2 id="objeto-titulo">{objeto.nombre}</h2>
                <p className="bolsa__existencias">{objeto.cantidad > 0 ? 'Disponible' : 'Agotado'} <strong>×{objeto.cantidad}</strong></p>
                <p>{objeto.descripcion}</p>
                {objeto.tipo === 'curacion' ? (
                  <>
                    <div className="campo">
                      <label htmlFor="criatura">Usar en una criatura del equipo</label>
                      <select id="criatura" value={criaturaId} onChange={(e) => setCriaturaId(e.target.value)}>
                        <option value="">Elige…</option>
                        {datos.equipo.map((criatura) => (
                          <option key={criatura.id} value={criatura.id}>
                            {criatura.nombre} · {criatura.vida}/{criatura.vidaMax} HP
                          </option>
                        ))}
                      </select>
                    </div>
                    <Boton onClick={() => usar(objeto.id)} disabled={ocupado || !criaturaId || !objeto.cantidad}>
                      Usar
                    </Boton>
                  </>
                ) : <p className="texto-suave">Se usa durante un combate para intentar capturar una criatura.</p>}
              </div>
            </section>
          )}
        </div>
      )}

      {pestana === 'catalogo' && <CatalogoObjetos inventario={datos.objetos} />}
    </div>
  );
}