// Cliente de la API: todas las peticiones del Front-End al Back-End pasan por aquí.
// Agrega la dirección de la API, envía y recibe JSON, identifica al usuario con su token
// (Authorization: Bearer) y convierte las respuestas { "error": "..." } en un ErrorJuego con su código HTTP.
const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const URL_API_DIRECTA = import.meta.env.VITE_API_URL_DIRECTA;
const CLAVE_SESION = 'daemon504-sesion';
export const EVENTO_SESION_VENCIDA = 'daemon504:sesion-vencida';
let sesionVencidaNotificada = false;
const lecturasEnCurso = new Map();

const CLAVE_CLIENTE = import.meta.env.VITE_API_CLAVE; // clave de esta aplicación en el API Manager(Kong)

// Error con código HTTP (status) y mensaje para mostrar al usuario. status 0 = no hubo respuesta.
export class ErrorJuego extends Error {
  constructor(status, mensaje, codigo) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
  }
}

// La sesión { usuario, token } se guarda en el navegador para que siga al recargar la página.
// La partida NO se guarda aquí: vive en la base de datos.
export function leerSesion() {
  try {
    const valor = localStorage.getItem(CLAVE_SESION);
    if (valor === null) return null;

    const sesion = JSON.parse(valor);
    if (!sesion?.usuario || typeof sesion.token !== 'string' || !sesion.token.trim()) {
      borrarSesion();
      return null;
    }

    return sesion;
  } catch {
    borrarSesion();
    return null;
  }
}
export const guardarSesion = (sesion) => {
  sesionVencidaNotificada = false;
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
};
export const borrarSesion = () => {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    // El almacenamiento puede estar bloqueado por el navegador.
  }
};

function esRutaPublicaSesion(ruta) {
  return (
    ruta === '/acceso/iniciar-sesion' ||
    ruta === '/acceso/registro' ||
    ruta === '/acceso/cerrar-sesion'
  );
}

function errorLimite(respuesta) {
  const mensaje = 'El Umbral está saturado. Espera unos instantes antes de continuar tu aventura';
  const valor = respuesta.headers.get('Retry-After');
  if (!valor) return new ErrorJuego(429, mensaje);

  const segundos = /^\d+$/.test(valor)
    ? Number(valor)
    : Math.max(0, Math.ceil((Date.parse(valor) - Date.now()) / 1000));
  if (!Number.isSafeInteger(segundos) || segundos === 0) return new ErrorJuego(429, mensaje);

  const unidad = segundos === 1 ? 'segundo' : 'segundos';
  return new ErrorJuego(429, mensaje + '. Tiempo de espera: ' + segundos + ' ' + unidad + '.');
}

async function pedir(metodo, ruta, cuerpo, token = leerSesion()?.token) {
  const encabezados = { 'Content-Type': 'application/json' };
  if (CLAVE_CLIENTE) encabezados.apikey = CLAVE_CLIENTE;
  if (token) encabezados.Authorization = 'Bearer ' + token;

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    if (metodo !== 'GET' || !URL_API_DIRECTA || URL_API_DIRECTA === URL_API) {
      throw new ErrorJuego(0, 'No se pudo conectar con el servidor. Revisa que la API esté encendida.');
    }

    const encabezadosDirectos = { ...encabezados };
    delete encabezadosDirectos.apikey;
    try {
      respuesta = await fetch(URL_API_DIRECTA + ruta, {
        method: metodo,
        headers: encabezadosDirectos,
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      });
    } catch {
      throw new ErrorJuego(0, 'No se pudo conectar con Kong ni con la API directa. Revisa que el backend esté encendido.');
    }
  }

  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje = datos?.message || datos?.error || '';
    const errorClaveGateway =
      respuesta.status === 401 &&
      /no api key found|invalid authentication credentials/i.test(mensaje);

    if (errorClaveGateway) {
      throw new ErrorJuego(401, 'La clave de API falta o no es válida. Revisa VITE_API_CLAVE.');
    }
    if (respuesta.status === 429) throw errorLimite(respuesta);

    // Los 401 de acceso son credenciales incorrectas; los demás indican que se requiere acceso.
    if (respuesta.status === 401 && (datos?.codigo === 'SESION_INVALIDA' ||
      /^Inicia sesi\u00f3n para continuar\.$|^Tu sesi\u00f3n venci\u00f3 o no es v\u00e1lida\./.test(datos?.error)) &&
      token && leerSesion()?.token === token && !esRutaPublicaSesion(ruta) && !sesionVencidaNotificada) {
      sesionVencidaNotificada = true;
      borrarSesion();
      window.dispatchEvent(new Event(EVENTO_SESION_VENCIDA));
    }
    throw new ErrorJuego(respuesta.status, datos?.error || mensaje || 'Ocurrió un error inesperado.', datos?.codigo);
  }
  return datos;
}

function leer(ruta) {
  const token = leerSesion()?.token;
  const clave = JSON.stringify([token, ruta]);
  const enCurso = lecturasEnCurso.get(clave);
  if (enCurso) return enCurso;

  const peticion = pedir('GET', ruta, undefined, token).finally(() => {
    if (lecturasEnCurso.get(clave) === peticion) lecturasEnCurso.delete(clave);
  });
  lecturasEnCurso.set(clave, peticion);
  return peticion;
}

async function escribir(metodo, ruta, cuerpo) {
  lecturasEnCurso.clear();
  try {
    return await pedir(metodo, ruta, cuerpo);
  } finally {
    // Una recarga posterior a la escritura debe obtener datos nuevos.
    lecturasEnCurso.clear();
  }
}

export const api = {
  get: leer,
  post: (ruta, cuerpo) => escribir('POST', ruta, cuerpo),
  patch: (ruta, cuerpo) => escribir('PATCH', ruta, cuerpo),
  delete: (ruta) => escribir('DELETE', ruta),
};
