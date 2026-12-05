/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Jatniel Oliva
 * Tarea A4-06 · Rama: feature/a4-equipo · Fecha límite: miércoles 25 de noviembre
 * Commit: "feat(equipo): poner apodo y liberar criaturas"
 * ═══════════════════════════════════════════════════════════════════ */
import { useState } from 'react';
import { listarEquipo, hacerActiva, moverAReserva, moverAlEquipo, cambiarApodo, liberar } from '../js/servicios/equipo.js';
import { useCargar } from '../js/utils/useCargar.js';
import BarraVida from '../components/BarraVida.jsx';
import ImagenCriatura from '../components/ImagenCriatura.jsx';
import Boton from '../components/Boton.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Cargando from '../components/Cargando.jsx';
import FichaCriatura from '../components/FichaCriatura.jsx';
import '../css/equipo.css';

// Equipo activo (máximo 6) y reserva. La criatura ★ es la primera en combatir.
// Cada criatura se puede mover, renombrar con un apodo o liberar; todo lo valida el servidor.
const EXPERIENCIA_POR_NIVEL = 100;

function estadoCriatura({ vida, vidaMax }) {
  if (vida === 0) return { clave: 'debilitada', texto: 'Debilitada' };
  if (vida < vidaMax) return { clave: 'herida', texto: 'Herida' };
  return { clave: 'sana', texto: 'Sana' };
}

function SelectorCriatura({ criatura, elegida, alSeleccionar }) {
  const estado = estadoCriatura(criatura);
  const activa = criatura.posicion === 1;

  return (
    <button className="equipo__ranura" type="button" data-tipo={criatura.tipo}
      aria-pressed={elegida} aria-controls="equipo-detalle" onClick={() => alSeleccionar(criatura.id)}>
      <span className="equipo__ranura-cabecera">
        <span>{criatura.posicion === null ? 'Reserva' : String(criatura.posicion).padStart(2, '0')}</span>
        {activa && <span className="equipo__activa">★ Activa</span>}
      </span>
      <ImagenCriatura id={criatura.criaturaId} nombre={criatura.especie} />
      <strong>{criatura.nombre}</strong>
      <span className="equipo__nivel-tipo">Nv {criatura.nivel} · {criatura.tipo}</span>
      <span className="equipo__estado" data-estado={estado.clave}>{estado.texto}</span>
    </button>
  );
}

export default function Equipo() {
  const { datos, cargando, error, recargar } = useCargar(listarEquipo);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [apodo, setApodo] = useState(null); // { id, texto } mientras se escribe un apodo
  const [porLiberar, setPorLiberar] = useState(null); // id de la criatura que espera confirmación
  const [fichaDe, setFichaDe] = useState(null); // id de la criatura que muestra su ficha de referencia
  const [seleccionId, setSeleccionId] = useState(null);

  function seleccionar(id) {
    if (id === seleccionId) return;
    setSeleccionId(id);
    setApodo(null);
    setPorLiberar(null);
    setFichaDe(null);
  }

  if (cargando && !datos) return <Cargando />;
  if (error) return <Mensaje tipo="error">{error.message}</Mensaje>;

  async function cambiar(servicio, id, ...extra) {
    setOcupado(true);
    setAviso('');
    try {
      await servicio(id, ...extra);
      setApodo(null);
      setPorLiberar(null);
      await recargar();
    } catch (err) {
      setAviso(err.message);
    } finally {
      setOcupado(false);
    }
  }

  function guardarApodo(evento) {
    evento.preventDefault(); // evita que el formulario recargue la página
    cambiar(cambiarApodo, apodo.id, apodo.texto);
  }

  // Botones de apodo y liberar, iguales para el equipo y la reserva.
  function opciones(c) {
    if (apodo?.id === c.id) {
      return (
        <form className="equipo__apodo" onSubmit={guardarApodo}>
          <input aria-label={`Apodo de ${c.especie}`} maxLength={15} placeholder={c.especie} value={apodo.texto} onChange={(e) => setApodo({ id: c.id, texto: e.target.value })} />
          <Boton pequeno type="submit" disabled={ocupado}>Guardar</Boton>
          <Boton pequeno variante="secundario" onClick={() => setApodo(null)}>Cancelar</Boton>
        </form>
      );
    }
    if (porLiberar === c.id) {
      return (
        <div className="equipo__confirmar">
          <span>¿Liberar a {c.nombre}? No se puede deshacer.</span>
          <Boton pequeno variante="peligro" onClick={() => cambiar(liberar, c.id)} disabled={ocupado}>Sí, liberar</Boton>
          <Boton pequeno variante="secundario" onClick={() => setPorLiberar(null)}>No</Boton>
        </div>
      );
    }
    return (
      <>
        <Boton pequeno variante="secundario" onClick={() => setApodo({ id: c.id, texto: c.apodo ?? '' })} disabled={ocupado}>Apodo</Boton>
        <Boton pequeno variante="peligro" onClick={() => setPorLiberar(c.id)} disabled={ocupado}>Liberar</Boton>
        <Boton pequeno variante="secundario" onClick={() => setFichaDe(fichaDe === c.id ? null : c.id)}>{fichaDe === c.id ? 'Ocultar ficha' : 'Ficha'}</Boton>
        {fichaDe === c.id && <FichaCriatura criaturaId={c.criaturaId} />}
      </>
    );
  }

  const seleccionada = datos.activo.find((criatura) => criatura.id === seleccionId)
    ?? datos.reserva.find((criatura) => criatura.id === seleccionId)
    ?? datos.activo[0]
    ?? datos.reserva[0];
  const posiciones = new Map(datos.activo.map((criatura) => [criatura.posicion, criatura]));
  const formacion = Array.from({ length: datos.maximo }, (_, i) => posiciones.get(i + 1));
  const estado = seleccionada && estadoCriatura(seleccionada);

  return (
    <div className="equipo">
      <header className="equipo__cabecera">
        <h1>Equipo</h1>
        <span>{datos.activo.length}/{datos.maximo} en formación</span>
      </header>
      <Mensaje tipo="error" alCerrar={() => setAviso('')}>{aviso}</Mensaje>

      <div className="equipo__distribucion">
        <section className="equipo__formacion" aria-labelledby="equipo-formacion">
          <h2 id="equipo-formacion">Formación</h2>
          <ol className="equipo__ranuras">
            {formacion.map((criatura, indice) => (
              <li key={indice + 1}>
                {criatura ? (
                  <SelectorCriatura criatura={criatura} elegida={criatura.id === seleccionada?.id} alSeleccionar={seleccionar} />
                ) : (
                  <div className="equipo__libre">
                    <span>{String(indice + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">◇</span>
                    <span>Espacio libre</span>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        <details className="equipo__reserva">
          <summary>Reserva <span>({datos.reserva.length})</span></summary>
          {datos.reserva.length === 0 ? (
            <p>No tienes criaturas en reserva.</p>
          ) : (
            <ul className="equipo__ranuras">
              {datos.reserva.map((criatura) => (
                <li key={criatura.id}>
                  <SelectorCriatura criatura={criatura} elegida={criatura.id === seleccionada?.id} alSeleccionar={seleccionar} />
                </li>
              ))}
            </ul>
          )}
        </details>

        <section id="equipo-detalle" className="equipo__detalle rpgui-container framed-grey"
          aria-label="Criatura seleccionada" data-tipo={seleccionada?.tipo}>
          <span className="equipo__anuncio" aria-live="polite">
            {seleccionada && 'Seleccionada: ' + seleccionada.nombre}
          </span>
          {seleccionada ? (
            <>
              <header className="equipo__identidad">
                <p className="equipo__nivel-tipo">
                  Nv {seleccionada.nivel} · {seleccionada.tipo}
                  {seleccionada.posicion === 1 && <span className="equipo__activa"> · ★ Activa</span>}
                  {seleccionada.posicion === null && <span> · Reserva</span>}
                </p>
                <h2>{seleccionada.nombre}</h2>
                {seleccionada.nombre !== seleccionada.especie && <p className="equipo__especie">{seleccionada.especie}</p>}
              </header>
              <div className="equipo__retrato" key={seleccionada.id}>
                <ImagenCriatura id={seleccionada.criaturaId} nombre={seleccionada.especie} />
              </div>
              <div className="equipo__ficha">
                <div className="equipo__medidor">
                  <span>Salud</span>
                  <span className="equipo__estado" data-estado={estado.clave}>{estado.texto}</span>
                  <BarraVida vida={seleccionada.vida} vidaMax={seleccionada.vidaMax} />
                </div>
                {seleccionada.experiencia !== undefined && (
                  <div className="equipo__medidor">
                    <span>Experiencia</span>
                    <span>{seleccionada.experiencia} / {EXPERIENCIA_POR_NIVEL} EXP</span>
                    <progress aria-label="Experiencia" value={seleccionada.experiencia} max={EXPERIENCIA_POR_NIVEL} />
                  </div>
                )}
                <dl className="equipo__estadisticas">
                  <div><dt>Ataque</dt><dd>{seleccionada.ataque}</dd></div>
                  <div><dt>Defensa</dt><dd>{seleccionada.defensa}</dd></div>
                </dl>
              </div>
              <div className="equipo__acciones">
                {seleccionada.posicion === null ? (
                  <Boton pequeno onClick={() => cambiar(moverAlEquipo, seleccionada.id)}
                    disabled={ocupado || datos.activo.length >= datos.maximo}>Pasar al equipo</Boton>
                ) : (
                  <>
                    {seleccionada.posicion !== 1 && (
                      <Boton pequeno onClick={() => cambiar(hacerActiva, seleccionada.id)} disabled={ocupado}>Hacer activa</Boton>
                    )}
                    <Boton pequeno variante="secundario" onClick={() => cambiar(moverAReserva, seleccionada.id)}
                      disabled={ocupado}>A reserva</Boton>
                  </>
                )}
                {opciones(seleccionada)}
              </div>
            </>
          ) : (
            <p>No tienes criaturas en el equipo ni en reserva.</p>
          )}
        </section>
      </div>
    </div>
  );
}
