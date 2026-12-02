import { useState } from 'react';
import '../css/imagen-objeto.css';

// Imagen de un objeto del catálogo. Los archivos están en public/img/objetos/ y se llaman como el
// id del objeto: 1.png (TamaBall), 2.png (MegaBall), 3.png (Curaball). Son PNG con transparencia: se
// muestran sobre una ranura oscura. Si falta la imagen (o el id no tiene archivo), la ranura sigue ahí
// con un icono genérico, para que la tarjeta no cambie de forma.
// El nombre del objeto siempre va escrito al lado, por eso la imagen es decorativa (alt vacío).
export default function ImagenObjeto({ id, tamano = 'md', className = '' }) {
  const [falta, setFalta] = useState(false);
  const clases = ['imagen-objeto', `imagen-objeto--${tamano}`, className].filter(Boolean).join(' ');
  const fuente = !id || falta ? '/vendor/rpgui/img/icons/empty-slot.png' : `/img/objetos/${id}.png`;

  return (
    <span className={`${clases}${!id || falta ? ' imagen-objeto--vacia' : ''}`} aria-hidden="true">
      <img src={fuente} alt="" loading="lazy" decoding="async" onError={() => setFalta(true)} />
    </span>
  );
}
