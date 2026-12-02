// Audio compartido del juego: un solo AudioContext con dos buses de volumen separados (música y efectos),
// las preferencias del jugador y la regla de los navegadores: no se crea ni suena nada hasta la primera interacción.
const CLAVES = {
  efectos: 'daemon504.sonido-combate', // 'silencio' | 'sonido' (la misma clave de siempre)
  musica: 'daemon504.musica', // 'on' | 'off'
  volumenMusica: 'daemon504.volumen-musica', // 0–100
  volumenEfectos: 'daemon504.volumen-efectos', // 0–100
};
const GANANCIA_MUSICA = 0.25;
const GANANCIA_EFECTOS = 0.35;
const CANALES = {
  musica: new Map(),
  efectos: new Map(),
};

function leer(clave) {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null; // sin almacenamiento: se usan los valores por defecto
  }
}

function leerPorcentaje(clave, porDefecto) {
  const valor = Number(leer(clave));
  return leer(clave) !== null && Number.isFinite(valor) ? Math.min(100, Math.max(0, valor)) / 100 : porDefecto;
}

let estado = {
  efectosActivos: leer(CLAVES.efectos) !== 'silencio',
  musicaActiva: leer(CLAVES.musica) !== 'off',
  volumenMusica: leerPorcentaje(CLAVES.volumenMusica, 0.2),
  volumenEfectos: leerPorcentaje(CLAVES.volumenEfectos, 1),
};
const suscriptores = new Set();

export const leerAudio = () => estado;

export function suscribir(fn) {
  suscriptores.add(fn);
  return () => suscriptores.delete(fn);
}

let contexto = null;
let busMusica = null;
let busEfectos = null;

function aplicarGanancias() {
  if (!contexto) return;
  const ahora = contexto.currentTime;
  const suavizar = (parametro, destino) => {
    parametro.cancelScheduledValues(ahora);
    parametro.setValueAtTime(parametro.value, ahora);
    parametro.linearRampToValueAtTime(destino, ahora + 0.04);
  };
  suavizar(busMusica.gain, estado.musicaActiva ? estado.volumenMusica * GANANCIA_MUSICA : 0);
  suavizar(busEfectos.gain, estado.efectosActivos ? estado.volumenEfectos * GANANCIA_EFECTOS : 0);
}

export function detenerFuentes(canal, cuando) {
  for (const [fuente, finNatural] of CANALES[canal]) {
    const fin = Math.min(finNatural, cuando);
    CANALES[canal].set(fuente, fin);
    fuente.stop(fin);
  }
}

export function registrarFuente(canal, fuente, alTerminar = () => {}, finNatural = Infinity) {
  const fuentes = CANALES[canal];
  if (!fuentes) throw new Error(`Canal de audio desconocido: ${canal}`);
  fuentes.set(fuente, finNatural);
  fuente.addEventListener('ended', () => {
    fuentes.delete(fuente);
    fuente.disconnect();
    alTerminar();
  }, { once: true });
}

// Cambia una o varias preferencias, las guarda y avisa a quien esté suscrito.
export function ajustar(cambios) {
  const limitar = (v) => Math.min(1, Math.max(0, v));
  estado = { ...estado, ...cambios };
  estado.volumenMusica = limitar(estado.volumenMusica);
  estado.volumenEfectos = limitar(estado.volumenEfectos);
  try {
    window.localStorage.setItem(CLAVES.efectos, estado.efectosActivos ? 'sonido' : 'silencio');
    window.localStorage.setItem(CLAVES.musica, estado.musicaActiva ? 'on' : 'off');
    window.localStorage.setItem(CLAVES.volumenMusica, String(Math.round(estado.volumenMusica * 100)));
    window.localStorage.setItem(CLAVES.volumenEfectos, String(Math.round(estado.volumenEfectos * 100)));
  } catch {
    /* la preferencia dura solo esta sesión */
  }
  aplicarGanancias();
  if (contexto) {
    const cuando = contexto.currentTime + 0.04;
    if (!estado.musicaActiva || estado.volumenMusica === 0) detenerFuentes('musica', cuando);
    if (!estado.efectosActivos || estado.volumenEfectos === 0) detenerFuentes('efectos', cuando);
  }
  suscriptores.forEach((fn) => fn());
}

// ── Primera interacción ──
let hayInteraccion = typeof navigator !== 'undefined' && navigator.userActivation?.hasBeenActive === true;
const alActivarse = new Set();
const EVENTOS_USUARIO = ['pointerup', 'click', 'keydown', 'touchend'];

function alInteractuar() {
  if (contexto && contexto.state === 'suspended') contexto.resume().catch(() => {});
  if (hayInteraccion && alActivarse.size === 0) return;
  hayInteraccion = true;
  const pendientes = [...alActivarse];
  alActivarse.clear();
  pendientes.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  EVENTOS_USUARIO.forEach((nombre) => window.addEventListener(nombre, alInteractuar, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!contexto) return;
    if (document.hidden) contexto.suspend().catch(() => {});
    else if (hayInteraccion) contexto.resume().catch(() => {});
  });
}

// Ejecuta fn en cuanto el usuario haya interactuado (enseguida si ya lo hizo).
export function alPrimeraInteraccion(fn) {
  if (hayInteraccion) fn();
  else alActivarse.add(fn);
}

// Crea el contexto solo después de una interacción; antes devuelve null y no genera ningún aviso.
export function crearContexto() {
  if (contexto) return contexto;
  if (!hayInteraccion) return null;
  try {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return null;
    contexto = new Contexto();
    const compresor = contexto.createDynamicsCompressor();
    compresor.connect(contexto.destination);
    busMusica = contexto.createGain();
    busEfectos = contexto.createGain();
    busMusica.connect(compresor);
    busEfectos.connect(compresor);
    aplicarGanancias();
    if (contexto.state === 'suspended') contexto.resume().catch(() => {});
    return contexto;
  } catch {
    return null;
  }
}

export const obtenerContexto = () => contexto;
export const salidaMusica = () => busMusica;
export const salidaEfectos = () => busEfectos;
