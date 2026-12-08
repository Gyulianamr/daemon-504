// Va después de requiereSesion: busca el personaje del usuario y deja su id en req.personajeId.
// Los servicios usan SIEMPRE req.personajeId, nunca un id que venga en el body.
import { pool } from '../db/pool.js';
import * as personajes from '../models/personajes.js';
import { fallar } from './ErrorApi.js';

export async function exigirPersonaje(req, res, next) {
  const personaje = await personajes.buscarPorUsuario(pool, req.usuarioId);
  if (!personaje) fallar(404, 'Aún no has creado tu personaje.', 'PERSONAJE_NO_CREADO');
  req.personajeId = personaje.id;
  next();
}
