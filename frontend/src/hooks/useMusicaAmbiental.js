// Elige la música según la pantalla: menú/acceso, exploración o combate.
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { iniciarMusica, pedirPista } from '../js/audio/musicaAmbiental.js';
import { pistaDeRuta } from '../js/audio/musicaPistas.js';

export default function useMusicaAmbiental() {
  const { pathname } = useLocation();

  useEffect(() => {
    iniciarMusica();
  }, []);

  useEffect(() => {
    pedirPista(pistaDeRuta(pathname));
  }, [pathname]);
}
