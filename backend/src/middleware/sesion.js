// Verifica la firma JWT y la sesión persistida antes de identificar al jugador.
import { buscarUsuarioId } from '../models/sesiones.js';
import { verificarSesion } from '../services/jwt.js';
import { fallar } from './ErrorApi.js';

export function leerToken(req) {
  return /^Bearer +([^\s]+)$/i.exec(req.get('Authorization') || '')?.[1] ?? null;
}

export async function requiereSesion(req, res, next) {
  const token = leerToken(req);
  if (!token) fallar(401, 'Inicia sesión para continuar.', 'SESION_INVALIDA');
  const sesion = verificarSesion(token);
  if (!sesion || await buscarUsuarioId(sesion.idSesion) !== sesion.usuarioId) {
    fallar(401, 'Tu sesión venció o no es válida. Inicia sesión de nuevo.', 'SESION_INVALIDA');
  }
  req.usuarioId = sesion.usuarioId;
  next();
}
