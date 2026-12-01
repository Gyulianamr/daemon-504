// Cliente de la API: todas las peticiones del Front-End al Back-End pasan por aquí.
// Agrega la dirección de la API, envía y recibe JSON, identifica al usuario con su token
// (Authorization: Bearer) y convierte las respuestas { "error": "..." } en un ErrorJuego con su código HTTP.
const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const URL_API_DIRECTA = import.meta.env.VITE_API_URL_DIRECTA;
const CLAVE_SESION = 'daemon504-sesion';
export const EVENTO_SESION_VENCIDA = 'daemon504:sesion-vencida';
let sesionVencidaNotificada = false;

const CLAVE_CLIENTE = import.meta.env.VITE_API_CLAVE; // clave de esta aplicación en el API Manager(Kong)

// Error con código HTTP (status) y mensaje para mostrar al usuario. status 0 = no hubo respuesta.
export class ErrorJuego extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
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

async function pedir(metodo, ruta, cuerpo) {
  const encabezados = { 'Content-Type': 'application/json' };
  if (CLAVE_CLIENTE) encabezados.apikey = CLAVE_CLIENTE;
  const sesion = leerSesion();
  if (sesion?.token) encabezados.Authorization = `Bearer ${sesion.token}`;

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    if (!URL_API_DIRECTA || URL_API_DIRECTA === URL_API) {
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
    if (respuesta.status === 429) {
      throw new ErrorJuego(429, 'Se alcanzó el límite de peticiones. Espera un momento e inténtalo de nuevo.');
    }

    // Los 401 de acceso son credenciales incorrectas; los demás indican que se requiere acceso.
    if (respuesta.status === 401 && !esRutaPublicaSesion(ruta) && !sesionVencidaNotificada) {
      sesionVencidaNotificada = true;
      borrarSesion();
      window.dispatchEvent(new Event(EVENTO_SESION_VENCIDA));
    }
    throw new ErrorJuego(respuesta.status, datos?.error || mensaje || 'Ocurrió un error inesperado.');
  }
  return datos;
}

export const api = {
  get: (ruta) => pedir('GET', ruta),
  post: (ruta, cuerpo) => pedir('POST', ruta, cuerpo),
  patch: (ruta, cuerpo) => pedir('PATCH', ruta, cuerpo),
  delete: (ruta) => pedir('DELETE', ruta),
};
