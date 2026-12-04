// BCrypt protege la contraseña. Cada JWT identifica una sesión revocable en PostgreSQL.
import { randomUUID, randomBytes } from 'node:crypto';
import { UniqueConstraintError } from 'sequelize';
import { sequelize } from '../db/sequelize.js';
import { config } from '../config/config.js';
import { fallar } from '../middleware/ErrorApi.js';
import { hashContrasena, verificarContrasena } from './contrasenas.js';
import { firmarSesion, verificarSesion } from './jwt.js';
import * as usuarios from '../models/usuarios.js';
import * as sesiones from '../models/sesiones.js';
import { registro } from '../utils/registro.js';

const LONGITUD_MINIMA_CONTRASENA = 8;
const LONGITUD_MAXIMA_CONTRASENA = 72; // bcrypt ignora lo que pase de 72 bytes
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DIA_MS = 24 * 60 * 60 * 1000;

function validar(correo, contrasena) {
  const correoNormalizado = String(correo).trim().toLowerCase();
  if (!CORREO_VALIDO.test(correoNormalizado)) fallar(400, 'Escribe un correo válido.');
  const largo = Buffer.byteLength(String(contrasena));
  if (largo < LONGITUD_MINIMA_CONTRASENA) {
    fallar(400, `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`);
  }
  if (largo > LONGITUD_MAXIMA_CONTRASENA) {
    fallar(400, `La contraseña no puede pasar de ${LONGITUD_MAXIMA_CONTRASENA} caracteres.`);
  }
  return correoNormalizado;
}

async function crearToken(usuarioId, transaction) {
  const idSesion = randomBytes(32).toString('hex');
  const expiraEn = new Date(Date.now() + config.sesionDias * DIA_MS);
  const token = firmarSesion(usuarioId, idSesion, expiraEn);
  await sesiones.crear({ token: idSesion, usuarioId, expiraEn }, transaction);
  return token;
}

export async function registrar(correo, contrasena) {
  const correoNormalizado = validar(correo, contrasena);
  const contrasenaHash = await hashContrasena(contrasena);
  try {
    return await sequelize.transaction(async (transaction) => {
      if (await usuarios.buscarPorCorreo(correoNormalizado, transaction)) {
        fallar(409, 'Ese correo ya está registrado.');
      }
      const usuario = await usuarios.crear({ id: randomUUID(), correo: correoNormalizado, contrasenaHash }, transaction);
      return { usuario, token: await crearToken(usuario.id, transaction) };
    });
  } catch (err) {
    if (err instanceof UniqueConstraintError) fallar(409, 'Ese correo ya está registrado.'); // dos registros a la vez
    throw err;
  }
}

export async function iniciarSesion(correo, contrasena) {
  const correoNormalizado = validar(correo, contrasena);
  const usuario = await usuarios.buscarPorCorreo(correoNormalizado);
  // El mismo mensaje para "no existe" y "contraseña mala": no revela qué correos tienen cuenta.
  if (!usuario || !(await verificarContrasena(contrasena, usuario.contrasenaHash))) {
    registro.aviso('Inicio de sesión rechazado', { correo: correoNormalizado });
    fallar(401, 'Correo o contraseña incorrectos.');
  }
  await sesiones.limpiarVencidas();
  const token = await crearToken(usuario.id);
  return { usuario: { id: usuario.id, correo: usuario.correo }, token };
}

export async function cerrarSesion(token) {
  const sesion = verificarSesion(token);
  if (sesion) await sesiones.eliminar(sesion.idSesion, sesion.usuarioId);
}

export const consultarUsuario = (usuarioId) => usuarios.buscarPorId(usuarioId);
