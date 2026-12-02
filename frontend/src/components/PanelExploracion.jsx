// Boton Explorar (o continuar el combate pendiente), el resultado actual y las expediciones anteriores.
// Va dentro de la tarjeta de la zona, por eso ya no trae su propia tarjeta.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { explorar } from '../js/servicios/exploracion.js';
import Boton from './Boton.jsx';
import '../css/panel-exploracion.css';

const MAXIMO_HISTORIAL = 10;

export default function PanelExploracion({ deshabilitado, combatePendiente = false, alExplorar, alError }) {
  const navegar = useNavigate();
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(false);

  async function alPulsarExplorar() {
    setCargando(true);
    try {
      const nuevo = await explorar();
      // El resultado anterior pasa a "Últimos resultados"; el actual se muestra bajo el botón.
      if (resultado) setHistorial([resultado.texto, ...historial].slice(0, MAXIMO_HISTORIAL));
      setResultado(nuevo);
      alExplorar(nuevo);
    } catch (err) {
      alError(err);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="pila panel-exploracion">
      {combatePendiente ? (
        <>
          <p className="panel-exploracion__pendiente">Tienes un combate pendiente. Termínalo antes de explorar o viajar.</p>
          <Boton
            variante="principal"
            ancho
            className="panel-exploracion__explorar"
            onClick={() => navegar('/combate')}
          >
            Continuar combate
          </Boton>
        </>
      ) : (
        <Boton
          variante="principal"
          ancho
          className="panel-exploracion__explorar"
          cargando={cargando}
          disabled={deshabilitado}
          onClick={alPulsarExplorar}
        >
          Explorar
        </Boton>
      )}

      {resultado && (
        <div
          className={`panel-exploracion__resultado panel-exploracion__resultado--${resultado.tipo}`}
          role="status"
        >
          <p className="panel-exploracion__texto">{resultado.texto}</p>
          {resultado.tipo === 'criatura' && (
            <Boton variante="secundario" pequeno onClick={() => navegar('/combate')}>
              Ir al combate
            </Boton>
          )}
        </div>
      )}

      {historial.length > 0 && (
        <>
          <h3 className="panel-exploracion__titulo">Últimos resultados</h3>
          <ul className="panel-exploracion__historial">
            {historial.map((texto, indice) => (
              <li key={indice} className="panel-exploracion__item">{texto}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
