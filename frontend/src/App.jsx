import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Cargando from './components/Cargando.jsx';
import ControlAudio from './components/ControlAudio.jsx';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Acceso from './pages/Acceso.jsx';
import CrearPersonaje from './pages/CrearPersonaje.jsx';
import Exploracion from './pages/Exploracion.jsx';
import Combate from './pages/Combate.jsx';
import Equipo from './pages/Equipo.jsx';
import Inventario from './pages/Inventario.jsx';
import Tienda from './pages/Tienda.jsx';
import Historial from './pages/Historial.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import Progreso from './pages/Progreso.jsx';
import MapaDelMundo from './pages/MapaDelMundo.jsx';
import useMusicaAmbiental from './hooks/useMusicaAmbiental.js';

const Cronicas = lazy(() => import('./pages/Cronicas.jsx'));

// Mapa de pantallas del juego. Las pantallas internas exigen sesión y personaje (RutaProtegida)
// y comparten la barra superior y el menú (Layout).
export default function App() {
  useMusicaAmbiental(); // música según la pantalla; empieza tras la primera interacción
  return (
    <>
    <Routes>
      <Route path="/" element={<Acceso />} />
      <Route path="/cronicas" element={<Suspense fallback={<Cargando pantalla />}><Cronicas /></Suspense>} />
      <Route path="/crear-personaje" element={<RutaProtegida requierePersonaje={false}><CrearPersonaje /></RutaProtegida>} />
      <Route element={<RutaProtegida><Layout /></RutaProtegida>}>
        <Route path="/exploracion" element={<Exploracion />} />
        <Route path="/combate" element={<Combate />} />
        <Route path="/equipo" element={<Equipo />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/historial" element={<Historial />} />
        <Route path="/progreso" element={<Progreso />} />
        <Route path="/mapa" element={<MapaDelMundo />} />

      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
    <ControlAudio />
    </>
  );
}
