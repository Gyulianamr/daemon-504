// Efectos de sonido del combate con Web Audio (sintetizados: no hay archivos ni dependencias).
// La preferencia de silencio se recuerda en localStorage.
const CLAVE = 'daemon504.sonido-combate';

let silenciado = false;
try {
  silenciado = window.localStorage.getItem(CLAVE) === 'silencio';
} catch {
  /* sin almacenamiento: sonido activado */
}
let contexto = null;

export const estaSilenciado = () => silenciado;

export function silenciar(valor) {
  silenciado = Boolean(valor);
  try {
    window.localStorage.setItem(CLAVE, silenciado ? 'silencio' : 'sonido');
  } catch {
    /* sin almacenamiento: la preferencia dura solo esta sesión */
  }
}

function audio() {
  if (silenciado) return null;
  try {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return null;
    contexto ||= new Contexto();
    if (contexto.state === 'suspended') contexto.resume();
    return contexto;
  } catch {
    return null;
  }
}

function tono(c, { onda = 'square', desde, hasta = desde, dur = 0.12, vol = 0.15, retraso = 0 }) {
  const t0 = c.currentTime + retraso;
  const oscilador = c.createOscillator();
  const ganancia = c.createGain();
  oscilador.type = onda;
  oscilador.frequency.setValueAtTime(desde, t0);
  oscilador.frequency.exponentialRampToValueAtTime(Math.max(hasta, 1), t0 + dur);
  ganancia.gain.setValueAtTime(vol, t0);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  oscilador.connect(ganancia).connect(c.destination);
  oscilador.start(t0);
  oscilador.stop(t0 + dur + 0.02);
}

function ruido(c, { dur = 0.15, vol = 0.15, desde = 2000, hasta = 400, retraso = 0 }) {
  const t0 = c.currentTime + retraso;
  const muestras = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, muestras, c.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < muestras; i += 1) datos[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  const filtro = c.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(desde, t0);
  filtro.frequency.exponentialRampToValueAtTime(Math.max(hasta, 1), t0 + dur);
  const ganancia = c.createGain();
  ganancia.gain.setValueAtTime(vol, t0);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  fuente.connect(filtro).connect(ganancia).connect(c.destination);
  fuente.start(t0);
}

function melodia(c, notas, { onda = 'square', paso = 0.09, dur = 0.14, vol = 0.12 } = {}) {
  notas.forEach((nota, i) => tono(c, { onda, desde: nota, dur, vol, retraso: i * paso }));
}

const SONIDOS = {
  entrada: (c) => tono(c, { onda: 'triangle', desde: 220, hasta: 440, dur: 0.25, vol: 0.12 }),
  ataque: (c) => {
    ruido(c, { dur: 0.18, vol: 0.12, desde: 600, hasta: 2400 });
    tono(c, { desde: 300, hasta: 620, dur: 0.12, vol: 0.07 });
  },
  impacto: (c, fuerte) => {
    tono(c, { onda: 'sine', desde: fuerte ? 180 : 140, hasta: 40, dur: 0.22, vol: 0.3 });
    ruido(c, { dur: 0.12, vol: fuerte ? 0.28 : 0.18, desde: 3000, hasta: 500 });
    if (fuerte) tono(c, { desde: 880, hasta: 440, dur: 0.15, vol: 0.08, retraso: 0.03 });
  },
  caida: (c) => melodia(c, [330, 262, 196], { onda: 'sawtooth', paso: 0.12, dur: 0.18, vol: 0.1 }),
  curacion: (c) => melodia(c, [523, 659, 784, 1047], { onda: 'triangle', paso: 0.08, dur: 0.16, vol: 0.14 }),
  lanzamiento: (c) => {
    ruido(c, { dur: 0.3, vol: 0.1, desde: 500, hasta: 1800 });
    tono(c, { desde: 400, hasta: 900, dur: 0.3, vol: 0.06 });
  },
  absorcion: (c) => tono(c, { onda: 'sine', desde: 1200, hasta: 200, dur: 0.35, vol: 0.14 }),
  sacudida: (c) => {
    tono(c, { desde: 190, hasta: 110, dur: 0.07, vol: 0.14 });
    ruido(c, { dur: 0.05, vol: 0.08, desde: 1500, hasta: 800 });
  },
  captura: (c) => melodia(c, [523, 659, 784, 1047, 1319], { paso: 0.1, dur: 0.18, vol: 0.13 }),
  escape: (c) => melodia(c, [440, 330, 220], { onda: 'sawtooth', paso: 0.1, dur: 0.16, vol: 0.1 }),
  huida: (c) => tono(c, { desde: 700, hasta: 160, dur: 0.35, vol: 0.12 }),
  nivel: (c) => melodia(c, [784, 988, 1175, 1568, 1976], { onda: 'triangle', paso: 0.07, dur: 0.18, vol: 0.13 }),
  victoria: (c) => {
    melodia(c, [523, 523, 523, 659, 784, 1047], { paso: 0.13, dur: 0.2, vol: 0.13 });
    tono(c, { onda: 'triangle', desde: 262, dur: 0.9, vol: 0.1, retraso: 0.05 });
  },
  derrota: (c) => melodia(c, [392, 311, 262, 196], { onda: 'sawtooth', paso: 0.22, dur: 0.3, vol: 0.1 }),
  prueba: (c) => tono(c, { desde: 660, dur: 0.08, vol: 0.1 }),
};

export function reproducirSonido(nombre, opcion) {
  const c = audio();
  if (!c) return;
  try {
    SONIDOS[nombre]?.(c, opcion);
  } catch {
    /* un fallo de audio nunca debe interrumpir el combate */
  }
}
