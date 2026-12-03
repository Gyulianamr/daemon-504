import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AccionesCaptura from '../components/AccionesCaptura.jsx';
import Boton from '../components/Boton.jsx';
import BotonSonido from '../components/BotonSonido.jsx';
import CapaEfectos from '../components/CapaEfectos.jsx';
import Cargando from '../components/Cargando.jsx';
import Mensaje from '../components/Mensaje.jsx';
import RegistroCombate from '../components/RegistroCombate.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import TarjetaCriatura from '../components/TarjetaCriatura.jsx';
import useAnimacionCombate from '../hooks/useAnimacionCombate.js';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import { atacar, obtenerEncuentro, huir, usarCuraball } from '../js/servicios/combate.js';
import { capturar } from '../js/servicios/captura.js';
import { estiloFondoZona } from '../js/utils/zonas.js';
import '../css/combate.css';

const TEXTOS_FINAL = {
  victoria: '¡Victoria!',
  derrota: 'Derrota',
  captura: '¡Captura exitosa!',
  huida: 'Escapaste',
};

export default function Combate() {
  const { refrescar, personaje } = useSesion();
  const [encuentro, setEncuentro] = useState(null);
  const [final, setFinal] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const envioRef = useRef(false);
  const montadoRef = useRef(false);
  const refrescoFinalRef = useRef(false);
  const rivalRef = useRef(null);
  const jugadorRef = useRef(null);
  const capaRef = useRef(null);
  const animacion = useAnimacionCombate({ rivalRef, jugadorRef, capaRef });
  const { entrar } = animacion;

  // Al empezar un combate las dos criaturas entran a la escena (una sola vez por encuentro).
  useEffect(() => {
    if (encuentro?.id) entrar(encuentro.id);
  }, [encuentro?.id, entrar]);

  useEffect(() => {
    let activo = true;
    montadoRef.current = true;

    async function cargarEncuentro() {
      try {
        const resultado = await obtenerEncuentro();
        if (activo) setEncuentro(resultado);
      } catch (errorCarga) {
        if (!activo) return;
        if (errorCarga.status === 404) {
          setEncuentro(null);
        } else {
          setError(errorCarga.message);
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarEncuentro();

    return () => {
      activo = false;
      montadoRef.current = false;
    };
  }, []);

  async function ejecutarAccion(accion, esferaId) {
    if (envioRef.current || !encuentro || final) return;

    envioRef.current = true;
    setEnviando(true);
    setError(null);

    try {
      let respuesta;
      switch (accion) {
        case 'atacar':
          respuesta = await atacar(encuentro.id, encuentro.turno);
          break;
        case 'curar':
          respuesta = await usarCuraball(encuentro.id,encuentro.turno);
          break;
        case 'huir':
          respuesta = await huir(encuentro.id,encuentro.turno);
          break;
        case 'capturar':
          respuesta = await capturar(encuentro.id,encuentro.turno, esferaId);
          break;
        default:
          throw new Error('Acción de combate no válida.');
      }

      if (!montadoRef.current) return;

      // El resultado ya lo decidió el servidor: aquí solo se representa (movimientos, sonido y mensajes).
      // El encuentro nuevo se pide antes para que las barras terminen en el valor real.
      const actualizado = respuesta.final ? null : await obtenerEncuentro();
      if (!montadoRef.current) return;
      await animacion.reproducir(respuesta, encuentro, actualizado);
      if (!montadoRef.current) return;

      if (respuesta.final) {
        setEncuentro(null);
        setFinal(respuesta.final);
        animacion.liberar();
        if (!refrescoFinalRef.current) {
          refrescoFinalRef.current = true;
          try {
            await refrescar();
          } catch (errorRefresco) {
            if (montadoRef.current) setError(errorRefresco.message);
          }
        }
      } else {
        // El servicio devuelve el encuentro sin las vistas que usa la pantalla;
        // se pidió el encuentro completo para redibujar las tarjetas.
        setEncuentro(actualizado);
        animacion.liberar();
      }
    } catch (errorAccion) {
      if (!montadoRef.current) return;

      if (errorAccion.status === 404) {
        setEncuentro(null);
        setError(null);
      } else {
        setError(errorAccion.message);
        if (errorAccion.status === 409) {
          try {
            const actualizado = await obtenerEncuentro();
            if (montadoRef.current) setEncuentro(actualizado);
          } catch (errorSincronizacion) {
            if (!montadoRef.current) return;
            if (errorSincronizacion.status === 404) {
              setEncuentro(null);
              setError(null);
            } else {
              setError(errorSincronizacion.message);
            }
          }
        }
      }
    } finally {
      envioRef.current = false;
      if (montadoRef.current) setEnviando(false);
    }
  }

  function alAtacar() {
    ejecutarAccion('atacar');
  }

  function alUsarCuraball() {
    ejecutarAccion('curar');
  }

  function alHuir() {
    ejecutarAccion('huir');
  }

  function alCapturar(esferaId) {
    ejecutarAccion('capturar', esferaId);
  }

  function alCerrar() {
    setError(null);
  }

  if (cargando) return <Cargando pantalla />;

  if (!encuentro && !final) {
    if (error) {
      return (
        <div className="pila">
          <Mensaje tipo="error">{error}</Mensaje>
        </div>
      );
    }

    return (
      <div className="combate__sin-combate">
        <Tarjeta titulo="Sin combate">
          <p>No tienes un combate activo.</p>
          <Link className="boton boton--principal rpgui-button golden" to="/exploracion">
            Volver a explorar
          </Link>
        </Tarjeta>
      </div>
    );
  }

  const rival = animacion.vista?.rival ?? encuentro?.rival;
  const activa = animacion.vista?.activa ?? encuentro?.activa;

  return (
    <div className="pila">
      <Mensaje tipo="error" alCerrar={alCerrar}>
        {error}
      </Mensaje>

      <div className="encabezado-pagina">
        <h1>Combate</h1>
        <div className="fila">
          {encuentro && (
            <span className="texto-suave">Turno {encuentro.turno}</span>
          )}
          <BotonSonido />
        </div>
      </div>

      {encuentro && (
        <>
          <div
            className="combate__escena"
            style={estiloFondoZona(encuentro.zonaId || personaje?.zonaId)}
          >
            <section className="combate__lado combate__lado--rival" ref={rivalRef}>
              <h2 className="combate__etiqueta">Rival</h2>
              <TarjetaCriatura criatura={rival} />
            </section>
            <section className="combate__lado combate__lado--jugador" ref={jugadorRef}>
              <h2 className="combate__etiqueta">Criatura activa</h2>
              <TarjetaCriatura criatura={activa} activa />
            </section>
            <CapaEfectos ref={capaRef} />
          </div>

          {!final && (
            <>
              <div className="combate__recursos rpgui-container framed-grey">
                <span>Curaballs disponibles</span>
                <strong>{encuentro.curaballs}</strong>
              </div>

              <div className="combate__acciones rpgui-container framed-golden">
                <Boton
                  className="combate__accion"
                  disabled={enviando}
                  onClick={alAtacar}
                >
                  Atacar
                </Boton>
                <Boton
                  className="combate__accion"
                  variante="secundario"
                  disabled={enviando || encuentro.curaballs <= 0}
                  onClick={alUsarCuraball}
                >
                  Usar curaball
                </Boton>
                {!encuentro.esGuardian ? (
                  <Boton
                    className="combate__accion"
                    variante="secundario"
                    disabled={enviando}
                    onClick={alHuir}
                  >
                    Huir
                  </Boton>
                ) : (
                  <p className="combate__nota">
                    No puedes huir de un combate contra un guardián.
                  </p>
                )}
              </div>

              {!encuentro.esGuardian && (
                <section className="combate__captura">
                  <h2 className="combate__etiqueta">Capturar</h2>
                  <AccionesCaptura
                    esferas={encuentro.esferas}
                    alCapturar={alCapturar}
                    deshabilitado={enviando}
                  />
                </section>
              )}
            </>
          )}
        </>
      )}

      <RegistroCombate mensajes={animacion.mensajes} enCurso={animacion.enCurso} />

      {final && (
        <section className={`combate__resultado rpgui-container framed-golden combate__resultado--${final}`}>
          <h2>{TEXTOS_FINAL[final] || 'Combate finalizado'}</h2>
          <Link className="boton boton--principal rpgui-button golden" to="/exploracion">
            Volver a explorar
          </Link>
        </section>
      )}
    </div>
  );
}
