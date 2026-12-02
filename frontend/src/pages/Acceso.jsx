import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import IconoPixel from '../components/IconoPixel.jsx';
import Mensaje from '../components/Mensaje.jsx';
import { useSesion } from '../js/sesion/SesionContext.jsx';
import '../css/acceso.css';

export default function Acceso() {
  const { usuario, personaje, cargando, iniciarSesion, registrarse } = useSesion();
  const navegar = useNavigate();
  const [pestana, setPestana] = useState('iniciar');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [errorCuenta, setErrorCuenta] = useState('');
  const [cuentaPrueba, setCuentaPrueba] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [verContrasena, setVerContrasena] = useState(false);

  useEffect(() => {
    let activa = true;

    async function cargarCuentaPrueba() {
      try {
        const respuesta = await fetch('/data/partida-demo.json');
        if (!respuesta.ok) {
          throw new Error('No se pudo cargar la cuenta de prueba.');
        }

        const datos = await respuesta.json();
        if (activa) {
          setCuentaPrueba(datos.usuario);
        }
      } catch (errorCarga) {
        if (activa) {
          setErrorCuenta(errorCarga.message);
        }
      }
    }

    cargarCuentaPrueba();
    return () => {
      activa = false;
    };
  }, []);

  useEffect(() => {
    if (!cargando && usuario) {
      navegar(personaje ? '/exploracion' : '/crear-personaje', { replace: true });
    }
  }, [cargando, navegar, personaje, usuario]);

  // Un solo formulario: el enlace de abajo alterna entre iniciar sesión y crear cuenta.
  function alternarModo() {
    setPestana(pestana === 'iniciar' ? 'registrar' : 'iniciar');
    setError('');
  }

  async function alEnviar(evento) {
    evento.preventDefault();
    setError('');

    if (!correo.includes('@') || contrasena.length < 8) {
      setError('Introduce un correo válido y una contraseña de al menos 8 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      if (pestana === 'iniciar') {
        await iniciarSesion(correo, contrasena);
      } else {
        await registrarse(correo, contrasena);
      }
    } catch (errorServicio) {
      setError(errorServicio.message);
    } finally {
      setEnviando(false);
    }
  }

  if (cargando || usuario) {
    return null;
  }

  const entrando = pestana === 'iniciar';

  return (
    <main className="contenedor-centrado acceso-pagina">
      <section className="acceso tarjeta rpgui-container framed-golden" aria-labelledby="acceso-titulo">
        <p className="acceso__insignia">{entrando ? 'Retorno al Umbral' : 'Nuevo aventurero'}</p>
        <h1 id="acceso-titulo">{entrando ? 'Portal de Ingreso' : 'Crear cuenta'}</h1>
        <p className="acceso__descripcion">
          {entrando
            ? 'Introduce tus credenciales de aventurero para cruzar el umbral y reanudar tu travesía.'
            : 'Elige un correo y una contraseña de al menos 8 caracteres para empezar tu aventura.'}
        </p>
        <hr className="acceso__separador" />

        {error && <Mensaje tipo="error">{error}</Mensaje>}
        <form className="acceso__formulario" onSubmit={alEnviar}>
          <div className="campo">
            <label htmlFor="correo">
              <IconoPixel nombre="sobre" tamano={16} />
              Correo electrónico
            </label>
            <input
              id="correo"
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="explorador@ejemplo.com"
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              aria-invalid={Boolean(error) && !correo.includes('@')}
            />
          </div>
          <div className="campo">
            <label htmlFor="contrasena">
              <IconoPixel nombre="candado" tamano={16} />
              Contraseña
            </label>
            <div className="acceso__clave">
              <input
                id="contrasena"
                type={verContrasena ? 'text' : 'password'}
                autoComplete={entrando ? 'current-password' : 'new-password'}
                placeholder="Ingresa tu contraseña"
                value={contrasena}
                onChange={(evento) => setContrasena(evento.target.value)}
                aria-invalid={Boolean(error) && contrasena.length < 8}
              />
              <button
                type="button"
                className="acceso__ojo"
                aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={verContrasena}
                onClick={() => setVerContrasena(!verContrasena)}
              >
                {verContrasena ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>
          <button className="boton boton--principal boton--ancho rpgui-button golden acceso__enviar" type="submit" disabled={enviando}>
            <p>{enviando ? 'Enviando…' : entrando ? 'Iniciar sesión' : 'Crear cuenta'}</p>
          </button>
        </form>

        <p className="acceso__alterno">
          {entrando ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button type="button" className="acceso__enlace" onClick={alternarModo}>
            {entrando ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>

        <aside className="acceso__cuenta">
          <h2>Cuenta de prueba</h2>
          {errorCuenta && <Mensaje tipo="error">{errorCuenta}</Mensaje>}
          {cuentaPrueba ? (
            <p>
              Correo: <strong>{cuentaPrueba.correo}</strong>
              <br />
              Contraseña: <strong>{cuentaPrueba.contrasena}</strong>
            </p>
          ) : !errorCuenta ? (
            <p className="texto-suave">Cargando cuenta de prueba…</p>
          ) : null}
        </aside>
      </section>
    </main>
  );
}
