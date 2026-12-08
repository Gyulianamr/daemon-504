import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AccionesCaptura from '../components/AccionesCaptura.jsx';
import Boton from '../components/Boton.jsx';
import BotonSonido from '../components/BotonSonido.jsx';
import CapaEfectos from '../components/CapaEfectos.jsx';
import Cargando from '../components/Cargando.jsx';
import Mensaje from '../components/Mensaje.jsx';
import Epilogo from '../components/Epilogo.jsx';
import RegistroCombate from '../components/RegistroCombate.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import BarraVida from '../components/BarraVida.jsx';
import ImagenCriatura from '../components/ImagenCriatura.jsx';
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

function Combatiente({ criatura, lado, etiqueta, retratoRef }) {
  return (
    <section className={'batalla__combatiente batalla__combatiente--' + lado} aria-label={etiqueta}>
      <header className="batalla__placa">
        <div className="batalla__identidad">
          <span className="batalla__bando">{etiqueta}</span>
          <h2>{criatura.nombre}</h2>
          <p className="batalla__datos">{criatura.tipo} · Nv {criatura.nivel}</p>
        </div>
        <BarraVida vida={criatura.vida} vidaMax={criatura.vidaMax} />
      </header>
      <div className="batalla__retrato" ref={retratoRef}>
        <ImagenCriatura id={criatura.criaturaId} nombre={criatura.especie ?? criatura.nombre} />
      </div>
    </section>
  );
}

export default function Combate() {
  const { refrescar, personaje } = useSesion();
  const [encuentro, setEncuentro] = useState(null);
  const [final, setFinal] = useState(null);
  const [resumenFinal, setResumenFinal] = useState(null);
  const [aventuraCompletada, setAventuraCompletada] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const envioRef = useRef(false);
  const montadoRef = useRef(false);
  const refrescoFinalRef = useRef(false);
  const rivalRef = useRef(null);
  const jugadorRef = useRef(null);
  const capaRef = useRef(null);
  const volverRef = useRef(null);
  const relatoRef = useRef(null);
  const animacion = useAnimacionCombate({ rivalRef, jugadorRef, capaRef });
  const { entrar, mensajes, enCurso } = animacion;
  const escribiendo = Boolean(enCurso);

  useEffect(() => {
    const lista = relatoRef.current?.querySelector('.combate__lista');
    if (lista) lista.scrollTop = lista.scrollHeight;
  }, [mensajes, escribiendo]);

  useEffect(() => {
    if (final) volverRef.current?.focus();
  }, [final]);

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
        setResumenFinal({
          retrato: respuesta.final === 'captura' ? encuentro.rival : encuentro.activa,
          premios: (respuesta.eventos ?? []).filter(({ tipo }) => tipo === 'bytes' || tipo === 'experiencia'),
          niveles: (respuesta.eventos ?? []).filter(({ tipo, aumentos }) => tipo === 'nivel' && aumentos),
        });
        setAventuraCompletada(encuentro.esFinal && respuesta.final === 'victoria');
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
  const clase = encuentro?.esFinal ? 'final' : encuentro?.esGuardian ? 'guardian' : 'salvaje';
  const participantes = encuentro?.criaturasParticipantes;

  return (
    <div className="batalla" data-combate={clase} style={estiloFondoZona(aventuraCompletada ? 'cueva' : encuentro?.zonaId || personaje?.zonaId)}>
      <div className="batalla__paisaje" aria-hidden="true" />
      <header className="batalla__encabezado">
        <div>
          {encuentro && (
            <p className="batalla__contexto">
              {encuentro.esFinal ? 'Desafío final' : encuentro.esGuardian ? 'Desafío de guardián' : 'Encuentro salvaje'}
              <span>Turno {encuentro.turno}</span>
            </p>
          )}
          <h1>Combate</h1>
        </div>
        <BotonSonido />
      </header>

      <Mensaje tipo="error" alCerrar={alCerrar}>{error}</Mensaje>

      {encuentro && (
        <div className="combate__escena batalla__arena">
          <Combatiente criatura={activa} lado="jugador" etiqueta="Criatura activa" retratoRef={jugadorRef} />
          <Combatiente criatura={rival} lado="rival"
            etiqueta={encuentro.esFinal ? 'Jefe final' : encuentro.esGuardian ? 'Guardián' : 'Rival'}
            retratoRef={rivalRef} />
          <CapaEfectos ref={capaRef} />
        </div>
      )}

      <div className="batalla__consola" data-cierre={Boolean(final && !aventuraCompletada)}>
        <div className="batalla__relato" ref={relatoRef}>
          <RegistroCombate mensajes={animacion.mensajes} enCurso={animacion.enCurso}
            aviso={enviando ? 'Resolviendo el turno…' : 'Elige tu acción.'} />
        </div>

        {encuentro && (
          <section className="batalla__comandos rpgui-container framed-golden" aria-label="Comandos de combate" aria-busy={enviando}>
            <div className="batalla__suministros">
              <span>Curaballs <strong>{encuentro.curaballs}</strong></span>
              {encuentro.esGuardian && participantes?.length > 0 && (
                <span>Criaturas seleccionadas <strong>{participantes.length}</strong></span>
              )}
            </div>
            <div className="batalla__acciones">
              <Boton disabled={enviando} onClick={alAtacar}>Atacar</Boton>
              <Boton variante="secundario" disabled={enviando || encuentro.curaballs <= 0} onClick={alUsarCuraball}>
                Curar
              </Boton>
              {!encuentro.esGuardian && (
                <Boton variante="secundario" disabled={enviando} onClick={alHuir}>Huir</Boton>
              )}
            </div>
            {encuentro.esGuardian ? (
              <p className="combate__nota">La captura y la huida están bloqueadas en este desafío.</p>
            ) : (
              <section className="batalla__captura" aria-label="Capturar">
                <AccionesCaptura esferas={encuentro.esferas} alCapturar={alCapturar} deshabilitado={enviando} />
              </section>
            )}
          </section>
        )}

        {final && (
          <section className={'combate__resultado rpgui-container framed-golden combate__resultado--' + final} aria-label="Resultado del combate">
            <h2>{TEXTOS_FINAL[final] || 'Combate finalizado'}</h2>
            {aventuraCompletada ? <Epilogo /> : resumenFinal && (
              <>
                {resumenFinal.retrato && (
                  <div className="combate__retrato-final">
                    <ImagenCriatura id={resumenFinal.retrato.criaturaId} nombre={resumenFinal.retrato.especie ?? resumenFinal.retrato.nombre} />
                    <p>{resumenFinal.retrato.nombre}</p>
                  </div>
                )}
                {resumenFinal.premios.length > 0 && (
                  <ul className="combate__premios" aria-label="Recompensas">
                    {resumenFinal.premios.map(({ tipo, cantidad }) => (
                      <li key={tipo}>+{cantidad} {tipo === 'bytes' ? 'bytes' : 'EXP'}</li>
                    ))}
                  </ul>
                )}
              </>
            )}
            {resumenFinal?.niveles.length > 0 && (
              <ul className="combate__premios" aria-label="Subidas de nivel">
                {resumenFinal.niveles.map(({ nivel, aumentos, recuperado }) => (
                  <li key={nivel}>
                    Nivel {nivel} · +{aumentos.vidaMax} HP máx. · +{aumentos.ataque} ATQ · +{aumentos.defensa} DEF
                    {recuperado > 0 && ` · Recuperó ${recuperado} HP`}
                  </li>
                ))}
              </ul>
            )}
            <Link ref={volverRef} className="boton boton--principal rpgui-button golden" to="/exploracion">
              Volver a explorar
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
