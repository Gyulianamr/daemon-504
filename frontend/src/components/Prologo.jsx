import { useEffect, useRef, useState } from 'react';
import Boton from './Boton.jsx';
import { imagenZona } from '../js/utils/zonas.js';
import relatos from '../data/cronicas.json';
import '../css/cronicas.css';

export default function Prologo({ alTerminar }) {
  const [indice, setIndice] = useState(0);
  const titulo = useRef(null);
  const escena = relatos.prologo[indice];
  const total = relatos.prologo.length;

  useEffect(() => { titulo.current?.focus(); }, [indice]);

  return (
    <main className="prologo" aria-labelledby="prologo-titulo">
      <img className="prologo__fondo" src={imagenZona(escena.zona)} alt="" width="1600" height="900" fetchPriority="high" />
      <section className="prologo__relato rpgui-container framed-golden">
        <p className="prologo__escena">Prólogo · {indice + 1} / {total}</p>
        <h1 ref={titulo} tabIndex={-1} id="prologo-titulo">{escena.titulo}</h1>
        {escena.parrafos.map((parrafo) => <p key={parrafo}>{parrafo}</p>)}
        <div className="prologo__mandos">
          <Boton variante="secundario" onClick={alTerminar}>Omitir</Boton>
          {indice > 0 && <Boton variante="secundario" onClick={() => setIndice(indice - 1)}>Anterior</Boton>}
          {indice + 1 < total
            ? <Boton onClick={() => setIndice(indice + 1)}>Siguiente</Boton>
            : <Boton onClick={alTerminar}>Comenzar aventura</Boton>}
        </div>
      </section>
    </main>
  );
}
