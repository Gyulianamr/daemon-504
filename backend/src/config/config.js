// Lee la configuración desde backend/.env (o desde las variables del sistema) y la expone en un solo objeto.
// Ningún otro archivo usa process.env directamente: así las claves nunca quedan escritas en el código.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const PUERTO_POR_DEFECTO = 3000;
const ORIGEN_POR_DEFECTO = 'http://localhost:5173';
const SESION_DIAS_POR_DEFECTO = 7;
const LIMITE_ACCESO_POR_DEFECTO = 20; // intentos de registro o inicio de sesión por IP cada 15 minutos
const POKEAPI_POR_DEFECTO = 'https://pokeapi.co/api/v2';
const TIEMPO_MAXIMO_API_EXTERNA_MS = 5000;

// Número entero positivo de una variable de entorno; si falta o no es válido, usa el valor por defecto.
function entero(valor, porDefecto) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : porDefecto;
}

const databaseUrl = process.env.DATABASE_URL ?? '';
const ssl = process.env.DB_SSL === 'true';
const produccion = process.env.NODE_ENV === 'production';
const secretoJwt = process.env.JWT_SECRET;

if ((produccion || secretoJwt !== undefined)
    && (!/^[a-f0-9]{64}$/i.test(secretoJwt ?? '') || new Set(secretoJwt.toLowerCase()).size < 8)) {
  throw new Error('JWT_SECRET debe contener 32 bytes aleatorios en hexadecimal (64 caracteres).');
}

if (produccion) {
  if (!ssl) throw new Error('En producción, configura DB_SSL=true.');
  let url;
  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error('DATABASE_URL debe contener una URL válida de PostgreSQL.');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL debe contener una URL válida de PostgreSQL.');
  }
  const reemplazaTLS = [...url.searchParams.keys()].some(
    (parametro) => /^ssl|^uselibpqcompat$/i.test(parametro),
  );
  if (reemplazaTLS) throw new Error('Configura TLS con DB_SSL y DB_SSL_CA_FILE, sin parámetros SSL en DATABASE_URL.');
}

const caFile = process.env.DB_SSL_CA_FILE;
const sslOpciones = ssl ? {
  rejectUnauthorized: produccion || Boolean(caFile),
  ...(caFile && { ca: readFileSync(caFile, 'utf8') }),
} : false;

export const config = {
  puerto: Number(process.env.PORT) || PUERTO_POR_DEFECTO,
  baseDatos: {
    url: databaseUrl,
    ssl: sslOpciones,
  },
  corsOrigen: process.env.CORS_ORIGEN || ORIGEN_POR_DEFECTO,
  jwtSecret: secretoJwt ? Buffer.from(secretoJwt, 'hex') : randomBytes(32),
  sesionDias: entero(process.env.SESION_DIAS, SESION_DIAS_POR_DEFECTO),
  limiteAcceso: entero(process.env.LIMITE_ACCESO, LIMITE_ACCESO_POR_DEFECTO),
  apiExterna: {
    url: process.env.POKEAPI_URL || POKEAPI_POR_DEFECTO,
    tiempoMaximo: TIEMPO_MAXIMO_API_EXTERNA_MS,
  },
  registroEnArchivo: process.env.LOG_ARCHIVO === 'true',
};
