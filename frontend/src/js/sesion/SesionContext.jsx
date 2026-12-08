import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Mensaje from '../../components/Mensaje.jsx';
import { EVENTO_SESION_VENCIDA } from '../api.js';
import {
  cerrarSesion as cerrarSesionServicio,
  iniciarSesion as iniciarSesionServicio,
  obtenerSesion,
  registrarse as registrarseServicio,
} from '../servicios/auth.js';

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [personaje, setPersonaje] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const montado = useRef(false);

  const actualizarSesion = useCallback((sesion) => {
    setUsuario(sesion.usuario);
    setPersonaje(sesion.personaje);
  }, []);

  const refrescar = useCallback(async () => {
    const sesion = await obtenerSesion();
    if (montado.current) {
      actualizarSesion(sesion);
      setErrorCarga('');
    }
    return sesion;
  }, [actualizarSesion]);

  const iniciarSesion = useCallback(async (correo, contrasena) => {
    const sesion = await iniciarSesionServicio(correo, contrasena);
    if (montado.current) actualizarSesion(sesion);
    return sesion;
  }, [actualizarSesion]);

  const registrarse = useCallback(async (correo, contrasena) => {
    const sesion = await registrarseServicio(correo, contrasena);
    if (montado.current) actualizarSesion(sesion);
    return sesion;
  }, [actualizarSesion]);

  const cerrarSesion = useCallback(async () => {
    await cerrarSesionServicio();
    if (montado.current) {
      setUsuario(null);
      setPersonaje(null);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    montado.current = true;

    refrescar()
      .catch((error) => {
        if (activo) {
          setErrorCarga(error.message);
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
      montado.current = false;
    };
  }, [refrescar]);

  // Si la API responde 401 con una sesión guardada, api.js la borra y avisa: se vuelve a Acceso.
  useEffect(() => {
    const cerrarLocal = () => {
      setUsuario(null);
      setPersonaje(null);
    };
    window.addEventListener(EVENTO_SESION_VENCIDA, cerrarLocal);
    return () => window.removeEventListener(EVENTO_SESION_VENCIDA, cerrarLocal);
  }, []);

  const actualizarBytes = (bytes) => {
    setPersonaje((actual) => actual ? { ...actual, bytes } : actual);
  };

  const valor = {
    actualizarBytes,
    usuario,
    personaje,
    cargando,
    iniciarSesion,
    registrarse,
    cerrarSesion,
    refrescar,
  };

  return (
    <SesionContext.Provider value={valor}>
      {errorCarga && <Mensaje tipo="error">
        {errorCarga}{' '}
        <button type="button" onClick={() => refrescar().catch((error) => setErrorCarga(error.message))}>
          Reintentar consulta
        </button>
      </Mensaje>}
      {children}
    </SesionContext.Provider>
  );
}

export const useSesion = () => useContext(SesionContext);
