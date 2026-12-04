import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

const ALGORITMO = 'HS256';
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const ID_SESION = /^[0-9a-f]{64}$/;

export function firmarSesion(usuarioId, idSesion, expiraEn) {
  return jwt.sign({ exp: Math.floor(expiraEn.getTime() / 1000) }, config.jwtSecret, {
    algorithm: ALGORITMO,
    subject: usuarioId,
    jwtid: idSesion,
  });
}

export function verificarSesion(token) {
  if (!token) return null;
  try {
    const datos = jwt.verify(token, config.jwtSecret, { algorithms: [ALGORITMO] });
    if (typeof datos !== 'object' || !Number.isInteger(datos.exp)
        || typeof datos.sub !== 'string' || !UUID.test(datos.sub)
        || typeof datos.jti !== 'string' || !ID_SESION.test(datos.jti)) return null;
    return { usuarioId: datos.sub, idSesion: datos.jti };
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) return null;
    throw err;
  }
}
