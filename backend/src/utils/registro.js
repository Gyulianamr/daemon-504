/* ═══════════════════════════════════════════════════════════════════
 * ESTA PARTE LA TIENE QUE INTEGRAR: Dinora Padilla
 * Tarea A5-04 · Rama: feature/a5-registro · Fecha límite: sábado 28 de noviembre
 * Commit: "feat(registro): registro de eventos con niveles"
 * ═══════════════════════════════════════════════════════════════════ */
// Registro de eventos: info (todo bien), aviso (4xx) y error (5xx).
// Nunca se guardan contraseñas, tokens ni el cuerpo de las solicitudes.
import { appendFile, mkdir } from 'node:fs/promises';
import { config } from '../config/config.js';

const CARPETA = new URL('../../logs/', import.meta.url);
const ARCHIVO = new URL('api.log', CARPETA);
// La carpeta logs solo se crea si LOG_ARCHIVO=true
const carpetaLista = config.registroEnArchivo ? mkdir(CARPETA, { recursive: true }) : null;

const escribir = (nivel, mensaje, datos = {}) => {
  const evento = { fecha: new Date().toISOString(), nivel, mensaje, ...datos };
  const detalle = Object.entries(datos).map(([clave, valor]) => `${clave}=${valor}`).join(' ');
  const linea = `${evento.fecha} [${nivel.toUpperCase()}] ${mensaje} ${detalle}`.trimEnd();

  // Consola
  if (nivel === 'error') console.error(linea);
  else console.info(linea);

  // Archivo: una línea JSON por evento. Si falla, la API sigue funcionando.
  if (carpetaLista) {
    carpetaLista.then(() => appendFile(ARCHIVO, `${JSON.stringify(evento)}\n`)).catch(() => {});
  }
};

export const registro = {
  info: (mensaje, datos) => escribir('info', mensaje, datos),
  aviso: (mensaje, datos) => escribir('aviso', mensaje, datos),
  error: (mensaje, datos) => escribir('error', mensaje, datos),
};