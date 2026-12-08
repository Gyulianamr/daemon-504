// Música ambiental: sintetiza las pistas de musicaPistas.js con el AudioContext compartido.
// - Bucle continuo: las notas se programan con adelanto sobre el reloj del audio, sin cortes entre vueltas.
// - Transiciones: la pista actual se desvanece y, al terminar, entra la siguiente (nunca suenan dos a la vez).
// - Nada suena ni se crea antes de la primera interacción del usuario.
import { PISTAS } from './musicaPistas.js';
import {
  alPrimeraInteraccion, crearContexto, detenerFuentes, leerAudio, registrarFuente, salidaMusica, suscribir,
} from './contextoAudio.js';

const ADELANTO = 0.7; // segundos de música que se programan por adelantado
const INTERVALO = 120; // ms entre revisiones del programador
const FADE_SALIDA = 0.9;
const FADE_ENTRADA = 1.6;
const VOLUMEN_COMBATE = 0.3;
const MINIMO = 0.0001;

let deseada = null;
let actual = null;
let desbloqueado = false;
let audibles = 0;
let cola = Promise.resolve();
let iniciado = false;
const indices = new Map();
let bufferRuido = null;

const esperar = (ms) => new Promise((resolver) => { setTimeout(resolver, ms); });

function publicar() {
  const raiz = document.documentElement;
  raiz.dataset.musica = actual?.nombre ?? '';
  raiz.dataset.musicaAudibles = String(audibles);
}

// Agrupa las notas y la percusión de una pista por paso, una sola vez.
function indexar(nombre) {
  if (indices.has(nombre)) return indices.get(nombre);
  const pista = PISTAS[nombre];
  const porPaso = new Map();
  const en = (p) => {
    if (!porPaso.has(p)) porPaso.set(p, { notas: [], percusion: [] });
    return porPaso.get(p);
  };
  for (const voz of pista.voces) for (const e of voz.eventos) en(e.p).notas.push({ voz, ...e });
  for (const e of pista.percusion) en(e.p).percusion.push(e);
  indices.set(nombre, porPaso);
  return porPaso;
}

function ruido(c) {
  if (bufferRuido && bufferRuido.sampleRate === c.sampleRate) return bufferRuido;
  bufferRuido = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const datos = bufferRuido.getChannelData(0);
  for (let i = 0; i < datos.length; i += 1) datos[i] = Math.random() * 2 - 1;
  return bufferRuido;
}

function programarNota(c, destino, voz, e, t, segundosPorPaso) {
  const dur = e.d * segundosPorPaso;
  const oscilador = c.createOscillator();
  oscilador.type = voz.onda;
  oscilador.frequency.value = 440 * 2 ** ((e.n - 69) / 12);
  const ganancia = c.createGain();
  let filtro = null;
  let fin;
  if (voz.tipo === 'pulso') {
    ganancia.gain.setValueAtTime(voz.vol, t);
    fin = t + dur * 1.5;
    ganancia.gain.exponentialRampToValueAtTime(MINIMO, fin);
  } else {
    const ataque = Math.min(voz.ataque, dur);
    ganancia.gain.setValueAtTime(MINIMO, t);
    ganancia.gain.linearRampToValueAtTime(voz.vol, t + ataque);
    ganancia.gain.setValueAtTime(voz.vol, t + Math.max(ataque, dur));
    fin = t + dur + voz.liberacion;
    ganancia.gain.exponentialRampToValueAtTime(MINIMO, fin);
  }
  if (voz.filtro) {
    filtro = c.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = voz.filtro;
    oscilador.connect(filtro).connect(ganancia);
  } else {
    oscilador.connect(ganancia);
  }
  ganancia.connect(destino);
  registrarFuente('musica', oscilador, () => {
    filtro?.disconnect();
    ganancia.disconnect();
  }, fin + 0.05);
  oscilador.start(t);
  oscilador.stop(fin + 0.05);
}

function golpe(c, destino, e, t) {
  const ganancia = c.createGain();
  ganancia.connect(destino);
  const fuentes = new Set();
  const registrarGolpe = (fuente, fin, alTerminar = () => {}) => {
    fuentes.add(fuente);
    registrarFuente('musica', fuente, () => {
      fuentes.delete(fuente);
      alTerminar();
      if (fuentes.size === 0) ganancia.disconnect();
    }, fin);
  };
  const sinusoide = (desde, hasta, dur) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(desde, t);
    o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    o.connect(ganancia);
    registrarGolpe(o, t + dur + 0.05);
    o.start(t);
    o.stop(t + dur + 0.05);
    return dur;
  };
  const sonido = (tipoFiltro, frecuencia, dur) => {
    const fuente = c.createBufferSource();
    fuente.buffer = ruido(c);
    const filtro = c.createBiquadFilter();
    filtro.type = tipoFiltro;
    filtro.frequency.value = frecuencia;
    fuente.connect(filtro).connect(ganancia);
    registrarGolpe(fuente, t + dur + 0.05, () => filtro.disconnect());
    fuente.start(t);
    fuente.stop(t + dur + 0.05);
    return dur;
  };
  let dur;
  if (e.tipo === 'bombo') dur = sinusoide(140, 42, 0.16);
  else if (e.tipo === 'tambor') dur = sinusoide(110, 52, 0.34);
  else if (e.tipo === 'caja') { sinusoide(220, 120, 0.1); dur = sonido('bandpass', 1900, 0.13); }
  else if (e.tipo === 'hat') dur = sonido('highpass', 7000, 0.04);
  else dur = sonido('bandpass', 4500, 0.07); // pandero
  ganancia.gain.setValueAtTime(e.vol, t);
  ganancia.gain.exponentialRampToValueAtTime(MINIMO, t + dur);
}

// Programa todo lo que ocurre en un paso del bucle (también lo usan las pruebas de render).
export function programarPaso(c, destino, pista, porPaso, indice, t) {
  const segundosPorPaso = 60 / pista.bpm / 4;
  const contenido = porPaso.get(indice % pista.pasos);
  if (!contenido) return;
  for (const nota of contenido.notas) programarNota(c, destino, nota.voz, nota, t, segundosPorPaso);
  for (const e of contenido.percusion) golpe(c, destino, e, t);
}
export const indexarPista = indexar;

function iniciarPista(nombre, c) {
  const pista = PISTAS[nombre];
  const porPaso = indexar(nombre);
  const salida = c.createGain();
  salida.connect(salidaMusica());
  const entrada = c.createGain();
  entrada.connect(salida);

  // Eco suave: da ambiente de sala sin archivos de reverberación
  const retardo = c.createDelay(1.5);
  retardo.delayTime.value = pista.eco.tiempo;
  const retro = c.createGain();
  retro.gain.value = pista.eco.retro;
  const mezcla = c.createGain();
  mezcla.gain.value = pista.eco.mezcla;
  entrada.connect(retardo);
  retardo.connect(retro);
  retro.connect(retardo);
  retardo.connect(mezcla);
  mezcla.connect(salida);

  const ahora = c.currentTime;
  salida.gain.setValueAtTime(MINIMO, ahora);
  salida.gain.linearRampToValueAtTime(nombre === 'combate' ? VOLUMEN_COMBATE : 1, ahora + FADE_ENTRADA);

  const segundosPorPaso = 60 / pista.bpm / 4;
  let siguiente = ahora + 0.15;
  let indice = 0;
  const planificar = () => {
    while (siguiente < c.currentTime + ADELANTO) {
      programarPaso(c, entrada, pista, porPaso, indice, siguiente);
      siguiente += segundosPorPaso;
      indice += 1;
    }
  };
  planificar();
  const temporizador = setInterval(planificar, INTERVALO);
  audibles += 1;
  return { nombre, salida, entrada, retardo, retro, mezcla, temporizador };
}

async function detener(pista, c, duracion = FADE_SALIDA) {
  clearInterval(pista.temporizador);
  const ahora = c.currentTime;
  detenerFuentes('musica', ahora + duracion);
  pista.salida.gain.cancelScheduledValues(ahora);
  pista.salida.gain.setValueAtTime(Math.max(pista.salida.gain.value, 0), ahora);
  pista.salida.gain.linearRampToValueAtTime(0, ahora + duracion);
  actual = null;
  publicar();
  await esperar(duracion * 1000 + 80);
  for (const nodo of [pista.salida, pista.entrada, pista.retardo, pista.retro, pista.mezcla]) nodo.disconnect();
  audibles -= 1;
  publicar();
}

async function aplicar() {
  if (!desbloqueado) return;
  const c = crearContexto();
  if (!c) return;
  const querida = () => {
    const audio = leerAudio();
    return audio.musicaActiva && audio.volumenMusica > 0 && PISTAS[deseada] ? deseada : null;
  };
  if ((actual?.nombre ?? null) === querida()) return;
  if (actual) {
    const audio = leerAudio();
    const duracion = audio.musicaActiva && audio.volumenMusica > 0 ? FADE_SALIDA : 0.04;
    await detener(actual, c, duracion);
  }
  const objetivo = querida(); // puede haber cambiado durante el desvanecimiento
  if (!objetivo) return;
  actual = iniciarPista(objetivo, c);
  publicar();
}

const encolar = () => {
  cola = cola.then(aplicar).catch((error) => console.error('Música ambiental:', error));
};

// Indica qué pista debe sonar (la de la pantalla actual). No hace ruido hasta la primera interacción.
export function pedirPista(nombre) {
  deseada = nombre;
  encolar();
}

// Se llama una vez al arrancar la aplicación.
export function iniciarMusica() {
  if (iniciado) return;
  iniciado = true;
  suscribir(encolar); // activar/silenciar la música desde el control
  alPrimeraInteraccion(() => {
    desbloqueado = true;
    encolar();
  });
}
