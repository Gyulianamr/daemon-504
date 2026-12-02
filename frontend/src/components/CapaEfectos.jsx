import { forwardRef } from 'react';
import '../css/efectos-combate.css';

// Capa transparente sobre la escena de combate. Los efectos (daño, impactos, esfera, aura) se crean
// y se retiran desde animacionCombate.js; aquí solo se reserva el espacio. Es decorativa para los lectores de pantalla.
const CapaEfectos = forwardRef(function CapaEfectos(_props, ref) {
  return <div className="efectos" ref={ref} aria-hidden="true" />;
});

export default CapaEfectos;
