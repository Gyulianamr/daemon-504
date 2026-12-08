// Representa en pantalla lo que el servidor ya resolvió: movimientos, efectos, sonido y mensajes letra por letra.
// No decide nada del juego: cada paso sale de un evento de la respuesta. Mientras dura, el componente mantiene
// la acción «en curso» y los botones deshabilitados, así no se duplican acciones.
import { useCallback, useEffect, useRef, useState } from 'react';
import { crearSecuencia } from '../js/combate/eventosCombate.js';
import * as fx from '../js/combate/animacionCombate.js';
import { reproducirSonido as sonar } from '../js/combate/sonidoCombate.js';

const MS_POR_LETRA = 24;
const SACUDIDAS_CAPTURA = 3;

export default function useAnimacionCombate({ rivalRef, jugadorRef, capaRef }) {
  const [vista, setVista] = useState(null); // vida y criatura mostradas mientras dura la animación
  const [mensajes, setMensajes] = useState([]);
  const [enCurso, setEnCurso] = useState('');
  const vivo = useRef(true);
  const entradaReproducida = useRef(null);

  useEffect(() => {
    vivo.current = true;
    return () => { vivo.current = false; };
  }, []);

  const escribirUno = useCallback((texto) => new Promise((resolver) => {
    if (!vivo.current) { resolver(); return; }
    if (fx.reducido()) {
      setMensajes((anteriores) => [...anteriores, texto]);
      resolver();
      return;
    }
    let escritas = 0;
    const id = setInterval(() => {
      if (!vivo.current) { clearInterval(id); resolver(); return; }
      escritas += 1;
      setEnCurso(texto.slice(0, escritas));
      if (escritas >= texto.length) {
        clearInterval(id);
        setEnCurso('');
        setMensajes((anteriores) => [...anteriores, texto]);
        resolver();
      }
    }, MS_POR_LETRA);
  }), []);

  const escribir = useCallback(async (textos) => {
    for (const texto of textos) await escribirUno(texto);
  }, [escribirUno]);

  // Al empezar el combate: las dos criaturas entran a la escena.
  const entrar = useCallback((idEncuentro) => {
    if (entradaReproducida.current === idEncuentro) return;
    const rival = rivalRef.current;
    const jugador = jugadorRef.current;
    if (!rival || !jugador) return;
    entradaReproducida.current = idEncuentro;
    sonar('entrada');
    fx.entrada(rival, 'derecha');
    fx.entrada(jugador, 'izquierda');
  }, [rivalRef, jugadorRef]);

  // Se llama al mismo tiempo que se guarda el encuentro nuevo: devuelve la escena a su estado normal.
  const liberar = useCallback(() => {
    fx.limpiar(rivalRef.current, jugadorRef.current, capaRef.current);
    setVista(null);
  }, [rivalRef, jugadorRef, capaRef]);

  const reproducir = useCallback(async (respuesta, antes, despues) => {
    const { pasos, sueltos } = crearSecuencia(respuesta.eventos, respuesta.mensajes);
    const rivalEl = rivalRef.current;
    const jugadorEl = jugadorRef.current;
    const capa = capaRef.current;

    try {
      if (!rivalEl || !jugadorEl || !capa) {
        await escribir(respuesta.mensajes ?? []);
        return;
      }
      const v = { rival: { ...antes.rival }, activa: { ...antes.activa } };
      setVista({ ...v });
      const poner = (lado, cambios) => {
        v[lado] = { ...v[lado], ...cambios };
        setVista({ ...v });
      };
      const punto = (el) => fx.centro(el, capa);

      for (const paso of pasos) {
        if (!vivo.current) return;
        const { evento: e } = paso;
        const textos = [...paso.antes, ...paso.mensajes, ...paso.despues];

        switch (e.tipo) {
          case 'ataque': {
            const delJugador = e.origen === 'jugador';
            const atacante = delJugador ? jugadorEl : rivalEl;
            const objetivo = delJugador ? rivalEl : jugadorEl;
            const eficaz = e.efectividad > 1;
            const escritura = escribir(textos);
            sonar('ataque');
            const { golpe, fin } = fx.embestida(atacante, objetivo, capa);
            await golpe;
            sonar('impacto', eficaz);
            fx.impacto(capa, punto(objetivo), eficaz);
            fx.temblor(objetivo);
            fx.numeroFlotante(capa, punto(objetivo), `-${e.dano}`, delJugador ? 'dano-rival' : 'dano-jugador');
            if (eficaz) fx.numeroFlotante(capa, punto(objetivo), '¡Muy eficaz!', 'eficaz', -38);
            poner(delJugador ? 'rival' : 'activa', { vida: e.vidaRestante });
            await Promise.all([fin, escritura]);
            break;
          }
          case 'criatura_derrotada': {
            const escritura = escribir(textos);
            sonar('caida');
            await Promise.all([fx.derrota(e.lado === 'rival' ? rivalEl : jugadorEl), escritura]);
            break;
          }
          case 'entrada': {
            fx.limpiar(jugadorEl, capa);
            poner('activa', despues?.activa ?? { nombre: e.nombre, vida: e.vida, vidaMax: e.vidaMax });
            sonar('entrada');
            await Promise.all([fx.entrada(jugadorEl, 'izquierda'), escribir(textos)]);
            break;
          }
          case 'curacion': {
            sonar('curacion');
            poner('activa', { vida: e.vidaRestante });
            fx.numeroFlotante(capa, punto(jugadorEl), `+${e.cantidad}`, 'curacion');
            await Promise.all([fx.curacion(capa, punto(jugadorEl)), escribir(textos)]);
            break;
          }
          case 'huida': {
            sonar(e.exito ? 'huida' : 'escape');
            const escena = e.exito ? fx.huidaExitosa(jugadorEl) : fx.huidaFallida(jugadorEl);
            await Promise.all([escena, escribir(textos)]);
            break;
          }
          case 'captura': {
            const origen = punto(jugadorEl);
            const destino = punto(rivalEl);
            const escrituraInicial = escribir(paso.antes);
            sonar('lanzamiento');
            const esfera = fx.lanzarEsfera(capa, origen, destino, e.esferaId);
            await esfera.fin;
            sonar('absorcion');
            await fx.absorber(rivalEl);
            await fx.caerEsfera(esfera.el);
            for (let i = 0; i < SACUDIDAS_CAPTURA; i += 1) {
              if (!vivo.current) return;
              sonar('sacudida');
              await fx.sacudirEsfera(esfera.el);
              await fx.esperar(fx.reducido() ? 150 : 260);
            }
            await escrituraInicial;
            // Las sacudidas solo adornan: el resultado es el que informó el servidor.
            if (e.exito) {
              sonar('captura');
              await fx.capturaExitosa(capa, esfera.el, destino);
            } else {
              sonar('escape');
              await fx.capturaFallida(esfera.el, rivalEl);
            }
            esfera.el.remove();
            await escribir([...paso.mensajes, ...paso.despues]);
            break;
          }
          case 'experiencia': {
            fx.numeroFlotante(capa, punto(jugadorEl), `+${e.cantidad} EXP`, 'experiencia');
            await Promise.all([fx.esperar(fx.reducido() ? 200 : 450), escribir(textos)]);
            break;
          }
          case 'nivel': {
            sonar('nivel');
            await Promise.all([fx.aura(capa, punto(jugadorEl), `¡Nivel ${e.nivel}!`), escribir(textos)]);
            break;
          }
          case 'bytes': {
            fx.numeroFlotante(capa, punto(jugadorEl), `+${e.cantidad} bytes`, 'bytes', 34);
            await escribir(textos);
            break;
          }
          case 'derrota_equipo': {
            sonar('derrota');
            await escribir(textos);
            break;
          }
          default:
            await escribir(textos);
        }
      }

      await escribir(sueltos);
      if (respuesta.final === 'victoria') {
        sonar('victoria');
        await fx.esperar(fx.reducido() ? 200 : 900);
      }
    } catch (errorAnimacion) {
      // Una animación nunca debe impedir que el jugador vea el resultado real del combate.
      console.error('Animación de combate:', errorAnimacion);
      await escribir(respuesta.mensajes ?? []).catch(() => {});
    }
  }, [rivalRef, jugadorRef, capaRef, escribir]);

  return { vista, mensajes, enCurso, entrar, reproducir, liberar };
}
